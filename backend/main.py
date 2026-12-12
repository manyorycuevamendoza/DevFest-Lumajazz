"""API REST de IronCoach para Cloud Run (FastAPI)."""

from __future__ import annotations

import logging
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from gemini import GeminiClient, GeminiNotConfiguredError
from rag import TPCARetriever
from nutrition import (
    FoodDatabase,
    NutritionCalculator,
    detect_conflicts,
    get_daily_iron_target,
    recommend_recipes,
)

# Cargar primero el .env raíz y luego backend/.env si existe
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env", override=False)
load_dotenv(Path(__file__).resolve().parent / ".env", override=True)

logger = logging.getLogger("ironcoach")
logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title="IronCoach API",
    description="Sensor multimodal Gemini + motor nutricional determinístico para combatir la anemia infantil.",
    version="1.0.0",
)

cors_raw = os.environ.get(
    "CORS_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000,https://gdp-event-d4uryj.web.app,https://gdp-event-d4uryj.firebaseapp.com",
)
cors_origins = [o.strip() for o in cors_raw.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

food_db = FoodDatabase()
nutrition_calc = NutritionCalculator(food_db)
gemini_client = GeminiClient(food_db)
tpca_retriever = TPCARetriever()

# Almacén en memoria para ejecución local / demo sin Firestore configurado
_DEMO_STORE: dict[str, dict[str, Any]] = {}


def _allow_demo_mode() -> bool:
    return os.environ.get("ALLOW_DEMO_MODE", "true").lower() == "true"


def _get_user_store(uid: str) -> dict[str, Any]:
    if uid not in _DEMO_STORE:
        _DEMO_STORE[uid] = {"meals": [], "inventory": [], "profile": {}}
    return _DEMO_STORE[uid]


def _get_firestore_client():
    project_id = os.environ.get("GOOGLE_CLOUD_PROJECT") or os.environ.get("FIREBASE_PROJECT_ID")
    if not project_id:
        return None
    try:
        from google.cloud import firestore

        return firestore.Client(project=project_id, database="(default)")
    except Exception as exc:
        logger.warning("Firestore no disponible en este entorno (%s); usando memoria local.", exc)
        return None


def _upload_image_to_gcs(image_bytes: bytes, content_type: str, folder: str, uid: str) -> Optional[str]:
    bucket_name = os.environ.get("GCS_BUCKET_NAME", "").strip()
    if not bucket_name:
        return None
    try:
        from google.cloud import storage as gcs

        client = gcs.Client(project=os.environ.get("GOOGLE_CLOUD_PROJECT") or None)
        blob_name = f"{folder}/{uid}/{uuid.uuid4()}.jpg"
        blob = client.bucket(bucket_name).blob(blob_name)
        blob.upload_from_string(image_bytes, content_type=content_type or "image/jpeg")
        return f"gs://{bucket_name}/{blob_name}"
    except Exception as exc:
        logger.warning("No se pudo subir imagen a Cloud Storage (%s); continuando en memoria.", exc)
        return None


def verify_current_user(authorization: Optional[str] = Header(default=None)) -> str:
    """Verifica el Firebase ID Token vía ADC; permite demo_user si ALLOW_DEMO_MODE=true."""
    if not authorization or not authorization.startswith("Bearer "):
        if _allow_demo_mode():
            return "demo_user"
        raise HTTPException(status_code=401, detail="Token Authorization Bearer requerido.")

    token = authorization.split("Bearer ", 1)[1].strip()
    if token == "demo-token" and _allow_demo_mode():
        return "demo_user"

    try:
        import firebase_admin
        from firebase_admin import auth as fb_auth

        if not firebase_admin._apps:
            firebase_admin.initialize_app()
        decoded = fb_auth.verify_id_token(token)
        return decoded["uid"]
    except Exception as exc:
        if _allow_demo_mode():
            logger.info("Token tratado en modo demo (%s).", exc)
            return "demo_user"
        raise HTTPException(status_code=401, detail="Token de Firebase inválido o expirado.")


class FoodItemInput(BaseModel):
    food_id: Optional[str] = None
    name: str
    quantity_grams: Optional[float] = None
    quantity_ml: Optional[float] = None
    quantity: Optional[float] = None
    confidence: float = 1.0
    category: str = "otro"


class CalculateIronRequest(BaseModel):
    foods: list[FoodItemInput]
    edad_meses: int = Field(default=18, ge=6, le=60)
    meal_type: str = "almuerzo"
    meal_time: Optional[str] = None
    timestamp: Optional[str] = None
    image_gcs_path: Optional[str] = None
    save: bool = True


class InventorySyncRequest(BaseModel):
    items: list[dict[str, Any]]


def _build_meal_timestamp(meal_time: Optional[str], timestamp: Optional[str]) -> str:
    if timestamp:
        return timestamp
    now = datetime.now()
    if meal_time and ":" in meal_time:
        return f"{now.date().isoformat()}T{meal_time.strip()}:00"
    return now.replace(microsecond=0).isoformat()


def _load_user_meals(uid: str) -> list[dict[str, Any]]:
    db = _get_firestore_client()
    if db is not None and uid != "demo_user":
        docs = (
            db.collection("users")
            .document(uid)
            .collection("meals")
            .order_by("timestamp")
            .stream()
        )
        return [{"meal_id": d.id, **d.to_dict()} for d in docs]
    return list(_get_user_store(uid)["meals"])


def _save_user_meal(uid: str, meal_record: dict[str, Any]) -> None:
    db = _get_firestore_client()
    if db is not None and uid != "demo_user":
        db.collection("users").document(uid).collection("meals").document(
            meal_record["meal_id"]
        ).set(meal_record)
        return
    store = _get_user_store(uid)
    store["meals"].append(meal_record)


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "healthy",
        "service": "ironcoach-backend",
        "gemini_model": os.environ.get("GEMINI_MODEL", "gemini-4-hydrogen"),
        "vertex_configured": gemini_client.is_configured(),
        "demo_mode_allowed": _allow_demo_mode(),
        "foods_loaded": len(food_db.foods),
    }


@app.get("/api/foods")
def list_foods() -> dict[str, Any]:
    return {"foods": food_db.foods}


@app.get("/api/demo-presets")
def get_demo_presets() -> dict[str, Any]:
    """Escenarios de la demo del hackathon (doc 07) para pruebas sin cámara física."""
    return {
        "meal_presets": [
            {
                "id": "almuerzo_higado",
                "label": "Almuerzo: Hígado + Arroz + Naranja",
                "meal_type": "almuerzo",
                "meal_time": "12:30",
                "foods": [
                    {"food_id": "higado_pollo", "name": "Hígado de pollo", "quantity_grams": 100, "confidence": 0.95, "category": "carne"},
                    {"food_id": "arroz_blanco", "name": "Arroz blanco", "quantity_grams": 150, "confidence": 0.89, "category": "cereal"},
                    {"food_id": "jugo_naranja", "name": "Naranja, jugo", "quantity_ml": 200, "confidence": 0.92, "category": "fruta"},
                ],
            },
            {
                "id": "snack_yogurt",
                "label": "Snack 2:00 pm: Yogurt + Galletas (Conflicto)",
                "meal_type": "snack",
                "meal_time": "14:00",
                "foods": [
                    {"food_id": "yogurt", "name": "Yogurt natural", "quantity_ml": 200, "confidence": 0.94, "category": "lacteo"},
                    {"food_id": "galletas", "name": "Galletas", "quantity_grams": 50, "confidence": 0.88, "category": "cereal"},
                ],
            },
            {
                "id": "cena_lentejas",
                "label": "Cena: Lentejas + Tomate + Limonada",
                "meal_type": "cena",
                "meal_time": "19:00",
                "foods": [
                    {"food_id": "lentejas", "name": "Lentejas", "quantity_grams": 150, "confidence": 0.93, "category": "menestra"},
                    {"food_id": "tomate", "name": "Tomate picado", "quantity_grams": 50, "confidence": 0.90, "category": "vegetal"},
                    {"food_id": "limon", "name": "Limón, jugo", "quantity_ml": 100, "confidence": 0.91, "category": "fruta"},
                ],
            },
        ],
        "fridge_preset": [
            {"food_id": "higado_pollo", "name": "Hígado de pollo", "quantity": 200, "unit": "g", "category": "carne", "confidence": 0.95, "isInhibitor": False},
            {"food_id": "sangrecita", "name": "Sangre de pollo cocida", "quantity": 150, "unit": "g", "category": "carne", "confidence": 0.93, "isInhibitor": False},
            {"food_id": "lentejas", "name": "Lentejas", "quantity": 500, "unit": "g", "category": "menestra", "confidence": 0.92, "isInhibitor": False},
            {"food_id": "naranja", "name": "Naranja, fruta", "quantity": 360, "unit": "g", "category": "fruta", "confidence": 0.94, "isInhibitor": False},
            {"food_id": "arroz_blanco", "name": "Arroz blanco", "quantity": 500, "unit": "g", "category": "cereal", "confidence": 0.96, "isInhibitor": False},
            {"food_id": "leche", "name": "Leche entera", "quantity": 1000, "unit": "ml", "category": "lacteo", "confidence": 0.95, "isInhibitor": True},
        ],
    }


@app.post("/api/analyze-food")
async def analyze_food(
    image: UploadFile = File(...),
    edad_meses: int = Form(18),
    meal_type: str = Form("almuerzo"),
    meal_time: Optional[str] = Form(None),
    scan_mode: str = Form("meal"),
    uid: str = Depends(verify_current_user),
) -> dict[str, Any]:
    """Recibe fotografía, la respalda en Cloud Storage y extrae JSON con Gemini Vision."""
    image_bytes = await image.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="La imagen enviada está vacía.")

    folder = "fridge" if scan_mode == "fridge" else "meals"
    gcs_path = _upload_image_to_gcs(
        image_bytes,
        image.content_type or "image/jpeg",
        folder=folder,
        uid=uid,
    )

    try:
        detection = gemini_client.analyze_food_image(
            image_bytes=image_bytes,
            mime_type=image.content_type or "image/jpeg",
            edad_meses=edad_meses,
            scan_mode="fridge" if scan_mode == "fridge" else "meal",
        )
        detected_foods = [f.model_dump() for f in detection.foods]
        detected_meal_type = detection.meal_type or meal_type
        source = "vertex_ai_gemini"
    except GeminiNotConfiguredError:
        if not _allow_demo_mode():
            raise HTTPException(
                status_code=503,
                detail="Vertex AI / Gemini no está configurado en el servidor.",
            )
        # Respaldo determinístico de demo si aún no se configuran credenciales GCP
        presets = get_demo_presets()
        if scan_mode == "fridge":
            detected_foods = presets["fridge_preset"]
            detected_meal_type = "almuerzo"
        else:
            detected_foods = presets["meal_presets"][0]["foods"]
            detected_meal_type = meal_type or "almuerzo"
        source = "demo_fallback"
    except Exception as exc:
        logger.exception("Error analizando imagen con Gemini")
        raise HTTPException(status_code=502, detail=f"Error al analizar la imagen con Gemini: {exc}")

    return {
        "source": source,
        "meal_type": detected_meal_type,
        "meal_time": meal_time or datetime.now().strftime("%H:%M"),
        "image_gcs_path": gcs_path,
        "detected_foods": detected_foods,
    }


@app.post("/api/calculate-iron")
def calculate_iron(
    payload: CalculateIronRequest,
    uid: str = Depends(verify_current_user),
) -> dict[str, Any]:
    """Calcula hierro absorbible, score y conflictos de horario de forma determinística."""
    meal_id = f"meal_{uuid.uuid4().hex[:10]}"
    ts = _build_meal_timestamp(payload.meal_time, payload.timestamp)
    foods_dicts = [f.model_dump() for f in payload.foods]

    analysis = nutrition_calc.analyze_meal(
        {"foods": foods_dicts},
        age_months=payload.edad_meses,
    )

    existing_meals = _load_user_meals(uid)
    meal_record = {
        "meal_id": meal_id,
        "timestamp": ts,
        "meal_time": payload.meal_time or ts[11:16],
        "meal_type": payload.meal_type,
        "foods": foods_dicts,
        "analysis": analysis,
        "score": analysis["score"],
        "recommendations": analysis["recommendations"],
        "image_gcs_path": payload.image_gcs_path,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }

    all_meals = [*existing_meals, meal_record]
    conflicts = detect_conflicts(all_meals, nutrition_calc)
    meal_record["conflicts"] = conflicts

    if payload.save:
        _save_user_meal(uid, meal_record)

    total_absorbable_day = round(
        sum(float(m.get("analysis", {}).get("iron_absorbable_mg", 0)) for m in all_meals),
        2,
    )
    target = get_daily_iron_target(payload.edad_meses)["iron_absorbable_target_mg"]

    return {
        **meal_record,
        "daily_summary": {
            "iron_absorbable_mg": total_absorbable_day,
            "daily_target_mg": target,
            "coverage_pct": round((total_absorbable_day / target) * 100, 1) if target > 0 else 0,
            "meals_count": len(all_meals),
        },
    }


@app.get("/api/meals")
def list_meals(
    edad_meses: int = Query(18, ge=6, le=60),
    uid: str = Depends(verify_current_user),
) -> dict[str, Any]:
    meals = _load_user_meals(uid)
    conflicts = detect_conflicts(meals, nutrition_calc)
    total_absorbable = round(
        sum(float(m.get("analysis", {}).get("iron_absorbable_mg", 0)) for m in meals),
        2,
    )
    target = get_daily_iron_target(edad_meses)["iron_absorbable_target_mg"]
    return {
        "meals": meals,
        "conflicts": conflicts,
        "daily_summary": {
            "iron_absorbable_mg": total_absorbable,
            "daily_target_mg": target,
            "coverage_pct": round((total_absorbable / target) * 100, 1) if target > 0 else 0,
        },
    }


@app.delete("/api/meals/{meal_id}")
def delete_meal(
    meal_id: str,
    uid: str = Depends(verify_current_user),
) -> dict[str, Any]:
    db = _get_firestore_client()
    if db is not None and uid != "demo_user":
        db.collection("users").document(uid).collection("meals").document(meal_id).delete()
    else:
        store = _get_user_store(uid)
        store["meals"] = [m for m in store["meals"] if m.get("meal_id") != meal_id]
    return {"deleted": meal_id}


@app.get("/api/inventory")
def get_inventory(uid: str = Depends(verify_current_user)) -> dict[str, Any]:
    db = _get_firestore_client()
    if db is not None and uid != "demo_user":
        docs = db.collection("users").document(uid).collection("inventory").stream()
        items = [{"id": d.id, **d.to_dict()} for d in docs]
        return {"items": items}
    return {"items": _get_user_store(uid)["inventory"]}


@app.post("/api/inventory")
def sync_inventory(
    payload: InventorySyncRequest,
    uid: str = Depends(verify_current_user),
) -> dict[str, Any]:
    db = _get_firestore_client()
    if db is not None and uid != "demo_user":
        col = db.collection("users").document(uid).collection("inventory")
        for existing in col.stream():
            existing.reference.delete()
        for item in payload.items:
            col.document().set(item)
    else:
        _get_user_store(uid)["inventory"] = payload.items
    return {"count": len(payload.items), "items": payload.items}


class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500, description="Pregunta nutricional en español.")


@app.post("/api/ask")
def ask_tpca(
    payload: AskRequest,
    uid: str = Depends(verify_current_user),
) -> dict[str, Any]:
    """Responde preguntas nutricionales usando RAG sobre TPCA 2025 + Gemini."""
    result = tpca_retriever.ask(payload.question)
    return result


@app.get("/api/recommendations")
def get_recommendations(
    edad_meses: int = Query(18, ge=6, le=60),
    appliances: Optional[str] = Query(default=None),
    inventory: Optional[str] = Query(default=None),
    consumed_mg: Optional[float] = Query(default=None),
    budget_soles: Optional[float] = Query(default=None),
    uid: str = Depends(verify_current_user),
) -> dict[str, Any]:
    meals = _load_user_meals(uid)
    consumed = (
        consumed_mg
        if consumed_mg is not None
        else sum(float(m.get("analysis", {}).get("iron_absorbable_mg", 0)) for m in meals)
    )
    app_list = [a.strip() for a in appliances.split(",") if a.strip()] if appliances else None
    inv_list = (
        [i.strip() for i in inventory.split(",") if i.strip()]
        if inventory
        else [i.get("name", "") for i in _get_user_store(uid)["inventory"]]
    )

    return recommend_recipes(
        calculator=nutrition_calc,
        age_months=edad_meses,
        appliances=app_list,
        inventory_names=inv_list,
        consumed_absorbable_mg=consumed,
        budget_soles=budget_soles,
    )

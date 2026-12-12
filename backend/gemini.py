"""Cliente multimodal de Vertex AI (Gemini) para IronCoach.

Actúa exclusivamente como sensor estructurado (imagen -> JSON tipado)
usando el SDK oficial `google-genai` y generate_content (API estándar).
"""

from __future__ import annotations

import json
import os
from typing import Literal, Optional

from google.auth.exceptions import DefaultCredentialsError
from pydantic import BaseModel, Field

from nutrition import FoodDatabase

DEFAULT_MODEL = "gemini-2.0-flash-001"


class DetectedFood(BaseModel):
    name: str = Field(description="Nombre del alimento en español (contexto peruano).")
    quantity_grams: Optional[float] = Field(
        default=None, description="Gramos estimados si es sólido."
    )
    quantity_ml: Optional[float] = Field(
        default=None, description="Mililitros estimados si es líquido."
    )
    confidence: float = Field(
        ge=0.0, le=1.0, description="Nivel de confianza en la detección (0 a 1)."
    )
    category: Literal[
        "carne",
        "menestra",
        "vegetal",
        "fruta",
        "cereal",
        "lacteo",
        "bebida",
        "otro",
    ] = "otro"


class MealDetectionResult(BaseModel):
    foods: list[DetectedFood]
    meal_type: Literal["desayuno", "almuerzo", "cena", "snack"] = "almuerzo"
    contains_iron_rich: bool = False


class GeminiNotConfiguredError(RuntimeError):
    """Se lanza cuando ni Vertex AI ADC ni GEMINI_API_KEY están disponibles."""


class GeminiClient:
    """Sensor visual sin estado basado en `google-genai` generate_content."""

    def __init__(self, food_db: Optional[FoodDatabase] = None) -> None:
        self.db = food_db or FoodDatabase()
        self._client = None

    def is_configured(self) -> bool:
        use_vertex = os.environ.get("GEMINI_USE_VERTEXAI", "true").lower() == "true"
        if use_vertex:
            return bool(os.environ.get("GOOGLE_CLOUD_PROJECT"))
        return bool(os.environ.get("GEMINI_API_KEY"))

    def _get_client(self):
        if self._client is not None:
            return self._client

        from google import genai

        use_vertex = os.environ.get("GEMINI_USE_VERTEXAI", "true").lower() == "true"
        if use_vertex:
            project_id = os.environ.get("GOOGLE_CLOUD_PROJECT")
            if not project_id:
                raise GeminiNotConfiguredError(
                    "Falta GOOGLE_CLOUD_PROJECT para inicializar Vertex AI."
                )
            location = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")
            self._client = genai.Client(
                vertexai=True,
                project=project_id,
                location=location,
            )
            return self._client

        api_key = os.environ.get("GEMINI_API_KEY", "").strip()
        if not api_key:
            raise GeminiNotConfiguredError(
                "Falta GEMINI_API_KEY o habilita GEMINI_USE_VERTEXAI=true con ADC."
            )
        self._client = genai.Client(api_key=api_key)
        return self._client

    def analyze_food_image(
        self,
        image_bytes: bytes,
        mime_type: str = "image/jpeg",
        edad_meses: int = 18,
        scan_mode: Literal["meal", "fridge"] = "meal",
    ) -> MealDetectionResult:
        """Envía bytes de imagen a Gemini y retorna alimentos estructurados y normalizados."""
        from google.genai import types

        client = self._get_client()
        model = os.environ.get("GEMINI_MODEL", DEFAULT_MODEL)

        if scan_mode == "fridge":
            user_text = (
                "Analiza esta fotografía de un refrigerador o despensa en Perú e "
                "identifica los ingredientes útiles para comidas de un niño de "
                f"{edad_meses} meses, estimando cantidad en gramos o mililitros. "
                "Responde SOLO con JSON válido según el esquema indicado."
            )
        else:
            user_text = (
                f"Analiza este plato para un niño peruano de {edad_meses} meses "
                "e identifica cada alimento visible con su cantidad estimada en gramos o mililitros. "
                "Responde SOLO con JSON válido según el esquema indicado."
            )

        system_instruction = (
            "Eres un sensor especializado en identificar alimentos peruanos en fotografías "
            "de platos o despensas (ej. sangrecita, hígado de pollo, bofe, lentejas, "
            "camu camu, arroz, jugo de naranja, yogurt, leche). "
            "Estima porciones visuales en gramos o mililitros. "
            "NO realices cálculos nutricionales; devuelve únicamente JSON válido."
        )

        schema = MealDetectionResult.model_json_schema()

        try:
            response = client.models.generate_content(
                model=model,
                contents=[
                    types.Content(
                        role="user",
                        parts=[
                            types.Part.from_text(text=user_text),
                            types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                        ],
                    )
                ],
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.2,
                    response_mime_type="application/json",
                    response_schema=schema,
                ),
            )
        except DefaultCredentialsError as exc:
            api_key = os.environ.get("GEMINI_API_KEY", "").strip()
            if api_key:
                from google import genai as _genai

                fallback_client = _genai.Client(api_key=api_key)
                response = fallback_client.models.generate_content(
                    model=model,
                    contents=[
                        types.Content(
                            role="user",
                            parts=[
                                types.Part.from_text(text=user_text),
                                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                            ],
                        )
                    ],
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        temperature=0.2,
                        response_mime_type="application/json",
                        response_schema=schema,
                    ),
                )
            else:
                raise GeminiNotConfiguredError(str(exc)) from exc

        raw = response.text or "{}"
        result = MealDetectionResult.model_validate_json(raw)

        filtered: list[DetectedFood] = []
        for food in result.foods:
            if food.confidence < 0.6:
                continue
            food.name = self.db.canonical_name(food.name)
            filtered.append(food)

        result.foods = filtered
        return result

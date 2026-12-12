"""RAG sobre Tablas Peruanas de Composición de Alimentos (TPCA 2025).

Flujo:
  build_index.py  →  Firestore collection "tpca_chunks"  →  find_nearest()  →  Gemini
"""

from __future__ import annotations

import logging
import os
from typing import Optional

logger = logging.getLogger("ironcoach.rag")

# Columnas del PDF (índice → nombre semántico)
_COL_NAMES = [
    "grupo", "numero", "nombre",
    "energia_kcal", "energia_kj", "agua_g", "proteinas_g",
    "grasa_total_g", "carbohidratos_totales_g", "carbohidratos_disponibles_g",
    "fibra_dietaria_g", "cenizas_g", "calcio_mg", "fosforo_mg",
    "zinc_mg", "hierro_mg", "sodio_mg", "potasio_mg",
    "betacaroteno_mcg", "vitamina_a_mcg", "tiamina_mg",
    "riboflavina_mg", "niacina_mg", "vitamina_c_mg", "acido_folico_mcg",
]

FIRESTORE_COLLECTION = "tpca_chunks"
EMBEDDING_MODEL = "text-embedding-004"
TOP_K = 5


def _val(v: str) -> str:
    """Convierte '•' (dato no disponible en TPCA) a cadena vacía."""
    return "" if v in ("•", "", None) else v


def row_to_text(row: list) -> str:
    """Convierte una fila del PDF en texto legible para embedding."""
    cols = [str(c or "").strip() for c in row]
    nombre = cols[2] if len(cols) > 2 else "desconocido"
    grupo = cols[0] if cols[0] else ""
    num = cols[1] if cols[1] else ""

    campos = [
        ("energía", _val(cols[3]) + " kcal" if len(cols) > 3 else ""),
        ("proteínas", _val(cols[6]) + " g" if len(cols) > 6 else ""),
        ("grasa total", _val(cols[7]) + " g" if len(cols) > 7 else ""),
        ("carbohidratos totales", _val(cols[8]) + " g" if len(cols) > 8 else ""),
        ("fibra dietaria", _val(cols[10]) + " g" if len(cols) > 10 else ""),
        ("calcio", _val(cols[12]) + " mg" if len(cols) > 12 else ""),
        ("fósforo", _val(cols[13]) + " mg" if len(cols) > 13 else ""),
        ("zinc", _val(cols[14]) + " mg" if len(cols) > 14 else ""),
        ("hierro", _val(cols[15]) + " mg" if len(cols) > 15 else ""),
        ("sodio", _val(cols[16]) + " mg" if len(cols) > 16 else ""),
        ("vitamina A", _val(cols[19]) + " mcg" if len(cols) > 19 else ""),
        ("vitamina C", _val(cols[23]) + " mg" if len(cols) > 23 else ""),
    ]

    detalle = ", ".join(f"{k}: {v}" for k, v in campos if v and not v.startswith(" "))
    codigo = f"(Código {grupo}-{num})" if grupo and num else ""
    return (
        f"{nombre} {codigo}: Por 100 g de alimento contiene {detalle}. "
        f"Fuente: Tablas Peruanas de Composición de Alimentos TPCA 2025, INS."
    )


def extract_food_rows(pdf_path: str) -> list[dict]:
    """Extrae todas las filas de alimentos del PDF TPCA."""
    import pdfplumber

    rows = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            tables = page.extract_tables()
            if not tables:
                continue
            for table in tables:
                for row in table:
                    cols = [str(c or "").strip() for c in row]
                    # Fila válida: tiene código de letra y nombre de alimento
                    if (
                        len(cols) >= 16
                        and cols[0]
                        and len(cols[0]) == 1
                        and cols[0].isalpha()
                        and cols[2]
                        and len(cols[2]) > 3
                        and cols[1].isdigit()
                    ):
                        rows.append(
                            {
                                "text": row_to_text(row),
                                "nombre": cols[2],
                                "grupo": cols[0],
                                "hierro_mg": cols[15] if len(cols) > 15 and cols[15] not in ("•", "") else None,
                                "proteinas_g": cols[6] if len(cols) > 6 and cols[6] not in ("•", "") else None,
                                "vitamina_c_mg": cols[23] if len(cols) > 23 and cols[23] not in ("•", "") else None,
                                "calcio_mg": cols[12] if len(cols) > 12 and cols[12] not in ("•", "") else None,
                                "source": "TPCA-2025",
                            }
                        )
    logger.info("TPCA: %d filas de alimentos extraídas", len(rows))
    return rows


def embed_texts(texts: list[str], api_key: Optional[str] = None) -> list[list[float]]:
    """Genera embeddings con Gemini text-embedding-004."""
    from google import genai
    from google.genai import types as gtypes

    key = api_key or os.environ.get("GEMINI_API_KEY", "").strip()
    use_vertex = os.environ.get("GEMINI_USE_VERTEXAI", "true").lower() == "true"

    http_opts = {"api_version": "v1beta"}
    if use_vertex:
        project = os.environ.get("GOOGLE_CLOUD_PROJECT")
        location = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")
        client = genai.Client(vertexai=True, project=project, location=location)
    else:
        client = genai.Client(api_key=key, http_options=http_opts)

    import time

    embeddings = []
    batch_size = 20
    for i in range(0, len(texts), batch_size):
        batch = texts[i : i + batch_size]
        for attempt in range(5):
            try:
                resp = client.models.embed_content(
                    model=EMBEDDING_MODEL,
                    contents=batch,
                    config=gtypes.EmbedContentConfig(task_type="RETRIEVAL_DOCUMENT"),
                )
                embeddings.extend([e.values for e in resp.embeddings])
                logger.info("Embebidos %d/%d chunks", min(i + batch_size, len(texts)), len(texts))
                time.sleep(2)
                break
            except Exception as exc:
                if "429" in str(exc) or "RESOURCE_EXHAUSTED" in str(exc):
                    wait = 60 * (attempt + 1)
                    logger.warning("Rate limit — esperando %ds (intento %d/5)…", wait, attempt + 1)
                    time.sleep(wait)
                else:
                    raise

    return embeddings


class TPCARetriever:
    """Consulta semántica contra Firestore vector index."""

    def __init__(self) -> None:
        self._db = None
        self._gemini = None

    def _get_db(self):
        if self._db is None:
            from google.cloud import firestore
            project = os.environ.get("GOOGLE_CLOUD_PROJECT") or os.environ.get("FIREBASE_PROJECT_ID")
            self._db = firestore.Client(project=project)
        return self._db

    def _get_embed_client(self):
        """Cliente para embeddings: siempre Vertex AI (soporta text-embedding-004)."""
        if not hasattr(self, "_embed_cli") or self._embed_cli is None:
            from google import genai
            project = os.environ.get("GOOGLE_CLOUD_PROJECT")
            location = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")
            self._embed_cli = genai.Client(vertexai=True, project=project, location=location)
        return self._embed_cli

    def _get_gemini(self):
        """Cliente para generación: AI Studio key si existe, si no Vertex AI."""
        if self._gemini is None:
            from google import genai
            api_key = os.environ.get("GEMINI_API_KEY", "").strip()
            use_vertex = os.environ.get("GEMINI_USE_VERTEXAI", "true").lower() == "true"
            if api_key and not use_vertex:
                self._gemini = genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})
            else:
                project = os.environ.get("GOOGLE_CLOUD_PROJECT")
                location = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")
                self._gemini = genai.Client(vertexai=True, project=project, location=location)
        return self._gemini

    def _embed_query(self, question: str) -> list[float]:
        from google.genai import types as gtypes
        client = self._get_embed_client()
        resp = client.models.embed_content(
            model=EMBEDDING_MODEL,
            contents=[question],
            config=gtypes.EmbedContentConfig(task_type="RETRIEVAL_QUERY"),
        )
        return resp.embeddings[0].values

    def retrieve(self, question: str, top_k: int = TOP_K) -> list[dict]:
        """Retorna los top_k chunks más relevantes de Firestore."""
        from google.cloud.firestore_v1.vector import Vector
        from google.cloud.firestore_v1.base_vector_query import DistanceMeasure

        query_vec = self._embed_query(question)
        db = self._get_db()
        col = db.collection(FIRESTORE_COLLECTION)

        results = col.find_nearest(
            vector_field="embedding",
            query_vector=Vector(query_vec),
            distance_measure=DistanceMeasure.COSINE,
            limit=top_k,
        ).get()

        return [{"text": doc.get("text"), "nombre": doc.get("nombre"), "id": doc.id} for doc in results]

    def ask(self, question: str) -> dict:
        """Responde una pregunta nutricional usando RAG sobre TPCA 2025."""
        import os as _os
        from google.genai import types as gtypes

        try:
            chunks = self.retrieve(question)
        except Exception as exc:
            logger.warning("Error recuperando chunks de Firestore: %s", exc)
            return {
                "answer": "No pude consultar la base de datos TPCA en este momento.",
                "sources": [],
                "error": str(exc),
            }

        context = "\n\n".join(c["text"] for c in chunks if c.get("text"))
        use_vertex = _os.environ.get("GEMINI_USE_VERTEXAI", "true").lower() == "true"
        default_model = "gemini-2.5-flash" if use_vertex else "gemini-2.0-flash-001"
        raw_model = _os.environ.get("GEMINI_MODEL", default_model)
        # Vertex AI no acepta el sufijo -001
        model = raw_model.replace("-001", "") if use_vertex and raw_model.endswith("-001") else raw_model
        client = self._get_gemini()

        system = (
            "Eres una nutricionista especializada en anemia infantil en el Perú. "
            "Responde de forma clara, breve y en español para madres y cuidadoras. "
            "Usa SOLO la información de las Tablas Peruanas de Composición de Alimentos (TPCA 2025) "
            "que se te proporciona como contexto. Si la información no está en el contexto, dilo. "
            "Cuando menciones cantidades de hierro, incluye siempre la unidad (mg por 100 g)."
        )

        prompt = (
            f"Contexto TPCA 2025:\n{context}\n\n"
            f"Pregunta: {question}"
        )

        resp = client.models.generate_content(
            model=model,
            contents=[prompt],
            config=gtypes.GenerateContentConfig(
                system_instruction=system,
                temperature=0.3,
                max_output_tokens=512,
            ),
        )

        return {
            "answer": resp.text,
            "sources": [c["nombre"] for c in chunks if c.get("nombre")],
            "chunks_used": len(chunks),
        }

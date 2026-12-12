# Integración con Gemini API

## Objetivo

Usar Gemini Vision como **sensor inteligente** para convertir fotos de alimentos en datos estructurados, NO para hacer cálculos nutricionales.

## Principio Arquitectónico

```
Foto → [Gemini Vision] → Datos estructurados → [Motor Nutricional] → Recomendaciones
         (Probabilístico)                        (Determinístico)
```

## Configuración de Vertex AI para Gemini

Usamos Vertex AI en lugar de la Gemini Developer API. La ventaja principal: **no se necesita API key**. La Service Account de Cloud Run tiene el rol `roles/aiplatform.user` y se autentica automáticamente vía ADC.

### 1. Instalación de SDK

```bash
# Python — SDK oficial moderno (NO usar google-generativeai, está deprecado)
pip install google-genai>=3.8.0

# Node.js / TypeScript — SDK oficial moderno (NO usar @google/generative-ai, está deprecado)
npm install @google/genai
```

### 2. Configuración Inicial con Vertex AI

```python
# backend/gemini_client.py

import os
import base64
from pathlib import Path
from typing import Optional
from google import genai
from pydantic import BaseModel, Field

PROJECT_ID = os.environ["GOOGLE_CLOUD_PROJECT"]
LOCATION   = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")

# En Cloud Run usa ADC (SA adjunta). En local: gcloud auth application-default login
client = genai.Client(vertexai=True, project=PROJECT_ID, location=LOCATION)
```

## Prompt Engineering

### Prompt de Sistema (System Instruction)

```python
SYSTEM_INSTRUCTION = """
Eres un asistente especializado en identificar alimentos peruanos en fotografías.

Tu tarea es:
1. Identificar TODOS los alimentos visibles en la imagen
2. Estimar la cantidad en gramos o mililitros
3. Usar nombres de alimentos comunes en Perú
4. Devolver SOLO JSON válido, sin explicaciones adicionales

IMPORTANTE:
- Si no estás seguro de un alimento, incluye "unknown" como nombre
- Las cantidades son estimaciones visuales
- Prioriza alimentos de la Tabla Peruana de Composición de Alimentos
- NO hagas cálculos nutricionales, solo identifica alimentos

Formato de salida esperado:
{
  "foods": [
    {
      "name": "Nombre del alimento",
      "quantity_grams": 100,
      "quantity_ml": null,
      "confidence": 0.95,
      "notes": "Observaciones opcionales"
    }
  ],
  "meal_type": "desayuno|almuerzo|cena|snack",
  "contains_beverages": true
}
"""
```

### Prompt de Usuario (User Prompt)

```python
USER_PROMPT_TEMPLATE = """
Analiza esta fotografía e identifica todos los alimentos presentes.

Contexto:
- Esta comida es para un niño peruano de {edad_meses} meses
- Estamos midiendo el contenido de hierro de la dieta
- Los alimentos más importantes para nosotros son: carnes, menestras, verduras, frutas

Por favor identifica:
1. Cada alimento visible
2. Cantidad estimada (en gramos o ml)
3. Tu nivel de confianza en la identificación

Responde SOLO con el JSON solicitado, sin texto adicional.
"""
```

## Function Calling (Respuestas Estructuradas)

### Definición del Schema

```python
# Schema para function calling
food_detection_schema = {
    "type": "object",
    "properties": {
        "foods": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {
                        "type": "string",
                        "description": "Nombre del alimento en español"
                    },
                    "quantity_grams": {
                        "type": "number",
                        "description": "Cantidad en gramos (null si es líquido)"
                    },
                    "quantity_ml": {
                        "type": "number",
                        "description": "Cantidad en mililitros (null si es sólido)"
                    },
                    "confidence": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 1,
                        "description": "Nivel de confianza en la detección"
                    },
                    "category": {
                        "type": "string",
                        "enum": ["carne", "menestra", "vegetal", "fruta", "cereal", "lacteo", "bebida", "otro"]
                    }
                },
                "required": ["name", "confidence", "category"]
            }
        },
        "meal_type": {
            "type": "string",
            "enum": ["desayuno", "almuerzo", "cena", "snack"],
            "description": "Tipo de comida detectada"
        },
        "contains_iron_rich": {
            "type": "boolean",
            "description": "Si contiene alimentos ricos en hierro"
        }
    },
    "required": ["foods", "meal_type"]
}
```

## Implementación Completa

```python
# backend/gemini_client.py

import os
import base64
from pathlib import Path
from typing import Optional
from google import genai
from pydantic import BaseModel, Field

PROJECT_ID = os.environ["GOOGLE_CLOUD_PROJECT"]
LOCATION   = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")

# ADC automático: SA de Cloud Run en prod, gcloud ADC en local
_client = genai.Client(vertexai=True, project=PROJECT_ID, location=LOCATION)
MODEL = "gemini-4-hydrogen"


class DetectedFood(BaseModel):
    name: str = Field(description="Nombre del alimento en español (contexto peruano).")
    quantity_grams: Optional[float] = Field(default=None)
    quantity_ml: Optional[float] = Field(default=None)
    confidence: float = Field(ge=0.0, le=1.0)
    category: str  # "carne"|"menestra"|"vegetal"|"fruta"|"cereal"|"lacteo"|"bebida"|"otro"


class MealDetectionResult(BaseModel):
    foods: list[DetectedFood]
    meal_type: str   # "desayuno"|"almuerzo"|"cena"|"snack"
    contains_iron_rich: bool


class GeminiClient:
    """Sin estado — el cliente global se reutiliza entre requests."""

    def __init__(self):
        pass  # client y model son module-level (reutilizan conexión HTTP)
    
    def analyze_food_image(
        self,
        image_path: str,
        edad_meses: int = 18,
    ) -> MealDetectionResult:
        """
        Analiza imagen de comida y retorna alimentos detectados.
        image_path puede ser una ruta local o una gs:// URI de Cloud Storage.
        """
        image_bytes = Path(image_path).read_bytes()
        image_b64 = base64.b64encode(image_bytes).decode("utf-8")

        interaction = _client.interactions.create(
            model=MODEL,
            system_instruction=(
                "Identifica alimentos peruanos visibles en fotografías de platos o despensas. "
                "Estima porciones visuales en gramos o mililitros. "
                "NO realices cálculos nutricionales; actúa únicamente como sensor estructurado."
            ),
            input=[
                {
                    "type": "text",
                    "text": (
                        f"Analiza este plato para un niño de {edad_meses} meses "
                        "e identifica cada alimento visible con su cantidad estimada."
                    ),
                },
                {"type": "image", "data": image_b64, "mime_type": "image/jpeg"},
            ],
            generation_config={"temperature": 0.2},
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": MealDetectionResult.model_json_schema(),
            },
            store=False,
        )
        result = MealDetectionResult.model_validate_json(interaction.output_text)
        result.foods = [f for f in result.foods if f.confidence >= 0.6]
        for food in result.foods:
            food.name = self._normalize_food_name(food.name)
        return result
    
    def _normalize_food_name(self, name: str) -> str:
        """Normaliza nombres de alimentos a formato estándar"""
        # Mapeo de nombres comunes a nombres de la Tabla Peruana
        mapping = {
            "higado": "Hígado de pollo",
            "higado de pollo": "Hígado de pollo",
            "higado de res": "Hígado de res",
            "sangrecita": "Sangre de pollo cocida",
            "sangre": "Sangre de pollo cocida",
            "lentejas": "Lentejas",
            "frijoles": "Frijol canario",
            "arroz": "Arroz blanco",
            "pollo": "Pollo, carne",
            "carne": "Carne de res, molida",
            "jugo de naranja": "Naranja, jugo",
            "naranja": "Naranja, fruta",
            # Agregar más mapeos según sea necesario
        }
        
        name_lower = name.lower().strip()
        return mapping.get(name_lower, name)
    
```

## Endpoint de API

```python
# backend/main.py (FastAPI)

import os
import uuid
from datetime import datetime, timezone
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from google.cloud import storage as gcs

from gemini_client import GeminiClient
from nutrition_engine.calculator import NutritionCalculator

app = FastAPI()
gemini_client     = GeminiClient()
nutrition_calc    = NutritionCalculator()
GCS_BUCKET        = os.environ["GCS_BUCKET_NAME"]
storage_client    = gcs.Client()


@app.post("/api/analyze-food")
async def analyze_food(
    image: UploadFile = File(...),
    edad_meses: int   = Form(18),
):
    """Recibe imagen, la guarda en Cloud Storage, analiza con Vertex AI y calcula nutrición."""
    # 1. Subir imagen a Cloud Storage (Cloud Run es stateless)
    blob_name  = f"uploads/{uuid.uuid4()}.jpg"
    bucket     = storage_client.bucket(GCS_BUCKET)
    blob       = bucket.blob(blob_name)
    blob.upload_from_file(image.file, content_type=image.content_type)

    local_tmp = f"/tmp/{uuid.uuid4()}.jpg"
    blob.download_to_filename(local_tmp)

    try:
        # 2. Vertex AI (Gemini) identifica alimentos
        gemini_result = gemini_client.analyze_food_image(local_tmp, edad_meses)

        # 3. Motor nutricional calcula hierro absorbible (determinístico)
        nutrition_result = nutrition_calc.analyze_meal(gemini_result.model_dump())

        return {
            "detected_foods": [f.model_dump() for f in gemini_result.foods],
            "meal_type":       gemini_result.meal_type,
            "nutrition":       nutrition_result,
            "image_gcs_path":  f"gs://{GCS_BUCKET}/{blob_name}",
            "timestamp":       datetime.now(timezone.utc).isoformat(),
        }
    finally:
        import os as _os
        _os.unlink(local_tmp)


@app.get("/health")
def health():
    return {"status": "healthy"}
```

## Manejo de Errores

```python
# backend/exceptions.py

class GeminiError(Exception):
    """Error base para Gemini"""
    pass

class ImageProcessingError(GeminiError):
    """Error procesando imagen"""
    pass

class APIKeyError(GeminiError):
    """Error con API key"""
    pass

class RateLimitError(GeminiError):
    """Rate limit excedido"""
    pass

# En gemini_client.py
def analyze_food_image(self, image_path: str, edad_meses: int = 18) -> Dict:
    try:
        # ... código existente ...
    except genai.types.BlockedPromptException:
        raise ImageProcessingError("Contenido bloqueado por seguridad")
    except genai.types.StopCandidateException:
        raise ImageProcessingError("Respuesta incompleta de Gemini")
    except Exception as e:
        if "API key" in str(e):
            raise APIKeyError(f"Error de autenticación: {e}")
        elif "quota" in str(e).lower():
            raise RateLimitError(f"Límite de API excedido: {e}")
        else:
            raise GeminiError(f"Error inesperado: {e}")
```

## Testing

```python
# tests/test_gemini_client.py

import pytest
from gemini_client import GeminiClient
import os

@pytest.fixture
def client():
    return GeminiClient()

def test_analyze_simple_food(client):
    """Test con imagen simple de hígado"""
    result = client.analyze_food_image("tests/fixtures/higado.jpg")
    
    assert len(result["foods"]) > 0
    assert any("hígado" in food["name"].lower() for food in result["foods"])
    assert result["contains_iron_rich"] == True

def test_analyze_complex_meal(client):
    """Test con comida completa"""
    result = client.analyze_food_image("tests/fixtures/almuerzo_completo.jpg")
    
    assert len(result["foods"]) >= 3
    assert result["meal_type"] in ["almuerzo", "cena"]

def test_low_quality_image(client):
    """Test con imagen borrosa"""
    result = client.analyze_food_image("tests/fixtures/blurry.jpg")
    
    # Debe devolver alimentos pero con baja confianza
    if len(result["foods"]) > 0:
        assert all(food["confidence"] < 0.9 for food in result["foods"])

def test_no_food_image(client):
    """Test con imagen sin comida"""
    result = client.analyze_food_image("tests/fixtures/no_food.jpg")
    
    assert len(result["foods"]) == 0

@pytest.mark.skipif(not os.getenv("INTEGRATION_TESTS"), reason="Skip integration tests")
def test_api_key_invalid():
    """Test con API key inválida"""
    os.environ["GEMINI_API_KEY"] = "invalid_key"
    
    with pytest.raises(Exception):
        client = GeminiClient()
        client.analyze_food_image("tests/fixtures/higado.jpg")
```

## Optimizaciones

### 1. Caché de Resultados

```python
# Cache para evitar re-analizar la misma imagen
from functools import lru_cache
import hashlib

def get_image_hash(image_path: str) -> str:
    """Calcula hash de imagen"""
    with open(image_path, 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()

# En GeminiClient
def analyze_food_image(self, image_path: str, edad_meses: int = 18) -> Dict:
    # Verificar caché
    image_hash = get_image_hash(image_path)
    cached = self._get_from_cache(image_hash)
    if cached:
        return cached
    
    # ... análisis normal ...
    
    # Guardar en caché
    self._save_to_cache(image_hash, result)
    return result
```

### 2. Batch Processing

```python
def analyze_multiple_images(self, image_paths: List[str]) -> List[Dict]:
    """Analiza múltiples imágenes en batch"""
    results = []
    for path in image_paths:
        result = self.analyze_food_image(path)
        results.append(result)
    return results
```

### 3. Retry con Exponential Backoff

```python
import time
from functools import wraps

def retry_with_backoff(max_retries=3, base_delay=1):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(max_retries):
                try:
                    return func(*args, **kwargs)
                except RateLimitError:
                    if attempt == max_retries - 1:
                        raise
                    delay = base_delay * (2 ** attempt)
                    time.sleep(delay)
            return None
        return wrapper
    return decorator

@retry_with_backoff(max_retries=3)
def analyze_food_image(self, image_path: str) -> Dict:
    # ... código existente ...
```

## Límites y Consideraciones

### Rate Limits de Gemini API
- **Free tier:** 15 requests/minuto, 1500 requests/día
- **Paid tier:** 1000 requests/minuto

### Tamaño de Imagen
- **Máximo:** 20MB
- **Recomendado:** < 5MB
- **Resolución óptima:** 1024x1024px

### Latencia Esperada
- **Análisis simple:** 2-4 segundos
- **Análisis complejo:** 4-8 segundos

## Próximos Pasos

- [ ] Implementar fine-tuning con alimentos peruanos
- [ ] Agregar detección de porciones más precisa
- [ ] Integrar con base de datos de alimentos
- [ ] Mejorar normalización de nombres
- [ ] A/B testing de diferentes prompts

# Integración con Gemini API

## Objetivo

Usar Gemini Vision como **sensor inteligente** para convertir fotos de alimentos en datos estructurados, NO para hacer cálculos nutricionales.

## Principio Arquitectónico

```
Foto → [Gemini Vision] → Datos estructurados → [Motor Nutricional] → Recomendaciones
         (Probabilístico)                        (Determinístico)
```

## Configuración de Gemini API

### 1. Obtener API Key

```bash
# Visitar: https://aistudio.google.com/app/apikey
# Copiar la API key y guardarla en variables de entorno
```

### 2. Instalación de SDK

```bash
# Python
pip install google-generativeai

# Node.js
npm install @google/generative-ai
```

### 3. Configuración Inicial

```python
# backend/gemini_client.py

import google.generativeai as genai
import os
from typing import List, Dict
import json

class GeminiClient:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY no configurada")
        
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-1.5-flash')
    
    def analyze_food_image(self, image_path: str) -> Dict:
        """
        Analiza una imagen de comida y devuelve alimentos detectados
        """
        # Implementación a continuación
        pass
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

import google.generativeai as genai
from PIL import Image
import os
import json
from typing import Dict, List

class GeminiClient:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY no encontrada en variables de entorno")
        
        genai.configure(api_key=api_key)
        
        # Configurar modelo con function calling
        self.model = genai.GenerativeModel(
            'gemini-1.5-flash',
            generation_config={
                "temperature": 0.4,  # Más determinista
                "top_p": 0.8,
                "top_k": 32,
                "max_output_tokens": 2048,
            }
        )
    
    def analyze_food_image(
        self, 
        image_path: str, 
        edad_meses: int = 18
    ) -> Dict:
        """
        Analiza imagen de comida y retorna alimentos detectados
        
        Args:
            image_path: Ruta a la imagen
            edad_meses: Edad del niño en meses (para contexto)
        
        Returns:
            Dict con alimentos detectados y metadatos
        """
        try:
            # Cargar imagen
            img = Image.open(image_path)
            
            # Construir prompt
            prompt = self._build_prompt(edad_meses)
            
            # Generar respuesta
            response = self.model.generate_content(
                [prompt, img],
                generation_config={
                    "response_mime_type": "application/json",
                    "response_schema": self._get_schema()
                }
            )
            
            # Parsear respuesta JSON
            result = json.loads(response.text)
            
            # Post-procesamiento
            result = self._post_process(result)
            
            return result
            
        except Exception as e:
            print(f"Error analizando imagen: {e}")
            return self._get_error_response(str(e))
    
    def _build_prompt(self, edad_meses: int) -> str:
        """Construye el prompt personalizado"""
        return f"""
Analiza esta fotografía de comida e identifica todos los alimentos presentes.

CONTEXTO:
- Comida para niño peruano de {edad_meses} meses
- Objetivo: medir hierro en la dieta
- Alimentos prioritarios: carnes, menestras, verduras, frutas cítricas

INSTRUCCIONES:
1. Identifica CADA alimento visible
2. Estima cantidad en gramos (sólidos) o ml (líquidos)
3. Indica tu confianza (0.0 a 1.0)
4. Clasifica por categoría
5. Detecta si hay alimentos ricos en hierro

ALIMENTOS PERUANOS COMUNES:
- Carnes: hígado, sangrecita, pollo, carne molida, bofe
- Menestras: lentejas, frijoles, pallares
- Verduras: espinaca, brócoli, acelga
- Frutas: naranja, camu camu, papaya
- Cereales: arroz, quinoa, kiwicha

Responde SOLO con JSON, sin texto adicional.
"""
    
    def _get_schema(self) -> Dict:
        """Retorna el schema para structured output"""
        return {
            "type": "object",
            "properties": {
                "foods": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string"},
                            "quantity_grams": {"type": ["number", "null"]},
                            "quantity_ml": {"type": ["number", "null"]},
                            "confidence": {"type": "number"},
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
                    "enum": ["desayuno", "almuerzo", "cena", "snack"]
                },
                "contains_iron_rich": {"type": "boolean"}
            },
            "required": ["foods", "meal_type", "contains_iron_rich"]
        }
    
    def _post_process(self, result: Dict) -> Dict:
        """Post-procesa la respuesta de Gemini"""
        # Filtrar alimentos con baja confianza
        result["foods"] = [
            food for food in result["foods"] 
            if food["confidence"] >= 0.6
        ]
        
        # Normalizar nombres de alimentos
        for food in result["foods"]:
            food["name"] = self._normalize_food_name(food["name"])
        
        # Agregar timestamp
        from datetime import datetime
        result["analyzed_at"] = datetime.utcnow().isoformat()
        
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
    
    def _get_error_response(self, error: str) -> Dict:
        """Respuesta de error estructurada"""
        return {
            "foods": [],
            "meal_type": "unknown",
            "contains_iron_rich": False,
            "error": error,
            "analyzed_at": datetime.utcnow().isoformat()
        }
```

## Endpoint de API

```python
# backend/main.py (Flask/FastAPI)

from flask import Flask, request, jsonify
from gemini_client import GeminiClient
from nutrition_engine import NutritionCalculator
import tempfile
import os

app = Flask(__name__)
gemini_client = GeminiClient()
nutrition_calculator = NutritionCalculator()

@app.route('/api/analyze-food', methods=['POST'])
def analyze_food():
    """
    Endpoint principal: recibe imagen, analiza alimentos, calcula nutrición
    """
    try:
        # Validar request
        if 'image' not in request.files:
            return jsonify({"error": "No se recibió imagen"}), 400
        
        image_file = request.files['image']
        edad_meses = request.form.get('edad_meses', 18, type=int)
        
        # Guardar temporalmente la imagen
        with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as tmp:
            image_file.save(tmp.name)
            tmp_path = tmp.name
        
        try:
            # 1. Gemini analiza la imagen
            gemini_result = gemini_client.analyze_food_image(tmp_path, edad_meses)
            
            if gemini_result.get("error"):
                return jsonify(gemini_result), 500
            
            # 2. Motor nutricional calcula hierro
            nutrition_result = nutrition_calculator.analyze_meal(gemini_result)
            
            # 3. Combinar resultados
            response = {
                "detected_foods": gemini_result["foods"],
                "meal_type": gemini_result["meal_type"],
                "nutrition": nutrition_result,
                "timestamp": gemini_result["analyzed_at"]
            }
            
            return jsonify(response), 200
            
        finally:
            # Limpiar archivo temporal
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check"""
    return jsonify({"status": "healthy"}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080)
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

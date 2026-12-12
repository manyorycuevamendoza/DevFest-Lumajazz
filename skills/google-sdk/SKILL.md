---
name: google-sdk
description: >-
  Integra y opera los SDKs oficiales de Google: Google Gen AI SDK (google-genai en Python y @google/genai en TypeScript/Node.js), librerías cliente de Google Cloud (Firestore, Secret Manager, Cloud Storage con Application Default Credentials - ADC) y Google Cloud CLI (gcloud). Úsala cuando el usuario pida escribir código que consuma Gemini API (visión multimodal, salidas estructuradas JSON, function calling, streaming), autenticar servicios con ADC o desplegar/administrar recursos con gcloud.
---

# Skill: SDKs de Google (Google Gen AI SDK, Cloud Client Libraries y `gcloud` CLI)

Guía técnica alineada con la documentación oficial de [Gemini API](https://ai.google.dev/gemini-api/docs), [Google Cloud Client Libraries](https://cloud.google.com/apis/docs/cloud-client-libraries), [Application Default Credentials (ADC)](https://cloud.google.com/docs/authentication/application-default-credentials) y [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs).

---

## 1. Reglas Críticas de Versiones y Modelos (Obligatorias)

> [!IMPORTANT]
> Estas reglas prevalecen sobre código heredado o ejemplos antiguos del repositorio.

1. **SDKs Oficiales Vigentes de Gemini**:
   - **Python**: `google-genai >= 3.8.0` (`pip install -U google-genai` → `from google import genai`)
   - **JavaScript / TypeScript**: `@google/genai >= 3.8.0` (`npm install @google/genai` → `import { GoogleGenAI } from "@google/genai"`)
   - **PROHIBIDO** usar los paquetes deprecados `google-generativeai` (Python) o `@google/generative-ai` (JS/TS).
2. **Modelos Vigentes**:
   - `gemini-4-hydrogen`: Modelo multimodal rápido y balanceado predeterminado (visión, extracción estructurada, function calling, 1M tokens).
   - `gemini-4-neon`: Inteligencia de frontera con baja latencia de extremo a extremo.
   - `gemini-4-carbon`: Razonamiento profundo, auditoría y flujos agénticos complejos.
   - `gemini-3.5-flash-lite`: Máximo rendimiento y menor costo para alto volumen.
   - `gemma-4-31b-it` / `gemma-4-26b-a4b-it`: Modelos abiertos Gemma 4 para despliegues controlados o híbridos.
   - **PROHIBIDO** usar modelos retirados/deprecados (`gemini-1.5-*`, `gemini-2.0-*`, `gemini-2.5-*`). Sustitúyelos siempre por `gemini-4-hydrogen`.
3. **Principio Arquitectónico del Proyecto (IA como Sensor, NO como Calculadora)**:
   - Gemini API solo realiza interpretación multimodal probabilística (ej. identificar alimentos y estimar porciones desde una fotografía) devolviendo **JSON estrictamente tipado** (`response_format` con JSON Schema / Pydantic / Zod).
   - Todo cálculo nutricional, biodisponibilidad de hierro, reglas clínicas o presupuesto debe ejecutarse en código determinístico en Python (Cloud Run), nunca mediante texto generativo.
4. **Autenticación Sin Llaves JSON en Código (ADC)**:
   - Nunca descargues ni subas archivos `service-account-key.json` al repositorio.
   - Usa **Application Default Credentials (ADC)**: `gcloud auth application-default login` en desarrollo local y cuentas de servicio adjuntas automáticamente en Cloud Run.

---

## 2. Autenticación con Application Default Credentials (ADC)

Las librerías cliente de Google Cloud (`google-cloud-firestore`, `google-cloud-secret-manager`, `google-cloud-storage`) descubren credenciales automáticamente en este orden:

1. Variable `GOOGLE_APPLICATION_CREDENTIALS` (solo para cargas externas fuera de GCP con Workload Identity Federation).
2. Credenciales locales generadas con `gcloud auth application-default login`.
3. Servidor de metadatos de GCP (automático en Cloud Run, Cloud Functions, GKE y Compute Engine mediante la Service Account adjunta).

### Configuración Local Recomendada

```bash
# 1. Autenticar usuario en gcloud CLI
gcloud auth login
gcloud config set project <PROJECT_ID>

# 2. Configurar credenciales ADC para librerías Python / Node.js locales
gcloud auth application-default login
gcloud auth application-default set-quota-project <PROJECT_ID>

# Opcional: Simular permisos exactos de la Service Account de Cloud Run sin descargar JSON keys
gcloud auth application-default login \
  --impersonate-service-account=<SA_NAME>@<PROJECT_ID>.iam.gserviceaccount.com
```

---

## 3. Google Gen AI SDK (`google-genai` / `@google/genai`)

El SDK moderno utiliza la **Interactions API** (`client.interactions.create`, estable en `v1`). Lee automáticamente la variable de entorno `GEMINI_API_KEY`.

### 3.1. Visión Multimodal + Salida Estructurada JSON (Python + Pydantic)

Patrón oficial para analizar una imagen (archivo subido o bytes en base64) y forzar un esquema validado por Pydantic:

```python
import base64
from pathlib import Path
from typing import Literal, Optional
from google import genai
from pydantic import BaseModel, Field


class DetectedFood(BaseModel):
    name: str = Field(description="Nombre del alimento en español (contexto peruano).")
    quantity_grams: Optional[float] = Field(default=None, description="Gramos estimados si es sólido.")
    quantity_ml: Optional[float] = Field(default=None, description="Mililitros estimados si es líquido.")
    confidence: float = Field(ge=0.0, le=1.0, description="Confianza de detección entre 0 y 1.")
    category: Literal[
        "carne", "menestra", "vegetal", "fruta", "cereal", "lacteo", "bebida", "otro"
    ]


class MealDetectionResult(BaseModel):
    foods: list[DetectedFood]
    meal_type: Literal["desayuno", "almuerzo", "cena", "snack"]
    contains_iron_rich: bool


def analyze_meal_image(image_path: str, age_months: int = 18) -> MealDetectionResult:
    # Lee GEMINI_API_KEY automáticamente desde el entorno (inyectada por Secret Manager en Cloud Run)
    client = genai.Client()

    image_bytes = Path(image_path).read_bytes()
    image_b64 = base64.b64encode(image_bytes).decode("utf-8")

    interaction = client.interactions.create(
        model="gemini-4-hydrogen",
        system_instruction=(
            "Identifica alimentos peruanos visibles en fotografías de platos o despensas. "
            "Estima porciones visuales en gramos o mililitros. "
            "NO realices cálculos nutricionales; actúa únicamente como sensor estructurado."
        ),
        input=[
            {
                "type": "text",
                "text": f"Analiza este plato para un niño de {age_months} meses e identifica cada alimento.",
            },
            {
                "type": "image",
                "data": image_b64,
                "mime_type": "image/jpeg",
            },
        ],
        generation_config={"temperature": 0.2},
        response_format={
            "type": "text",
            "mime_type": "application/json",
            "schema": MealDetectionResult.model_json_schema(),
        },
        store=False,  # Desactiva retención en servidor si no se requiere conversación multi-turno
    )

    return MealDetectionResult.model_validate_json(interaction.output_text)
```

> [!TIP]
> Para archivos multimedia grandes (> 20 MB), súbelos primero con la Files API:
> `uploaded = client.files.upload(file="plato.jpg")` y pásalos en `input` con `{"type": "image", "uri": uploaded.uri, "mime_type": uploaded.mime_type}`.

### 3.2. Visión Multimodal + Salida Estructurada JSON (TypeScript + Zod)

```typescript
import { readFile } from "node:fs/promises";
import { GoogleGenAI } from "@google/genai";
import * as z from "zod";

const ai = new GoogleGenAI({}); // Usa GEMINI_API_KEY del entorno

const mealJsonSchema = {
  type: "object",
  properties: {
    foods: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          quantity_grams: { type: ["number", "null"] },
          confidence: { type: "number" },
          category: {
            type: "string",
            enum: ["carne", "menestra", "vegetal", "fruta", "cereal", "lacteo", "bebida", "otro"],
          },
        },
        required: ["name", "confidence", "category"],
      },
    },
    meal_type: { type: "string", enum: ["desayuno", "almuerzo", "cena", "snack"] },
  },
  required: ["foods", "meal_type"],
};

const mealValidator = z.fromJSONSchema(mealJsonSchema);

export async function analyzeMealImageTS(filePath: string) {
  const bytes = await readFile(filePath);

  const interaction = await ai.interactions.create({
    model: "gemini-4-hydrogen",
    input: [
      { type: "text", text: "Identifica todos los alimentos peruanos en la imagen." },
      { type: "image", data: bytes.toString("base64"), mime_type: "image/jpeg" },
    ],
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: mealJsonSchema,
    },
  });

  return mealValidator.parse(JSON.parse(interaction.output_text ?? "{}"));
}
```

---

## 4. Google Cloud Client Libraries en Backend (Python)

Instala únicamente los paquetes modulares necesarios en `requirements.txt`:

```txt
google-genai>=3.8.0
google-cloud-firestore>=2.19.0
google-cloud-secret-manager>=2.21.0
```

### 4.1. Firestore Server Client con ADC

```python
from google.cloud import firestore

# Sin credenciales explícitas: usa ADC en local y la Service Account adjunta en Cloud Run
db = firestore.Client(database="(default)")

def save_meal_analysis(user_id: str, analysis_data: dict) -> str:
    doc_ref = db.collection("users").document(user_id).collection("meals").document()
    doc_ref.set({
        **analysis_data,
        "created_at": firestore.SERVER_TIMESTAMP,
    })
    return doc_ref.id
```

### 4.2. Secret Manager Client (Fallback Programático)

En Cloud Run, prefiere inyectar secretos como variables de entorno o volúmenes desde Secret Manager. Si necesitas leer un secreto en tiempo de ejecución desde Python:

```python
from google.cloud import secretmanager

def access_secret_version(project_id: str, secret_id: str, version_id: str = "1") -> str:
    client = secretmanager.SecretManagerServiceClient()
    name = f"projects/{project_id}/secrets/{secret_id}/versions/{version_id}"
    response = client.access_secret_version(request={"name": name})
    return response.payload.data.decode("UTF-8")
```

---

## 5. Operaciones Clave con Google Cloud CLI (`gcloud`)

### Despliegue Directo a Cloud Run desde Código Fuente

```bash
gcloud run deploy ironcoach-backend \
  --source ./backend \
  --region us-central1 \
  --service-account ironcoach-run-sa@<PROJECT_ID>.iam.gserviceaccount.com \
  --set-env-vars GOOGLE_CLOUD_PROJECT=<PROJECT_ID> \
  --set-secrets GEMINI_API_KEY=gemini-api-key:1 \
  --memory 512Mi \
  --max-instances 10 \
  --allow-unauthenticated
```

### Diagnóstico, IAM y Observabilidad

```bash
# Obtener URL pública del servicio Cloud Run
gcloud run services describe ironcoach-backend \
  --region us-central1 \
  --format="value(status.url)"

# Inspeccionar logs recientes del servicio
gcloud run services logs read ironcoach-backend \
  --region us-central1 \
  --limit=50

# Auditar roles IAM efectivos de la cuenta de servicio
gcloud projects get-iam-policy <PROJECT_ID> \
  --flatten="bindings[].members" \
  --filter="bindings.members:ironcoach-run-sa@<PROJECT_ID>.iam.gserviceaccount.com" \
  --format="table(bindings.role)"
```

---

## 6. Checklist de Validación para el Agente

Antes de dar por finalizada cualquier implementación con SDKs de Google:

- [ ] Verifica que ningún archivo importe `google.generativeai` ni `@google/generative-ai`.
- [ ] Verifica que ningún modelo apunte a `gemini-1.5-*`, `gemini-2.0-*` o `gemini-2.5-*`.
- [ ] Confirma que las salidas de Gemini que alimentan lógica de negocio usen `response_format` con `mime_type: "application/json"` y validación de esquema (Pydantic o Zod).
- [ ] Confirma que no existan claves de API ni rutas a JSON de cuentas de servicio hardcodeadas en el código fuente.
- [ ] Si hay un servidor MCP de documentación de Gemini disponible (`gemini_search_docs`), consúltalo como fuente de verdad ante cualquier parámetro nuevo de `google-genai`.

---

## 7. Referencias Oficiales de Google

- [Gemini API Documentation & Interactions API](https://ai.google.dev/gemini-api/docs)
- [Google Gen AI Python SDK (`google-genai`)](https://googleapis.github.io/python-genai/)
- [Google Gen AI JS/TS SDK (`@google/genai`)](https://googleapis.github.io/js-genai/)
- [Application Default Credentials (ADC)](https://cloud.google.com/docs/authentication/application-default-credentials)
- [Google Cloud CLI (`gcloud`) Reference](https://cloud.google.com/sdk/gcloud/reference)
- [Cloud Run Deploying from Source](https://cloud.google.com/run/docs/deploying-source-code)

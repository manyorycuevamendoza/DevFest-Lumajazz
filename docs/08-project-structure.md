# Estructura de Carpetas del Proyecto (MVP Lean)

Estructura optimizada para avanzar rápido durante el hackathon sin *overengineering*, manteniendo la separación arquitectónica entre la IA probabilística (Vertex AI / Gemini) y el motor nutricional determinístico (Python).

## Árbol de Directorios

```text
DevFest-Lumajazz/
├── firebase.json                 # Configuración de Firebase Hosting y Firestore
├── firestore.rules               # Reglas de seguridad por usuario autenticado
├── firestore.indexes.json        # Índices compuestos de Firestore (si aplica)
├── docs/                         # Documentación técnica del proyecto
├── backend/                      # API + Motor Nutricional (Python / FastAPI → Cloud Run)
│   ├── Dockerfile                # Contenedor ligero Python 3.11-slim para Cloud Run
│   ├── requirements.txt          # Dependencias (fastapi, uvicorn, google-genai, firebase-admin, google-cloud-storage)
│   ├── .env.example              # Plantilla de variables locales (GOOGLE_CLOUD_PROJECT, GCS_BUCKET_NAME, etc.)
│   ├── main.py                   # Endpoints REST + verificación Firebase ID Token + subida a Cloud Storage
│   ├── gemini.py                 # Cliente Vertex AI (Gemini visión → JSON estructurado tipado)
│   ├── nutrition.py              # Motor determinístico: biodisponibilidad + reloj de conflictos + score
│   ├── foods_pe.json             # Tabla Peruana de Composición de Alimentos (INS) + precios referenciales
│   └── test_nutrition.py         # Tests unitarios del motor nutricional
└── frontend/                     # App Web Móvil (Vite + React → Firebase Hosting)
    ├── .env.local.example        # Variables públicas de Firebase y URL de Cloud Run
    ├── package.json
    ├── index.html
    └── src/
        ├── firebase.ts           # Inicialización de Firebase Auth y Firestore
        ├── api.ts                # Cliente HTTP hacia Cloud Run enviando Bearer ID Token
        ├── App.tsx               # Login + navegación principal de 3 pestañas
        └── components/
            ├── Capture.tsx       # Cámara/galería + preview + edición de gramos y horario
            ├── Dashboard.tsx     # Hierro total vs. absorbible + alertas de conflictos + recomendaciones
            └── History.tsx       # Registro diario de comidas e inventario
```

## Responsabilidad por Archivo

### Raíz (Firebase)
| Archivo | Responsabilidad |
|---------|-----------------|
| `firebase.json` | Define el despliegue estático del frontend (`frontend/dist`) y las rutas de reglas/índices de Firestore. |
| `firestore.rules` | Restringe lectura/escritura a usuarios autenticados (`request.auth.uid == userId`). |

### `backend/` (Cloud Run — Python)
| Archivo | Responsabilidad |
|---------|-----------------|
| `main.py` | Expone `/health`, `POST /api/analyze-food`, `POST /api/calculate-iron` y `GET /api/recommendations`. Verifica el ID Token de Firebase Auth (vía ADC) y persiste imágenes en Cloud Storage y resultados en Firestore. |
| `gemini.py` | Encapsula las llamadas a Vertex AI (Gemini) usando `google-genai` y ADC (`roles/aiplatform.user`). Devuelve únicamente JSON estructurado con alimentos y gramos estimados. |
| `nutrition.py` | Contiene toda la lógica determinística: hierro hemo vs. no hemo, potenciadores (vitamina C), inhibidores (calcio, taninos, fitatos), reloj de conflictos de horarios y generación de recomendaciones. |
| `foods_pe.json` | Catálogo curado de alimentos peruanos basado en la Tabla del INS y precios referenciales. |
| `test_nutrition.py` | Pruebas unitarias rápidas (`pytest`) para validar absorción y detección de conflictos sin depender de la nube. |

### `frontend/` (Firebase Hosting — Vite + React)
| Archivo | Responsabilidad |
|---------|-----------------|
| `src/firebase.ts` | Configura Firebase App, Firebase Auth (Email/Password o Google) y Firestore. |
| `src/api.ts` | Envía requests al backend en Cloud Run adjuntando `Authorization: Bearer <idToken>`. |
| `src/App.tsx` | Maneja sesión del cuidador y navegación móvil entre las 3 vistas del MVP. |
| `src/components/Capture.tsx` | Permite subir/tomar foto, confirmar alimentos detectados y ajustar cantidades u horario. |
| `src/components/Dashboard.tsx` | Muestra hierro total vs. absorbible, progreso diario, alertas de conflicto y recomendaciones accionables. |
| `src/components/History.tsx` | Lista el historial de comidas del día e inventario disponible. |

## Decisiones Anti-Overengineering

1. **Un solo flujo hacia Gemini:** El frontend envía la imagen al backend en Cloud Run y este invoca a Vertex AI con ADC. Evita configurar doble integración (Firebase AI Logic + App Check + reCAPTCHA Enterprise) durante el hackathon.
2. **Subida directa a Cloud Storage desde el backend:** Evita implementar *Signed URLs* y políticas CORS adicionales en el bucket para el MVP.
3. **Módulos cohesionados:** `nutrition.py` concentra cálculo, carga de catálogo y reloj de conflictos en un solo archivo fácil de mantener y testear.
4. **SPA estática con Vite + React:** Genera `dist/` listo para `firebase deploy --only hosting` sin fricción de SSR.

## Orden Recomendado de Implementación

1. **Core determinístico:** `backend/foods_pe.json` → `backend/nutrition.py` → `backend/test_nutrition.py`.
2. **IA + API Backend:** `backend/gemini.py` → `backend/main.py` → `backend/requirements.txt` + `backend/Dockerfile`.
3. **Configuración Firebase:** `firebase.json` y `firestore.rules`.
4. **Frontend MVP:** `frontend/src/firebase.ts` → `api.ts` → `Capture.tsx` → `Dashboard.tsx` → `History.tsx` → `App.tsx`.

# Configuración de Infraestructura en la Nube

## Prerrequisitos

- [ ] Cuenta de Google Cloud Platform (GCP)
- [ ] Cuenta de Firebase
- [ ] Google Cloud CLI instalado (`gcloud`)
- [ ] Node.js 18+ y npm
- [ ] Python 3.11+
- [ ] Docker instalado

## 1. Configuración de Google Cloud Platform

### 1.1. Crear Proyecto en GCP

```bash
# Iniciar sesión
gcloud auth login

# Crear proyecto
gcloud projects create ironcoach-devfest --name="IronCoach"

# Configurar proyecto activo
gcloud config set project ironcoach-devfest

# Habilitar facturación (requerido para Cloud Run)
# Nota: Seguir las instrucciones en la consola web
```

### 1.2. Habilitar APIs Necesarias

```bash
# APIs principales de IronCoach
gcloud services enable run.googleapis.com
gcloud services enable firestore.googleapis.com
gcloud services enable aiplatform.googleapis.com          # Vertex AI (Gemini)
gcloud services enable storage.googleapis.com             # Cloud Storage (imágenes)
gcloud services enable identitytoolkit.googleapis.com     # Firebase Auth
gcloud services enable firebase.googleapis.com
gcloud services enable artifactregistry.googleapis.com
gcloud services enable secretmanager.googleapis.com
gcloud services enable iam.googleapis.com
```

### 1.3. Configurar Credenciales (ADC — sin JSON keys)

```bash
# Autenticar con Application Default Credentials en desarrollo local
gcloud auth application-default login
gcloud auth application-default set-quota-project ironcoach-devfest

# Crear cuenta de servicio dedicada para Cloud Run (Terraform lo gestiona, esto es manual backup)
gcloud iam service-accounts create ironcoach-run-sa \
    --display-name="IronCoach Cloud Run SA"

# Roles mínimos necesarios
SA="ironcoach-run-sa@ironcoach-devfest.iam.gserviceaccount.com"

# Firestore
gcloud projects add-iam-policy-binding ironcoach-devfest \
    --member="serviceAccount:$SA" --role="roles/datastore.user"

# Vertex AI (Gemini) — reemplaza la API key
gcloud projects add-iam-policy-binding ironcoach-devfest \
    --member="serviceAccount:$SA" --role="roles/aiplatform.user"

# NOTA: Cloud Storage se asigna a nivel de bucket (ver sección 3)
# NOTA: nunca generes ni subas service-account-key.json al repositorio
```

## 2. Configuración de Firebase

### 2.1. Inicializar Proyecto Firebase

1. Visitar: https://console.firebase.google.com
2. Crear nuevo proyecto o vincular proyecto GCP existente
3. Nombre del proyecto: `IronCoach`
4. Proyecto ID: `ironcoach-devfest`

### 2.2. Habilitar Firestore

```bash
# Crear base de datos Firestore en modo nativo
gcloud firestore databases create --region=us-central1

# O desde la consola Firebase:
# 1. Ir a Firestore Database
# 2. Crear base de datos
# 3. Seleccionar modo "Producción"
# 4. Ubicación: us-central1 (Iowa)
```

### 2.3. Configurar Firebase CLI

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Iniciar sesión
firebase login

# Inicializar proyecto
firebase init

# Seleccionar:
# - Firestore
# - Hosting
# - Functions (opcional para Firebase AI Logic)

# Seleccionar proyecto existente: ironcoach-devfest
```

### 2.4. Configurar Firebase AI Logic

Crear archivo `firebase.json`:

```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "hosting": {
    "public": "build",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

### 2.5. Reglas de Seguridad Firestore

Crear archivo `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuarios autenticados pueden leer/escribir sus propios datos
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Inventario de alimentos por usuario
    match /users/{userId}/inventory/{foodId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Recomendaciones por usuario
    match /users/{userId}/recommendations/{recId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Tabla de alimentos (solo lectura)
    match /foods/{foodId} {
      allow read: if true;
      allow write: if false; // Solo admins pueden modificar
    }
  }
}
```

## 3. Cloud Storage (Imágenes de Alimentos)

Cloud Run es stateless — las imágenes subidas no persisten entre requests. Cloud Storage es el almacenamiento persistente.

### 3.1. Crear Bucket de Imágenes

```bash
# Crear bucket privado en la misma región que Cloud Run
gcloud storage buckets create gs://ironcoach-devfest-food-images \
    --location=us-central1 \
    --uniform-bucket-level-access

# Dar acceso a la SA de Cloud Run solo a este bucket (menor privilegio)
SA="ironcoach-run-sa@ironcoach-devfest.iam.gserviceaccount.com"
gcloud storage buckets add-iam-policy-binding gs://ironcoach-devfest-food-images \
    --member="serviceAccount:$SA" \
    --role="roles/storage.objectAdmin"
```

### 3.2. Variables de Entorno para el Backend

Crear archivo `backend/.env` (NO commitear — solo para desarrollo local):

```bash
# Google Cloud (Vertex AI usa ADC automáticamente en Cloud Run)
GOOGLE_CLOUD_PROJECT=ironcoach-devfest
GOOGLE_CLOUD_LOCATION=us-central1
GCS_BUCKET_NAME=ironcoach-devfest-food-images

# Firebase
FIREBASE_PROJECT_ID=ironcoach-devfest
```

## 4. Firebase Auth

### 4.1. Habilitar Firebase Auth

```bash
# Desde Firebase Console:
# 1. Ir a Authentication → Sign-in method
# 2. Habilitar: Email/Password y Google (para MVP)

# O desde CLI:
npx -y firebase-tools@latest auth:import /dev/null \
    --project ironcoach-devfest --non-interactive
```

### 4.2. Variables de Entorno para el Frontend

Crear archivo `frontend/.env.local` (NO commitear):

```bash
# Firebase (valores visibles en Firebase Console → Project settings)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=ironcoach-devfest.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=ironcoach-devfest
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=ironcoach-devfest.appspot.com
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id

# App Check (reCAPTCHA Enterprise — requerido para Firebase AI Logic)
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=your_recaptcha_key
NEXT_PUBLIC_APPCHECK_DEBUG_TOKEN=true        # Solo en desarrollo local

# URL del backend en Cloud Run
NEXT_PUBLIC_API_URL=https://ironcoach-backend-xxx.run.app
```

## 5. Despliegue de Backend (Cloud Run)

### 5.1. Estructura del Backend

```
backend/
├── Dockerfile
├── requirements.txt
├── main.py
├── gemini_client.py          # Vertex AI (google-genai >= 3.8.0)
├── nutrition_engine/
│   ├── __init__.py
│   ├── calculator.py
│   ├── food_database.py
│   └── conflict_detector.py
└── data/
    └── tabla_peruana_alimentos.json
```

### 5.2. Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD exec gunicorn --bind :$PORT --workers 1 --threads 8 --timeout 0 main:app
```

### 5.3. Desplegar a Cloud Run

```bash
# Navegar a la carpeta backend
cd backend

# Construir y desplegar (Vertex AI usa ADC de la SA adjunta — sin secrets de API key)
gcloud run deploy ironcoach-backend \
    --source . \
    --region us-central1 \
    --platform managed \
    --allow-unauthenticated \
    --set-env-vars GOOGLE_CLOUD_PROJECT=ironcoach-devfest,GOOGLE_CLOUD_LOCATION=us-central1,GCS_BUCKET_NAME=ironcoach-devfest-food-images \
    --service-account ironcoach-run-sa@ironcoach-devfest.iam.gserviceaccount.com \
    --max-instances 10 \
    --memory 512Mi \
    --timeout 60s

# Obtener URL del servicio
gcloud run services describe ironcoach-backend \
    --region us-central1 \
    --format 'value(status.url)'
```

## 6. Despliegue de Frontend

### 5.1. Configurar Variables de Entorno

Crear archivo `.env.production`:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=ironcoach-devfest.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=ironcoach-devfest
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=ironcoach-devfest.appspot.com
NEXT_PUBLIC_API_URL=https://ironcoach-backend-xxx.run.app
```

### 5.2. Build y Deploy

```bash
# Instalar dependencias
npm install

# Build de producción
npm run build

# Desplegar a Firebase Hosting
firebase deploy --only hosting
```

## 7. Verificación del Despliegue

### 6.1. Verificar Backend

```bash
# Obtener URL del backend
BACKEND_URL=$(gcloud run services describe ironcoach-backend \
    --region us-central1 \
    --format 'value(status.url)')

# Probar endpoint de salud
curl $BACKEND_URL/health
```

### 6.2. Verificar Frontend

```bash
# Obtener URL de Firebase Hosting
firebase hosting:channel:open live
```

### 6.3. Verificar Firestore

```bash
# Verificar conexión
gcloud firestore databases list

# Ver colecciones (desde Firebase Console)
# https://console.firebase.google.com/project/ironcoach-devfest/firestore
```

## 8. Monitoreo y Logs

### 7.1. Ver Logs de Cloud Run

```bash
# Logs en tiempo real
gcloud run services logs tail ironcoach-backend --region us-central1

# Logs recientes
gcloud run services logs read ironcoach-backend --region us-central1 --limit 50
```

### 7.2. Dashboard de Google Cloud

- Cloud Run: https://console.cloud.google.com/run
- Firestore: https://console.firebase.google.com/project/ironcoach-devfest/firestore
- Logs: https://console.cloud.google.com/logs

## 9. Costos Estimados

### Free Tier de GCP/Firebase:
- **Firestore:** 1 GB de almacenamiento, 50K lecturas/día
- **Cloud Run:** 2M invocaciones/mes, 360K GB-segundo
- **Cloud Storage:** 5 GB almacenamiento, 1 GB egress/mes
- **Vertex AI (Gemini):** Cuota gratuita por proyecto (consultar consola de GCP)
- **Firebase Hosting:** 10 GB transferencia/mes
- **Firebase Auth:** 10K verificaciones/mes gratis

### Estimación MVP:
- **Desarrollo/Demo:** $0 (dentro de free tier)
- **100 usuarios activos:** ~$5-10/mes
- **1000 usuarios activos:** ~$50-100/mes

## 10. Troubleshooting

### Problema: Error de permisos en Cloud Run
```bash
# Verificar roles
gcloud projects get-iam-policy ironcoach-devfest \
    --flatten="bindings[].members" \
    --filter="bindings.members:ironcoach-sa@ironcoach-devfest.iam.gserviceaccount.com"
```

### Problema: Gemini API no responde
```bash
# Verificar secret
gcloud secrets versions access latest --secret=gemini-api-key
```

### Problema: Firestore rechaza escrituras
- Revisar reglas en Firebase Console
- Verificar autenticación del usuario
- Comprobar estructura de documentos

## 11. Checklist de Configuración

- [ ] Proyecto GCP creado y facturación habilitada
- [ ] APIs habilitadas (run, firestore, aiplatform, storage, identitytoolkit, firebase, artifactregistry, secretmanager, iam)
- [ ] ADC configurado localmente (`gcloud auth application-default login`)
- [ ] SA `ironcoach-run-sa` creada con roles: `datastore.user`, `aiplatform.user`
- [ ] Firestore configurado en modo nativo (us-central1)
- [ ] Firebase CLI configurado (`firebase login`)
- [ ] Firebase Auth habilitado (Email/Password + Google)
- [ ] Bucket Cloud Storage `ironcoach-devfest-food-images` creado con acceso SA
- [ ] Variables de entorno del backend configuradas (sin API keys de Gemini)
- [ ] Variables de entorno del frontend configuradas (`.env.local`)
- [ ] Backend desplegado en Cloud Run
- [ ] Frontend desplegado en Firebase Hosting
- [ ] Reglas de seguridad Firestore aplicadas
- [ ] Endpoints verificados (`/health`, `/api/analyze-food`)
- [ ] Logs funcionando correctamente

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
# Habilitar APIs de Google Cloud
gcloud services enable run.googleapis.com
gcloud services enable firestore.googleapis.com
gcloud services enable aiplatform.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable secretmanager.googleapis.com
```

### 1.3. Configurar Credenciales

```bash
# Crear cuenta de servicio
gcloud iam service-accounts create ironcoach-sa \
    --display-name="IronCoach Service Account"

# Asignar roles necesarios
gcloud projects add-iam-policy-binding ironcoach-devfest \
    --member="serviceAccount:ironcoach-sa@ironcoach-devfest.iam.gserviceaccount.com" \
    --role="roles/run.admin"

gcloud projects add-iam-policy-binding ironcoach-devfest \
    --member="serviceAccount:ironcoach-sa@ironcoach-devfest.iam.gserviceaccount.com" \
    --role="roles/datastore.user"

# Generar clave de servicio (guardar en lugar seguro)
gcloud iam service-accounts keys create ./service-account-key.json \
    --iam-account=ironcoach-sa@ironcoach-devfest.iam.gserviceaccount.com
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

## 3. Configuración de Gemini API

### 3.1. Obtener API Key

1. Visitar: https://aistudio.google.com/app/apikey
2. Crear API Key para Gemini
3. Guardar la clave de forma segura

### 3.2. Almacenar API Key en Secret Manager

```bash
# Habilitar Secret Manager
gcloud services enable secretmanager.googleapis.com

# Crear secret para Gemini API Key
echo -n "YOUR_GEMINI_API_KEY" | gcloud secrets create gemini-api-key \
    --data-file=-

# Dar acceso al service account
gcloud secrets add-iam-policy-binding gemini-api-key \
    --member="serviceAccount:ironcoach-sa@ironcoach-devfest.iam.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor"
```

### 3.3. Variables de Entorno

Crear archivo `.env.local` (NO commitear):

```bash
# Gemini API
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase
FIREBASE_PROJECT_ID=ironcoach-devfest
FIREBASE_API_KEY=your_firebase_api_key_here
FIREBASE_AUTH_DOMAIN=ironcoach-devfest.firebaseapp.com
FIREBASE_STORAGE_BUCKET=ironcoach-devfest.appspot.com

# Google Cloud
GOOGLE_CLOUD_PROJECT=ironcoach-devfest
```

## 4. Despliegue de Backend (Cloud Run)

### 4.1. Estructura del Backend

```
backend/
├── Dockerfile
├── requirements.txt
├── main.py
├── nutrition_engine/
│   ├── __init__.py
│   ├── calculator.py
│   └── rules.py
└── data/
    └── tabla_peruana_alimentos.json
```

### 4.2. Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD exec gunicorn --bind :$PORT --workers 1 --threads 8 --timeout 0 main:app
```

### 4.3. Desplegar a Cloud Run

```bash
# Navegar a la carpeta backend
cd backend

# Construir y desplegar
gcloud run deploy ironcoach-backend \
    --source . \
    --region us-central1 \
    --platform managed \
    --allow-unauthenticated \
    --set-env-vars GOOGLE_CLOUD_PROJECT=ironcoach-devfest \
    --service-account ironcoach-sa@ironcoach-devfest.iam.gserviceaccount.com \
    --max-instances 10 \
    --memory 512Mi \
    --timeout 60s

# Obtener URL del servicio
gcloud run services describe ironcoach-backend \
    --region us-central1 \
    --format 'value(status.url)'
```

## 5. Despliegue de Frontend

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

## 6. Verificación del Despliegue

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

## 7. Monitoreo y Logs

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

## 8. Costos Estimados

### Free Tier de GCP/Firebase:
- **Firestore:** 1 GB de almacenamiento, 50K lecturas/día
- **Cloud Run:** 2M invocaciones/mes, 360K GB-segundo
- **Firebase Hosting:** 10 GB transferencia/mes
- **Gemini API:** Consultar límites actuales en https://ai.google.dev/pricing

### Estimación MVP:
- **Desarrollo/Demo:** $0 (dentro de free tier)
- **100 usuarios activos:** ~$5-10/mes
- **1000 usuarios activos:** ~$50-100/mes

## 9. Troubleshooting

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

## 10. Checklist de Configuración

- [ ] Proyecto GCP creado
- [ ] APIs habilitadas
- [ ] Firestore configurado
- [ ] Firebase CLI configurado
- [ ] Gemini API key obtenida y guardada
- [ ] Backend desplegado en Cloud Run
- [ ] Frontend desplegado en Firebase Hosting
- [ ] Variables de entorno configuradas
- [ ] Reglas de seguridad aplicadas
- [ ] Endpoints verificados
- [ ] Logs funcionando correctamente

---
name: firebase-platform
description: >-
  Configura, integra, asegura y despliega servicios de Firebase: Firebase AI Logic (firebase/ai con Gemini Developer API), Cloud Firestore (Standard y Enterprise Edition, modelado de datos, índices y Security Rules), Firebase App Check, Firebase Authentication, Firebase Hosting y Firebase App Hosting mediante Firebase Web SDK modular v11+ y Firebase CLI (firebase-tools). Úsala cuando el usuario trabaje con firebase.json, .firebaserc, firestore.rules, consultas cliente/servidor a Firestore, autenticación de usuarios o conexión directa cliente-Gemini con Firebase AI Logic.
---

# Skill: Plataforma Firebase (AI Logic, Firestore, Auth, App Check y Hosting)

Guía de implementación basada en la documentación oficial de [Firebase](https://firebase.google.com/docs), [Firebase AI Logic](https://firebase.google.com/docs/ai-logic), [Cloud Firestore](https://firebase.google.com/docs/firestore), [Firebase App Check](https://firebase.google.com/docs/app-check) y [Firebase Hosting](https://firebase.google.com/docs/hosting).

---

## 1. Reglas Críticas de Operación y Seguridad

1. **CLI No Interactivo (`firebase-tools`)**:
   - Si existen credenciales de entorno (`FIREBASE_TOKEN` o `GOOGLE_APPLICATION_CREDENTIALS`), **no** ejecutes `firebase login` ni `login:list`; autentican automáticamente.
   - Ejecuta siempre comandos con `--non-interactive --project <PROJECT_ID>` usando `npx -y firebase-tools@latest`.
   - Evita asistentes interactivos (`firebase init` sin subcomando); edita directamente `firebase.json`, `.firebaserc` y `firestore.indexes.json` (excepción: aprovisionamiento de AI Logic con `npx -y firebase-tools@latest init ailogic`).
2. **Autoría de Reglas de Seguridad (`firestore.rules`)**:
   - Siempre que debas crear o modificar `firestore.rules`, **delega** la tarea al subagente especializado `firestore-rules-author` (si está disponible en el entorno) o aplica estrictamente validación de esquema, tipos, propiedad por UID (`request.auth != null && request.auth.uid == userId`), listas blancas de campos (`request.resource.data.keys().hasOnly([...])`) y denegación por defecto (`allow read, write: if false;`).
3. **Firebase AI Logic requiere App Check obligatorio**:
   - Nunca expongas llamadas cliente a Gemini con `firebase/ai` en producción sin activar **Firebase App Check** (reCAPTCHA Enterprise en Web) para proteger la cuota frente a abuso.
   - Usa nombres de modelos vigentes (ej. `gemini-4-hydrogen`); **nunca** uses `gemini-2.0-*` ni `gemini-1.5-*`. Considera **Firebase Remote Config** para actualizar el nombre del modelo sin redesplegar el frontend.
4. **Hosting Clásico vs. App Hosting**:
   - **SPAs estáticas** (Vite / React / Next.js `output: 'export'`) → **Firebase Hosting** (`firebase.json` bloque `hosting`) con rewrites opcionales hacia Cloud Run (`serviceId`).
   - **SSR dinámico full-stack** (Next.js App Router / Angular SSR) → **Firebase App Hosting** (`apphosting.yaml`).

---

## 2. Configuración Base del Proyecto (`.firebaserc` y `firebase.json`)

### `.firebaserc`

```json
{
  "projects": {
    "default": "ironcoach-devfest"
  }
}
```

### `firebase.json` (Hosting + Proxy a Cloud Run + Firestore + Emulators)

```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "/api/**",
        "run": {
          "serviceId": "ironcoach-backend",
          "region": "us-central1"
        }
      },
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  },
  "emulators": {
    "auth": { "port": 9099 },
    "firestore": { "port": 8080 },
    "hosting": { "port": 5000 },
    "ui": { "enabled": true, "port": 4000 }
  }
}
```

---

## 3. Firebase AI Logic (`firebase/ai`) + App Check en Web

Permite invocar modelos Gemini directamente desde el cliente Web/Móvil (con soporte multimodal, JSON estructurado e inferencia híbrida on-device con Gemini Nano) usando el SDK estándar `firebase@latest`.

### 3.1. Aprovisionamiento del Servicio

```bash
npm install firebase@latest
npx -y firebase-tools@latest projects:list --non-interactive
npx -y firebase-tools@latest apps:list --project <PROJECT_ID> --non-interactive
# Habilita Gemini Developer API para Firebase AI Logic
npx -y firebase-tools@latest init ailogic --project <PROJECT_ID>
```

### 3.2. Inicialización Modular con App Check + Visión Multimodal Estructurada

```typescript
import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { getAI, getGenerativeModel, GoogleAIBackend, Schema } from "firebase/ai";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);

// 1. Activar App Check (en localhost usa token de depuración registrado en Firebase Console)
if (typeof window !== "undefined") {
  if (process.env.NODE_ENV === "development") {
    // @ts-expect-error Flag oficial de depuración de Firebase App Check
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = process.env.NEXT_PUBLIC_APPCHECK_DEBUG_TOKEN || true;
  }
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!),
    isTokenAutoRefreshEnabled: true,
  });
}

// 2. Inicializar Firebase AI Logic con Gemini Developer API
const ai = getAI(app, { backend: new GoogleAIBackend() });

// 3. Definir Schema estricto para extracción de alimentos (IA como sensor)
const foodDetectionSchema = Schema.object({
  properties: {
    foods: Schema.array({
      items: Schema.object({
        properties: {
          name: Schema.string({ description: "Nombre del alimento peruano detectado" }),
          quantity_grams: Schema.number({ description: "Cantidad estimada en gramos", nullable: true }),
          confidence: Schema.number({ description: "Nivel de confianza de 0 a 1" }),
          category: Schema.enumString({
            enum: ["carne", "menestra", "vegetal", "fruta", "cereal", "lacteo", "bebida", "otro"],
          }),
        },
      }),
    }),
    meal_type: Schema.enumString({ enum: ["desayuno", "almuerzo", "cena", "snack"] }),
  },
});

const foodSensorModel = getGenerativeModel(ai, {
  model: "gemini-4-hydrogen",
  generationConfig: {
    temperature: 0.2,
    responseMimeType: "application/json",
    responseSchema: foodDetectionSchema,
  },
});

// Helper para convertir File (< 20 MB) a inlineData Base64
async function fileToGenerativePart(file: File) {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return { inlineData: { data: base64, mimeType: file.type } };
}

export async function detectFoodsFromPhoto(file: File, ageMonths: number) {
  const imagePart = await fileToGenerativePart(file);
  const prompt = `Identifica los alimentos peruanos en el plato para un niño de ${ageMonths} meses. No calcules nutrientes.`;
  const result = await foodSensorModel.generateContent([prompt, imagePart]);
  return JSON.parse(result.response.text());
}
```

> [!NOTE]
> Para archivos de más de **20 MB** (que provocan `HTTP 413` como `inlineData`), súbelos primero a **Cloud Storage for Firebase** y pasa su URI al modelo.

---

## 4. Cloud Firestore: Edición, Modelado y SDK Modular

### 4.1. Detección de Edición (Standard vs. Enterprise)

Antes de crear bases de datos o índices, inspecciona las instancias existentes:

```bash
npx -y firebase-tools@latest firestore:databases:list --project <PROJECT_ID> --non-interactive
npx -y firebase-tools@latest firestore:databases:get "(default)" --project <PROJECT_ID> --non-interactive
```

Coloca siempre la base de datos en la misma región que Cloud Run (`us-central1`) para minimizar latencia y costos de red.

### 4.2. Modelo de Datos Recomendado (Jerárquico por Usuario)

- `/foods/{foodId}` → Catálogo oficial de solo lectura (ej. Tabla Peruana de Composición de Alimentos - INS).
- `/users/{userId}` → Perfil del cuidador, presupuesto familiar y edad en meses del niño.
- `/users/{userId}/inventory/{itemId}` → Despensa disponible en el hogar con cantidades y fecha de registro.
- `/users/{userId}/meals/{mealId}` → Resultado combinado: alimentos detectados por Gemini + cálculo determinístico del motor nutricional en Cloud Run.

### 4.3. Operaciones CRUD y Tiempo Real con Modular Web SDK (`firebase/firestore`)

```typescript
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { app } from "./firebase";

export const db = getFirestore(app);

export async function addInventoryItem(
  userId: string,
  item: { name: string; quantityGrams: number; category: string }
) {
  const itemRef = doc(collection(db, "users", userId, "inventory"));
  await setDoc(itemRef, {
    ...item,
    updatedAt: serverTimestamp(),
  });
  return itemRef.id;
}

export function subscribeToRecentMeals(userId: string, onData: (meals: unknown[]) => void) {
  const mealsQuery = query(
    collection(db, "users", userId, "meals"),
    orderBy("createdAt", "desc"),
    limit(10)
  );
  return onSnapshot(mealsQuery, (snapshot) => {
    onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}
```

---

## 5. Autenticación Cliente ↔ Cloud Run Backend (`firebase/auth` + `firebase-admin`)

Cuando el frontend llama al motor nutricional en Cloud Run (`/api/calculate-nutrition`), adjunta el Firebase ID Token y verifícalo en Python con `firebase-admin` usando ADC:

### Cliente Web (envío de Bearer Token)

```typescript
import { getAuth } from "firebase/auth";

export async function callNutritionEngine(payload: unknown) {
  const user = getAuth().currentUser;
  const token = user ? await user.getIdToken() : null;

  const res = await fetch("/api/calculate-nutrition", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Backend error: ${res.status}`);
  return res.json();
}
```

### Backend Python en Cloud Run (verificación con ADC)

```python
import firebase_admin
from firebase_admin import auth

# Usa Application Default Credentials automáticamente en Cloud Run (sin JSON key)
if not firebase_admin._apps:
    firebase_admin.initialize_app()

def verify_bearer_token(auth_header: str | None) -> dict:
    if not auth_header or not auth_header.startswith("Bearer "):
        raise ValueError("Token Authorization Bearer ausente")
    id_token = auth_header.split("Bearer ", 1)[1].strip()
    return auth.verify_id_token(id_token)
```

---

## 6. Flujo de Validación Local y Despliegue Seguro

1. **Pruebas locales con Firebase Emulator Suite** (antes de tocar producción):
   ```bash
   npx -y firebase-tools@latest emulators:start --only auth,firestore,hosting --project <PROJECT_ID>
   ```
2. **Despliegue selectivo y controlado**:
   ```bash
   # Desplegar solo reglas e índices de Firestore
   npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes --project <PROJECT_ID> --non-interactive

   # Compilar frontend y desplegar a un canal de vista previa (Preview Channel) antes de producción
   npm run build
   npx -y firebase-tools@latest hosting:channel:deploy preview-demo --expires 7d --project <PROJECT_ID> --non-interactive

   # Despliegue final a producción (live)
   npx -y firebase-tools@latest deploy --only hosting --project <PROJECT_ID> --non-interactive
   ```

---

## 7. Referencias Oficiales de Firebase y Google

- [Firebase Documentation Hub](https://firebase.google.com/docs)
- [Firebase AI Logic Getting Started](https://firebase.google.com/docs/ai-logic/get-started)
- [Firebase AI Logic Supported Models](https://firebase.google.com/docs/ai-logic/models)
- [Firebase App Check with reCAPTCHA Enterprise](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider)
- [Cloud Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firestore Security Rules Guide](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Hosting + Cloud Run Integration](https://firebase.google.com/docs/hosting/cloud-run)

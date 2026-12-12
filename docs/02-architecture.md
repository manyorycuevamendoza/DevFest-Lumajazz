# Arquitectura del Sistema

## Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (Web/Mobile)                   │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Captura    │  │  Dashboard   │  │ Recomenda-   │     │
│  │   Alimentos  │  │  Inventario  │  │   ciones     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
          │                    │
          ↓ (Firebase Auth)    ↓ (Firebase AI Logic)
┌──────────────┐    ┌─────────────────────────────────────────┐
│  Firebase    │    │   FIREBASE AI LOGIC                      │
│  Auth        │    │   Conexión directa cliente ↔ Vertex AI  │
└──────────────┘    └─────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼──────────────────────────┐
        ↓                           ↓                          ↓
┌──────────────┐    ┌──────────────────────┐    ┌─────────────────┐
│  Vertex AI   │    │   Firestore          │    │  Cloud Run      │
│  (Gemini)    │    │   (Database)         │    │  (Backend)      │
│              │    │                      │    │                 │
│ • Reconoce   │    │ • Inventario         │    │ • Motor         │
│   alimentos  │    │ • Usuarios           │    │   nutricional   │
│ • JSON       │    │ • Comidas/historial  │    │ • Cálculos      │
│   tipado     │    │                      │    │   determinis.   │
└──────────────┘    └──────────────────────┘    └─────────────────┘
                                                        │
                                                        ↓
                                            ┌─────────────────┐
                                            │  Cloud Storage  │
                                            │  (Imágenes)     │
                                            │                 │
                                            │ • Fotos platos  │
                                            │ • Despensa      │
                                            └─────────────────┘
```

## Stack Tecnológico

| Componente | Tecnología | Responsabilidad |
|------------|------------|-----------------|
| **IA Multimodal** | Vertex AI (Gemini) | Reconocimiento de alimentos por imagen y extracción de JSON estructurado; auth vía IAM/ADC, sin API key |
| **Prototipado IA** | Google AI Studio | Experimentación con prompts y respuestas estructuradas |
| **Integración AI↔App** | Firebase AI Logic | Conexión directa cliente/servidor con modelos Gemini en Vertex AI |
| **Autenticación** | Firebase Auth | Login de usuarios (cuidadores); ID Token verificado por el backend en Cloud Run |
| **Backend** | Python + Cloud Run | Procesamiento y lógica de negocio |
| **Base de Datos** | Firestore | Inventario, usuarios, comidas y persistencia |
| **Almacenamiento** | Cloud Storage | Fotos de platos y despensa subidas por los usuarios; requisito para Cloud Run stateless |
| **Frontend** | React/Next.js | Aplicación web móvil responsiva |
| **Motor Nutricional** | Python | Cálculos determinísticos y reglas nutricionales |
| **Hosting** | Firebase Hosting | Despliegue de la aplicación web |

## Principio Arquitectónico

**Separación de responsabilidades:**
- **Gemini API:** Interpretación probabilística (visión artificial)
- **Motor Nutricional:** Cálculos determinísticos (reglas nutricionales)

> ⚠️ **Importante:** Los cálculos nutricionales NUNCA se hacen mediante respuestas generativas de la IA. Gemini solo actúa como sensor para convertir imágenes en datos estructurados.

## Flujo de Datos

### 1. Captura de Alimentos
```
Usuario toma foto → Frontend envía imagen → Firebase AI Logic → Gemini API
→ Respuesta estructurada (JSON) → Firestore
```

### 2. Cálculo Nutricional
```
Firestore (alimentos) → Cloud Run (Motor Nutricional)
→ Aplica reglas de biodisponibilidad → Calcula hierro absorbible
→ Detecta conflictos de horarios → Genera recomendaciones
→ Almacena en Firestore → Frontend muestra resultados
```

### 3. Recomendaciones
```
Motor Nutricional analiza:
- Alimentos del inventario
- Combinaciones potenciadoras/inhibidoras
- Horarios de consumo
- Presupuesto disponible
→ Genera plan de alimentación optimizado
```

## Decisiones Técnicas

### ¿Por qué Vertex AI para Gemini?
- Capacidades multimodales idénticas a la API directa (visión + texto)
- Autenticación vía IAM/ADC: la Service Account de Cloud Run accede sin necesidad de API key ni Secret Manager
- Integración nativa con todo el stack GCP/Firebase
- `roles/aiplatform.user` suficiente para invocar el modelo
- Documentación robusta y soporte activo

### ¿Por qué Cloud Storage?
- Cloud Run es stateless: las imágenes subidas no persisten entre requests
- Bucket privado con acceso firmado (Signed URL) desde el backend: el frontend sube, el backend lee
- Se gestiona con la misma SA de Cloud Run y el permiso `roles/storage.objectAdmin` a nivel de bucket
- Free Tier: 5 GB de almacenamiento y 1 GB de egress por mes

### ¿Por qué Firebase Auth?
- Login nativo en el frontend (Firebase SDK)
- ID Token verificado en el backend Python con `firebase-admin` sin descarga de JSON keys (usa ADC en Cloud Run)
- Las reglas de Firestore ya exigen `request.auth != null` por usuario: sin Auth no hay datos accesibles

### ¿Por qué Cloud Run?
- Escala automáticamente según demanda
- Pago solo por uso (ideal para hackathon y MVP)
- Soporta contenedores Docker con Python
- Integración con otros servicios de Google Cloud

### ¿Por qué Firestore?
- Base de datos NoSQL flexible
- Sincronización en tiempo real
- Integración directa con Firebase AI Logic
- Consultas eficientes y escalables
- Gratuito en tier inicial

## Escalabilidad

El sistema está diseñado para escalar:
- **Horizontal:** Cloud Run escala automáticamente con más instancias
- **Datos:** Firestore soporta millones de documentos
- **IA:** Gemini API tiene rate limits generosos
- **Costo:** Tier gratuito de Firebase + GCP Free Tier cubren el MVP

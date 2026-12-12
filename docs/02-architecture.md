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
                            │
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   FIREBASE AI LOGIC                          │
│                                                              │
│  Conexión directa cliente ↔ Gemini API                     │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ↓                   ↓                   ↓
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Gemini API  │    │   Firestore  │    │  Cloud Run   │
│   (Vision)   │    │  (Database)  │    │  (Backend)   │
│              │    │              │    │              │
│ • Reconoce   │    │ • Inventario │    │ • Motor      │
│   alimentos  │    │ • Usuarios   │    │   nutricional│
│ • Function   │    │ • Historial  │    │ • Cálculos   │
│   calling    │    │              │    │   determinis.│
└──────────────┘    └──────────────┘    └──────────────┘
```

## Stack Tecnológico

| Componente | Tecnología | Responsabilidad |
|------------|------------|-----------------|
| **IA Multimodal** | Gemini API | Reconocimiento de alimentos por imagen y extracción de datos estructurados |
| **Prototipado IA** | Google AI Studio | Experimentación con prompts y respuestas estructuradas |
| **Integración AI↔App** | Firebase AI Logic | Conexión directa cliente/servidor con Gemini |
| **Backend** | Python + Cloud Run | Procesamiento y lógica de negocio |
| **Base de Datos** | Firestore | Inventario, usuarios, persistencia |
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

### ¿Por qué Gemini?
- Capacidades multimodales (visión + texto)
- Function calling para respuestas estructuradas
- Integración nativa con Firebase
- Documentación robusta y soporte activo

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

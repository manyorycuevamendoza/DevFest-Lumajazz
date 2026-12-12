# IronCoach — Diagrama de Flujo de Solución (ASCII)

## Flujo Completo del Prototipo

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                           IRONCOACH — MVP FLOW                              ║
╚══════════════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ONBOARDING (1 sola vez al instalar la app)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌──────────────────────────────┐
│  PASO 1: Perfil del Niño     │
│  ┌────────────────────────┐  │
│  │ Nombre: ______________ │  │
│  │ Edad:   [6–35 meses ▼] │  │
│  │ Peso:   _____ kg       │  │
│  │ ¿Tiene suplemento?[S/N]│  │
│  └────────────────────────┘  │
│          [Siguiente →]        │
└──────────────────┬───────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────┐
│  PASO 2: ¿Qué tienes en tu cocina?                   │
│  Selecciona los electrodomésticos disponibles        │
│  ┌────────────────────────────────────────────────┐  │
│  │  [🍳] Cocina   [❄️] Refri   [📦] Microondas    │  │
│  │  [💨] Air Fryer  [🍚] Arrocera  [🫕] Olla       │  │
│  │  [🥤] Licuadora  [🥘] Sartén    [🔥] Horno      │  │
│  └────────────────────────────────────────────────┘  │
│  ● 3 de 9 seleccionados                              │
│          [Siguiente →]                                │
└──────────────────────────┬───────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────┐
│  PASO 3: Foto de tu refrigerador / despensa          │
│                                                      │
│  ┌──────────────────────────────┐                   │
│  │  [ 📷  Tomar foto al refri ] │                   │
│  │  [ 🖼️  Subir de galería    ] │                   │
│  └──────────────────────────────┘                   │
│          ↓                                           │
│  ┌──────────────────────────────┐                   │
│  │  🔄 Analizando con IA…       │  ← Vertex AI      │
│  │  Detectado:                  │    (Gemini Vision) │
│  │  ✓ Hígado de pollo  ~200g    │                   │
│  │  ✓ Lentejas         ~1 bolsa │                   │
│  │  ✓ Naranja          3 unid.  │                   │
│  │  ✓ Leche            1L       │                   │
│  │  ✓ Arroz            ~500g    │                   │
│  │  [+ Agregar manual]          │                   │
│  └──────────────────────────────┘                   │
│                                                      │
│          [Finalizar onboarding →]                    │
└──────────────────────────┬───────────────────────────┘
                           │
                           │  Guarda en:
                           │  ├─ Firestore: /users/{uid}/profile
                           │  ├─ Firestore: /users/{uid}/appliances
                           │  ├─ Firestore: /users/{uid}/inventory
                           │  └─ Cloud Storage: gs://bucket/fridge/{uid}/
                           │
                           ▼

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  USO DIARIO (loop principal)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

                    ┌─────────────────────────────────┐
                    │      HOME / DASHBOARD            │
                    │  🩸 Hierro hoy: 1.2 / 1.5 mg    │
                    │  ████████░░ 80%                  │
                    │                                  │
                    │  ⚠️  Conflicto detectado          │
                    │  Yogurt a las 12:30 —             │
                    │  cerca del almuerzo con hierro   │
                    │                                  │
                    │  [📸 Registrar comida]            │
                    │  [🥗 Ver recomendaciones]         │
                    │  [🛒 Inventario despensa]         │
                    └────────────┬────────────────────┘
                                 │
              ┌──────────────────┼──────────────────────┐
              │                  │                       │
              ▼                  ▼                       ▼
   ┌───────────────┐  ┌────────────────────┐  ┌────────────────────┐
   │ REGISTRAR     │  │  RECOMENDACIONES   │  │   INVENTARIO       │
   │ COMIDA        │  │                    │  │   DESPENSA         │
   │               │  │  Basadas en:       │  │                    │
   │ 1. Foto plato │  │  ✓ Stock refri     │  │  Hígado    200g    │
   │    ↓          │  │  ✓ Electrodmést.   │  │  Naranja   3u      │
   │ 2. Hora       │  │  ✓ Hierro pendiente│  │  Arroz     500g    │
   │    [12:30 ▼]  │  │                    │  │  Leche     1L      │
   │               │  │  💡 Almuerzo suger.:│  │                    │
   │ 3. Confirmar  │  │  Sangrecita + limón │  │  [📷 Nueva foto]  │
   │    alimentos  │  │  Cocción: sartén    │  │  [+ Agregar]      │
   └───────┬───────┘  └────────────────────┘  └────────────────────┘
           │
           ▼

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  PIPELINE DE ANÁLISIS (por cada comida)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  USUARIO                   FRONTEND               BACKEND (Cloud Run)
  ──────                    ────────               ───────────────────
  📷 Foto del plato
        │
        └──────────────────► POST /api/analyze-food
                             (multipart: imagen + hora)
                                     │
                              ┌──────▼──────────────────────────────────┐
                              │  1. Upload imagen → Cloud Storage       │
                              │     gs://bucket/meals/{uid}/{uuid}.jpg  │
                              └──────┬──────────────────────────────────┘
                                     │
                              ┌──────▼──────────────────────────────────┐
                              │  2. Vertex AI — Gemini Vision           │
                              │     Model: gemini-4-hydrogen             │
                              │     Auth: ADC (SA roles/aiplatform.user) │
                              │                                          │
                              │     Input: imagen del plato              │
                              │     Output (JSON tipado):                │
                              │     {                                    │
                              │       foods: [                           │
                              │         { name: "Hígado de pollo",       │
                              │           quantity_grams: 100,           │
                              │           confidence: 0.95,             │
                              │           category: "carne" }           │
                              │         { name: "Arroz blanco",          │
                              │           quantity_grams: 150,           │
                              │           confidence: 0.88,             │
                              │           category: "cereal" }          │
                              │         { name: "Naranja, jugo",         │
                              │           quantity_ml: 150,             │
                              │           confidence: 0.92,             │
                              │           category: "fruta" }           │
                              │       ],                                 │
                              │       meal_type: "almuerzo",             │
                              │       contains_iron_rich: true           │
                              │     }                                    │
                              └──────┬──────────────────────────────────┘
                                     │
                              ┌──────▼──────────────────────────────────┐
                              │  3. Motor Nutricional (Python puro)     │
                              │     NutritionCalculator.analyze_meal()  │
                              │                                          │
                              │  ┌─────────────────────────────────┐   │
                              │  │  Hierro Total                   │   │
                              │  │  Hígado: (8.5 × 100) / 100 = 8.5mg │
                              │  │  Arroz:  (0.2 × 150) / 100 = 0.3mg │
                              │  │  TOTAL: 8.8 mg                  │   │
                              │  └─────────────────────────────────┘   │
                              │                                          │
                              │  ┌─────────────────────────────────┐   │
                              │  │  Biodisponibilidad               │   │
                              │  │  Hígado (hemo): 25% base        │   │
                              │  │  + Vit C naranja: → no suma      │   │
                              │  │    (hemo ya absorbe bien)        │   │
                              │  │  Arroz (no hemo): 5% → 15%      │   │
                              │  │    + Vit C: triplica absorción   │   │
                              │  │                                  │   │
                              │  │  Hierro Absorbible:              │   │
                              │  │  Hígado: 8.5 × 0.25 = 2.13 mg  │   │
                              │  │  Arroz:  0.3 × 0.15 = 0.04 mg  │   │
                              │  │  TOTAL ABSORBIBLE: 2.17 mg ✅   │   │
                              │  └─────────────────────────────────┘   │
                              │                                          │
                              │  ┌─────────────────────────────────┐   │
                              │  │  Detección de Conflictos        │   │
                              │  │  Comidas del día con hierro:    │   │
                              │  │   - Almuerzo 12:30 ✓            │   │
                              │  │   - Yogurt 13:00 ⚠️             │   │
                              │  │  Δt = 30 min < 120 min          │   │
                              │  │  → CONFLICTO: Calcio + Hierro   │   │
                              │  └─────────────────────────────────┘   │
                              └──────┬──────────────────────────────────┘
                                     │
                              ┌──────▼──────────────────────────────────┐
                              │  4. Guardar en Firestore                │
                              │  /users/{uid}/meals/{mealId}            │
                              │  {                                       │
                              │    iron_total_mg: 8.8,                  │
                              │    iron_absorbable_mg: 2.17,            │
                              │    absorption_rate: 0.25,               │
                              │    score: 92,                           │
                              │    conflicts: [{ tipo: "hierro_calcio",  │
                              │      severidad: "alta" }],              │
                              │    image_gcs: "gs://bucket/..."         │
                              │  }                                       │
                              └──────┬──────────────────────────────────┘
                                     │
                        ◄────────────┘  Respuesta JSON al Frontend
                        │
                        ▼
              ┌──────────────────────────────────────────────┐
              │               RESULTADO EN APP               │
              │                                              │
              │  🥩 Hígado + 🍚 Arroz + 🍊 Naranja           │
              │  ─────────────────────────────────────────   │
              │  Hierro Total:      8.8 mg                   │
              │  Hierro Absorbible: 2.17 mg  ████████░░ 80% │
              │  Requerimiento (18m): 1.5 mg ✅ CUBIERTO    │
              │                                              │
              │  ✅ Vitamina C potencia la absorción 3x      │
              │  ⚠️  Yogurt a la 1pm: espera 2h más          │
              │                                              │
              │  💡 Sugerencia: agrega camu camu al próximo │
              │                 plato para potenciar más     │
              │                                              │
              │  Score: 92/100 ⭐⭐⭐⭐⭐                      │
              └──────────────────────────────────────────────┘
```

---

## Mapa de Pantallas

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PANTALLAS DEL PROTOTIPO                         │
├────────────┬──────────────┬───────────────┬────────────┬──────────────┤
│ ONBOARDING │  HOME        │  CAPTURA      │  RESULTADO │  SETTINGS    │
│            │              │  COMIDA       │            │              │
│ 1. Perfil  │ • Iron meter │ • Foto plato  │ • Hierro   │ • Electrod.  │
│ 2. Cocina  │ • Conflictos │ • Hora comida │   total    │   cocina     │
│ 3. Refri   │ • Recomendar │ • Confirm.    │ • Absorbib │ • Perfil     │
│   (foto)   │              │   alimentos   │ • Conflict │   niño       │
│            │              │               │ • Score    │ • Inventario │
└────────────┴──────────────┴───────────────┴────────────┴──────────────┘
```

---

## Integración de los Electrodomésticos en las Recomendaciones

```
┌─────────────────────────────────────────────────────────────┐
│          MOTOR DE RECOMENDACIONES (Cloud Run)                │
│                                                              │
│  Inputs:                                                     │
│  ├─ Inventario del refri (detectado por Gemini)             │
│  ├─ Electrodomésticos disponibles (del onboarding)          │
│  ├─ Hierro pendiente del día (Firestore)                    │
│  └─ Restricciones de conflictos (hora actual)               │
│                                                              │
│  Lógica:                                                     │
│  if tiene_sangrecita AND tiene_sartén:                       │
│    → recomendar: "Sangrecita frita + limón"  [Alto hierro]  │
│  elif tiene_hígado AND tiene_cocina:                         │
│    → recomendar: "Higadito saltado + naranja"               │
│  elif tiene_lentejas AND tiene_olla:                         │
│    → recomendar: "Sopa de lentejas + limón"  [Hierro noHemo]│
│                                                              │
│  Output: lista de recetas ordenada por hierro_absorbible_mg │
│  considerando solo ingredientes en inventario y             │
│  métodos de cocción disponibles                             │
└─────────────────────────────────────────────────────────────┘
```

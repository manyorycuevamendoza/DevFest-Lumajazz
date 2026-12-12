# IronCoach — UI/UX Design Document
<!-- taste-skill 2.5 · software · site-kind: software -->

> **Skill:** design-taste-frontend (tasteskill 2.5.1)
> **Tipo de producto:** App móvil web (Next.js PWA) · site-kind: software
> **Audiencia:** Madres y cuidadores de niños 6–35 meses, Perú · smartphone-first

---

## 1. Identidad Visual

### Paleta

| Token | Valor | Uso |
|---|---|---|
| `--action` | `#2D9E6B` (verde hierro) | Botón primario, links, foco, estado activo |
| `--g-main` | `#FAFAF8` (blanco cálido) | Fondo principal |
| `--g-alt` | `#F0F4EF` (verde muy pálido) | Secciones alternadas, cards |
| `--g-dark` | `#1A2B22` (verde oscuro) | Header, accents oscuros |
| `--ink` | `#1A1F1C` (casi negro cálido) | Texto principal 7:1 |
| `--muted` | `#6B7A72` (gris verdoso) | Labels, fechas, metadata |
| `--warn` | `#D97706` (ámbar) | Conflictos de horario |
| `--ok` | `#2D9E6B` (mismo que action) | Confirmaciones, check |
| `--danger` | `#DC2626` | Alertas críticas |

**Nunca** violeta/lavanda. El verde `#2D9E6B` es el único acento — viene del hierro (Fe) y la salud.

### Tipografía

- **Display / H1:** `Plus Jakarta Sans 700` — confianza, claridad
- **Body:** `Inter 400/500` — legibilidad en pantallas pequeñas
- **Mono (números nutricionales):** `JetBrains Mono` — valores numéricos precisos
- Tamaño mínimo: 16px para texto legible (nunca < 13px)
- Line-height: 1.6 para párrafos

### Iconografía

Iconos reales del sistema (no dibujados):
- Alimentos: emojis nativos del sistema (🥩🍊🫘)
- Acciones: Heroicons outline (stroke-width: 1.5)
- Estados: indicadores de color + texto, no solo color (accesibilidad)

---

## 2. Pantallas — Especificaciones

### PANTALLA 1: Onboarding — Perfil del Niño

**Propósito:** Personalizar las recomendaciones de hierro según edad y peso.

```
Estado: primera vez · sin datos previos
```

| Elemento | Especificación |
|---|---|
| Fondo | `--g-main` (blanco cálido) |
| Progreso | Barra lineal 3 pasos, `--action` como fill |
| H1 | "¿Para quién es IronCoach?" — 28px, Plus Jakarta, weight 700 |
| Subtítulo | "Te ayudamos a optimizar el hierro que absorbe tu bebé" — 16px, `--muted` |
| Campo Nombre | Label visible arriba, placeholder "Ana" |
| Campo Edad | Selector segmentado: 6-12m / 12-24m / 24-35m |
| Campo Peso | Input numérico + "kg", inputmode="decimal" |
| Toggle Suplemento | "¿Recibe suplemento de hierro?" — switch accesible |
| CTA | Botón primario full-width: "Continuar" · 48px · rounded-lg · `--action` |
| Micro-interaction | Botón deshabilitado hasta completar campos requeridos |

---

### PANTALLA 2: Onboarding — Electrodomésticos de Cocina

**Propósito:** Filtrar recetas a métodos de cocción disponibles en el hogar.
**Inspiración visual:** NeatEat appliance picker — grid de tarjetas con toggle.

```
Estado: paso 2 de 3 · sin selección inicial
```

| Elemento | Especificación |
|---|---|
| H1 | "¿Qué tienes en tu cocina?" — 24px, weight 700 |
| Subtítulo | "Solo te sugeriremos recetas que puedas hacer." — 16px, `--muted` |
| Grid | 3 columnas × 3 filas, gap 12px, padding 24px lateral |
| Card electrodoméstico | 100×100px, border-radius 16px, fondo `--g-alt` |
| Card seleccionada | border 2px `--action`, fondo `rgba(45,158,107,0.08)` |
| Emoji + label | Emoji 32px centrado, label 12px debajo, `--ink` |
| Contador | "● N de 9 seleccionados" — 13px, `--muted`, centrado bajo grid |
| CTA | "Siguiente" — deshabilitado si 0 seleccionados |

**Electrodomésticos del grid:**
```
[ 🍳 Cocina ]  [ ❄️ Refri ]   [ 📦 Microondas ]
[ 💨 Air Fryer] [ 🍚 Arrocera ] [ 🫕 Olla a presión ]
[ 🥤 Licuadora ] [ 🥘 Sartén ] [ 🔥 Horno ]
```

**Interacción:**
- Tap → toggle seleccionado/deseleccionado
- Vibración háptica leve en selección (si disponible)
- Animación: scale 0.95 → 1.00 en 150ms al seleccionar

---

### PANTALLA 3: Onboarding — Foto del Refrigerador

**Propósito:** Detectar inventario inicial automáticamente con Vertex AI.
**Inspiración:** Flujo de NeatEat pero con reconocimiento de alimentos peruanos.

```
Estado: paso 3 de 3 · cámara no activada
```

| Elemento | Especificación |
|---|---|
| H1 | "¿Qué tienes en el refrigerador?" — 24px, weight 700 |
| Ilustración | Placeholder del refri abierto (SVG simple) — 200×160px |
| Botón foto | "📷 Tomar foto al refri" — primario, full-width |
| Botón galería | "🖼️ Seleccionar imagen" — secundario, full-width |
| Skip | "Agregar ingredientes manualmente →" — link underline, 14px |

**Estado: analizando (loading)**
```
[ 🔄 Analizando tu refrigerador… ]
[ Barra de progreso indeterminada ]
[ Gemini está identificando alimentos ]
```

**Estado: resultado detectado**
```
┌─ Detectamos en tu refrigerador ─────────────────┐
│  ✓ Hígado de pollo    ~200g   [carne]           │
│  ✓ Naranja            3 unid  [fruta]           │
│  ✓ Arroz              ~500g   [cereal]          │
│  ✓ Leche entera       1L      [lácteo ⚠️]       │
│  ✓ Lentejas           1 bolsa [menestra]        │
│  [+ Agregar alimento]                           │
└──────────────────────────────────────────────────┘
     ⚠️ Los lácteos se muestran con alerta visual
        (reducen absorción de hierro)

[ Finalizar y abrir IronCoach → ]
```

---

### PANTALLA 4: Home / Dashboard

**Propósito:** Vista principal de uso diario — estado de hierro del día.

```
Estado: uso regular · datos del día disponibles
```

| Elemento | Especificación |
|---|---|
| Header | Fijo · 56px · `--g-dark` · logo + ícono perfil |
| Saludo | "Buenos días, María 👋" — 20px, weight 600 |
| H2 | "Hierro de hoy" — 16px, `--muted` |
| Medidor | Barra circular o lineal: hierro_absorbible / requerimiento_diario |
| Valor numérico | "1.2 / 1.5 mg" — JetBrains Mono 32px, `--ink` |
| Porcentaje | "80% del requerimiento" — 14px, `--muted` |

**Sección de conflictos (si hay):**
```
┌─ ⚠️ Conflicto detectado ───────────────────────┐
│  Yogurt (13:00) cerca del almuerzo con hierro  │
│  El calcio puede reducir la absorción un 50%   │
│  💡 Espera al menos 2 horas entre ellos        │
│                           [Entendido]          │
└────────────────────────────────────────────────┘
```
Background: `rgba(217,119,6,0.08)` · border-left 3px `--warn`

**CTAs del home:**
```
[ 📸 Registrar comida ]  ← primario, full-width
[ 🥗 Ver recetas sugeridas ]  ← secundario
[ 📋 Ver historial del día ]  ← link
```

---

### PANTALLA 5: Captura de Comida

**Propósito:** Fotografiar el plato y registrar la hora de consumo.

| Elemento | Especificación |
|---|---|
| Visor cámara | Full-screen preview o upload de imagen |
| Overlay guía | Marco redondeado que centra el plato |
| Hora comida | Selector de hora: HH:MM, default = hora actual |
| Tipo comida | Pills: Desayuno / Almuerzo / Cena / Snack |

**Estado: alimentos detectados (editable)**
```
┌─ Gemini detectó ────────────────────────────────┐
│  🥩 Hígado de pollo    [ 100g ▲▼ ]             │
│  🍚 Arroz blanco       [ 150g ▲▼ ]             │
│  🍊 Jugo de naranja    [ 150ml ▲▼ ]            │
│  [+ Agregar alimento que falta]                 │
└────────────────────────────────────────────────┘
[ Calcular hierro absorbible → ]
```

Stepper de cantidades: botones −/+ de 44px, label central con valor y unidad.

---

### PANTALLA 6: Resultado Nutricional

**Propósito:** Mostrar hierro absorbible, potenciadores, conflictos y score.

```
┌──────────────────────────────────────────────────┐
│  🍽️ Almuerzo — 12:30                             │
│  Hígado · Arroz · Naranja                        │
├──────────────────────────────────────────────────┤
│  HIERRO TOTAL      8.8 mg                        │
│  HIERRO ABSORBIBLE 2.17 mg  ▓▓▓▓▓▓▓▓░░  80%     │
│  SCORE             92 / 100  ⭐⭐⭐⭐⭐             │
├──────────────────────────────────────────────────┤
│  ✅ Potenciadores                                 │
│     Vitamina C (naranja) → absorción ×3          │
│                                                  │
│  ⚠️  Inhibidores activos                          │
│     Ninguno en esta comida                       │
├──────────────────────────────────────────────────┤
│  💡 Recomendación                                 │
│  Excelente combinación. Para la cena, agrega    │
│  camu camu o pimiento rojo para más vitamina C. │
├──────────────────────────────────────────────────┤
│  [ Registrar otra comida ]  [ Ver dashboard ]    │
└──────────────────────────────────────────────────┘
```

**Paleta del resultado:**
- Score 80–100: `--ok` (verde)
- Score 50–79: `--warn` (ámbar)
- Score < 50: `--danger` (rojo)

---

## 3. Componentes Reutilizables

### IronMeter (medidor de hierro)

```
Props: value (mg), target (mg), label
Variantes: circular | linear | mini

[Linear — full width]
Hierro absorbible de hoy
▓▓▓▓▓▓▓▓▓░░  1.2 / 1.5 mg  (80%)
              └─ color: --action si > 70%, --warn si 40-70%, --danger si < 40%

[Circular — home widget]
      ╭──────╮
     /  80%   \
    │  1.2 mg  │
     \        /
      ╰──────╯
```

### ConflictBanner

```
Props: conflict: { tipo, mensaje, recomendacion, severidad }
Variantes: alta (warn) | media (muted)

┌─ [⚠️ icon] [mensaje] ─────────────────────────────┐
│  [recomendacion en texto smaller]                 │
│                              [Entendido ×]        │
└───────────────────────────────────────────────────┘
```

### FoodCard (alimento detectado)

```
Props: food: { name, quantity, unit, category, confidence }

┌────────────────────────────────────┐
│  [emoji] Hígado de pollo  [carne] │
│          100 g            conf 95%│
│  [ − ] [ 100 ] [ + ]  g          │
└────────────────────────────────────┘
```

### ApplianceToggle

```
Props: name, emoji, selected
Estado: default | selected | disabled

┌──────────┐    ┌──────────┐
│    🍳    │    │    🍳    │  ← selected
│  Cocina  │    │  Cocina  │
│          │    │    ✓     │
└──────────┘    └──────────┘
  bg: --g-alt    bg: rgba(action, 0.08)
  border: none   border: 2px --action
```

---

## 4. Principios UX

### 1. Mínima fricción para el cuidador
- El flujo de captura de comida debe completarse en < 30 segundos
- Pre-selección inteligente de cantidades típicas (hígado: 80g default)
- Recordatorio visual del horario de la última comida con hierro

### 2. Nunca alarmista
- Usar "sugerencia" en lugar de "error"
- El score siempre se muestra con contexto positivo
- Los conflictos explican "por qué" y "qué hacer"

### 3. Contexto peruano visible
- Nombres de alimentos en español peruano (sangrecita, bofe, camu camu)
- Precios referenciales en soles cuando se sugieren compras
- Fotos de alimentos peruanos reales en las recomendaciones

### 4. Mobile-first estricto
- Touch targets mínimo 44×44px
- Scroll vertical únicamente
- Sin hover states como única interacción (todo funciona con tap)
- Safe areas respetadas (iPhone notch, Android nav bar)

---

## 5. Flujo de Navegación

```
Splash / Login (Firebase Auth)
        │
        ▼
¿Primera vez?
   │        │
   SÍ       NO
   │        │
   ▼        ▼
Onboarding  Home / Dashboard
(3 pasos)        │
   │        ┌────┴────┐
   └───────►│         │
            │  Home   │◄──────────────────┐
            │         │                   │
            └────┬────┘                   │
                 │                        │
         ┌───────┴───────┐                │
         │               │                │
         ▼               ▼                │
  📸 Captura      🥗 Recetas         📋 Historial
    comida         sugeridas           del día
         │               │
         ▼               │
  🔬 Resultado           │
    nutricional          │
         │               │
         └───────────────┘
                 │
                 ▼
              Home ◄────────────────────────┘
```

---

## 6. Estados de Carga y Error

| Estado | UI |
|---|---|
| Analizando imagen | Skeleton loader + "Gemini está analizando…" |
| Sin conexión | Toast: "Sin conexión. Los datos se guardan localmente." |
| Error Vertex AI | "No pudimos analizar la imagen. Intenta de nuevo o agrega manual." |
| Imagen sin comida | "No detectamos alimentos. ¿Está bien enfocado el plato?" |
| Confianza baja (<60%) | Alimento marcado como "revisar: [nombre]" editable |

---

## 7. Accesibilidad

- Contraste mínimo 4.5:1 en todo texto
- Alt text en todas las imágenes de alimentos
- Labels visibles en todos los inputs (nunca solo placeholder)
- Soporte de lector de pantalla (ARIA labels en íconos de acción)
- Modo alto contraste respetado (prefers-contrast: more)
- No dependencia de color como único indicador de estado (siempre + ícono o texto)

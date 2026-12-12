# IronCoach — Guía de Estilo Frontend en ASCII
<!-- taste-skill 2.5 · software · Next.js App Router + Tailwind CSS -->

## Referencia visual rápida para el equipo de frontend

---

## 1. Layout Base — Mobile First (390px)

```
┌────────────────────────────────────────┐  ← 390px ancho
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │  ← header fijo 56px
│  ☰  IronCoach 🩸                 👤   │     bg: --g-dark (#1A2B22)
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │
│                                        │
│  ← 24px →  CONTENT  ← 24px →          │  ← --gut: 24px laterales
│                                        │
│  [sección 1]                           │
│  altura: 100dvh - 56px (header)        │
│                                        │
│  [sección 2]                           │
│  altura: auto (mínimo 100dvh)          │
│                                        │
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │  ← action bar fijo 64px
│  [   📸 Registrar comida   ]           │     bg: --g-main
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │     border-top: 1px --ink/12
└────────────────────────────────────────┘
```

---

## 2. Sistema de Espaciado

```
Scale: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128

--s-1  = 4px   ·  micro gaps, icon margins
--s-2  = 8px   ·  between label and input
--s-3  = 12px  ·  gap en grids mobile
--s-4  = 16px  ·  padding interno cards
--s-5  = 24px  ·  padding lateral (--gut mobile)
--s-6  = 32px  ·  gap entre secciones
--s-7  = 48px  ·  padding vertical secciones
--s-8  = 64px  ·  hero padding bottom
--s-9  = 96px  ·  separación de bloques grandes
--s-10 = 128px ·  hero padding desktop

Nunca inventar valores intermedios (no: 10px, 15px, 20px, 36px).
Siempre usar los tokens del scale.
```

---

## 3. Sistema de Colores — Tokens CSS

```
:root {
  /* Acción / Brand */
  --action:   #2D9E6B;  /* verde hierro — ÚNICO acento */
  --action-h: #24855A;  /* hover del acento (10% más oscuro) */

  /* Fondos */
  --g-main:   #FAFAF8;  /* blanco cálido — fondo principal */
  --g-alt:    #F0F4EF;  /* verde pálido — secciones alt, cards */
  --g-dark:   #1A2B22;  /* verde oscuro — header, footer */

  /* Texto */
  --ink:      #1A1F1C;  /* casi negro — texto principal 7:1 */
  --muted:    #6B7A72;  /* gris verdoso — labels, metadata 4.5:1 */

  /* Estados */
  --ok:       #2D9E6B;  /* mismo que --action */
  --warn:     #D97706;  /* ámbar — conflictos */
  --danger:   #DC2626;  /* rojo — alertas críticas */

  /* Separadores */
  --hairline: rgba(26,31,28,0.12);  /* --ink al 12% */
}

USO CORRECTO:
✅  color: var(--ink)
✅  background: var(--g-alt)
✅  border: 1px solid var(--hairline)
✅  background: var(--action)   ← solo en botón primario

USO INCORRECTO:
❌  color: #333333
❌  background: green
❌  border-color: rgba(0,0,0,0.1)   ← usar --hairline
❌  color: purple / violet / lavender  ← PROHIBIDO
```

---

## 4. Tipografía

```
Font stack:
  --font-display: 'Plus Jakarta Sans', sans-serif;  /* headings */
  --font-body:    'Inter', sans-serif;               /* body */
  --font-mono:    'JetBrains Mono', monospace;       /* números */

Scale:
  --t-h1:    clamp(28px, 5vw, 48px)  weight: 700  font: display
  --t-h2:    clamp(22px, 4vw, 36px)  weight: 700  font: display
  --t-h3:    clamp(18px, 3vw, 24px)  weight: 600  font: body
  --t-lead:  18px                    weight: 400  font: body
  --t-body:  16px                    weight: 400  font: body  ← mínimo para leer
  --t-card:  15px                    weight: 500  font: body
  --t-small: 14px                    weight: 400  font: body
  --t-label: 13px                    weight: 500  font: body  ← NUNCA menos
  --t-stat:  32px                    weight: 700  font: mono  ← valores mg

Reglas:
  ✅  Sentence case siempre ("Registrar comida", no "REGISTRAR COMIDA")
  ✅  line-height: 1.6 en párrafos
  ✅  line-height: 1.2 en headings grandes
  ✅  max-width: 62ch en párrafos (class="measure")
  ❌  Nunca < 13px en ningún elemento
  ❌  Nunca caps/small-caps en labels
  ❌  Nunca letter-spacing en mayúsculas
```

---

## 5. Botones

```
Sistema de un solo look (declarado en <html data-buttons="solid">):

PRIMARIO — una sola acción principal por pantalla:
┌────────────────────────────────────────────────┐
│          Registrar comida                      │
└────────────────────────────────────────────────┘
  height: 48px · bg: --action · color: white
  font: 16px/500 · border-radius: 12px
  padding: 0 24px · full-width en mobile
  hover: bg: --action-h · transform: translateY(-1px)
  active: transform: translateY(0px) · scale: 0.98

SECUNDARIO — acción alternativa:
┌────────────────────────────────────────────────┐
│          Ver recetas sugeridas                 │  ← borde, sin fill
└────────────────────────────────────────────────┘
  height: 48px · bg: transparent · color: --action
  border: 1.5px solid --action · border-radius: 12px
  hover: bg: rgba(--action, 0.06)

DESHABILITADO:
┌────────────────────────────────────────────────┐
│          Siguiente                             │  ← opacidad reducida
└────────────────────────────────────────────────┘
  opacity: 0.4 · cursor: not-allowed · no hover effects

REGLAS:
  ✅  Exactamente UN botón primario por pantalla (nunca dos llenos)
  ✅  Mínimo 44px de height para touch target
  ✅  El label describe la acción exacta
  ❌  Nunca gradiente en botón
  ❌  Nunca sombra en botón
  ❌  Nunca botón "ghost" sin ningún borde
```

---

## 6. Cards

```
CARD STANDARD (alimento detectado):
┌────────────────────────────────────────────┐
│  🥩  Hígado de pollo            [carne]   │  ← 16px/500 · --ink
│      100 g · confianza 95%                 │  ← 13px · --muted
│                                            │
│      [ − ]  [ 100 g ]  [ + ]              │  ← stepper 44px touch
└────────────────────────────────────────────┘
  bg: --g-alt · border-radius: 16px · padding: 16px
  gap entre cards: 12px · border: none

CARD ELECTRODOMÉSTICO (toggle):
┌──────────┐    ┌──────────┐
│    🍳    │    │    🍳    │  ← selected state
│          │    │    ✓     │
│  Cocina  │    │  Cocina  │
└──────────┘    └──────────┘
  default:   bg: --g-alt, border: none
  selected:  bg: rgba(45,158,107,0.08), border: 2px solid --action
  size: calc((100% - 24px) / 3) × 100px
  border-radius: 16px · transition: all 150ms ease

CARD RESULTADO NUTRICIONAL:
┌────────────────────────────────────────────┐
│  🩸 Hierro absorbible                      │
│  2.17 mg                       92/100 ⭐   │  ← mono 32px
│  ▓▓▓▓▓▓▓▓▓░░░  de 1.5 mg recomendados     │  ← progress bar
├────────────────────────────────────────────┤  ← --hairline
│  ✅ Vitamina C potencia la absorción 3x   │
│  ⚠️  Yogurt a las 1pm: espera 2h           │
└────────────────────────────────────────────┘
  bg: white · border: 1px solid --hairline
  border-radius: 20px · padding: 20px
  box-shadow: 0 1px 4px rgba(0,0,0,0.06)
```

---

## 7. Progress / Iron Meter

```
LINEAL (home dashboard):

Hierro de hoy
▓▓▓▓▓▓▓▓░░░░  1.2 / 1.5 mg

<div class="iron-meter">
  <div class="iron-meter__track">
    <div class="iron-meter__fill" style="width: 80%"></div>  ← CSS transition
  </div>
  <span class="iron-meter__label">1.2 / 1.5 mg</span>
</div>

  track: height 8px · bg: --g-alt · border-radius: 999px
  fill:  bg: --action · transition: width 600ms ease-out
  fill > 100%: bg: --ok (saturado)
  fill 40-70%: bg: --warn
  fill < 40%: bg: --danger

CONFLICT BANNER:
┌─ ⚠️ ──────────────────────────────────────────┐
│  Yogurt (13:00) cerca del almuerzo             │
│  Calcio puede reducir absorción 50%            │
│  💡 Espera al menos 2 horas                    │
│                                  [Entendido ×] │
└────────────────────────────────────────────────┘
  bg: rgba(217,119,6,0.08)
  border-left: 3px solid var(--warn)
  border-radius: 0 12px 12px 0
  padding: 12px 16px
```

---

## 8. Formularios

```
CAMPO STANDARD:

Edad del niño (meses)
┌────────────────────────────────────────────┐
│  18                                        │  ← 16px input
└────────────────────────────────────────────┘

  label: 14px/500 · --ink · visible siempre (nunca solo placeholder)
  input: 48px height · bg: white · border: 1.5px solid --hairline
  focus: border-color: --action · outline: 3px solid rgba(--action, 0.2)
  error: border-color: --danger · + mensaje bajo el input en --danger
  placeholder: color --muted · nunca reemplaza el label

SELECTOR SEGMENTADO (tipo comida):
[ Desayuno ]  [ Almuerzo ]  [ Cena ]  [ Snack ]
  ↑ selected: bg: --action · color: white · font-weight 600
  default: bg: --g-alt · color: --ink

STEPPER (cantidad en gramos):
     [  −  ]  [  100 g  ]  [  +  ]
  btn: 44×44px · border-radius: 8px · bg: --g-alt
  valor: font-mono 16px · min-width: 80px · text-center
```

---

## 9. Animaciones y Micro-interacciones

```
Principles: sutil, rápido, funcional. Nunca decorativo.

ENTRADA de pantalla (data-enter):
  opacity: 0 → 1  en 200ms ease-out
  transform: translateY(8px) → translateY(0) en 200ms ease-out

CARD hover (desktop):
  transform: translateY(-2px) en 150ms ease
  box-shadow: 0 4px 12px rgba(0,0,0,0.08)

BOTÓN press:
  transform: scale(0.98) en 100ms ease

TOGGLE electrodoméstico:
  transform: scale(0.95) → scale(1.00) en 150ms ease
  border-color transition en 150ms

PROGRESS BAR (iron meter):
  width: 0% → N% en 600ms ease-out
  animado en mount, no en cada re-render

REGLAS:
  ✅  Respetar prefers-reduced-motion
  ✅  Duración: 100–300ms para interacciones, 300–600ms para transiciones
  ❌  Sin carouseles automáticos
  ❌  Sin rotaciones ni efectos 3D (no es producto tech/gaming)
  ❌  Sin timing por scroll (parallax)
```

---

## 10. Estructura de Archivos — Next.js App Router

```
frontend/src/
├── app/
│   ├── layout.tsx              ← providers, fonts, metadata
│   ├── page.tsx                ← home/dashboard
│   ├── onboarding/
│   │   ├── profile/page.tsx    ← paso 1
│   │   ├── kitchen/page.tsx    ← paso 2 (electrodomésticos)
│   │   └── fridge/page.tsx     ← paso 3 (foto refri)
│   ├── capture/page.tsx        ← foto del plato
│   ├── result/[mealId]/page.tsx ← resultado nutricional
│   ├── recipes/page.tsx        ← recomendaciones
│   └── history/page.tsx        ← historial
│
├── components/
│   ├── ui/
│   │   ├── Button.tsx          ← btn--primary | btn--secondary
│   │   ├── Card.tsx
│   │   ├── IronMeter.tsx       ← progress bar hierro
│   │   ├── ConflictBanner.tsx  ← alerta de conflicto
│   │   └── Stepper.tsx         ← +/- para cantidades
│   ├── onboarding/
│   │   ├── ApplianceToggle.tsx ← tarjeta electrodoméstico
│   │   └── FridgeScanner.tsx   ← upload + análisis
│   ├── food/
│   │   ├── FoodCard.tsx        ← alimento detectado editable
│   │   └── MealResult.tsx      ← resultado nutricional completo
│   └── layout/
│       ├── Header.tsx
│       └── ActionBar.tsx       ← barra fija inferior mobile
│
├── lib/
│   ├── firebase.ts             ← init Firebase
│   ├── api.ts                  ← cliente HTTP backend Cloud Run
│   └── constants.ts            ← APPLIANCES, FOOD_CATEGORIES
│
└── styles/
    └── globals.css             ← tokens CSS (:root), reset
```

---

## 11. Tokens Tailwind (tailwind.config.ts)

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        action:  '#2D9E6B',
        'action-h': '#24855A',
        ink:     '#1A1F1C',
        muted:   '#6B7A72',
        'g-main':'#FAFAF8',
        'g-alt': '#F0F4EF',
        'g-dark':'#1A2B22',
        warn:    '#D97706',
        danger:  '#DC2626',
      },
      fontFamily: {
        display: ['Plus Jakarta Sans', 'sans-serif'],
        body:    ['Inter', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'sm':  '8px',
        'md':  '12px',
        'lg':  '16px',
        'xl':  '20px',
        'btn': '12px',
      },
      spacing: {
        's1': '4px',  's2': '8px',  's3': '12px', 's4': '16px',
        's5': '24px', 's6': '32px', 's7': '48px', 's8': '64px',
      },
    },
  },
}
```

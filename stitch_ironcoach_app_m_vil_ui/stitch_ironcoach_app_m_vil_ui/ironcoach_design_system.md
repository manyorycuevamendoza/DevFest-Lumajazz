---
name: "IronCoach — Nutrición Materno-Infantil"
description: "Sistema de diseño cálido, accesible y claro para acompañar a madres y cuidadores en Perú en la prevención de la anemia infantil."
---

## Overview

IronCoach es un asistente nutricional móvil pensado para María, una madre joven en Perú con poco tiempo al cocinar y presupuesto ajustado. El diseño transmite calidez hogareña, confianza y claridad inmediata: nada frío, hospitalario ni clínico. La jerarquía visual prioriza respuestas accionables en segundos — cuánto hierro absorbe realmente el niño, qué combina bien y qué conviene separar — usando tarjetas suaves con bordes redondeados de 16px, botones táctiles amplios (mínimo 44px) para usar con una sola mano en la cocina y lenguaje cercano sin jerga médica.

## Colors

La paleta se inspira en la cocina y los ingredientes naturales peruanos: un fondo crema cálido y luminoso, verde salvia/esmeralda profundo para representar el hierro bien aprovechado y la buena absorción, terracota y ámbar cálido para alertas de conflicto de horario o inhibidores, y rojo suave reservado únicamente para advertencias críticas o acciones destructivas.

- **Primary (Verde Esmeralda / Salvia):** Representa vitalidad, hierro absorbible y potenciadores como la vitamina C.
- **Secondary (Terracota / Ámbar):** Señala inhibidores (como el calcio) y conflictos de horario que requieren atención práctica.
- **Surface (Crema Cálida):** Evita el blanco clínico puro y ofrece descanso visual en pantallas de gama media.
- **Error (Rojo Suave):** Reservado exclusivamente para advertencias críticas y eliminación de registros.

```yaml
colors:
  light:
    primary: "#C81E1E"
    on-primary: "#FFFFFF"
    primary-container: "#991B1B"
    on-primary-container: "#FFFFFF"
    primary-tint: "#FEF2F2"
    on-primary-tint: "#991B1B"
    optimal: "#2E7D32"
    on-optimal: "#FFFFFF"
    optimal-bar: "#388E3C"
    optimal-tint: "#ECFDF5"
    on-optimal-tint: "#1B5E20"
    secondary: "#B45309"
    on-secondary: "#FFFFFF"
    secondary-accent: "#D97706"
    secondary-container: "#FFFBEB"
    on-secondary-container: "#92400E"
    tertiary: "#991B1B"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FEF2F2"
    on-tertiary-container: "#991B1B"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEF2F2"
    on-error-container: "#991B1B"
    error-border: "#FECACA"
    card-hemo: "#FDF2F0"
    card-no-hemo: "#FEF9EE"
    card-potenciador: "#F0F9F4"
    background: "#FAF7F5"
    on-background: "#1C1917"
    surface: "#FAF7F5"
    surface-dim: "#EFEAE6"
    surface-bright: "#FAF7F5"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FDF2F0"
    surface-container: "#FAF7F5"
    surface-container-high: "#F5F0EC"
    surface-container-highest: "#EAE4DF"
    on-surface: "#1C1917"
    surface-variant: "#F0EAE6"
    on-surface-variant: "#57534E"
    outline: "#6B7280"
    outline-variant: "#F0EAE6"
    inverse-surface: "#1C1917"
    inverse-on-surface: "#FAF7F5"
```

## Typography

La tipografía combina **Instrument Sans** en titulares para aportar claridad y carácter moderno, con **Plus Jakarta Sans** en cuerpo y etiquetas por su excelente legibilidad en pantallas móviles pequeñas y su tono amigable. **Spline Sans Mono** se usa puntualmente para cifras tabulares de miligramos, gramos y horarios cuando se requiere precisión visual.

```yaml
typography:
  display-lg:
    fontFamily: "Instrument Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Instrument Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Instrument Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Instrument Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Diseño **mobile-first (390×844px)** en una sola columna fluida con márgenes laterales cómodos de 16px y separación vertical clara entre tarjetas. Todos los elementos interactivos cumplen con un área táctil mínima de **44×44px** para usarse con una sola mano mientras se cocina. La barra inferior fija de 3 pestañas deja un margen inferior suficiente en el contenido principal para evitar superposiciones.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 28px
  page-margin: 16px
```

## Elevation & Depth

Se emplea una estrategia combinada de **capas tonales cálidas** (`surface` → `surface-container-lowest` / `surface-container-low`) y **sombras ambientales muy suaves** (`0 4px 16px rgba(31, 27, 21, 0.06)`) para despegar tarjetas accionables sin bordes pesados ni contrastes duros. Las barras de navegación y botones flotantes usan sombra sutil y fondo sólido crema/blanco para mantener legibilidad total en dispositivos de gama media.

## Shapes

Bordes generosamente redondeados que evocan cercanía y seguridad infantil: **16px (`lg`)** es el estándar obligatorio para todas las tarjetas principales, **12px (`md`)** para botones e inputs, y **9999px (`full`)** para chips de semáforo, barras de progreso y el botón central destacado de captura.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transiciones rápidas y orgánicas al tocar botones (`100ms ease-out`) y al mostrar tarjetas de resultados o estados de análisis (`220ms cubic-bezier(0.2, 0, 0, 1)`). Se respeta `prefers-reduced-motion` y solo se animan propiedades de `transform`, `opacity` y color.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tono de voz:** Cálido, práctico, alentador y directo, hablado en español peruano cotidiano (sin tecnicismos como "biodisponibilidad sérica" o "ferritina"; usar "hierro que sí se aprovecha", "potencia", "reduce").
- **Acciones:** Verbos claros orientados al resultado ("Calcular hierro absorbible", "Tomar foto del plato", "Continuar con Google").
- **Aviso orientativo:** Siempre incluir de forma discreta y clara al pie que las cifras son estimaciones orientativas y no sustituyen indicación médica.
- **Unidades y horarios:** Formato `12:30 PM`, gramos en `g` / `ml`, hierro en `mg` y costos aproximados en soles (`S/ 0.50 aprox.`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

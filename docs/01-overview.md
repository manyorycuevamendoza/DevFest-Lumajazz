# IronCoach - Overview del Proyecto

## Información General

- **Proyecto:** IronCoach
- **Hackathon:** Google DevFest Lima 2026 · GDG Lima (UNMSM)
- **Track:** IA para Impacto Social
- **ODS:** 2 (Hambre cero), 3 (Salud y bienestar)

## Problema

En Perú, el **43.7% de niños de 6 a 35 meses presenta anemia**. El problema no es solo el diagnóstico o el acceso a suplementos, sino la **implementación en el hogar**:

- ❌ Combinaciones alimentarias que reducen la absorción del hierro
- ❌ Mala planificación de horarios entre comidas, lácteos y suplementos
- ❌ Familias desconocen cuánto hierro aportan sus alimentos
- ❌ Presupuestos limitados que dificultan mantener una alimentación adecuada

## Solución

**IronCoach** es un planner inteligente de alimentación, suplementación y presupuesto para niños de 6 a 35 meses. Ayuda a las familias a aprovechar mejor los alimentos disponibles en casa y a planificar comidas que favorezcan la absorción del hierro.

### Propuesta de Valor

No solo optimizamos **cuánto hierro** contiene un alimento, sino **cómo aprovecharlo mejor** según:
- Combinaciones alimentarias
- Horarios de consumo
- Costo accesible

## Diferenciadores Clave

1. **🧬 Biodisponibilidad:** Considera potenciadores e inhibidores de la absorción del hierro
2. **⏰ Reloj de conflictos:** Identifica conflictos entre comidas, lácteos y suplementos
3. **🇵🇪 Contexto peruano:** Alimentos locales (sangrecita, hígado, bofe, lentejas, camu camu) y precios referenciales
4. **🤖 IA como sensor:** Gemini interpreta imágenes y devuelve datos estructurados; los cálculos nutricionales son código determinístico

## Flujo Principal (Demo)

```
📸 Foto del plato/despensa
    ↓
🤖 Gemini reconoce alimentos
    ↓
📊 Datos estructurados
    ↓
⚙️ Motor nutricional calcula hierro absorbible
    ↓
💡 Recomendación visual al cuidador
```

## Principios del Proyecto

- ✅ Priorizar un MVP funcional y demostrable
- ✅ Evitar respuestas generativas para cálculos nutricionales
- ✅ Utilizar fuentes nutricionales oficiales peruanas
- ⚠️ No presentar estimaciones como mediciones clínicas exactas
- ⚠️ No diagnosticar anemia ni sustituir indicaciones médicas
- ✅ Diseñar para familias con presupuestos ajustados y acceso a smartphones

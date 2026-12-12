# IronCoach — Contexto del Hackathon

**Hackathon:** Google DevFest Lima 2026 · GDG Lima (UNMSM)
**Track:** IA para Impacto Social
**ODS:** 2 (Hambre cero), 3 (Salud y bienestar)

## 1. Problema

En Perú, el 43.7% de niños de 6 a 35 meses presenta anemia. No es solo un problema de diagnóstico o acceso a suplementos, sino de implementación en el hogar:

- Combinaciones alimentarias que reducen la absorción del hierro.
- Mala planificación de horarios entre comidas, lácteos y suplementos.
- Familias que desconocen cuánto hierro aportan realmente sus alimentos.
- Presupuestos limitados que dificultan mantener una alimentación adecuada.

## 2. Solución

**IronCoach**: planner inteligente de alimentación, suplementación y presupuesto para niños de 6 a 35 meses. Ayuda a las familias a aprovechar mejor los alimentos disponibles en casa y a planificar comidas que favorezcan la absorción del hierro.

**Propuesta de valor:** no optimizamos solo cuánto hierro contiene un alimento, sino cómo aprovecharlo mejor según combinaciones, horarios y costo.

## 3. Diferenciadores frente a la competencia

1. **Biodisponibilidad:** considera potenciadores e inhibidores de la absorción del hierro.
2. **Reloj de conflictos:** identifica posibles conflictos entre comidas, lácteos y suplementos.
3. **Contexto peruano:** alimentos locales (sangrecita, hígado, bofe, lentejas, camu camu) y precios referenciales.
4. **IA como sensor, no como calculadora:** Gemini interpreta imágenes y devuelve datos estructurados; los cálculos nutricionales son código determinístico, nunca respuestas generativas.

Ningún competidor (ALMA, Yico, Qasawi, Ayni Lab, Feratrack, NutriCam, Mealbird, NeatEat) combina visión artificial + biodisponibilidad + reloj de conflictos + contexto peruano a la vez.

## 4. Plantilla de entrega

- **NOMBRE DEL GRUPO:** *(definir)*
- **TRACK:** IA para Impacto Social
- **DESCRIPCIÓN BREVE:** IronCoach — planner que maximiza el hierro absorbible de niños de 6 a 35 meses, cruzando fotos del plato/despensa con horarios de consumo para evitar que el hierro se "pierda" por malas combinaciones, con presupuesto ajustado a alimentos peruanos.
- **TECNOLOGÍA:**
  - **Vertex AI (Gemini)** (visión + salida JSON estructurada) — sensor que convierte fotos del plato/despensa en datos estructurados; autenticación vía IAM/ADC, sin API key
  - **Google AI Studio** — prototipado y ajuste de los prompts de la parte visual
  - **Firebase AI Logic** — conecta la app directamente con los modelos Gemini vía Vertex AI (cliente + backend)
  - **Firebase Auth** — autenticación de cuidadores; Firebase ID Token verificado por el backend en Cloud Run
  - **Firestore** — inventario, usuarios y persistencia
  - **Cloud Run** — backend y motor nutricional determinístico en Python
  - **Cloud Storage** — almacenamiento persistente de fotos (Cloud Run es stateless)

## 5. Arquitectura

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| IA multimodal | Vertex AI (Gemini) | Reconocimiento de alimentos por imagen y extracción de JSON tipado; auth IAM/ADC |
| Prototipado de IA | Google AI Studio | Experimentación con prompts y respuestas estructuradas |
| Autenticación | Firebase Auth | Login de cuidadores; ID Token verificado en backend |
| Backend | Python / Cloud Run | Procesamiento y lógica de negocio |
| Base de datos | Firebase / Firestore | Inventario, usuarios, comidas y persistencia |
| Almacenamiento | Cloud Storage | Fotos de platos/despensa (Cloud Run es stateless) |
| Integración AI↔App | Firebase AI Logic | Conexión directa cliente/servidor con Gemini vía Vertex AI |
| Frontend | Next.js / React | Aplicación web móvil responsiva |
| Motor nutricional | Python | Cálculos determinísticos y reglas nutricionales |

**Principio arquitectónico:** separar la interpretación probabilística de la IA de los cálculos nutricionales determinísticos.

## 6. Flujo principal (lo que se demuestra en vivo)

```
Foto del plato/despensa → Gemini reconoce alimentos → datos estructurados
→ motor nutricional calcula hierro absorbible → recomendación visual al cuidador
```

Este es el flujo que valida la tesis del proyecto y el que se prioriza para la demo.

## 7. Features evaluadas y pospuestas (roadmap, no MVP)

Decisión: mantener el MVP enfocado en el motor nutricional (el diferenciador real ante el jurado) y dejar estas ideas como visión de futuro en el pitch, no como código a construir:

- **Formulario de filtros + modelado 3D con Three.js:** preguntar qué electrodomésticos tiene la familia y representarlos en 3D en el frontend. Vistoso pero caro en horas de hackathon (requiere assets 3D); no aporta al argumento central de absorción de hierro.
- **Gemini Live (voz en tiempo real):** permitiría que la cuidadora registre alimentos o consulte recomendaciones hablando con la app. Técnicamente demandante (streaming de audio bidireccional por WebSocket) para un valor que es complementario, no central. Si se quiere mostrar algo de voz en la demo sin construir la integración real, la opción barata es un botón de micrófono que dispara un audio pre-grabado.

## 8. Principios del proyecto

- Priorizar un MVP funcional y demostrable.
- Evitar depender de respuestas generativas para cálculos nutricionales.
- Utilizar fuentes nutricionales oficiales peruanas.
- No presentar estimaciones de hierro absorbido como mediciones clínicas exactas.
- No diagnosticar anemia ni sustituir indicaciones médicas.
- Diseñar para familias con presupuestos ajustados y acceso a smartphones.

## 9. Fuentes

- **UNICEF Perú** — https://www.unicef.org/peru/ — organismo de la ONU que publica datos y guías sobre nutrición infantil en el país.
- **Tabla Peruana de Composición de Alimentos (INS)** — lista oficial de cuánto hierro y otros nutrientes tiene cada alimento peruano.
- **Norma Técnica NTS N° 213-MINSA/DGIESP-2024** — norma del Ministerio de Salud que define cómo prevenir y tratar la anemia infantil en Perú.
- **OMS** — https://www.who.int/ — estándares clínicos de anemia usados como referencia.
- **Gemini API** — https://ai.google.dev/gemini-api/docs — documentación del modelo de IA que reconoce los alimentos en las fotos.
- **Firebase AI Logic** — https://firebase.google.com/docs/ai-logic — documentación de la herramienta que conecta la app directamente con Gemini.
- **Firebase / Firestore** — https://firebase.google.com/ — documentación de la base de datos de inventario y usuarios.
- **Google Cloud** — https://cloud.google.com/ — documentación de Cloud Run, donde corre el backend y el motor nutricional.
- **Three.js** — https://threejs.org/ — librería para objetos 3D en web (feature de roadmap, no del MVP).

## 10. Pendientes del equipo

- [ ] Definir nombre del grupo
- [ ] Definir impacto esperado (nº de familias/niños alcanzables)
- [ ] Definir qué se muestra exactamente en la demo (guion paso a paso)
- [ ] Asignar roles del equipo

# HierroPi — contexto consolidado del pitch

Documento de trabajo para construir la presentación de 10 diapositivas y mantener una sola versión del relato. Sustituye el nombre provisional **IronCoach** por **HierroPi** en el pitch.

## 1. Identidad del proyecto

- **Nombre:** HierroPi
- **Público principal:** madres, padres y cuidadores de niñas y niños de 6 a 35 meses en Perú.
- **Problema:** las familias preparan alimentos todos los días, pero no cuentan con una forma sencilla de estimar cuánto hierro aporta el plato ni cuánto podría aprovechar el cuerpo según la combinación de alimentos.
- **Solución:** una aplicación que analiza la fotografía de una comida, reconoce sus alimentos, estima el hierro y entrega recomendaciones prácticas para mejorar su aprovechamiento.
- **Frase principal:** **Más hierro hoy, más futuro mañana.**
- **Frase funcional:** **Una foto. Una estimación clara. Una recomendación útil.**
- **Cierre recomendado:** **Escanea un plato. Descubre su hierro. Mejora su futuro.**

### Descripción breve

HierroPi ayuda a las familias a conocer el aporte estimado de hierro de cada comida y a mejorar la combinación de alimentos con recomendaciones sencillas y adaptadas al contexto peruano.

### Diferenciadores que sí deben aparecer

1. Analiza una fotografía del plato con Gemini.
2. Usa un motor nutricional determinístico para estimar hierro total y hierro aprovechable.
3. Considera potenciadores e inhibidores de la absorción.
4. Detecta posibles conflictos entre comidas, lácteos, bebidas y suplementos según el horario registrado.
5. Incluye alimentos peruanos y recomendaciones accesibles.

### Límites que deben respetarse

- HierroPi **estima** el contenido y el aprovechamiento del hierro. No realiza una medición clínica exacta.
- HierroPi no diagnostica anemia.
- HierroPi no reemplaza al personal de salud ni modifica tratamientos o suplementos prescritos.
- Los síntomas como cansancio o falta de energía pueden tener varias causas. El gancho sirve para presentar el problema, no para diagnosticarlo.

## 2. Estilo visual acordado

- Formato 16:9 (1280 × 720 px), listo para presentación en vivo y exportación a PDF/PPT.
- **Base de fondo blanco puro (`#FFFFFF`)** en todas las diapositivas, con composición editorial limpia y amplio espacio libre.
- **Paleta de colores sólidos (sin tonos pastel):** los colores se aplican tal como son, con contraste nítido y uso intencional para jerarquía, acentos, cifras, etiquetas y bordes:
  - Verde: `#008645` (aprovechamiento, buenas combinaciones, validación y aciertos).
  - Azul: `#0E57E5` (tecnología, estructura, pasos del flujo y encabezados clave).
  - Rojo: `#D62D20` (alerta del problema, cifras de anemia y brechas).
  - Amarillo / Ámbar: `#FEA510` (énfasis, recomendaciones prácticas y llamadas de atención).
  - Blanco base: `#FFFFFF` (lienzo principal).
  - Neutros tipográficos: negro grafito `#111827` y gris oscuro `#374151` para lectura clara sobre blanco.
- **Sin elementos estéticos de IA:** evitar destellos, brillos neón, degradados futuristas, íconos genéricos de robots o decoración artificial. Priorizar líneas limpias, tipografía sólida, bloques bien alineados y datos claros.
- **Identidad visual:** incluir el logo oficial de **HierroPi** (`logo_hierropi.jpg`) en la portada, en la barra de marca discreta y en el cierre.
- **Tipografía:** títulos en `Plus Jakarta Sans` o `DM Sans`; texto de cuerpo en `Roboto`.
- **Estructura de pitch (180 segundos):** basada en el formato de pitch de hackatón — Portada (one-liner) → Gancho (0:15) → Problema con datos (0:30) → Usuaria (0:20) → Solución y flujo en 3 pasos + respaldo (1:00) → Diferenciación (0:20) → Equipo (0:20) → Cierre y demo (0:15).
- Una idea central por diapositiva, texto breve y fácil de leer durante la exposición.
- Evitar párrafos extensos, afirmaciones médicas absolutas y exceso de tarjetas.

## 3. Relato de las 10 diapositivas

### Diapositiva 1 — HierroPi

**Objetivo:** presentar el nombre y la propuesta de valor.

**En pantalla**

- **HierroPi**
- **Más hierro hoy, más futuro mañana.**
- Visual principal: un celular analizando el plato de un niño.

**Qué decir**

> HierroPi ayuda a las familias a descubrir cuánto hierro aporta cada comida y cómo aprovecharlo mejor.

### Diapositiva 2 — ¿Qué está faltando?

**Objetivo:** abrir con una situación cotidiana y reconocible.

**En pantalla**

> **Tu hijo come todos los días, pero sigue cansado y sin energía. Su plato parece completo… entonces, ¿qué está faltando?**

Visual: una madre observando el plato de su hijo. El plato parece completo, pero la madre aún tiene dudas.

**Qué decir**

> El problema no siempre se ve en el plato. Muchas familias no saben cuánto hierro consume su hijo ni cuánto puede aprovechar realmente su cuerpo.

### Diapositiva 3 — La anemia también limita su futuro

**Objetivo:** mostrar la magnitud del problema con dos cifras actuales y comparables.

**En pantalla**

#### 34,9 %

de los niños peruanos de 6 a 35 meses tuvo anemia en 2025.

**Más de 1 de cada 3 niños.**

#### 43,2 %

de los niños de zonas rurales presentó anemia.

**Más de 4 de cada 10.**

**Recuadro inferior**

> **Muchas familias alimentan con amor, pero necesitan saber cuánto hierro consume su hijo en cada comida y cuánto puede aprovechar realmente su cuerpo.**

**Fuente visible**

INEI, ENDES 2025: https://www.gob.pe/institucion/inei/noticias/1392685-el-34-9-de-la-poblacion-de-6-a-35-meses-de-edad-sufrio-de-anemia-en-el-2025

**Nota interna de precisión**

Usar juntos 34,9 % nacional y 43,2 % rural. No combinarlos con 43,4 % o 50,4 %, porque esas cifras de la ENDES 2025 corresponden a la metodología anterior de la RM 363-2022-MINSA. El par elegido sigue la nueva directriz utilizada por el INEI en su nota de mayo de 2026.

### Diapositiva 4 — Rosa quiere verlo crecer fuerte

**Objetivo:** presentar a la usuaria y convertir las cifras en una historia humana.

**Subtítulo**

**29 años · San Juan de Lurigancho · madre de Mateo, de 18 meses · persona ilustrativa**

**Tarjeta izquierda**

> **Le preparo comida con amor, pero no sé cuánto hierro está consumiendo.**

Resaltar en naranja: **cuánto hierro está consumiendo**.

Cambiar el ícono de bodega por una ilustración de una madre mirando el plato de su hijo.

**Bloques derechos**

- **YA LOGRÓ:** Preparar comidas caseras y variadas todos los días.
- **AHORA NECESITA:** Saber cuánto hierro aporta cada plato que consume Mateo.
- **SU BARRERA:** No tiene una forma sencilla de estimarlo ni de saber qué combinaciones ayudan a aprovecharlo mejor.

**Qué decir**

> Rosa no necesita más información complicada. Necesita una respuesta clara antes de servir el plato.

### Diapositiva 5 — HierroPi conoce el hierro de cada plato

**Objetivo:** explicar el flujo principal del producto en tres pasos.

**Subtítulo**

**Una foto. Una estimación clara. Una recomendación útil.**

**Paso 01 — Fotografía el plato**

Rosa toma una foto antes de servir la comida.

Visual: celular fotografiando un plato con alimentos locales.

**Paso 02 — HierroPi analiza**

Reconoce los alimentos y estima cuánto hierro contiene la comida.

Ejemplo de interfaz:

- Lentejas detectadas.
- Huevo detectado.
- Tomate detectado.
- Hierro estimado del plato.

**Paso 03 — Rosa mejora la comida**

HierroPi recomienda qué agregar o combinar para mejorar el aprovechamiento del hierro.

Ejemplo:

> **Agrega una fruta rica en vitamina C para aprovechar mejor el hierro.**

**Resultado inferior izquierdo**

✓ **Buena combinación**
Plato con mejor aprovechamiento del hierro.

**Resultado inferior derecho**

× **Puede mejorar**
HierroPi recomienda qué agregar o cambiar.

**Qué decir**

> Rosa no necesita hacer cálculos. Fotografía el plato, HierroPi estima su aporte de hierro y le muestra cómo mejorarlo.

### Diapositiva 6 — Cuando la fotografía no basta

**Objetivo:** mostrar la ruta alternativa y la seguridad del producto.

**En pantalla**

1. **HierroPi pide confirmar:** muestra los alimentos detectados y su nivel de confianza.
2. **Rosa corrige:** puede agregar, eliminar o buscar manualmente un alimento.
3. **HierroPi recalcula:** actualiza la estimación y la recomendación.

**Regla de respaldo**

> **Si la imagen no permite una estimación responsable, HierroPi no inventa el resultado y solicita más información.**

**Regla de seguridad**

> **HierroPi orienta la alimentación y recomienda acudir al establecimiento de salud ante dudas o síntomas.**

### Diapositiva 7 — El análisis nutricional, adaptado a la anemia infantil en Perú

**Objetivo:** comparar HierroPi con referentes reales sin exagerar sus limitaciones.

**Columnas**

- HierroPi
- NeatEat
- Snap N Eat
- Micron

**Tabla**

| Característica | HierroPi | NeatEat | Snap N Eat | Micron |
|---|:---:|:---:|:---:|:---:|
| Analiza el plato desde una fotografía | ✓ | — | ✓ | ✓ |
| Estima el hierro de la comida | ✓ | — | — | ✓ |
| Estima cuánto hierro puede aprovechar el cuerpo | ✓ | — | — | — |
| Se enfoca en niños y alimentos peruanos | ✓ | — | — | — |
| Detecta combinaciones y horarios que afectan el hierro | ✓ | — | — | — |

**Mensaje para explicar la comparación**

> NeatEat planifica comidas y presupuesto. Snap N Eat estima calorías y macronutrientes desde una fotografía. Micron registra 29 nutrientes, incluido el hierro. HierroPi se concentra en una necesidad específica: estimar el hierro del plato y ayudar a que los niños peruanos lo aprovechen mejor.

**Fuentes de la comparación**

- NeatEat: https://www.neateat.app/
- Snap N Eat: https://getsnapneat.com/
- Micron: https://www.micron-app.com/en
- Micronutrients de Micron: https://www.micron-app.com/en/micronutrient-tracker

**Notas de precisión**

- NeatEat crea planes semanales según presupuesto, dieta y objetivos de calorías o macronutrientes. Su página actual no declara análisis del plato mediante fotografía ni seguimiento de hierro.
- Snap N Eat analiza fotografías y estima calorías, proteínas, carbohidratos y grasas. Su página no declara seguimiento de hierro.
- Micron analiza fotografías y estima 29 nutrientes, incluido el hierro. Su página no declara cálculo de hierro absorbible, enfoque en anemia infantil o adaptación a alimentos peruanos.
- El símbolo “—” significa **función no declarada en la fuente oficial revisada**, no una afirmación absoluta sobre toda versión futura del producto.

### Diapositiva 8 — El equipo detrás de HierroPi

**Objetivo:** presentar al equipo con una responsabilidad clara por persona.

La carpeta de fotografías contiene:

- `Eduardo.jpeg`
- `foto_carnet_jazmin.png`
- `kevin.jpeg`
- `lucero.jpeg`
- `manyory.jpeg`

**Diseño**

Una fila de cinco fotografías con nombre, cargo y responsabilidad. Mantener las fotografías con el mismo recorte, tamaño y tratamiento visual.

**Roles por confirmar**

- Producto y pitch.
- Inteligencia artificial y Gemini.
- Backend y motor nutricional.
- Frontend y experiencia de usuario.
- Investigación nutricional y validación.

No inventar cargos. Asignarlos cuando el equipo confirme quién realizó cada responsabilidad.

### Diapositiva 9 — Cada plato puede cambiar su futuro

**Objetivo:** cerrar la historia de Rosa con una mejora concreta.

**En pantalla**

- HierroPi.
- Plato mejorado o resultado positivo de la aplicación.
- Rosa recibe una recomendación clara antes de servir la comida.

**Frase principal**

> **Ayudamos a las familias a conocer el hierro de cada plato y a aprovecharlo mejor.**

**Frase alternativa**

> **Más hierro hoy, más futuro mañana.**

### Diapositiva 10 — Prueba HierroPi

**Objetivo:** llevar al jurado directamente a la demostración.

**En pantalla**

- Código QR centrado.
- Enlace de la aplicación.
- Repositorio o contacto del equipo.
- Indicador breve: **Demo funcional**.

**Llamado final**

> **Escanea un plato. Descubre su hierro. Mejora su futuro.**

## 4. Guion corto del pitch

1. Una situación cotidiana genera la pregunta: el niño come, pero la familia no sabe si recibe suficiente hierro.
2. Las cifras muestran que la anemia infantil sigue siendo un problema nacional y que afecta con mayor fuerza al área rural.
3. Rosa representa a las familias que alimentan con dedicación, pero no pueden calcular el aporte ni el aprovechamiento del hierro.
4. HierroPi convierte una fotografía en datos estructurados y una recomendación comprensible.
5. La comparación muestra que las herramientas actuales planifican comidas, cuentan calorías o registran micronutrientes, pero no declaran el enfoque completo de HierroPi.
6. La demo prueba el flujo y el cierre invita al jurado a escanear el código QR.

## 5. Arquitectura que respalda la demo

```text
Fotografía del plato
    ↓
Gemini reconoce los alimentos y devuelve datos estructurados
    ↓
El usuario confirma o corrige los alimentos detectados
    ↓
El motor nutricional determinístico estima hierro total y aprovechable
    ↓
HierroPi detecta potenciadores, inhibidores y conflictos de horario
    ↓
La familia recibe una recomendación práctica
```

### Tecnologías

- Vertex AI con Gemini para interpretación visual.
- Google AI Studio para prototipar los prompts.
- Firebase AI Logic para integrar Gemini con la aplicación.
- Firebase Auth para cuidadores.
- Firestore para perfiles, comidas e historial.
- Cloud Storage para fotografías.
- Cloud Run y Python para el backend y el motor nutricional.
- Next.js y React para la aplicación web móvil.

### Principio técnico

Gemini funciona como sensor visual. El motor nutricional realiza los cálculos mediante reglas determinísticas y fuentes nutricionales controladas. La aplicación debe mostrar siempre que el resultado es una estimación.

## 6. Demo propuesta

1. Rosa abre HierroPi con el perfil de Mateo, de 18 meses.
2. Fotografía un plato con una fuente de hierro y una fuente de vitamina C.
3. Gemini reconoce los alimentos.
4. Rosa confirma o corrige el resultado.
5. HierroPi muestra hierro total estimado, hierro aprovechable estimado y la recomendación.
6. Se registra una comida o bebida posterior que genera una alerta de horario.
7. HierroPi propone una combinación u horario alternativo.

Preparar un video corto de respaldo por si la conexión a internet falla durante la demo.

## 7. Fuentes y respaldo

- INEI, ENDES 2025: https://www.gob.pe/institucion/inei/noticias/1392685-el-34-9-de-la-poblacion-de-6-a-35-meses-de-edad-sufrio-de-anemia-en-el-2025
- Tabla Peruana de Composición de Alimentos, Instituto Nacional de Salud.
- Norma Técnica NTS N.° 213-MINSA/DGIESP-2024.
- UNICEF Perú: https://www.unicef.org/peru/
- Organización Mundial de la Salud: https://www.who.int/
- Gemini API: https://ai.google.dev/gemini-api/docs
- Firebase AI Logic: https://firebase.google.com/docs/ai-logic

## 8. Pendientes antes de cerrar la presentación

- [ ] Confirmar los nombres y roles del equipo para la diapositiva 8.
- [ ] Colocar el enlace real y generar el QR de la demo.
- [ ] Confirmar el nombre del equipo.
- [ ] Validar las reglas nutricionales y los textos de recomendaciones con un profesional de salud.
- [ ] Revisar que las cifras de la diapositiva 3 mantengan la misma metodología.
- [ ] Reemplazar toda mención visible a IronCoach por HierroPi.
- [ ] Preparar el video de respaldo.
- [ ] Ensayar un pitch de duración definida y medir el tiempo por diapositiva.

# Script de Demostración - IronCoach

## Tiempo Total: 5 minutos

**Objetivo:** Demostrar el diferenciador clave de IronCoach: **biodisponibilidad del hierro** mediante el flujo completo de captura → análisis → recomendación.

---

## Preparación Pre-Demo

### Checklist Técnico
- [ ] Backend desplegado en Cloud Run funcionando
- [ ] Frontend accesible en Firebase Hosting
- [ ] Gemini API key válida
- [ ] Base de datos Firestore con datos de prueba
- [ ] 3 imágenes de prueba preparadas
- [ ] Video backup en caso de falla de red
- [ ] Slides de respaldo listos

### Datos de Prueba
Cargar en Firestore antes de la demo:
```json
{
  "users/demo_user": {
    "name": "María",
    "child": {
      "name": "Juanito",
      "age_months": 18,
      "has_anemia": true
    }
  }
}
```

### Imágenes de Demo
1. **Imagen 1:** Almuerzo con hierro + potenciador
   - Hígado de pollo (100g)
   - Arroz blanco (150g)
   - Jugo de naranja (200ml)

2. **Imagen 2:** Snack con inhibidor (conflicto)
   - Yogurt natural (200ml)
   - Galletas (50g)

3. **Imagen 3:** Cena balanceada
   - Lentejas (150g)
   - Tomate picado (50g)
   - Limón (jugo)

---

## Estructura de la Presentación

### 1. Contexto (45 segundos)

**[SLIDE 1: Problema]**

> "Hola, somos [NOMBRE DEL EQUIPO]. Les presentamos **IronCoach**.
>
> En Perú, **4 de cada 10 niños** menores de 3 años tienen anemia. No es solo falta de suplementos... es que **no sabemos aprovechar el hierro** de los alimentos.
>
> ¿El problema real? Combinaciones que bloquean la absorción, horarios mal planificados, y familias que desconocen qué tanto hierro aprovecha realmente su hijo."

**[SLIDE 2: Solución]**

> "IronCoach es un **planner nutricional inteligente** que maximiza el hierro absorbible. No solo mide cuánto hierro tiene el plato... mide **cuánto hierro aprovecha el cuerpo del niño**."

---

### 2. Demo en Vivo (3 minutos)

**[PANTALLA: App abierta en inicio]**

#### Escenario: María y Juanito

> "Conoce a María. Su hijo Juanito tiene 18 meses y anemia leve. Hoy preparó el almuerzo y quiere saber si está bien."

---

#### **PASO 1: Captura del Almuerzo (30 seg)**

**[ACCIÓN: Tomar foto del plato o subir imagen 1]**

> "María toma una foto del almuerzo de Juanito."

**[PANTALLA: Loading "Analizando alimentos..."]**

> "Nuestra IA con **Gemini Vision** reconoce automáticamente los alimentos..."

**[PANTALLA: Resultados de Gemini]**

```
✓ Detectados:
  • Hígado de pollo - 100g
  • Arroz blanco - 150g  
  • Jugo de naranja - 200ml
```

> "Hígado, arroz y jugo de naranja. Perfecto."

---

#### **PASO 2: Análisis de Biodisponibilidad (45 seg)**

**[ACCIÓN: Hacer clic en "Calcular hierro"]**

**[PANTALLA: Dashboard de hierro]**

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HIERRO TOTAL:        8.7 mg
HIERRO ABSORBIBLE:   2.6 mg  (30% de absorción)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ POTENCIADORES DETECTADOS:
   • Vitamina C (Jugo de naranja)
     → Aumenta absorción del hierro del arroz

📊 REQUERIMIENTO DIARIO: 1.5 mg
   Cubierto: 173% ✓

⭐ SCORE DE LA COMIDA: 95/100
```

> "Aquí está nuestro **diferenciador clave**: 
>
> El hígado tiene 8.7mg de hierro total, pero el cuerpo de Juanito solo absorberá **2.6mg**... que es el 30%.
>
> ¿Por qué 30% y no más? Porque el **jugo de naranja** tiene vitamina C, que **potencia la absorción** del hierro del arroz.
>
> Sin esa naranja, Juanito absorbería apenas 1.9mg. La naranja le dio 0.7mg extra. **Ese es el poder de la biodisponibilidad**."

---

#### **PASO 3: Detección de Conflicto (45 seg)**

**[ACCIÓN: Registrar segundo alimento - Imagen 2 (yogurt)]**

**[PANTALLA: Nueva captura]**

> "2 horas después, María le da yogurt a Juanito."

**[ACCIÓN: Subir imagen del yogurt, establecer hora 14:00]**

**[PANTALLA: Alerta roja aparece]**

```
⚠️ CONFLICTO DETECTADO

Yogurt consumido 2 horas después del almuerzo con hierro.

El calcio de los lácteos REDUCE la absorción 
del hierro hasta en 50%.

💡 RECOMENDACIÓN:
   Esperar al menos 3 horas entre hierro y lácteos.
   
   Próxima vez: dar el yogurt a las 15:00 o más tarde.
```

> "**¡Aquí está la magia!**
>
> IronCoach detectó un **conflicto de horarios**. El calcio del yogurt bloquea la absorción del hierro del almuerzo.
>
> María debería esperar 3 horas, no 2. Este tipo de error es **súper común** y es exactamente por qué los niños no mejoran de la anemia aunque coman bien."

---

#### **PASO 4: Recomendación Inteligente (30 seg)**

**[PANTALLA: Panel de recomendaciones]**

```
💡 RECOMENDACIONES PARA MAÑANA:

1. Mantener vitamina C en las comidas con hierro
   → Sugerencia: Agregar camu camu al jugo
   
2. Programar lácteos lejos de las comidas principales
   → Mejor horario: 10:00am (media mañana)

3. Próximo plato sugerido:
   • Sangrecita (50g) + Arroz + Limonada
   • Hierro absorbible estimado: 3.2mg
   • Costo: S/. 3.50
```

> "Y finalmente, **recomendaciones inteligentes** para el próximo día:
>
> No solo le decimos qué comer, sino **cuándo** comerlo y **con qué combinarlo** para maximizar el hierro."

---

### 3. Diferenciadores vs Competencia (45 segundos)

**[SLIDE 3: Comparación]**

| Feature | Otros apps | IronCoach |
|---------|------------|-----------|
| Reconoce alimentos | ✓ | ✓ |
| Calcula hierro total | ✓ | ✓ |
| **Biodisponibilidad** | ✗ | **✓** |
| **Reloj de conflictos** | ✗ | **✓** |
| **Alimentos peruanos** | ✗ | **✓** |

> "¿Qué nos hace diferentes?
>
> 1. **Biodisponibilidad**: No solo cuánto hierro tiene, sino cuánto se absorbe
> 2. **Reloj de conflictos**: Detecta errores de horarios que bloquean el hierro
> 3. **Contexto peruano**: Sangrecita, camu camu, bofe... alimentos que las familias peruanas usan.
>
> Ningún competidor hace las tres cosas a la vez."

---

### 4. Impacto y Siguiente Pasos (30 segundos)

**[SLIDE 4: Impacto]**

> "Nuestro objetivo:
> - **Piloto con 10 familias** en centros de salud de Lima en enero
> - **100 familias en 6 meses** vía partnerships con UNICEF y MINSA
> - **Meta 1 año**: Reducir anemia infantil en 20% en zonas piloto
>
> IronCoach no reemplaza a un médico... **empodera a las familias** para aprovechar cada comida."

**[SLIDE 5: Stack Tecnológico]**

```
• Gemini API (Vision + Function Calling)
• Google AI Studio (Prototipado)
• Cloud Run (Backend Python)
• Firestore (Base de datos)
• Firebase Hosting (Frontend)
```

> "Todo construido sobre **Google Cloud** y con **Gemini** como el cerebro que convierte fotos en datos."

---

### 5. Cierre (15 segundos)

> "**IronCoach**: Maximizando cada miligramo de hierro para combatir la anemia infantil en Perú.
>
> Gracias. ¿Preguntas?"

---

## Plan B: Video Backup

Si falla la conexión o el sistema:

**[REPRODUCIR VIDEO PRE-GRABADO]**
- Duración: 2 minutos
- Muestra el flujo completo funcionando
- Narración en off explicando cada paso

Luego continuar con slides estáticas:
- Comparación de competencia
- Stack tecnológico
- Impacto esperado

---

## Preguntas Frecuentes (Preparación)

### **P: ¿Cómo saben que las estimaciones de Gemini son correctas?**
**R:** Gemini tiene un confidence score. Validamos con la Tabla Peruana de Alimentos. Las cantidades son estimaciones visuales, pero los cálculos de biodisponibilidad son **determinísticos** basados en ciencia nutricional.

### **P: ¿Qué pasa si la familia no tiene smartphone?**
**R:** Fase MVP es para familias con acceso a smartphone (90% de Lima urbana). En el roadmap: versión WhatsApp bot para zonas rurales.

### **P: ¿Pueden diagnosticar anemia?**
**R:** **No.** IronCoach es una herramienta educativa y de planificación. El diagnóstico lo hace un médico. Nosotros ayudamos con la **implementación** en casa.

### **P: ¿Por qué no usar una app de nutrición genérica?**
**R:** Porque no consideran biodisponibilidad ni alimentos peruanos. Ninguna app te dice "no tomes leche 2 horas después de comer hígado" ni te sugiere "agrega camu camu".

### **P: ¿Cómo monetizan?**
**R:** Fase 1: Gratuito para familias, financiado por ONGs/MINSA. Fase 2: Freemium (básico gratis, premium con nutricionista virtual). Fase 3: B2B con centros de salud.

### **P: ¿Por qué Gemini y no otro modelo?**
**R:** Integración nativa con Google Cloud, function calling robusto, multimodal out-of-the-box. También consideramos el soporte a largo plazo de Google.

---

## Materiales de Respaldo

### Screenshots Clave
1. ✅ Alimentos detectados por Gemini
2. ✅ Dashboard de hierro absorbible
3. ✅ Alerta de conflicto de horarios
4. ✅ Recomendaciones del día

### Datos de Demo
- Usuario: `demo@ironcoach.app`
- Password: `DevFest2026!`
- Niño: Juanito, 18 meses

### URLs
- **App:** https://ironcoach-devfest.web.app
- **Backend:** https://ironcoach-backend-xxx.run.app
- **GitHub:** https://github.com/[tu-equipo]/ironcoach

---

## Checklist Final (1 hora antes)

- [ ] Laptop cargada (y con cargador)
- [ ] Internet funcionando (tener backup móvil)
- [ ] Demo user con datos cargados
- [ ] 3 imágenes de prueba listas
- [ ] Video backup descargado localmente
- [ ] Slides en modo presentador
- [ ] Clicker/control remoto funcionando
- [ ] Timer visible (5 minutos)
- [ ] Agua para los presentadores
- [ ] Ensayo completo 1 vez

---

## Distribución de Roles en Presentación

### **Presentador Principal** (habla)
- Introduce el problema
- Narra la demo
- Explica diferenciadores
- Cierre e impacto

### **Co-presentador** (opera)
- Maneja laptop y navegación
- Sube imágenes
- Hace clic en botones
- Cambia slides

### **Backup** (monitorea)
- Timer visible
- Verifica que todo funcione
- Listo para saltar si hay problema técnico
- Responde preguntas si las hay

---

## Timing Exacto (Práctica con cronómetro)

| Minuto | Sección |
|--------|---------|
| 0:00 - 0:45 | Contexto + Problema |
| 0:45 - 1:15 | Solución (intro) |
| 1:15 - 1:45 | Demo Paso 1: Captura |
| 1:45 - 2:30 | Demo Paso 2: Biodisponibilidad |
| 2:30 - 3:15 | Demo Paso 3: Conflicto |
| 3:15 - 3:45 | Demo Paso 4: Recomendación |
| 3:45 - 4:30 | Diferenciadores |
| 4:30 - 5:00 | Impacto + Cierre |

**Total:** 5:00 minutos exactos

---

## Post-Demo: Networking

Preparar para conversaciones con jurado:

- **Tarjetas con QR code** apuntando a la app
- **1-pager impreso** con problema, solución, stack
- **Email de contacto** del equipo
- **LinkedIn del proyecto** (opcional)

**Frase de elevator pitch (15 segundos):**
> "IronCoach usa IA para ayudar a familias peruanas a maximizar el hierro absorbible de sus comidas, detectando combinaciones y horarios que bloquean la nutrición. Combatimos la anemia infantil con cada plato."

---

¡Éxito en la demo! 🚀

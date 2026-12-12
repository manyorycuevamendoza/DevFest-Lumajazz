# Roadmap de Desarrollo - MVP

## Estrategia de Construcción

**Principio:** Priorizar el **motor nutricional diferenciador** sobre características secundarias. El objetivo es demostrar el valor único de IronCoach en la demo del hackathon.

## Fases de Desarrollo

### ✅ Fase 0: Setup Inicial (Pre-hackathon)
**Tiempo estimado:** 2-3 horas

- [x] Crear proyecto en GCP y Firebase
- [x] Configurar Gemini API
- [x] Habilitar servicios necesarios
- [x] Configurar repositorio Git
- [x] Documentación técnica base

### 🎯 Fase 1: Motor Nutricional Core (PRIORITARIO)
**Tiempo estimado:** 6-8 horas

#### Backend - Motor de Cálculos
- [ ] Implementar clase `NutritionCalculator`
  - [ ] Carga de Tabla Peruana de Alimentos
  - [ ] Cálculo de hierro por alimento
  - [ ] Reglas de biodisponibilidad (potenciadores/inhibidores)
  - [ ] Detección de conflictos de horarios
- [ ] Implementar reglas nutricionales
  - [ ] Hierro hemo vs no hemo
  - [ ] Vitamina C (potenciador)
  - [ ] Calcio/taninos/fitatos (inhibidores)
  - [ ] Ventana de tiempo entre alimentos conflictivos
- [ ] Tests unitarios del motor

**Entregable:** Motor que dado un conjunto de alimentos + horarios devuelve hierro absorbible estimado.

### 🎯 Fase 2: Integración con Gemini (PRIORITARIO)
**Tiempo estimado:** 4-6 horas

#### IA - Reconocimiento de Alimentos
- [ ] Configurar Gemini Vision API
- [ ] Implementar prompt para reconocimiento de alimentos
- [ ] Configurar function calling para respuestas estructuradas
- [ ] Mapear respuestas de Gemini a Tabla Peruana
- [ ] Manejo de errores y casos edge
- [ ] Validación de respuestas

**Formato de salida esperado:**
```json
{
  "foods": [
    {
      "name": "Hígado de pollo",
      "quantity_grams": 100,
      "confidence": 0.95
    },
    {
      "name": "Arroz blanco",
      "quantity_grams": 150,
      "confidence": 0.87
    }
  ]
}
```

### 🎯 Fase 3: Backend API (PRIORITARIO)
**Tiempo estimado:** 4-5 horas

#### Endpoints Cloud Run
- [ ] `POST /api/analyze-food` - Recibe imagen, devuelve alimentos reconocidos
- [ ] `POST /api/calculate-iron` - Recibe alimentos + horarios, devuelve hierro absorbible
- [ ] `GET /api/recommendations` - Genera recomendaciones basadas en inventario
- [ ] `GET /health` - Health check
- [ ] Integración con Firestore
- [ ] Manejo de errores y validaciones
- [ ] Dockerfile y despliegue a Cloud Run

### 🎯 Fase 4: Frontend Básico (PRIORITARIO)
**Tiempo estimado:** 6-8 horas

#### Pantallas Esenciales
- [ ] **Pantalla 1: Captura de Alimentos**
  - [ ] Upload de imagen (cámara o galería)
  - [ ] Preview de imagen
  - [ ] Loading state mientras Gemini analiza
  - [ ] Mostrar alimentos reconocidos
  - [ ] Permitir editar cantidades
  - [ ] Agregar horario de consumo
- [ ] **Pantalla 2: Dashboard de Hierro**
  - [ ] Visualización de hierro total
  - [ ] Hierro absorbible (con biodisponibilidad)
  - [ ] Alertas de conflictos detectados
  - [ ] Recomendaciones básicas
- [ ] **Pantalla 3: Inventario**
  - [ ] Lista de alimentos registrados
  - [ ] Filtrar por fecha
  - [ ] Eliminar alimentos

#### Integración
- [ ] Firebase SDK configurado
- [ ] Conexión con backend Cloud Run
- [ ] Manejo de estados de carga
- [ ] Manejo de errores
- [ ] Responsive design básico

### ⏸️ Fase 5: Funcionalidades Secundarias (SI HAY TIEMPO)
**Tiempo estimado:** 4-6 horas

- [ ] Autenticación de usuarios (Firebase Auth)
- [ ] Persistencia de inventario en Firestore
- [ ] Histórico de consumo
- [ ] Gráficos de evolución (Chart.js)
- [ ] Presupuesto por alimento
- [ ] Export de reporte PDF

### 🚫 Fuera del MVP (Roadmap Futuro)

Estas features se mencionan en el pitch como "visión de futuro" pero NO se construyen:

#### Formulario de Electrodomésticos + 3D
- Formulario que pregunta qué electrodomésticos tiene la familia
- Modelado 3D con Three.js de la cocina
- **Razón:** Vistoso pero no aporta al diferenciador central (biodisponibilidad)
- **Esfuerzo:** 8-12 horas (assets 3D, integración)

#### Gemini Live (Voz en tiempo real)
- Integración con Gemini Live API
- Streaming de audio bidireccional por WebSocket
- Registro de alimentos por voz
- **Razón:** Complementario, no central para la demo
- **Esfuerzo:** 10-15 horas (integración compleja)

**Alternativa barata para la demo:** Botón de micrófono que reproduce un audio pre-grabado simulando la interacción.

## Distribución de Tareas (Sugerida)

### Equipo Backend (2 personas)
- **Dev 1:** Motor nutricional + reglas de biodisponibilidad
- **Dev 2:** Integración Gemini + API endpoints

### Equipo Frontend (2 personas)
- **Dev 3:** Captura de alimentos + integración con backend
- **Dev 4:** Dashboard + inventario + UI/UX

### Equipo DevOps/Data (1 persona)
- **Dev 5:** Setup cloud, despliegue, tablas nutricionales

## Criterios de Éxito del MVP

### Must Have (Requerido para la demo)
- ✅ Usuario puede tomar foto de un plato
- ✅ Gemini reconoce los alimentos
- ✅ Sistema calcula hierro absorbible considerando biodisponibilidad
- ✅ Sistema detecta al menos 1 conflicto (ej: lácteos con hierro)
- ✅ Muestra recomendación clara al usuario

### Nice to Have (Mejora la demo)
- 🎯 Histórico de alimentos registrados
- 🎯 Gráfico visual de hierro del día
- 🎯 Autenticación de usuarios

### Out of Scope (No esencial)
- ❌ Modelado 3D
- ❌ Integración de voz en tiempo real
- ❌ Sistema de notificaciones push
- ❌ App móvil nativa

## Timeline del Hackathon (12 horas)

### Hora 0-2: Setup y Fundación
- Configuración de equipos
- Revisión de arquitectura
- Setup de ambiente local
- Primera integración con Gemini

### Hora 2-6: Desarrollo Core
- Motor nutricional funcionando
- Integración Gemini completa
- Backend API desplegado en Cloud Run
- Frontend con captura de imagen

### Hora 6-9: Integración y Features
- Conexión frontend-backend completa
- Dashboard de hierro
- Detección de conflictos
- Testing end-to-end

### Hora 9-11: Refinamiento
- Bug fixes
- Mejoras de UX
- Preparación de datos de demo
- Ensayo de la presentación

### Hora 11-12: Preparación Final
- Preparar demo flow
- Screenshots/video backup
- Documentación final
- Pitch deck

## Estrategia de Demo

### Escenario de Demostración
1. **Contexto:** María, madre de un niño de 18 meses con anemia leve
2. **Problema:** No sabe si las combinaciones que prepara ayudan o bloquean el hierro
3. **Solución:** Usa IronCoach

### Flow de Demo (3 minutos)
```
1. Toma foto del almuerzo (arroz, hígado, naranja)
   → Gemini reconoce: arroz (200g), hígado (100g), jugo naranja (150ml)

2. Sistema analiza:
   → Hierro total: 8.5mg
   → Hierro absorbible: 2.1mg (25% de absorción)
   → ✅ Vitamina C potencia la absorción

3. Registra segundo alimento (yogurt a las 2pm)
   → ⚠️ Conflicto detectado: Almuerzo con hierro fue a las 12pm
   → Calcio del yogurt puede reducir absorción
   → Recomendación: Esperar al menos 2 horas

4. Dashboard muestra:
   → Progreso de hierro del día
   → Alertas de mejora
   → Sugerencia: Agregar camu camu al próximo plato
```

## Métricas de Éxito (Post-hackathon)

### Técnicas
- ✅ Precisión de Gemini > 80% en reconocimiento de alimentos peruanos
- ✅ Tiempo de respuesta < 3 segundos
- ✅ 0 errores críticos durante la demo

### Impacto (Proyección)
- 📊 10 familias piloto en el primer mes
- 📊 100 familias en 6 meses
- 📊 50% de mejora en adherencia a suplementación
- 📊 Reducción de 20% en anemia infantil (meta 1 año)

## Próximos Pasos Post-MVP

1. **Validación con usuarios reales**
   - Piloto con 10 familias en centros de salud
   - Feedback de pediatras y nutricionistas

2. **Mejoras del motor**
   - Integrar más alimentos peruanos
   - Refinar reglas de biodisponibilidad
   - Ajustar recomendaciones por edad

3. **Features avanzadas**
   - Integración con wearables
   - Alertas inteligentes
   - Comunidad de madres

4. **Escala**
   - App móvil nativa (iOS/Android)
   - Integración con MINSA
   - Partnerships con ONGs

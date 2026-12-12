# Documentación Técnica - IronCoach

Documentación completa para el desarrollo y despliegue de IronCoach en la Hackathon DevFest Lima 2026.

## Índice de Documentos

### 📋 [01 - Overview del Proyecto](./01-overview.md)
Visión general del proyecto, problema que resuelve, propuesta de valor y principios fundamentales.

**Contenido:**
- Contexto de anemia infantil en Perú
- Solución propuesta
- Diferenciadores clave
- Flujo principal de la aplicación

**Para quién:** Todo el equipo (lectura obligatoria)

---

### 🏗️ [02 - Arquitectura del Sistema](./02-architecture.md)
Diseño técnico completo del sistema, stack tecnológico y decisiones de arquitectura.

**Contenido:**
- Diagrama de componentes
- Stack tecnológico detallado
- Flujo de datos
- Principios arquitectónicos

**Para quién:** Desarrolladores backend, frontend y DevOps

---

### ☁️ [03 - Setup de Infraestructura en la Nube](./03-setup-cloud.md)
Guía paso a paso para configurar toda la infraestructura en Google Cloud Platform y Firebase.

**Contenido:**
- Configuración de GCP y Firebase
- Habilitar APIs necesarias
- Configurar Gemini API
- Despliegue de backend (Cloud Run)
- Despliegue de frontend (Firebase Hosting)
- Monitoreo y troubleshooting

**Para quién:** DevOps, líder técnico

**⏱️ Tiempo estimado:** 2-3 horas

---

### 🗺️ [04 - Roadmap de Desarrollo MVP](./04-mvp-roadmap.md)
Plan de desarrollo priorizado para construir el MVP durante el hackathon.

**Contenido:**
- Fases de desarrollo priorizadas
- Distribución de tareas por equipo
- Timeline del hackathon (12 horas)
- Criterios de éxito
- Features fuera de scope

**Para quién:** Todo el equipo (planificación)

**⏱️ Timeline:** 12 horas de hackathon

---

### ⚙️ [05 - Motor Nutricional](./05-nutrition-engine.md)
Especificaciones técnicas del motor de cálculos nutricionales determinísticos.

**Contenido:**
- Conceptos de biodisponibilidad
- Reglas de cálculo de hierro absorbible
- Detección de conflictos de horarios
- Tabla de alimentos peruanos
- Implementación en Python
- Tests unitarios

**Para quién:** Desarrolladores backend (prioritario)

---

### 🤖 [06 - Integración con Gemini API](./06-gemini-integration.md)
Guía completa para integrar Gemini Vision como sensor de alimentos.

**Contenido:**
- Configuración de Gemini API
- Prompt engineering
- Function calling (respuestas estructuradas)
- Implementación completa
- Manejo de errores
- Testing y optimizaciones

**Para quién:** Desarrolladores backend (IA)

---

### 🎬 [07 - Script de Demostración](./07-demo-script.md)
Guion completo para la presentación del proyecto ante el jurado.

**Contenido:**
- Preparación pre-demo
- Estructura de presentación (5 minutos)
- Demo paso a paso
- Plan B (video backup)
- Preguntas frecuentes
- Timing exacto y roles

**Para quién:** Presentadores, todo el equipo (revisión)

**⏱️ Duración:** 5 minutos

---

### 📁 [08 - Estructura de Carpetas del Proyecto](./08-project-structure.md)
Estructura *lean* de directorios y archivos para implementar el MVP sin *overengineering*.

**Contenido:**
- Árbol de carpetas (`backend/`, `frontend/`, configuración Firebase)
- Responsabilidad de cada archivo
- Decisiones anti-*overengineering*
- Orden recomendado de implementación

**Para quién:** Desarrolladores backend y frontend

---

## Orden de Lectura Sugerido

### Para Todo el Equipo
1. ✅ [01 - Overview](./01-overview.md) - **Lectura obligatoria**
2. ✅ [04 - MVP Roadmap](./04-mvp-roadmap.md) - **Planificación**
3. ✅ [07 - Demo Script](./07-demo-script.md) - **1 día antes**

### Para Backend Developers
1. [02 - Arquitectura](./02-architecture.md)
2. [05 - Motor Nutricional](./05-nutrition-engine.md) - **Prioritario**
3. [06 - Integración Gemini](./06-gemini-integration.md) - **Prioritario**
4. [03 - Setup Cloud](./03-setup-cloud.md)

### Para Frontend Developers
1. [02 - Arquitectura](./02-architecture.md)
2. [04 - MVP Roadmap](./04-mvp-roadmap.md) - Sección "Frontend Básico"
3. [03 - Setup Cloud](./03-setup-cloud.md) - Sección "Despliegue Frontend"

### Para DevOps/Infraestructura
1. [02 - Arquitectura](./02-architecture.md)
2. [03 - Setup Cloud](./03-setup-cloud.md) - **Completo**
3. [06 - Integración Gemini](./06-gemini-integration.md) - Sección "API Keys"

### Para Presentadores
1. [01 - Overview](./01-overview.md)
2. [07 - Demo Script](./07-demo-script.md) - **Memorizar**
3. [05 - Motor Nutricional](./05-nutrition-engine.md) - Sección "Conceptos Clave"

---

## Quick Start

### Pre-hackathon (Hacer antes del evento)

```bash
# 1. Clonar repositorio
git clone https://github.com/[tu-equipo]/ironcoach.git
cd ironcoach

# 2. Configurar GCP y Firebase (seguir doc 03)
# - Crear proyecto GCP
# - Habilitar APIs
# - Configurar Firestore
# - Obtener Gemini API key

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus API keys

# 4. Instalar dependencias
# Backend
cd backend && pip install -r requirements.txt

# Frontend
cd frontend && npm install
```

### Durante el Hackathon

**Hora 0-2: Setup**
- Revisar [04 - MVP Roadmap](./04-mvp-roadmap.md)
- Asignar tareas por equipo
- Verificar infraestructura cloud funcionando

**Hora 2-6: Desarrollo Core**
- Backend: Implementar motor nutricional ([doc 05](./05-nutrition-engine.md))
- Backend: Integrar Gemini ([doc 06](./06-gemini-integration.md))
- Frontend: Captura de imágenes

**Hora 6-9: Integración**
- Conectar frontend-backend
- Dashboard de hierro
- Testing end-to-end

**Hora 9-11: Refinamiento**
- Bug fixes
- UX improvements
- Preparar datos de demo

**Hora 11-12: Demo Prep**
- Ensayar presentación ([doc 07](./07-demo-script.md))
- Crear video backup
- Screenshots

---

## Recursos Externos

### APIs y Servicios
- [Gemini API Docs](https://ai.google.dev/gemini-api/docs)
- [Firebase AI Logic](https://firebase.google.com/docs/ai-logic)
- [Google Cloud Run](https://cloud.google.com/run/docs)
- [Firestore](https://firebase.google.com/docs/firestore)

### Datos Nutricionales
- [Tabla Peruana de Composición de Alimentos (INS)](https://repositorio.ins.gob.pe/)
- [Norma Técnica MINSA NTS 213-2024](https://www.gob.pe/minsa)
- [UNICEF Perú - Anemia Infantil](https://www.unicef.org/peru/)
- [WHO Iron Guidelines](https://www.who.int/nutrition/publications/micronutrients/guidelines/en/)

### Herramientas de Desarrollo
- [Google AI Studio](https://aistudio.google.com/)
- [Firebase Console](https://console.firebase.google.com/)
- [Google Cloud Console](https://console.cloud.google.com/)

---

## Contacto y Soporte

### Durante el Hackathon
- **Canal de Slack:** #ironcoach-devfest
- **Lead Técnico:** [Nombre] - [Email]
- **Lead de Producto:** [Nombre] - [Email]

### Issues y Bugs
- Crear issue en GitHub con label `bug` o `help-needed`
- Mencionar en Slack para atención inmediata

---

## Contribuciones

Este proyecto está en desarrollo activo durante la Hackathon DevFest Lima 2026.

**Equipo:**
- [Nombre 1] - Backend / Motor Nutricional
- [Nombre 2] - Backend / Integración Gemini
- [Nombre 3] - Frontend / UI
- [Nombre 4] - Frontend / Dashboard
- [Nombre 5] - DevOps / Cloud Infrastructure

---

## Licencia

Este proyecto se desarrolla como parte de la Hackathon DevFest Lima 2026.

Consultar `LICENSE` para más detalles.

---

## Changelog

### 2026-12-12
- ✅ Documentación técnica completa
- ✅ Setup de infraestructura en GCP/Firebase
- ✅ Preparación para hackathon

---

**🚀 ¡Vamos por el primer lugar!**

# DevFest-Lumajazz

## Description

### Hackathon DevFest Lima 2026

Los participantes tendrán el desafío de diseñar y desarrollar soluciones tecnológicas innovadoras que respondan a problemas reales usando Gemini o Gemma.

Los equipos podrán utilizar tecnologías, lenguajes de programación, frameworks, plataformas y herramientas de inteligencia artificial, de acuerdo con las condiciones establecidas por la organización.

Se valorará la creatividad, la implementación técnica, la funcionalidad y el impacto potencial de las soluciones desarrolladas.

### Datos del evento

- **Fecha:** sábado 12 de diciembre de 2026
- **Horario:** 09:00 a 18:00 h
- **Lugar:** Universidad Nacional Mayor de San Marcos
- **Equipos:** de 3 a 5 integrantes

## Submission

Para que un proyecto sea considerado válido, cada equipo deberá presentar:

1. **Kaggle Writeup**
2. **Repositorio de código fuente**
3. **Demostración funcional de la solución**

Cada equipo podrá presentar un único Writeup, el cual podrá editar y volver a enviar antes de la fecha y hora límite. Los Writeups que permanezcan como borradores o no hayan sido enviados mediante el botón Submit no serán considerados para la evaluación.

### 1. Kaggle Writeup

El Writeup constituye el informe del proyecto y deberá incluir:

- Nombre del equipo
- Nombre del proyecto
- Integrantes del equipo
- Problema identificado
- Solución propuesta
- Arquitectura de la solución
- Tecnologías utilizadas
- Impacto potencial
- Enlace al repositorio de código fuente
- Enlace a la demostración, cuando corresponda

### 2. Repositorio de código fuente

El equipo deberá proporcionar un enlace al repositorio que contiene el código fuente de su solución.

El repositorio deberá incluir la documentación necesaria para comprender la implementación y ejecutar el prototipo.

El jurado deberá contar con los permisos necesarios para acceder al código.

El enlace deberá agregarse en la sección Attachments, dentro de Project Links del Writeup.

### 3. Demostración funcional

Los equipos deberán demostrar el funcionamiento de su solución ante el jurado.

La demostración podrá realizarse mediante una aplicación web, aplicación móvil, notebook, prototipo ejecutable u otro mecanismo que permita validar el funcionamiento de la solución.

Los materiales complementarios podrán adjuntarse en la sección Attachments del Writeup.

## Track

Los participantes podrán desarrollar soluciones innovadoras utilizando inteligencia artificial dentro de las siguientes categorías:

### 1. IA para Impacto Social

Desarrollar soluciones basadas en IA utilizando Datos Abiertos del Perú para resolver problemas reales, alineados con uno o más Objetivos de Desarrollo Sostenible (ODS) de las Naciones Unidas.

### 2. Agentes de IA y Automatización

Crear agentes inteligentes capaces de razonar, utilizar herramientas, interactuar con APIs externas y automatizar procesos complejos.

### 3. Aplicaciones de IA Multimodal

Desarrollar aplicaciones que combinen texto, imágenes, audio y otras modalidades de datos para resolver problemas reales.

### 4. IA Local e Inteligencia Edge

Desarrollar aplicaciones de IA eficientes, orientadas a la privacidad y al procesamiento local en dispositivos o entornos Edge, utilizando modelos Gemini o Gemma compatibles con estos entornos.

### 5. Herramientas para Desarrolladores y Productividad

Crear herramientas basadas en IA que optimicen los flujos de desarrollo de software, automaticen tareas y mejoren la productividad de los desarrolladores.

---

**Nota:** Todos los proyectos de las cinco categorías serán evaluados bajo los mismos criterios de evaluación y podrán optar por el primer, segundo y tercer puesto de la Hackathon DevFest Lima 2026.

---

## 📚 Documentación Técnica

La documentación completa del proyecto IronCoach se encuentra en la carpeta [`/docs`](./docs):

- **[Overview del Proyecto](./docs/01-overview.md)** - Problema, solución y diferenciadores
- **[Arquitectura](./docs/02-architecture.md)** - Stack tecnológico y diseño del sistema
- **[Setup de Infraestructura en la Nube](./docs/03-setup-cloud.md)** - Configuración GCP/Firebase
- **[Roadmap MVP](./docs/04-mvp-roadmap.md)** - Plan de desarrollo priorizado
- **[Motor Nutricional](./docs/05-nutrition-engine.md)** - Especificaciones técnicas del core
- **[Integración con Gemini](./docs/06-gemini-integration.md)** - IA y reconocimiento de alimentos
- **[Script de Demo](./docs/07-demo-script.md)** - Guion para la presentación
- **[Flujo de Solución ASCII](./docs/08-solution-flow-ascii.md)** - Diagrama completo del prototipo
- **[UI/UX Design](./docs/09-ui-ux-design.md)** - Especificaciones de diseño (taste-skill)
- **[Guía de Estilo Frontend](./docs/10-frontend-ascii-style.md)** - Sistema de diseño en ASCII

👉 **[Índice completo de documentación](./docs/README.md)**

---

## 🚀 Ejecución Local y Configuración de `.env`

1. Completa tus valores reales de GCP y Firebase en el archivo [`.env`](./.env) tomando como referencia [`.env.example`](./.env.example).
2. **Backend (FastAPI + Motor Nutricional + Gemini):**
   ```bash
   cd backend
   python -m venv .venv
   pip install -r requirements.txt
   pytest test_nutrition.py -v
   uvicorn main:app --reload --port 8000
   ```
3. **Frontend (Next.js App Router + Static Export):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Para generar el build estático listo para Firebase Hosting (`frontend/out`):
   ```bash
   npm run build
   ```
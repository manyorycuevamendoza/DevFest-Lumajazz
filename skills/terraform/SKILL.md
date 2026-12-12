---
name: gcp-terraform
description: >-
  Provisiona, gestiona, audita y despliega infraestructura como código (IaC) en Google Cloud Platform (GCP) y Firebase utilizando Terraform (providers hashicorp/google y hashicorp/google-beta). Úsala cuando el usuario pida crear, modificar, validar o revisar archivos .tf para Cloud Run v2, Firestore, Secret Manager, Artifact Registry, IAM, cuentas de servicio, habilitación de APIs o backends remotos en GCS.
---

# Skill: Terraform para Google Cloud Platform (GCP)

Guía operativa basada en las [mejores prácticas oficiales de Terraform en Google Cloud](https://cloud.google.com/docs/terraform/best-practices-for-terraform) y la documentación del proveedor oficial [`hashicorp/google`](https://registry.terraform.io/providers/hashicorp/google/latest/docs).

---

## 1. Reglas Críticas de Arquitectura y Seguridad

1. **Versiones fijadas**: Exige `terraform >= 1.5.0` y los proveedores `hashicorp/google` / `hashicorp/google-beta` con restricción `~> 6.0`.
2. **Estado remoto encriptado**: Usa siempre un bucket de Google Cloud Storage (`backend "gcs"`) con versionado habilitado. Nunca subas `terraform.tfstate`, `.terraform/` ni archivos `.tfvars` con secretos al repositorio.
3. **Principio de menor privilegio (IAM)**:
   - **Prohibido** usar la cuenta de servicio predeterminada de Compute Engine o Cloud Run.
   - Crea una `google_service_account` dedicada por carga de trabajo (ej. `ironcoach-run-sa`).
   - Otorga permisos de Secret Manager (`roles/secretmanager.secretAccessor`) **a nivel del secreto** (`google_secret_manager_secret_iam_member`), nunca a nivel de todo el proyecto.
   - Usa `google_*_iam_member` (aditivo y no destructivo) en lugar de `google_*_iam_policy` o `google_*_iam_binding` para evitar revocar permisos del sistema o de otros servicios.
4. **Gestión segura de secretos**:
   - Define el contenedor `google_secret_manager_secret` en Terraform, pero **nunca** escribas claves crudas (`GEMINI_API_KEY`, tokens, JSON keys) en texto plano dentro de `.tf`. Inyecta el valor mediante `gcloud secrets versions add` o variables efímeras en CI/CD.
   - En Cloud Run (`env`), **fija una versión explícita** del secreto (ej. `version = "1"`) para garantizar arranques determinísticos; usa `volumes` si necesitas rotación dinámica con `latest`.
5. **Orden de dependencias explícito (`depends_on`)**:
   - Todo recurso de GCP depende de su `google_project_service` correspondiente con `disable_on_destroy = false`.
   - `google_cloud_run_v2_service` **debe** declarar `depends_on` sobre los bindings IAM de Secret Manager y Firestore, ya que Cloud Run valida el acceso a los secretos durante el despliegue.

---

## 2. Estructura Estándar de Directorios

Organiza el código Terraform en la carpeta `infra/` o `terraform/` del proyecto:

```text
infra/
├── backend.tf          # Configuración del backend remoto en GCS
├── versions.tf         # Versiones de Terraform y providers google / google-beta
├── variables.tf        # Definición tipada de variables (project_id, region, environment)
├── apis.tf             # Habilitación de APIs con google_project_service
├── iam.tf              # Service Accounts dedicadas y bindings de menor privilegio
├── secrets.tf          # Contenedores de Secret Manager (sin GEMINI_API_KEY — Vertex AI usa ADC)
├── database.tf         # Firestore Native (google_firestore_database)
├── storage.tf          # Cloud Storage bucket para imágenes de alimentos
├── registry.tf         # Artifact Registry para contenedores Docker
├── cloud_run.tf        # Servicios Cloud Run v2 (google_cloud_run_v2_service)
├── outputs.tf          # URLs de servicios, emails de SA, nombre del bucket y recursos
└── envs/
    ├── dev.tfvars      # Variables no sensibles por entorno
    └── prod.tfvars
```

---

## 3. Patrones Oficiales de Implementación (HCL)

### 3.1. Proveedores y Estado Remoto (`versions.tf` y `backend.tf`)

```hcl
# versions.tf
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 6.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

provider "google-beta" {
  project = var.project_id
  region  = var.region
}
```

```hcl
# backend.tf
terraform {
  backend "gcs" {
    bucket = "REPLACE_WITH_TFSTATE_BUCKET"
    prefix = "terraform/state/ironcoach"
  }
}
```

### 3.2. Habilitación Segura de APIs (`apis.tf`)

```hcl
locals {
  gcp_services = toset([
    "run.googleapis.com",
    "firestore.googleapis.com",
    "secretmanager.googleapis.com",
    "artifactregistry.googleapis.com",
    "aiplatform.googleapis.com",          # Vertex AI (Gemini) — sin API key
    "storage.googleapis.com",             # Cloud Storage para imágenes
    "identitytoolkit.googleapis.com",     # Firebase Auth
    "firebase.googleapis.com",
    "iam.googleapis.com",
  ])
}

resource "google_project_service" "enabled_apis" {
  for_each                   = local.gcp_services
  project                    = var.project_id
  service                    = each.value
  disable_dependent_services = false
  disable_on_destroy         = false
}
```

### 3.3. Identidad, Secret Manager y Firestore (`iam.tf`, `secrets.tf`, `database.tf`)

```hcl
# iam.tf — Cuenta de servicio dedicada para el backend en Cloud Run
resource "google_service_account" "cloud_run_sa" {
  account_id   = "${var.app_name}-run-sa"
  display_name = "Cloud Run Service Account (${var.app_name})"
  depends_on   = [google_project_service.enabled_apis["iam.googleapis.com"]]
}

# Acceso mínimo a Firestore desde Cloud Run vía ADC
resource "google_project_iam_member" "cloud_run_firestore_user" {
  project = var.project_id
  role    = "roles/datastore.user"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# Vertex AI (Gemini) — reemplaza la API key; Cloud Run se autentica vía ADC
resource "google_project_iam_member" "cloud_run_vertex_ai_user" {
  project = var.project_id
  role    = "roles/aiplatform.user"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# secrets.tf — Solo secretos de aplicación (ya NO incluye GEMINI_API_KEY)
# Vertex AI usa ADC automáticamente; si se necesita otro secreto, seguir este patrón:
# resource "google_secret_manager_secret" "example_secret" {
#   secret_id  = "example-secret"
#   replication { auto {} }
#   depends_on = [google_project_service.enabled_apis["secretmanager.googleapis.com"]]
# }

# storage.tf — Bucket privado para imágenes de alimentos subidas por los usuarios
resource "google_storage_bucket" "food_images" {
  name                        = "${var.project_id}-food-images"
  location                    = var.region
  uniform_bucket_level_access = true
  force_destroy               = var.environment != "prod"

  lifecycle_rule {
    action { type = "Delete" }
    condition { age = 90 }  # Limpiar imágenes de más de 90 días
  }

  depends_on = [google_project_service.enabled_apis["storage.googleapis.com"]]
}

# Acceso al bucket solo para la SA de Cloud Run (menor privilegio a nivel de bucket)
resource "google_storage_bucket_iam_member" "cloud_run_storage_admin" {
  bucket = google_storage_bucket.food_images.name
  role   = "roles/storage.objectAdmin"
  member = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# database.tf — Base de datos Firestore en modo Nativo colocada en la misma región que Cloud Run
resource "google_firestore_database" "default" {
  project                     = var.project_id
  name                        = "(default)"
  location_id                 = var.region
  type                        = "FIRESTORE_NATIVE"
  concurrency_mode            = "OPTIMISTIC"
  app_engine_integration_mode = "DISABLED"
  delete_protection_state     = var.environment == "prod" ? "DELETE_PROTECTION_ENABLED" : "DELETE_PROTECTION_DISABLED"

  depends_on = [google_project_service.enabled_apis["firestore.googleapis.com"]]
}
```

### 3.4. Artifact Registry y Cloud Run v2 (`registry.tf` y `cloud_run.tf`)

Usa siempre la API v2 (`google_cloud_run_v2_service`), recomendada oficialmente por Google Cloud sobre la versión v1 heredada (`google_cloud_run_service`).

```hcl
# registry.tf
resource "google_artifact_registry_repository" "backend_repo" {
  location      = var.region
  repository_id = "${var.app_name}-repo"
  description   = "Repositorio Docker para servicios backend"
  format        = "DOCKER"

  depends_on = [google_project_service.enabled_apis["artifactregistry.googleapis.com"]]
}

# cloud_run.tf
resource "google_cloud_run_v2_service" "backend" {
  name     = "${var.app_name}-backend"
  location = var.region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = google_service_account.cloud_run_sa.email
    timeout         = "60s"

    scaling {
      min_instance_count = 0
      max_instance_count = 10
    }

    containers {
      image = var.container_image

      resources {
        limits = {
          cpu    = "1"
          memory = "512Mi"
        }
        cpu_idle          = true # CPU solo asignada durante solicitudes (ahorro en Free Tier / MVP)
        startup_cpu_boost = true
      }

      env {
        name  = "GOOGLE_CLOUD_PROJECT"
        value = var.project_id
      }

      env {
        name  = "GOOGLE_CLOUD_LOCATION"
        value = var.region
      }

      # Vertex AI usa ADC automáticamente desde la SA adjunta — sin API key ni secrets
      # El nombre del bucket se inyecta como variable de entorno
      env {
        name  = "GCS_BUCKET_NAME"
        value = google_storage_bucket.food_images.name
      }

      startup_probe {
        http_get {
          path = "/health"
        }
        initial_delay_seconds = 2
        period_seconds        = 5
        failure_threshold     = 3
      }
    }
  }

  depends_on = [
    google_project_service.enabled_apis["run.googleapis.com"],
    google_project_iam_member.cloud_run_firestore_user,
    google_project_iam_member.cloud_run_vertex_ai_user,
    google_storage_bucket_iam_member.cloud_run_storage_admin,
  ]
}

# Permitir invocación HTTP pública si el backend expone una API consumida por el frontend
# (La validación de identidad de usuario se realiza vía Firebase ID Token dentro del backend)
resource "google_cloud_run_v2_service_iam_member" "public_invoker" {
  count    = var.allow_unauthenticated ? 1 : 0
  project  = google_cloud_run_v2_service.backend.project
  location = google_cloud_run_v2_service.backend.location
  name     = google_cloud_run_v2_service.backend.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
```

---

## 4. Flujo de Trabajo y Verificación Paso a Paso

Ejecuta siempre este procedimiento al crear o modificar infraestructura:

1. **Autenticación con Application Default Credentials (ADC)**:
   ```bash
   gcloud auth application-default login
   gcloud auth application-default set-quota-project <PROJECT_ID>
   ```
2. **Carga fuera de banda de valores secretos** (antes del primer `apply` de Cloud Run):
   ```bash
   # Crear la versión 1 del secreto sin guardarla en archivos ni historial de Git
   gcloud secrets versions add gemini-api-key --data-file=-
   ```
3. **Formateo y validación estática** (obligatorio antes de cualquier plan):
   ```bash
   terraform -chdir=infra init
   terraform -chdir=infra fmt -check -recursive
   terraform -chdir=infra validate
   ```
4. **Plan determinístico y revisión**:
   ```bash
   terraform -chdir=infra plan -var-file="envs/dev.tfvars" -out=tfplan
   ```
   - Verifica que no haya recreaciones destructivas inesperadas (`-/+`), especialmente en `google_firestore_database`.
   - Nunca ejecutes `terraform apply -auto-approve` en entornos compartidos o de producción sin inspección previa del `tfplan`.
5. **Aplicación y verificación post-despliegue**:
   ```bash
   terraform -chdir=infra apply tfplan
   ```
   Comprueba la salud del servicio desplegado:
   ```bash
   terraform -chdir=infra output
   ```

---

## 5. Referencias Oficiales de Google Cloud

- [Terraform on Google Cloud Overview](https://cloud.google.com/docs/terraform)
- [Best Practices for Using Terraform on Google Cloud](https://cloud.google.com/docs/terraform/best-practices-for-terraform)
- [Cloud Run v2 Terraform Reference (`google_cloud_run_v2_service`)](https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/cloud_run_v2_service)
- [Firestore Database Terraform Reference (`google_firestore_database`)](https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/firestore_database)
- [Secret Manager with Cloud Run Best Practices](https://cloud.google.com/run/docs/configuring/services/secrets)

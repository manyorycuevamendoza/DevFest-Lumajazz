variable "project_id" {
  type        = string
  description = "ID del proyecto GCP"
}

variable "region" {
  type        = string
  description = "Región GCP para los recursos"
  default     = "us-central1"
}

variable "app_name" {
  type        = string
  description = "Nombre base de la aplicación"
  default     = "ironcoach"
}

variable "environment" {
  type        = string
  description = "Entorno de despliegue"
  default     = "dev"
  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "El entorno debe ser 'dev' o 'prod'."
  }
}

variable "container_image" {
  type        = string
  description = "Imagen Docker para Cloud Run (formato: REGION-docker.pkg.dev/PROJECT/REPO/IMAGE:TAG)"
  default     = "us-docker.pkg.dev/cloudrun/container/hello:latest"
}

variable "allow_unauthenticated" {
  type        = bool
  description = "Permitir invocaciones HTTP públicas a Cloud Run"
  default     = true
}

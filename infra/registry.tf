resource "google_artifact_registry_repository" "backend_repo" {
  location      = var.region
  repository_id = "${var.app_name}-repo"
  description   = "Repositorio Docker para el backend de ${var.app_name}"
  format        = "DOCKER"

  depends_on = [google_project_service.enabled_apis["artifactregistry.googleapis.com"]]
}

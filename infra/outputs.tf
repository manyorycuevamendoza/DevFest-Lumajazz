output "cloud_run_url" {
  description = "URL pública del servicio Cloud Run"
  value       = google_cloud_run_v2_service.backend.uri
}

output "service_account_email" {
  description = "Email de la Service Account de Cloud Run"
  value       = google_service_account.cloud_run_sa.email
}

output "food_images_bucket" {
  description = "Nombre del bucket de Cloud Storage para imágenes"
  value       = google_storage_bucket.food_images.name
}

output "artifact_registry_repo" {
  description = "URL del repositorio de Artifact Registry"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.backend_repo.repository_id}"
}

output "firestore_database" {
  description = "ID de la base de datos Firestore"
  value       = google_firestore_database.default.name
}

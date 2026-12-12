resource "google_storage_bucket" "food_images" {
  name                        = "${var.project_id}-food-images"
  location                    = var.region
  uniform_bucket_level_access = true
  force_destroy               = var.environment != "prod"

  lifecycle_rule {
    action { type = "Delete" }
    condition { age = 90 }
  }

  depends_on = [google_project_service.enabled_apis["storage.googleapis.com"]]
}

resource "google_storage_bucket_iam_member" "cloud_run_storage_admin" {
  bucket = google_storage_bucket.food_images.name
  role   = "roles/storage.objectAdmin"
  member = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

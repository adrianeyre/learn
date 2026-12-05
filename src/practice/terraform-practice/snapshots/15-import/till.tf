# The café's till. It was made by hand with docker run, then imported (import.tf).
resource "docker_container" "till" {
  name         = "cafe-till"
  image        = "nginx:1.30.8-alpine"
  network_mode = "cafe-net"

  # The image sets these, not us: leave them as they are.
  lifecycle {
    ignore_changes = [env]
  }
}

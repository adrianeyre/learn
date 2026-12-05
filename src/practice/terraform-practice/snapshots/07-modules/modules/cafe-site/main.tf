# A café web page: one nginx container serving one page on one port.
# Call it once for each page the café needs.

terraform {
  required_providers {
    docker = {
      source = "kreuzwerker/docker"
    }
  }
}

resource "docker_image" "nginx" {
  name         = "nginx:1.31.0-alpine"
  keep_locally = true
}

resource "docker_container" "site" {
  name  = var.name
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = var.port
  }

  upload {
    file    = "/usr/share/nginx/html/index.html"
    content = var.page
  }

  networks_advanced {
    name = var.network
  }
}

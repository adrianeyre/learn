# The café's menu page, written as code: Terraform makes it look like this.
# This is the "declarative" way: it says WHAT you want, and Terraform works out the steps.

terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "4.7.0"
    }
  }
}

provider "docker" {}

resource "docker_image" "nginx" {
  name         = "nginx:1.30.8-alpine"
  keep_locally = true
}

resource "docker_container" "menu" {
  name  = "cafe-menu"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = 8080
  }

  upload {
    file    = "/usr/share/nginx/html/index.html"
    content = file("${path.module}/site/index.html")
  }
}

# The café's menu page, written as code: Terraform makes it look like this.

terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "4.7.0"
    }
  }
}

provider "docker" {}

locals {
  # Every container, network and volume starts with this, so you can spot the café's things in docker ps.
  prefix = "cafe"
  # The menu page, filled in from the menu variable.
  menu_page = templatefile("${path.module}/site/menu.html.tmpl", {
    cafe_name = var.cafe_name
    menu      = var.menu
  })
}

# A data source reads something that already exists, without making or changing it.
# This one asks Docker Hub for the image's digest: a fingerprint that changes if the image is rebuilt.
data "docker_registry_image" "nginx" {
  name = "nginx:1.31.0-alpine"
}

resource "docker_image" "nginx" {
  name         = data.docker_registry_image.nginx.name
  keep_locally = true
  # Pull the image again if its digest ever changes.
  pull_triggers = [data.docker_registry_image.nginx.sha256_digest]
}

resource "docker_container" "menu" {
  name  = "${local.prefix}-menu"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = var.menu_port
  }

  upload {
    file    = "/usr/share/nginx/html/index.html"
    content = local.menu_page
  }

  # Using the network's name is an implicit dependency: Terraform makes the network first.
  networks_advanced {
    name = docker_network.cafe.name
  }

  # The menu finds the orders store by its name on the network. That's only text here, so Terraform can't see
  # the link: depends_on is an explicit dependency, telling it to start the orders store first.
  env        = ["ORDERS_HOST=${local.prefix}-orders"]
  depends_on = [docker_container.orders]
}

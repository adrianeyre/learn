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

resource "docker_image" "nginx" {
  name         = "nginx:1.30.8-alpine"
  keep_locally = true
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
}

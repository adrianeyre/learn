# The café: two web pages made by our own module, and the orders store (orders.tf).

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
}

# A module from the Terraform Registry, written by HashiCorp: it fills in every .tmpl file in site/.
module "pages" {
  source  = "hashicorp/dir/template"
  version = "1.0.2"

  base_dir = "${path.module}/site"
  template_vars = {
    cafe_name = var.cafe_name
    menu      = var.menu
  }
}

# Our own module, called twice with different inputs.
module "menu" {
  source = "./modules/cafe-site"

  name    = "${local.prefix}-menu"
  port    = var.menu_port
  page    = module.pages.files["menu.html"].content
  network = docker_network.cafe.name

  # The menu finds the orders store by its name on the network, which Terraform can't see from here:
  # depends_on is an explicit dependency, telling it to start the orders store first.
  depends_on = [docker_container.orders]
}

module "specials" {
  source = "./modules/cafe-site"

  name    = "${local.prefix}-specials"
  port    = var.menu_port + 1
  page    = module.pages.files["specials.html"].content
  network = docker_network.cafe.name
}

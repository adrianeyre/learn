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
  # Each workspace gets its own names and ports, so they can all run side by side. The default workspace
  # keeps the plain names: cafe-menu on port 8080. The dev workspace makes cafe-dev-menu on port 8180.
  workspace = terraform.workspace
  prefix    = local.workspace == "default" ? "cafe" : "cafe-${local.workspace}"
  port      = var.menu_port + lookup({ dev = 100, prod = 200 }, local.workspace, 0)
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
  port    = local.port
  page    = module.pages.files["menu.html"].content
  network = docker_network.cafe.name

  # The menu finds the orders store by its name on the network, which Terraform can't see from here:
  # depends_on is an explicit dependency, telling it to start the orders store first.
  depends_on = [docker_container.orders]
}

module "specials_board" {
  source = "./modules/cafe-site"

  name    = "${local.prefix}-specials"
  port    = local.port + 1
  page    = module.pages.files["specials.html"].content
  network = docker_network.cafe.name
}

# We renamed module "specials" to "specials_board". This tells Terraform it's the same thing under a new
# name, so it moves it in the state instead of destroying the old one and making a new one.
moved {
  from = module.specials
  to   = module.specials_board
}

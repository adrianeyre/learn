# The dev café in a folder of its own: its own code, its own settings and its own state.
# cd envs/dev, then terraform init and terraform apply. Compare it with envs/prod.

terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "4.7.0"
    }
  }

  # Its own state, in its own schema of the shared database.
  backend "pg" {
    conn_str    = "postgres://terraform@localhost:15432/terraform_state?sslmode=disable"
    schema_name = "cafe_dev"
  }
}

provider "docker" {}

resource "docker_network" "cafe" {
  name = "cafe-dev-folder-net"
}

module "menu" {
  source = "../../modules/cafe-site"

  name    = "cafe-dev-folder-menu"
  port    = 8380
  page    = "<h1>Learn Café (dev)</h1>"
  network = docker_network.cafe.name
}

output "menu_url" {
  value = module.menu.url
}

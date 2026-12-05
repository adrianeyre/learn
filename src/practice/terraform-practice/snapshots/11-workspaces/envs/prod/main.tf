# The prod café in a folder of its own: its own code, its own settings and its own state.
# cd envs/prod, then terraform init and terraform apply. Compare it with envs/dev.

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
    schema_name = "cafe_prod"
  }
}

provider "docker" {}

resource "docker_network" "cafe" {
  name = "cafe-prod-folder-net"
}

module "menu" {
  source = "../../modules/cafe-site"

  name    = "cafe-prod-folder-menu"
  port    = 8480
  page    = "<h1>Learn Café (prod)</h1>"
  network = docker_network.cafe.name
}

output "menu_url" {
  value = module.menu.url
}

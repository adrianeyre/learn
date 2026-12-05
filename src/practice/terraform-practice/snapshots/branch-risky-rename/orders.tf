# The café's orders store: a Redis database on its own network, keeping its data in a volume.

resource "docker_network" "cafe" {
  name = "cafe-net"
}

resource "docker_volume" "orders" {
  name = "cafe-orders-store"
}

resource "docker_image" "redis" {
  name         = "redis:8.12.0-alpine"
  keep_locally = true
}

resource "docker_container" "orders" {
  name  = "cafe-orders"
  image = docker_image.redis.image_id

  networks_advanced {
    name = docker_network.cafe.name
  }

  volumes {
    volume_name    = docker_volume.orders.name
    container_path = "/data"
  }
}

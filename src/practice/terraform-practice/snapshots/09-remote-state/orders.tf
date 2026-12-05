# The café's orders store: a Redis database on its own network, keeping its data in a volume.

resource "docker_network" "cafe" {
  name = "${local.prefix}-net"
}

resource "docker_volume" "orders" {
  name = "${local.prefix}-orders-data"
}

resource "docker_image" "redis" {
  name         = "redis:8.12.0-alpine"
  keep_locally = true
}

resource "docker_container" "orders" {
  name  = "${local.prefix}-orders"
  image = docker_image.redis.image_id

  networks_advanced {
    name = docker_network.cafe.name
  }

  volumes {
    volume_name    = docker_volume.orders.name
    container_path = "/data"
  }

  # Only staff with the password can read or place orders. The password lives in secrets/orders.conf on your
  # own computer, made by setup.sh: Terraform only knows the file's path, so the password never reaches the state.
  volumes {
    host_path      = abspath("${path.module}/secrets/orders.conf")
    container_path = "/usr/local/etc/redis/redis.conf"
    read_only      = true
  }
  command = ["redis-server", "/usr/local/etc/redis/redis.conf"]
}

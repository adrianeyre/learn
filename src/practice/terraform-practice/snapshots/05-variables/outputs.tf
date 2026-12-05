# Outputs: the values Terraform prints after apply, and that other code can use.

output "menu_url" {
  description = "Open this in a web browser to see the café's menu."
  value       = "http://localhost:${var.menu_port}"
}

output "orders_container" {
  description = "The name of the container that stores the café's orders."
  value       = docker_container.orders.name
}

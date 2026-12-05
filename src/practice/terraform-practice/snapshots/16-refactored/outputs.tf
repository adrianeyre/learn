# Outputs: the values Terraform prints after apply, and that other code can use.

output "menu_url" {
  description = "Open this in a web browser to see the café's menu."
  value       = module.menu.url
}

output "specials_url" {
  description = "Open this in a web browser to see today's specials."
  value       = module.specials_board.url
}

output "orders_container" {
  description = "The name of the container that stores the café's orders."
  value       = docker_container.orders.name
}

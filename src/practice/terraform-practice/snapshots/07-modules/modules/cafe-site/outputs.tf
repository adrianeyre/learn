output "url" {
  description = "Where to see the page."
  value       = "http://localhost:${var.port}"
}

output "container_name" {
  description = "The name of the container serving the page."
  value       = docker_container.site.name
}

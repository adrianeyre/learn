variable "name" {
  description = "The container's name, such as cafe-menu."
  type        = string
}

variable "port" {
  description = "The port on your computer that serves the page."
  type        = number
}

variable "page" {
  description = "The HTML of the page to serve."
  type        = string
}

variable "network" {
  description = "The name of the Docker network to join."
  type        = string
}

# Inputs: the values you can change without touching the rest of the code.

variable "cafe_name" {
  description = "The café's name, shown at the top of the menu page."
  type        = string
  default     = "Learn Café"
}

variable "menu_port" {
  description = "The port on your computer that serves the menu page."
  type        = number
  default     = 8080

  validation {
    condition     = var.menu_port >= 1024 && var.menu_port <= 65535
    error_message = "The menu port must be a number from 1024 to 65535."
  }
}

variable "menu" {
  description = "Each drink or cake on the menu, with its price in pence."
  type        = map(number)
  default = {
    "Espresso"         = 240
    "Latte"            = 320
    "Blueberry muffin" = 260
  }
}

variable "orders_password" {
  description = "The password that protects the orders store."
  type        = string
  sensitive   = true
}

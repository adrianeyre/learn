# Bring the till, which was made by hand, under Terraform's care.
# till.sh saved the container's id in till.id. Once terraform apply has imported it, delete this file:
# the import is done, and the till is in the state from then on.

import {
  to = docker_container.till
  id = trimspace(file("${path.module}/till.id"))
}

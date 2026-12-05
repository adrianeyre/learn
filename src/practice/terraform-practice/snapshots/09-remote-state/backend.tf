# Keep the state in the team's shared database instead of a file on your computer.
# The pg backend locks the state while anyone is changing it, so two people can't apply at once.
# Start the database first: docker compose --file state-db/compose.yaml up --detach --wait

terraform {
  backend "pg" {
    conn_str = "postgres://terraform@localhost:15432/terraform_state?sslmode=disable"
  }
}

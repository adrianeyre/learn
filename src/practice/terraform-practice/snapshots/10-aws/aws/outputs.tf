output "menu_bucket" {
  description = "The S3 bucket that holds the menu page."
  value       = aws_s3_bucket.menu.bucket
}

output "orders_table" {
  description = "The DynamoDB table that stores orders."
  value       = aws_dynamodb_table.orders.name
}

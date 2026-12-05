# The Learn Café in AWS: a private S3 bucket holding the menu page, and a DynamoDB table for orders.
# Both cost a fraction of a penny for this Lesson. Run terraform destroy when you're done.

resource "aws_s3_bucket" "menu" {
  # Bucket names are shared by everyone in AWS, so AWS adds a unique ending to this prefix.
  bucket_prefix = "learn-cafe-menu-"
  # Let terraform destroy delete the bucket even when files are still in it.
  force_destroy = true
}

resource "aws_s3_bucket_public_access_block" "menu" {
  bucket = aws_s3_bucket.menu.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_object" "menu" {
  bucket       = aws_s3_bucket.menu.id
  key          = "menu.html"
  source       = "${path.module}/menu.html"
  etag         = filemd5("${path.module}/menu.html")
  content_type = "text/html"
}

resource "aws_dynamodb_table" "orders" {
  name = "learn-cafe-orders"
  # On-demand: you pay per request, and nothing at all while nobody uses it.
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "order_id"

  attribute {
    name = "order_id"
    type = "S"
  }
}

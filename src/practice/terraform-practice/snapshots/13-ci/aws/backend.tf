# In CI the state lives in an S3 bucket, so every run (and every teammate) shares it. use_lockfile makes
# Terraform lock the state with a small file next to it while it works. The bucket's name is given when you
# run terraform init: terraform init -backend-config="bucket=YOUR-STATE-BUCKET"

terraform {
  backend "s3" {
    key          = "learn-cafe/aws.tfstate"
    region       = "eu-west-2"
    use_lockfile = true
  }
}

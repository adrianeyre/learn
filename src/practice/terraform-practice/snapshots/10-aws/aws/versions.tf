terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "6.74.0"
    }
  }
}

provider "aws" {
  region = var.region

  # Every resource gets these tags, so you can find (and tidy up) the café's things in your AWS account.
  default_tags {
    tags = {
      Project   = "learn-cafe"
      ManagedBy = "terraform"
    }
  }
}

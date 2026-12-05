# Learn Café: Terraform practice repository

The Learn Café's containers, network and volume, written in Terraform. It uses the **Docker provider**, so
everything runs on your own computer, for free. It's built by `learn/src/practice/terraform-practice/setup.sh` for the
[Terraform Course](https://learn.adrianeyre.co.uk/courses/terraform/).

You need Git, Docker and Terraform 1.17 or newer (or OpenTofu 1.13 or newer). Every Lesson starts at a tag:

```sh
git switch --create lesson-3 lesson-3-start
terraform init
terraform plan
```

The menu page is at http://localhost:8080 once you've run `terraform apply`. Run `terraform destroy` when you're
done, so nothing is left running.

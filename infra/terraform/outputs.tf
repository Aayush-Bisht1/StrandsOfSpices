output "s3_bucket_name" {
  value = aws_s3_bucket.strands_of_spices_bucket.bucket
}

output "dynamodb_table_name" {
  value = aws_dynamodb_table.recipes.name
}

output "sqs_queue_url" {
  value = aws_sqs_queue.jobs.url
}

output "cognito_user_pool_id" {
  value = aws_cognito_user_pool.users.id
}

output "cognito_app_client_id" {
  value = aws_cognito_user_pool_client.web_client.id
}

output "ec2_public_ip" {
  value = aws_instance.app_host.public_ip
}

output "api_base_url" {
  value = "http://${aws_instance.app_host.public_ip}:8000"
}
variable "aws_region" {
  type        = string
  default     = "ap-south-1"
  description = "AWS region for Strands-Of-Spices resources"
}

variable "project_name" {
  type        = string
  default     = "strands-of-spices"
  description = "Prefix for naming AWS resources"
}

variable "bucket_name" {
  type        = string
  default = "strands-of-spices-bucket"
  description = "Globally unique S3 bucket name for videos, frames, transcripts, and recipes"
}

variable "ec2_instance_type" {
  type        = string
  default     = "t3.small"
  description = "Instance type for running FastAPI + Strands worker with ffmpeg"
}

variable "ec2_key_name" {
  type        = string
  default = "strands-of-spices-key"
  description = "Existing AWS EC2 Key Pair name for SSH access"
}
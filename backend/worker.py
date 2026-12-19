import json
import os
import time
import boto3
from agent.orchestrator import run_recipe_pipeline

REGION = os.getenv("AWS_REGION", "ap-south-1")
QUEUE_URL = os.environ["SQS_QUEUE_URL"]
TABLE_NAME = os.environ["RECIPES_TABLE"]

sqs = boto3.client("sqs", region_name=REGION)
dynamodb = boto3.resource("dynamodb", region_name=REGION)
table = dynamodb.Table(TABLE_NAME)


def poll_loop() -> None:
    while True:
        msgs = sqs.receive_message(
            QueueUrl=QUEUE_URL,
            MaxNumberOfMessages=1,
            WaitTimeSeconds=20,
            VisibilityTimeout=600,
        ).get("Messages", [])

        for msg in msgs:
            payload = json.loads(msg["Body"])
            recipe_id = payload["recipe_id"]
            try:
                out = run_recipe_pipeline(
                    recipe_id=recipe_id,
                    title=payload["title"],
                    author_sub=payload["author_sub"],
                    bucket=payload["bucket"],
                    video_key=payload["video_key"],
                )
                table.update_item(
                    Key={"recipe_id": recipe_id},
                    UpdateExpression="SET #st = :ready, recipe_s3_key = :rk, thumbnail_s3_key = :tk, cue_count = :cc",
                    ExpressionAttributeNames={"#st": "status"},
                    ExpressionAttributeValues={
                        ":ready": "READY",
                        ":rk": out["recipe_s3_key"],
                        ":tk": out["thumbnail_s3_key"],
                        ":cc": out["cue_count"],
                    },
                )
            except Exception as exc:
                table.update_item(
                    Key={"recipe_id": recipe_id},
                    UpdateExpression="SET #st = :fail, error_msg = :err",
                    ExpressionAttributeNames={"#st": "status"},
                    ExpressionAttributeValues={":fail": "FAILED", ":err": str(exc)[:500]},
                )
            finally:
                sqs.delete_message(QueueUrl=QUEUE_URL, ReceiptHandle=msg["ReceiptHandle"])

        time.sleep(1)


if __name__ == "__main__":
    poll_loop()
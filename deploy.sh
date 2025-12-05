#!/bin/bash

# Amigo Secreto Deployment Script
set -e

# 1. Configuration
# Load configuration from .env
if [ -f .env ]; then
  echo "📄 Loading configuration from .env..."
  set -a
  source ./.env
  set +a
else
  echo "❌ Error: .env file not found. Please create one based on env.example"
  exit 1
fi

# Map variables (PROJECT_ID is used by gcloud and docker)
PROJECT_ID=${FIREBASE_PROJECT_ID}

# Validate required variables
if [ -z "$PROJECT_ID" ] || [ -z "$SERVICE_NAME" ] || [ -z "$REGION" ]; then
  echo "❌ Error: Missing required configuration variables."
  echo "Please ensure FIREBASE_PROJECT_ID, SERVICE_NAME, and REGION are set in your .env file."
  exit 1
fi

IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"
SA_EMAIL="${SERVICE_NAME}-sa@${PROJECT_ID}.iam.gserviceaccount.com"

echo "🚀 Starting deployment for $SERVICE_NAME in project $PROJECT_ID (Region: $REGION)..."

# 2. Build Image
echo "🔨 Building Docker image (linux/amd64)..."
docker build --platform linux/amd64 -t ${IMAGE_NAME}:latest .

# 3. Push Image
echo "📤 Pushing image to Google Container Registry..."
docker push ${IMAGE_NAME}:latest

# 4. Deploy
echo "☁️ Deploying to Cloud Run..."

# Check if .env exists to source variables (Optional - be careful with secrets)
# We will construct a minimal set of vars we know are needed and safe-ish to pass via command line if they are simple strings.
# For complex keys (Private Key), it's better to set via Console or Secret Manager.

# We will deploy with the basic configuration and the Service Account.
# We explicitly set the Cloud Tasks variables which we know.
gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE_NAME}:latest \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --service-account ${SA_EMAIL} \
  --set-env-vars="FIREBASE_PROJECT_ID=${PROJECT_ID},CLOUD_TASKS_QUEUE=${SERVICE_NAME},CLOUD_TASKS_LOCATION=${REGION},SERVICE_ACCOUNT_EMAIL=${SA_EMAIL}"

echo ""
echo "✅ Deployment sequence completed."
echo ""
echo "⚠️  CRITICAL NEXT STEP:"
echo "For the app to function, you MUST configure the remaining secrets in the Cloud Run Console:"
echo "1. Go to: https://console.cloud.google.com/run/detail/${REGION}/${SERVICE_NAME}/revisions"
echo "2. Click 'Edit & Deploy New Revision'"
echo "3. Under 'Variables & Secrets', add the following from your .env file:"
echo "   - FIREBASE_STORAGE_BUCKET"
echo "   - SMTP_HOST"
echo "   - SMTP_PORT"
echo "   - SMTP_USER"
echo "   - SMTP_PASS"
echo "   - SMTP_FROM"
echo ""
echo "🌐 Service URL:"
gcloud run services describe ${SERVICE_NAME} --region=${REGION} --format="value(status.url)"

#!/bin/bash

# Configuration
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)


SERVICE_ACCOUNT_NAME="amigo-secreto-sa"
QUEUE_NAME="amigo-secreto"
REGION="us-central1"

echo "Setting up GCP resources for Project: $PROJECT_ID"

# 1. Enable APIs
echo "Enabling APIs..."
gcloud services enable cloudtasks.googleapis.com run.googleapis.com firestore.googleapis.com --project $PROJECT_ID

# 2. Create Service Account
echo "Creating Service Account..."
# Check if exists first
if ! gcloud iam service-accounts describe $SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com --project $PROJECT_ID > /dev/null 2>&1; then
    gcloud iam service-accounts create $SERVICE_ACCOUNT_NAME \
        --display-name="Amigo Secreto Service Account" \
        --project $PROJECT_ID


    # Wait for propagation
    echo "Waiting for Service Account to propagate (30s)..."
    sleep 30
else
    echo "Service Account already exists."
fi

SA_EMAIL="$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com"
echo "Service Account Email: $SA_EMAIL"

# 3. Grant Permissions
echo "Granting permissions..."

ROLES=(
    "roles/cloudtasks.enqueuer"
    "roles/run.invoker"
    "roles/firebase.admin"
    "roles/storage.admin"
    "roles/datastore.user"
)

for role in "${ROLES[@]}"; do
    echo "Adding role: $role"
    gcloud projects add-iam-policy-binding $PROJECT_ID \
        --member="serviceAccount:$SA_EMAIL" \
        --role="$role"
done

# Allow SA to act as itself (needed for OIDC token generation)
gcloud iam service-accounts add-iam-policy-binding $SA_EMAIL \
    --member="serviceAccount:$SA_EMAIL" \
    --role="roles/iam.serviceAccountUser" \
    --project $PROJECT_ID

# Grant current user permission to act as SA (needed for deployment)
CURRENT_USER=$(gcloud config get-value account)
echo "Granting 'iam.serviceAccountUser' to $CURRENT_USER..."
gcloud iam service-accounts add-iam-policy-binding $SA_EMAIL \
    --member="user:$CURRENT_USER" \
    --role="roles/iam.serviceAccountUser" \
    --project $PROJECT_ID

# 4. Create Cloud Task Queue
echo "Creating Cloud Task Queue..."
gcloud tasks queues create $QUEUE_NAME \
    --location=$REGION \
    --project $PROJECT_ID \
    || echo "Queue might already exist"

echo "Done! Please update your .env or Cloud Run variables:"
echo "FIREBASE_CLIENT_EMAIL=$SA_EMAIL"
echo "SERVICE_ACCOUNT_EMAIL=$SA_EMAIL"
echo "CLOUD_TASKS_QUEUE=$QUEUE_NAME"
echo "CLOUD_TASKS_LOCATION=$REGION"

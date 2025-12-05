# Amigo Secreto (Secret Santa) App

A modern, web-based Secret Santa application built with Next.js and Firebase. This application allows users to create family groups, invite members via a unique code, and automatically generate random gift matches sent via email.

## 🚀 Tech Stack

- **Frontend**: Next.js 15 (React 19), Tailwind CSS, Lucide Icons
- **Backend**: Next.js API Routes
- **Database**: Google Cloud Firestore
- **Storage**: Google Cloud Storage (for encrypted background images)
- **Background Jobs**: Google Cloud Tasks (for asynchronous matching emails)
- **Email**: Nodemailer
- **Infrastructure**: Google Cloud Run (Docker)

## ✨ Features

- **Create Family Groups**: Users can create a new Secret Santa group with a custom name and optional background image.
- **Secure Joining**: Members join using a unique 6-character invitation code.
- **Real-time Updates**: (Implicit via Next.js server actions/revalidation)
- **Random Matching**: Automated matching algorithm ensures no one draws themselves.
- **Email Notifications**: Matches are sent privately to each member's email address.
- **Privacy**: Background images are encrypted before storage.

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v18+)
- npm or yarn
- Google Cloud SDK (`gcloud` CLI)
- Docker (for deployment)

## 🔐 Environment Variables

Create a `.env` file in the root directory for local development.

```env
# Firebase Configuration (Service Account)
# In production, these are handled via Google Cloud IAM, but for local use:
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account-email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."

# Storage
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com

# SMTP Configuration (For sending emails)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false # or true for port 465
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password
SMTP_FROM="Amigo Secreto <no-reply@example.com>"


SERVICE_ACCOUNT_EMAIL=your-service-account-email
```

## 💻 Local Development

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd amigo_secreto
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Set up Environment Variables**:
    Copy the variables above into a `.env` file and fill in your credentials.

4.  **Run the development server**:
    ```bash
    npm run dev
    ```

5.  **Open the app**:
    Navigate to `http://localhost:3000` in your browser.

## ☁️ Deployment (Google Cloud Platform)

This project includes scripts to automate the setup and deployment to Google Cloud Run.

### 1. Initial GCP Setup

Run the setup script to enable required APIs, create a Service Account, and set up the Cloud Task queue.

```bash
# Ensure you are logged in to gcloud
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Run the setup script
./setup-gcp.sh
```

This script will output important values (Service Account Email, Queue Name) that you'll need for your environment variables.

### 2. Deploy to Cloud Run

Use the deployment script to build the Docker image and deploy it to Cloud Run.

```bash
./deploy.sh
```

### 3. Configure Secrets

After the initial deployment, you **MUST** manually configure the sensitive environment variables in the Google Cloud Console, as they are not committed to the repository for security reasons.

1.  Go to the [Cloud Run Console](https://console.cloud.google.com/run).
2.  Select the `amigo-secreto` service.
3.  Click **Edit & Deploy New Revision**.
4.  Under the **Variables & Secrets** tab, add the following environment variables:
    -   `FIREBASE_STORAGE_BUCKET`
    -   `SMTP_HOST`
    -   `SMTP_PORT`
    -   `SMTP_USER`
    -   `SMTP_PASS`
    -   `SMTP_FROM`
    -   `FIREBASE_PRIVATE_KEY` (If not using automatic IAM auth)
5.  Click **Deploy**.

## 📂 Project Structure

```
├── app/                  # Next.js App Router
│   ├── api/              # API Routes (Backend logic)
│   ├── [code]/           # Dynamic route for Family pages
│   ├── create/           # Create Family page
│   └── page.tsx          # Landing page
├── components/           # React components
├── lib/                  # Utility functions
│   ├── crypto.ts         # Image encryption
│   ├── family.ts         # Family data fetching
│   ├── firebase.ts       # Firebase Admin init
│   └── mailer.ts         # Email sending logic
├── public/               # Static assets
├── deploy.sh             # Deployment script
├── setup-gcp.sh          # GCP Infrastructure setup script
└── Dockerfile            # Docker configuration
```

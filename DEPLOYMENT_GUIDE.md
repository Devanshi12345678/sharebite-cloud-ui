# ShareBite — Development & AWS Serverless Deployment Guide

This guide details how to develop, test, and deploy ShareBite locally and to **AWS Academy Learner Lab** using a pure serverless architecture without requiring Docker, Kubernetes, or any containerization tools.

---

## 1. Prerequisites & Required Software

To develop and deploy ShareBite, you only need standard, lightweight developer tooling:

1. **Node.js** (v18, v20, or v22 LTS) & **npm** (download from [nodejs.org](https://nodejs.org))
2. **Web Browser** (Chrome, Firefox, or Edge)
3. **AWS CLI** *(Optional)*: If you prefer command-line deployment over the AWS Management Console.
4. **AWS Academy Learner Lab Account**: Provides access to AWS Console with a pre-created `LabRole`.

> [!NOTE]
> **Zero Containers Required:** Docker, Docker Compose, Kubernetes, Minikube, and container engines are **not** needed and not used anywhere in this project.

---

## 2. Local Full-Stack Development

### 2.1 Install Dependencies
From the project root folder:
```powershell
# 1. Install frontend dependencies
npm install

# 2. Install backend dependencies
cd backend
npm install
cd ..
```

### 2.2 Run Backend Automated Tests
Execute the 36-assertion integration test suite to verify routing, auth, S3 presigning, and DynamoDB operations:
```powershell
npm run test:backend
```

### 2.3 Start Local Backend Server
Run the local Node.js API server (runs on `http://localhost:5001` with automated in-memory database and seed accounts):
```powershell
npm run server
```

### 2.4 Start Frontend Development Server
In a separate terminal tab:
```powershell
npm run dev
```
Open **`http://localhost:5173`** (or `http://localhost:3000`) in your browser.

---

## 3. Building the Frontend

When preparing for deployment, compile the optimized static assets:
```powershell
npm run build
```
This generates the standalone production bundle inside the **`dist/`** directory containing:
- `index.html` (Single-Page Application root)
- `assets/` (Minified JS, CSS, and optimized media)

---

## 4. Packaging and Deploying AWS Lambda (Without Docker)

The backend runs as a pure Node.js AWS Lambda function packaged into a standard `.zip` archive.

### 4.1 Package the Lambda Function
Run the included PowerShell packaging script from the project root:
```powershell
npm run package:lambda
```
*(Or manually in PowerShell: `powershell -ExecutionPolicy Bypass -File backend/scripts/package-lambda.ps1`)*

This script stages `backend/src`, `backend/package.json`, and `backend/node_modules`, creating:
```
backend/sharebite-backend.zip (~3.9 MB)
```

### 4.2 Deploy to AWS Lambda via AWS Console
1. In the AWS Management Console, navigate to **AWS Lambda** → **Create function**.
2. Select **Author from scratch**:
   - **Function name:** `sharebite-api`
   - **Runtime:** `Node.js 20.x` (or `Node.js 18.x`)
   - **Architecture:** `x86_64`
3. Under **Permissions**, choose **Use an existing role** and select **`LabRole`** (pre-created by AWS Academy Learner Lab).
4. Click **Create function**.
5. In the **Code source** section:
   - Click **Upload from** → **.zip file**.
   - Select `backend/sharebite-backend.zip`.
   - Click **Save**.
6. In **Runtime settings** (below the code editor):
   - Click **Edit**.
   - Change **Handler** to: `src/lambda.handler`
   - Click **Save**.
7. In the **Configuration** tab → **Environment variables**:
   - Click **Edit** → **Add environment variable**:
     - `USERS_TABLE` = `sharebite-users`
     - `DONATIONS_TABLE` = `sharebite-donations`
     - `REQUESTS_TABLE` = `sharebite-requests`
     - `NOTIFICATIONS_TABLE` = `sharebite-notifications`
     - `PHOTOS_BUCKET` = `sharebite-food-images-<your-student-id>`
     - `SNS_TOPIC_ARN` = `<arn-of-your-sns-topic>`
     - `JWT_SECRET` = `ShareBiteSecureCloudSecretKey2026!`
   - Click **Save**.
8. In **Configuration** tab → **General configuration**:
   - Increase **Timeout** to `15 seconds` and click **Save**.

---

## 5. Exposing the API via Amazon API Gateway

1. In the AWS Console, open **Amazon API Gateway** → **Create API**.
2. Under **HTTP API**, click **Build**.
3. In **Integrations**, choose **Lambda**, and select your function `sharebite-api`.
4. **API name:** `sharebite-api-gateway`.
5. In **Configure routes**:
   - Method: `ANY`
   - Resource path: `/{proxy+}`
   - Integration: `sharebite-api`
6. Keep stage as `$default` with auto-deploy enabled.
7. Click **Create**.
8. In the left navigation, click **CORS** → **Configure**:
   - **Access-Control-Allow-Origin:** `*`
   - **Access-Control-Allow-Headers:** `content-type, authorization, x-amz-date, x-api-key, x-amz-security-token`
   - **Access-Control-Allow-Methods:** `GET, POST, PUT, DELETE, OPTIONS, PATCH`
   - Click **Save**.
9. Note your **Invoke URL** (e.g. `https://abc123xyz.execute-api.us-east-1.amazonaws.com`).

---

## 6. Configuring Frontend API URL & Deploying to Amazon S3

### 6.1 Set the Cloud API URL
Edit `.env` in the project root:
```env
VITE_API_URL=https://abc123xyz.execute-api.us-east-1.amazonaws.com
```

### 6.2 Rebuild the Frontend
```powershell
npm run build
```

### 6.3 Deploy to S3 Static Website Hosting
1. In the AWS Console, navigate to **Amazon S3** → **Create bucket**.
2. **Bucket name:** `sharebite-frontend-<your-student-id>` (must be globally unique).
3. **Object Ownership:** ACLs disabled (recommended).
4. Uncheck **Block all public access** and acknowledge the warning.
5. Click **Create bucket**.
6. Open the newly created bucket:
   - Go to the **Properties** tab.
   - Scroll to the bottom to **Static website hosting** → **Edit**.
   - Select **Enable**.
   - **Index document:** `index.html`
   - **Error document:** `index.html` *(Essential for SPA client-side routing)*
   - Click **Save changes**.
7. Go to the **Permissions** tab → **Bucket policy** → **Edit**, and paste:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::sharebite-frontend-<your-student-id>/*"
       }
     ]
   }
   ```
   *(Replace `sharebite-frontend-<your-student-id>` with your actual bucket name)*.
8. Go to the **Objects** tab:
   - Click **Upload**.
   - Drag and drop all files and folders from your local `dist/` directory into S3.
   - Click **Upload**.

*(Alternative using AWS CLI)*:
```powershell
aws s3 sync dist/ s3://sharebite-frontend-<your-student-id> --delete
```

9. Access your live website using the **Bucket website endpoint** shown at the bottom of the **Properties** tab!

---

## 7. AWS Academy Learner Lab Constraints & Session Restarts

AWS Academy Learner Labs have specific environmental policies:

### 7.1 IAM Role Restrictions
- You cannot create new IAM roles.
- Always use the pre-created **`LabRole`** for AWS Lambda execution. It has full permissions for DynamoDB, S3, SNS, and CloudWatch.

### 7.2 Session Timeout & Restart Procedure
Learner Lab sessions expire after 4 hours. When your lab session stops:
1. **Resources Persist:** Your DynamoDB tables, S3 buckets, SNS topics, API Gateway, and Lambda functions are **not** deleted when the session stops.
2. **Restarting the Lab:**
   - In AWS Academy, click **Start Lab**.
   - Wait until the status circle turns green.
   - Click **AWS** to reopen the management console.
3. **If using AWS CLI locally:**
   - Click **AWS Details** in the Learner Lab interface.
   - Copy the fresh `[default]` credentials block:
     - `aws_access_key_id`
     - `aws_secret_access_key`
     - `aws_session_token`
   - Paste them into `~/.aws/credentials` (or set `$env:AWS_SESSION_TOKEN`, etc.).

---

## 8. Verifying the Deployment

1. **Frontend Verification:**
   - Visit the S3 static website endpoint URL in your browser.
   - Verify the homepage loads with brand styling and images.
2. **Authentication Verification:**
   - Log in using seeded credentials (`donor@sharebite.org` / `Donor@123`).
   - Confirm successful JWT token generation and redirection to Donor Dashboard.
3. **End-to-End Workflow:**
   - Post a donation with an uploaded image.
   - Log out, log in as NGO (`ngo@sharebite.org` / `Ngo@123`).
   - Request the food item.
   - Log back in as Donor and accept the request.
4. **CloudWatch Logs:**
   - In AWS Console, open **CloudWatch** → **Log groups** → `/aws/lambda/sharebite-api`.
   - Inspect the live request logs showing HTTP methods, paths, and status codes.

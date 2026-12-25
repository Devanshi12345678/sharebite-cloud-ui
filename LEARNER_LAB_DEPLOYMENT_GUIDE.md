# ShareBite — AWS Academy Learner Lab Deployment Guide

> **Project Title:** Cloud-Based Digital Food Donation and Distribution Platform  
> **Course Code & Subject:** MCA – III [7CS103CC26 – Cloud Computing]  
> **Target Cloud Platform:** Amazon Web Services (AWS Academy Learner Lab)  
> **Services Used:** AWS Lambda, Amazon API Gateway, Amazon DynamoDB, Amazon S3, Amazon SNS, Amazon CloudWatch, AWS IAM

---

## Table of Contents

1. [Understanding AWS Academy Learner Lab Restrictions](#understanding-aws-academy-learner-lab-restrictions)
2. [Phase 1: Local Preparation and Verification](#phase-1-local-preparation-and-verification)
3. [Phase 2: Start and Inspect Learner Lab](#phase-2-start-and-inspect-learner-lab)
4. [Phase 3: AWS IAM Security & Roles](#phase-3-aws-iam-security--roles)
5. [Phase 4: Amazon DynamoDB Setup](#phase-4-amazon-dynamodb-setup)
6. [Phase 5: Amazon S3 Storage Setup](#phase-5-amazon-s3-storage-setup)
7. [Phase 6: Amazon SNS Notifications](#phase-6-amazon-sns-notifications)
8. [Phase 7: AWS Lambda Backend Deployment](#phase-7-aws-lambda-backend-deployment)
9. [Phase 8: Amazon API Gateway Integration](#phase-8-amazon-api-gateway-integration)
10. [Phase 9: Frontend Integration & Build](#phase-9-frontend-integration--build)
11. [Phase 10: Frontend Hosting on Amazon S3](#phase-10-frontend-hosting-on-amazon-s3)
12. [Phase 11: End-to-End Demonstration Checklist](#phase-11-end-to-end-demonstration-checklist)
13. [Phase 12: Handling Learner Lab Session Restart & Expiry](#phase-12-handling-learner-lab-session-restart--expiry)
14. [Troubleshooting & Common Errors](#troubleshooting--common-errors)

---

## Understanding AWS Academy Learner Lab Restrictions

Before deploying, keep in mind these characteristics of the **AWS Academy Learner Lab**:

1. **Temporary Session Window**: Learner Lab sessions run for a limited duration (typically 4 hours). You must click **Start Lab** before working and **End Lab** when finished.
2. **Pre-Existing `LabRole`**: Learner Lab strictly restricts the creation of new IAM roles and policies. **Do not attempt to create new IAM roles from scratch.** AWS Academy pre-provisions a role named `LabRole` (or `arn:aws:iam::<ACCOUNT_ID>:role/LabRole`) which already possesses pre-configured permissions for Lambda, DynamoDB, S3, SNS, and CloudWatch.
3. **Region Default**: Always confirm that your active AWS region is set to **`us-east-1` (N. Virginia)** across all services (Lambda, DynamoDB, S3, API Gateway, SNS, CloudWatch).
4. **Temporary CLI Credentials**: If you use the AWS CLI or PowerShell, the credentials (`aws_access_key_id`, `aws_secret_access_key`, `aws_session_token`) rotate every time you start a new lab session.
5. **No Direct DynamoDB / S3 Credentials in Frontend**: Frontend code never receives AWS access keys. All cloud operations are mediated by Amazon API Gateway and AWS Lambda using `LabRole`.

---

## Phase 1: Local Preparation and Verification

All backend code, database drivers, and frontend dependencies are configured in your project workspace.

### Step 1.1: Verify Node.js and NPM
Open **PowerShell** or **VS Code Terminal** in the project root folder `sharebite-cloud-ui`:

```powershell
node -v
npm -v
```
*Expected Output:* Node.js v18.x or higher, npm v9.x or higher.

### Step 1.2: Install Frontend Dependencies
```powershell
npm install
```

### Step 1.3: Run Backend Automated Test Suite
The project includes a 36-assertion automated test suite verifying Authentication, Food Donations, NGO Requests, Duplicate Prevention, S3 Presigned URLs, SNS Notification fallbacks, and Admin Analytics:

```powershell
npm run test:backend
```
*Expected Output:*
```text
======================================================
📊 Test Results: 36 Passed, 0 Failed
======================================================
```

### Step 1.4: Verify Production Frontend Build
```powershell
npm run build
```
*Expected Output:* `dist/index.html` and bundled CSS/JS generated in `dist/` with zero errors.

### Step 1.5: Package the Lambda Backend ZIP
Run the PowerShell packaging script to create the deployment archive:

```powershell
npm run package:lambda
```
*Expected Output:*
```text
SUCCESS: Lambda deployment package created!
File location: ...\backend\sharebite-backend.zip (~3.96 MB)
```
Keep this `sharebite-backend.zip` file ready. You will upload it to AWS Lambda in Phase 7.

---

## Phase 2: Start and Inspect Learner Lab

### Step 2.1: Start the Lab Session
1. Log in to your **AWS Academy** portal.
2. Navigate to your course **7CS103CC26 – Cloud Computing**.
3. Click **Learner Lab**.
4. Click the green **Start Lab** button.
5. Wait until the circle next to **AWS** turns **Green** (indicating the lab environment is active).

### Step 2.2: Open AWS Management Console
1. Click the text **AWS** (with the green dot) to launch the **AWS Management Console** in a new browser tab.
2. In the top-right navigation bar, confirm the region is **US East (N. Virginia) us-east-1**. If not, click the region selector dropdown and choose **US East (N. Virginia) `us-east-1`**.

### Step 2.3: Retrieve Temporary CLI Credentials (Optional CLI Use)
If you wish to use the AWS CLI from your local terminal:
1. In the Learner Lab interface, click **AWS Details** (next to Start Lab).
2. Click **Show** next to *AWS CLI*.
3. Copy the displayed credentials:
   ```text
   aws_access_key_id=ASIA...
   aws_secret_access_key=...
   aws_session_token=...
   ```
4. If you have AWS CLI installed, paste these into your `~/.aws/credentials` file or execute them in PowerShell:
   ```powershell
   $env:AWS_ACCESS_KEY_ID="ASIA..."
   $env:AWS_SECRET_ACCESS_KEY="..."
   $env:AWS_SESSION_TOKEN="..."
   $env:AWS_DEFAULT_REGION="us-east-1"
   ```

---

## Phase 3: AWS IAM Security & Roles

In AWS Academy Learner Lab, student accounts do not have permission to execute `iam:CreateRole` or `iam:AttachRolePolicy`. AWS has already created the necessary role for you.

### Step 3.1: Locate `LabRole`
1. In the AWS Management Console search bar, type `IAM` and open the **IAM** service.
2. In the left navigation menu, click **Roles**.
3. In the search box, type `LabRole`.
4. Click on **`LabRole`**.
5. Copy and record its **ARN**, which looks like:
   ```text
   arn:aws:iam::123456789012:role/LabRole
   ```
6. Inspect the **Permissions** tab. Notice it contains permissions allowing Lambda to read/write DynamoDB tables, upload/read S3 objects, publish to SNS topics, and write logs to CloudWatch.

> [!IMPORTANT]
> Whenever any AWS service (such as Lambda) prompts you for an **Execution Role**, select **Use an existing role** and choose **`LabRole`**.

---

## Phase 4: Amazon DynamoDB Setup

ShareBite uses Amazon DynamoDB to persist Users, Donations, Requests, and In-App Notifications.

### Step 4.1: Open DynamoDB Console
1. In the AWS Console search bar, type `DynamoDB` and click **DynamoDB**.
2. Ensure you are in the **`us-east-1`** region.
3. In the left sidebar, click **Tables**, then click the orange **Create table** button.

---

### Step 4.2: Create Table 1 — `sharebite-users`
1. **Table name:** `sharebite-users`
2. **Partition key:** `userId` (Type: `String`)
3. **Sort key:** *(Leave blank)*
4. **Table settings:** Select **Customize settings**.
5. **Table class:** DynamoDB Standard.
6. **Read/write capacity settings:** Select **On-demand** (recommended for serverless; incurs zero cost when idle).
7. Under **Global secondary indexes (GSI)**, click **Create index**:
   - **Partition key:** `email` (Type: `String`)
   - **Index name:** `email-index`
   - **Projected attributes:** All
   - Click **Create index**.
8. Scroll to the bottom and click **Create table**.
9. Wait approximately 30–60 seconds until the table status changes from *Creating* to **Active**.

---

### Step 4.3: Create Table 2 — `sharebite-donations`
1. Click **Create table**.
2. **Table name:** `sharebite-donations`
3. **Partition key:** `donationId` (Type: `String`)
4. **Sort key:** *(Leave blank)*
5. **Table settings:** Select **Customize settings** → **On-demand**.
6. Under **Global secondary indexes (GSI)**, click **Create index**:
   - **Index 1 (Donor lookup):**
     - **Partition key:** `donorId` (Type: `String`)
     - **Sort key:** `createdAt` (Type: `String`)
     - **Index name:** `donorId-createdAt-index`
     - **Projected attributes:** All
     - Click **Create index**.
   - Click **Create index** again (Status lookup for NGO browsing):
     - **Partition key:** `status` (Type: `String`)
     - **Sort key:** `createdAt` (Type: `String`)
     - **Index name:** `status-createdAt-index`
     - **Projected attributes:** All
     - Click **Create index**.
7. Click **Create table** and wait until status becomes **Active**.

---

### Step 4.4: Create Table 3 — `sharebite-requests`
1. Click **Create table**.
2. **Table name:** `sharebite-requests`
3. **Partition key:** `requestId` (Type: `String`)
4. **Sort key:** *(Leave blank)*
5. **Table settings:** Select **Customize settings** → **On-demand**.
6. Under **Global secondary indexes (GSI)**, click **Create index**:
   - **Index 1 (NGO requests lookup):**
     - **Partition key:** `ngoId` (Type: `String`)
     - **Sort key:** `createdAt` (Type: `String`)
     - **Index name:** `ngoId-index`
     - **Projected attributes:** All
     - Click **Create index**.
   - Click **Create index** again (Donation requests lookup):
     - **Partition key:** `donationId` (Type: `String`)
     - **Index name:** `donationId-index`
     - **Projected attributes:** All
     - Click **Create index**.
7. Click **Create table** and wait until status becomes **Active**.

---

### Step 4.5: Create Table 4 — `sharebite-notifications`
1. Click **Create table**.
2. **Table name:** `sharebite-notifications`
3. **Partition key:** `notificationId` (Type: `String`)
4. **Sort key:** *(Leave blank)*
5. **Table settings:** Select **Customize settings** → **On-demand**.
6. Under **Global secondary indexes (GSI)**, click **Create index**:
   - **Partition key:** `userId` (Type: `String`)
   - **Sort key:** `createdAt` (Type: `String`)
   - **Index name:** `userId-createdAt-index`
   - **Projected attributes:** All
   - Click **Create index**.
7. Click **Create table** and wait until status becomes **Active**.

> [!NOTE]
> If your Learner Lab account restricts creating Global Secondary Indexes (GSIs), don't panic. The ShareBite backend automatically catches any GSI index errors and falls back to filtered DynamoDB scans transparently.

---

## Phase 5: Amazon S3 Storage Setup

Two separate Amazon S3 buckets are utilized:
1. **Food Images Bucket (Private)**: Stores uploaded food package photos via presigned URLs.
2. **Frontend Hosting Bucket (Public / Website)**: Hosts the compiled React/Vite single-page application.

---

### Step 5.1: Create Food Images Bucket (`sharebite-food-images-...`)
S3 bucket names must be globally unique across all of AWS. Append a random number or your student ID (e.g., `sharebite-food-images-25mca040`).

1. In the AWS Console search bar, type `S3` and open **S3**.
2. Click the orange **Create bucket** button.
3. **Bucket name:** `sharebite-food-images-YOUR_STUDENT_ID` (e.g. `sharebite-food-images-25mca040`). Record this exact name!
4. **AWS Region:** `us-east-1` (US East N. Virginia).
5. **Block Public Access settings for this bucket:** Keep **Block *all* public access** **CHECKED** (ENABLED). Food images are private; the frontend uploads through secure, time-limited presigned URLs generated by Lambda.
6. **Bucket Versioning:** Disabled.
7. **Default encryption:** Server-side encryption with Amazon S3 managed keys (SSE-S3).
8. Click **Create bucket**.

#### Configure CORS on the Food Images Bucket
Because your React web application uploads food images directly from the donor's browser to S3 using presigned PUT URLs, S3 requires a Cross-Origin Resource Sharing (CORS) policy:

1. Click on your newly created bucket name (`sharebite-food-images-...`).
2. Go to the **Permissions** tab.
3. Scroll down to **Cross-origin resource sharing (CORS)** and click **Edit**.
4. Paste the following JSON configuration:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "HEAD"],
       "AllowedOrigins": ["*"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
5. Click **Save changes**.

---

### Step 5.2: Create Frontend Web Hosting Bucket (`sharebite-frontend-...`)
1. In the S3 Console, click **Create bucket**.
2. **Bucket name:** `sharebite-frontend-YOUR_STUDENT_ID` (e.g. `sharebite-frontend-25mca040`). Record this exact name!
3. **AWS Region:** `us-east-1`.
4. **Object Ownership:** ACLs disabled (recommended).
5. **Block Public Access settings for this bucket:**
   - **Uncheck** *Block all public access*.
   - Check the acknowledgement box: *"I acknowledge that the current settings might result in this bucket and the objects within becoming public."*
6. Click **Create bucket**.

#### Enable Static Website Hosting
1. Click on your frontend bucket (`sharebite-frontend-...`).
2. Click the **Properties** tab.
3. Scroll all the way down to **Static website hosting** and click **Edit**.
4. Select **Enable**.
5. **Hosting type:** Host a static website.
6. **Index document:** `index.html`
7. **Error document:** `index.html` *(CRITICAL: Setting Error document to `index.html` enables React Router client-side routing so refreshing `/donor`, `/receiver`, or `/admin` doesn't throw a 404 error!).*
8. Click **Save changes**.
9. In the **Properties** tab under **Static website hosting**, copy the **Bucket website endpoint** (e.g. `http://sharebite-frontend-25mca040.s3-website-us-east-1.amazonaws.com`).

#### Add Public Read Bucket Policy
1. Click the **Permissions** tab of the frontend bucket.
2. Scroll to **Bucket policy** and click **Edit**.
3. Paste the following policy, replacing `YOUR_FRONTEND_BUCKET_NAME` with your actual bucket name:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::YOUR_FRONTEND_BUCKET_NAME/*"
       }
     ]
   }
   ```
4. Click **Save changes**.

---

## Phase 6: Amazon SNS Notifications

Amazon Simple Notification Service (SNS) dispatches event-driven notifications when an NGO requests a meal, when a donor accepts/rejects a request, and when collection progress updates.

### Step 6.1: Create SNS Topic
1. In the AWS Console search bar, type `SNS` and select **Simple Notification Service**.
2. In the left sidebar, click **Topics**, then click **Create topic**.
3. **Type:** Select **Standard** (FIFO is not needed for simple alerts).
4. **Name:** `sharebite-notifications-topic`
5. **Display name:** `ShareBite`
6. Click **Create topic**.
7. Copy the generated **Topic ARN**. It looks like:
   ```text
   arn:aws:sns:us-east-1:123456789012:sharebite-notifications-topic
   ```

### Step 6.2: Subscribe Your Email for Testing
1. Inside the `sharebite-notifications-topic` details page, click **Create subscription**.
2. **Protocol:** Select **Email**.
3. **Endpoint:** Enter your personal or academic email address.
4. Click **Create subscription**.
5. Open your email inbox. You will receive an email from *AWS Notifications* with the subject *AWS Notification - Subscription Confirmation*.
6. Click the link inside the email that says **Confirm subscription**.
7. Refresh the AWS SNS console. The subscription status will change from *PendingConfirmation* to **Confirmed**.

---

## Phase 7: AWS Lambda Backend Deployment

The backend runs as a serverless Node.js Lambda function interacting with DynamoDB, S3, SNS, and CloudWatch.

### Step 7.1: Create Lambda Function
1. In the AWS Console search bar, type `Lambda` and click **Lambda**.
2. Click the orange **Create function** button.
3. Select **Author from scratch**.
4. **Function name:** `sharebite-api`
5. **Runtime:** Select **Node.js 20.x** (or **Node.js 22.x**).
6. **Architecture:** `x86_64`.
7. Under **Permissions**, expand **Change default execution role**:
   - Select **Use an existing role**.
   - In the dropdown, select **`LabRole`**.
8. Click **Create function**.

---

### Step 7.2: Upload Backend ZIP Package
1. On the `sharebite-api` function page, go to the **Code** tab.
2. In the *Code source* box on the right, click **Upload from** → **.zip file**.
3. Click **Upload** and select `sharebite-backend.zip` located in your local project folder:
   `c:\Users\hp\Downloads\sharebite-cloud-ui\backend\sharebite-backend.zip`.
4. Click **Save**.
5. Wait for the upload to complete. Once uploaded, you will see the `src/` folder, `package.json`, and `node_modules/` in the left file tree.

---

### Step 7.3: Configure Runtime Handler
1. Scroll down to the **Runtime settings** section beneath the code editor.
2. Click **Edit**.
3. Change **Handler** to:
   ```text
   src/lambda.handler
   ```
4. Click **Save**.

---

### Step 7.4: Configure Environment Variables
1. Click the **Configuration** tab.
2. In the left menu, select **Environment variables**, then click **Edit**.
3. Add the following key-value pairs:

| Key | Value | Description |
| :--- | :--- | :--- |
| `AWS_REGION` | `us-east-1` | AWS Region |
| `TABLE_USERS` | `sharebite-users` | DynamoDB Users table |
| `TABLE_DONATIONS` | `sharebite-donations` | DynamoDB Donations table |
| `TABLE_REQUESTS` | `sharebite-requests` | DynamoDB Requests table |
| `TABLE_NOTIFICATIONS` | `sharebite-notifications` | DynamoDB Notifications table |
| `S3_BUCKET_NAME` | `sharebite-food-images-YOUR_ID` | Exact name of your private food images S3 bucket |
| `SNS_TOPIC_ARN` | `arn:aws:sns:us-east-1:...` | ARN of your `sharebite-notifications-topic` |
| `JWT_SECRET` | `sharebite-cloud-computing-secure-jwt-secret-key-2025` | Signing secret for authentication tokens |
| `ADMIN_SECRET_KEY` | `sharebite-admin-setup-secret-7cs103` | Admin promotion secret |

4. Click **Save**.

---

### Step 7.5: Adjust Lambda Timeout & Memory
1. In the **Configuration** tab, select **General configuration** → click **Edit**.
2. **Memory:** Change to `256 MB` (provides optimal I/O for DynamoDB SDK).
3. **Timeout:** Change from 3 seconds to **15 seconds**.
4. Click **Save**.

---

### Step 7.6: Test Lambda Function in Console
1. Go to the **Test** tab in the Lambda console.
2. **Event name:** `HealthCheckTest`.
3. In the Event JSON box, paste:
   ```json
   {
     "rawPath": "/api/health",
     "requestContext": {
       "http": {
         "method": "GET"
       }
     }
   }
   ```
4. Click **Test**.
5. Inspect the execution results. You should see:
   - **Status:** Succeeded
   - **Response code:** `200`
   - **Body:** `{"service":"ShareBite Cloud API","status":"healthy",...}`

---

## Phase 8: Amazon API Gateway Integration

Amazon API Gateway exposes your Lambda function through public HTTP/REST endpoints with automated CORS handling.

### Step 8.1: Create API Gateway HTTP API
1. In the AWS Console search bar, type `API Gateway` and open **API Gateway**.
2. Under **HTTP API**, click **Build**.
3. Under **Integrations**, click **Add integration**:
   - Choose **Lambda**.
   - AWS Region: `us-east-1`.
   - Lambda function: Select `sharebite-api`.
4. **API name:** `sharebite-api-gateway`.
5. Click **Next**.

---

### Step 8.2: Configure Routes
1. Under **Method**, select **`ANY`**.
2. Under **Resource path**, enter:
   ```text
   /{proxy+}
   ```
3. Integration target: `sharebite-api`.
4. Click **Next**.

---

### Step 8.3: Configure Stage
1. **Stage name:** `$default` (keep Auto-deploy enabled).
2. Click **Next**, then click **Create**.

---

### Step 8.4: Configure CORS on API Gateway
1. In the left navigation menu of your API, click **CORS**.
2. Click **Configure**.
3. Set the following values:
   - **Access-Control-Allow-Origin:** `*`
   - **Access-Control-Allow-Headers:** `Content-Type`, `Authorization`, `X-Requested-With`
   - **Access-Control-Allow-Methods:** `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`
4. Click **Save**.

---

### Step 8.5: Obtain and Test the Invoke URL
1. Click **Stages** or return to the API details overview.
2. Locate the **Invoke URL**, which looks like:
   ```text
   https://abc123xyz.execute-api.us-east-1.amazonaws.com
   ```
3. Test it in your browser or with curl by appending `/api/health`:
   ```bash
   https://abc123xyz.execute-api.us-east-1.amazonaws.com/api/health
   ```
4. You should receive:
   ```json
   {
     "service": "ShareBite Cloud API",
     "status": "healthy",
     "timestamp": "...",
     "cloudServices": ["Lambda", "API Gateway", "DynamoDB", "S3", "SNS", "CloudWatch"]
   }
   ```

---

## Phase 9: Frontend Integration & Build

Now connect the React frontend to your deployed API Gateway invoke URL.

### Step 9.1: Configure Frontend Environment Variable
In your local project root (`c:\Users\hp\Downloads\sharebite-cloud-ui`), create or update the `.env` file:

```env
VITE_API_URL=https://abc123xyz.execute-api.us-east-1.amazonaws.com
VITE_APP_NAME=ShareBite Cloud Food Platform
```
*(Replace `https://abc123xyz...` with your actual API Gateway Invoke URL from Phase 8. Do not include a trailing slash).*

### Step 9.2: Compile the Production Bundle
In PowerShell in the project root:

```powershell
npm run build
```
*Expected Output:*
```text
vite v6.4.3 building for production...
✓ 1626 modules transformed.
dist/index.html                   0.85 kB
dist/assets/index-....css        46.92 kB
dist/assets/index-....js         398.88 kB
✓ built in ~4s
```

The compiled, cloud-ready frontend application is now located in `dist/`.

---

## Phase 10: Frontend Hosting on Amazon S3

Now upload the compiled application from `dist/` to your frontend S3 bucket (`sharebite-frontend-YOUR_ID`).

### Method A: Upload via AWS S3 Console (Click-by-Click)
1. Open the **Amazon S3 Console**.
2. Click on your frontend bucket: `sharebite-frontend-YOUR_STUDENT_ID`.
3. In the **Objects** tab, if any old test files exist, select them and click **Delete**.
4. Click the orange **Upload** button.
5. In your Windows File Explorer, open `c:\Users\hp\Downloads\sharebite-cloud-ui\dist`.
6. Select everything inside `dist`:
   - File: `index.html`
   - Folder: `assets/` (which contains the CSS and JS bundles)
7. Drag and drop them directly into the S3 Upload dropzone in your browser.
8. Scroll down and click the orange **Upload** button.
9. Wait for the green banner: *Upload succeeded*. Click **Close**.

---

### Method B: Repeatable Windows PowerShell Command (AWS CLI)
If AWS CLI is installed and configured with your Learner Lab session credentials:

```powershell
# 1. Verify caller identity
aws sts get-caller-identity

# 2. Synchronize dist folder with your frontend S3 bucket
aws s3 sync dist/ s3://sharebite-frontend-YOUR_STUDENT_ID --delete
```

> **Why `--delete`?**  
> `--delete` automatically removes outdated JavaScript or CSS chunks from previous builds, preventing stale asset caching issues in the browser.

---

### Step 10.3: Open and Verify the Deployed Application
1. In the S3 Console for `sharebite-frontend-YOUR_STUDENT_ID`, click the **Properties** tab.
2. Scroll to **Static website hosting**.
3. Click the **Bucket website endpoint** link (e.g. `http://sharebite-frontend-25mca040.s3-website-us-east-1.amazonaws.com`).
4. The ShareBite homepage renders with complete styling, navigation, and cloud connectivity!

---

## Phase 11: End-to-End Demonstration Checklist

Follow this 15-step sequence to verify the end-to-end functionality for your evaluation or professor presentation:

| Step | Action | Expected Output | Verification Point |
| :---: | :--- | :--- | :--- |
| **1** | Open the deployed S3 website URL in your browser. | ShareBite landing page loads with branding, stats, and navigation. | Frontend rendered from S3. |
| **2** | Click **Sign in →** on the top navigation bar. | Login/Registration card renders. | Clean auth view. |
| **3** | Click **🍲 Donor** under *Evaluator / Demo Credentials* (or register a new Donor account). Click **Sign In with Cloud**. | Authenticated successfully; redirects to `/donor`. | JWT token stored; user session active. |
| **4** | On Donor Dashboard, click **Post Surplus Food**. | Modal opens with Category, Expiry, Preparation Date, Address, and S3 file picker. | Modal validation active. |
| **5** | Fill in food details: Name: *"Fresh Dal Makhani & Rice"*, Qty: *"30 servings"*, and select a food photo file. Click **Publish Food Donation**. | Photo uploaded to Amazon S3 via presigned PUT URL; donation record saved in Amazon DynamoDB. Success toast displays. | Check DynamoDB `sharebite-donations` table in AWS Console. |
| **6** | Notice the donation card appears immediately under **Active Listings** on the Donor Dashboard. | Food card shows image, category badge, quantity, location, and status `available`. | Real-time state synchronization. |
| **7** | Click **Sign out** in the navbar. | Session cleared, redirected to login/home. | JWT removed from local storage. |
| **8** | On the login screen, click **🤲 NGO** under Demo Credentials (or register as a new NGO with Organization Name). Click **Sign In with Cloud**. | Signed in as NGO user; redirected to `/receiver`. | Role-based portal navigation. |
| **9** | On the NGO Directory page, locate the *"Fresh Dal Makhani & Rice"* donation. | Item displays with image, location, and orange **Request Food** button. | DynamoDB query. |
| **10** | Click **Request Food**, enter organization notes (e.g., *"Volunteer van arriving at 6:30 PM"*), and click **Submit Food Request**. | Request saved to DynamoDB `sharebite-requests`. Duplicate request button changes to *"Request Submitted"*. SNS notification dispatched to Donor. | Check AWS SNS email inbox for alert! |
| **11** | Sign out, and log back in as the **🍲 Donor**. | Navbar notification bell displays an unread red badge (`1`). | In-app notification center. |
| **12** | On Donor Dashboard, click the **Incoming NGO Requests** tab. | The request from the NGO appears with their Organization name, phone, notes, and **Accept Request** button. | GSI index query. |
| **13** | Click **Accept Request**. | Request status updates to `accepted`; donation marked `claimed`; SNS email notification sent to NGO. | Automated workflow. |
| **14** | Sign back in as the **🤲 NGO**, go to **My Requests** tab. | Request status is `accepted`. Action buttons appear: **Mark as Picked Up** and **Confirm Distributed**. | Distribution tracking. |
| **15** | Click **Confirm Distributed to Shelters**. Then log in as **🛡️ Admin** (`admin@sharebite.org`). | Admin Dashboard displays updated live metrics: 1 Completed Donation, real-time category distribution, and CloudWatch log pointers. | Full lifecycle complete! |

---

## Phase 12: Handling Learner Lab Session Restart & Expiry

When your AWS Academy Learner Lab session expires or restarts:

1. **What PERSISTS across sessions:**
   - Your Amazon DynamoDB tables and data.
   - Your Amazon S3 buckets, uploaded images, and hosted frontend files.
   - Your AWS Lambda function code and environment variables.
   - Your Amazon API Gateway endpoints and invoke URL.
   - Your Amazon SNS Topic and subscriptions.
   - Your AWS CloudWatch log groups.

2. **What CHANGES on session restart:**
   - The temporary AWS CLI credentials (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`).
   - If you restart the lab, you **DO NOT** need to recreate your tables, re-upload your Lambda, or rebuild your frontend! Your application continues running automatically at the S3 website URL and API Gateway invoke URL.
   - Only if you intend to run CLI commands from your local computer terminal do you need to copy the refreshed credentials from **AWS Details** → **AWS CLI** into your local environment.

---

## Troubleshooting & Common Errors

### 1. Browser shows Blank White Page on S3 URL
- **Cause:** Missing `dist/assets` files or incorrect asset paths.
- **Solution:** In `vite.config.js`, ensure `base: './'` or `base: '/'` is set. Re-run `npm run build` and ensure both `index.html` and the `assets/` folder are uploaded to the S3 bucket root.

### 2. Page refresh gives `404 Not Found` or `NoSuchKey` on `/donor` or `/receiver`
- **Cause:** S3 static website hosting doesn't recognize client-side React routes without an error document fallback.
- **Solution:** In the S3 Console for your frontend bucket, go to **Properties** → **Static website hosting** → **Edit** → set **Error document** to `index.html`.

### 3. Food image upload fails with `CORS Error` or `Network Error`
- **Cause:** The S3 food images bucket lacks the CORS policy allowing `PUT` requests from the browser origin.
- **Solution:** Re-apply the S3 CORS configuration from **Step 5.1**.

### 4. API calls return `403 Forbidden` with `{ "message": "Missing Authentication Token" }`
- **Cause:** Incorrect API Gateway route path or trailing slash mismatch.
- **Solution:** Confirm your API Gateway HTTP API route is configured as `ANY /{proxy+}`.

### 5. Inspecting Errors in AWS CloudWatch
To view live Lambda logs:
1. Open the **Amazon CloudWatch** console in `us-east-1`.
2. In the left navigation, click **Logs** → **Log groups**.
3. Click `/aws/lambda/sharebite-api`.
4. Click the most recent **Log stream**.
5. Every API request, user login, DynamoDB operation, and any potential error stack traces are clearly logged here with timestamps.

<div align="center">

# ShareBite

### Connecting surplus food with the people who need it, in real time.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?style=flat-square&logo=node.js&logoColor=white)
![AWS Lambda](https://img.shields.io/badge/AWS_Lambda-FF9900?style=flat-square&logo=awslambda&logoColor=white)
![API Gateway](https://img.shields.io/badge/API_Gateway-FF4F8B?style=flat-square&logo=amazonapigateway&logoColor=white)
![DynamoDB](https://img.shields.io/badge/DynamoDB-4053D6?style=flat-square&logo=amazondynamodb&logoColor=white)
![Amazon S3](https://img.shields.io/badge/Amazon_S3-569A31?style=flat-square&logo=amazons3&logoColor=white)
![Amazon SNS](https://img.shields.io/badge/Amazon_SNS-FF4F8B?style=flat-square&logo=amazonsimpleemailservice&logoColor=white)
![CloudWatch](https://img.shields.io/badge/CloudWatch-FF4F8B?style=flat-square&logo=amazoncloudwatch&logoColor=white)
![Tests](https://img.shields.io/badge/Backend_Tests-36%2F36_Passed-16A34A?style=flat-square)

</div>

---

## Project Poster

<p align="center">
  <img src="docs/sharebite-poster.png" alt="ShareBite Academic Project Poster" width="85%" />
</p>

---

## 1. Project Overview

**ShareBite** is a serverless, cloud-native food-sharing web platform built with **React** and **Amazon Web Services (AWS)** for the MCA – III Cloud Computing course (`7CS103CC26`) at **Nirma University**.

It connects food donors (restaurants, caterers, event hosts, and individuals with surplus meals) with users and organizations (NGOs, shelters, and receivers) so surplus edible food can be listed, discovered, requested, tracked through pickup and distribution, and acknowledged with real-time alerts — with zero servers to manage.

---

## 2. Problem Statement

Good, edible food is routinely thrown away while people go hungry. The core gap is **coordination, not supply**:

- Surplus food spoils before anyone nearby knows it exists.
- Donors and receivers have no shared platform to connect quickly.
- Neither side has reliable visibility into whether food was accepted, picked up, or actually distributed to people in need.

---

## 3. Proposed Solution

ShareBite provides a **serverless web platform** that links food donors and receivers and tracks every step of the donation lifecycle:

- **Donors** post surplus meals with photo, category, quantity, preparation date, expiry date, and pickup address.
- **Users / NGOs** browse available listings, filter by category or keywords, submit pickup requests, and update distribution progress.
- **Donors accept or decline** incoming requests (automatically rejecting competing requests upon acceptance), and **both sides receive notifications** via in-app alerts and Amazon SNS email notifications.

---

## 4. Key Features

- **JWT Authentication & Role-Based Access Control:** Password hashing with `bcryptjs`, signed JWT sessions (`jsonwebtoken`), protected frontend routes, and blocked admin self-registration.
- **Food Donation Management (CRUD):** Donors can create, edit, view, and delete surplus food listings with full metadata (category, quantity, preparation/expiry timestamps, pickup window, address, and contact details).
- **Direct S3 Photo Uploads:** Generates short-lived presigned PUT URLs through AWS Lambda so browsers upload food photos (JPG, PNG, WebP) directly to a private Amazon S3 bucket without exposing AWS keys.
- **Request & Approval Workflow:** Duplicate active requests by the same receiver are prevented; donors review incoming requests and accept or decline them from their dashboard.
- **End-to-End Lifecycle Tracking:** Tracks each donation across five stages from listing to completion.
- **Dual Notification System:** Stores unread/read notifications in DynamoDB for the in-app notification bell drawer and publishes event-driven email alerts to Amazon SNS.
- **Administrator Oversight Portal:** Protected admin views (`/admin`, `/users`) provide live platform statistics, category/status breakdowns, donation/request ledgers, and user account suspension/moderation.
- **Local Offline Fallback:** Runs out of the box without an AWS account using a built-in in-memory DynamoDB store, mock S3 presigner, simulated SNS logger, and pre-seeded demo data.
- **Cloud Observability:** Structured request, error, and Lambda invocation logging for Amazon CloudWatch.

---

## 5. User Roles

The project poster highlights the two primary operational roles (**Donor** and **User**). The implemented codebase additionally includes a restricted **Administrator** portal for platform governance:

| Role | Route(s) | Capabilities |
| :--- | :--- | :--- |
| **Donor** | `/donor`, `/profile` | Post surplus meals with photos, manage own listings, view incoming requests, accept or decline requests, receive notifications, and track distribution status. |
| **User (NGO / Receiver)** | `/receiver`, `/profile` | Browse available food listings, filter by category or search term, submit pickup requests with notes, track request status, update progress (`picked_up` → `completed`), and receive notifications. |
| **Admin** *(implemented in codebase)* | `/admin`, `/users` | View live platform metrics and category distribution, inspect all donations and requests, delete listings, and verify/suspend user accounts. Self-registration is disabled (`403 Forbidden`). |

---

## 6. Technology Stack

### Frontend

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **React** | `^19.0.0` | Component-based UI framework |
| **Vite** | `^6.1.0` | Build tool and local dev server |
| **Tailwind CSS** | `^3.4.17` | Utility-first styling (`postcss`, `autoprefixer`) |
| **React Router DOM** | `^7.1.5` | Client-side routing and role-based guards |
| **Lucide React** | `^0.475.0` | Icon library |
| **react-hot-toast** | `^2.5.1` | Toast notifications |

### Backend & Security

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js (ES Modules)** | — | Serverless REST API runtime |
| **AWS SDK v3** | `^3.750.0` | `@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `@aws-sdk/client-sns` |
| **bcryptjs** | `^2.4.3` | Password hashing |
| **jsonwebtoken** | `^9.0.2` | Stateless JWT token generation and verification |

### Cloud Services (AWS)

- **Amazon S3** (static frontend hosting + private food image storage)
- **Amazon API Gateway** (HTTP API v2 / REST API v1 proxy routing with CORS)
- **AWS Lambda** (serverless Node.js compute)
- **Amazon DynamoDB** (4 NoSQL tables with Global Secondary Indexes)
- **Amazon SNS** (email notification topic)
- **Amazon CloudWatch** (logs and monitoring)
- **AWS IAM** (execution role such as `LabRole` in AWS Academy Learner Lab; no AWS keys in frontend code)

---

## 7. AWS Cloud Architecture

```text
Donor / User (Browser — React SPA)
        │
        ▼
  Amazon S3 (Static Website Hosting)
        │
        ▼
  Amazon API Gateway (Proxy REST / HTTP Routes + CORS)
        │
        ▼
  AWS Lambda (Node.js Backend — backend/src/lambda.js)
        ├──► Amazon DynamoDB (sharebite-users, sharebite-donations,
        │                     sharebite-requests, sharebite-notifications)
        ├──► Amazon S3 (Private Food Photos via Presigned PUT/GET URLs)
        ├──► Amazon SNS (Email Alerts Topic)
        └──► Amazon CloudWatch (Execution Logs & Monitoring)
```

---

## 8. How the AWS Services Communicate

1. **Frontend Hosting (`Amazon S3`):** Users open the compiled React application (`dist/`) served as a static website from an S3 bucket.
2. **API Requests (`Amazon API Gateway`):** User actions trigger `fetch()` calls from `src/services/api.js` (with `Authorization: Bearer <JWT>`) to the API Gateway endpoint (`VITE_API_URL`). API Gateway handles CORS preflight and proxies requests to Lambda.
3. **Business Logic (`AWS Lambda`):** `backend/src/lambda.js` normalizes both HTTP API v2 and REST API v1 proxy events and forwards them to `backend/src/router.js`, which verifies JWTs, enforces role/ownership rules, and invokes the appropriate controller.
4. **Persistence (`Amazon DynamoDB`):** Controllers read and write data via `DynamoDBDocumentClient` across four tables using partition keys and Global Secondary Indexes (`email-index`, `donorId-createdAt-index`, `status-createdAt-index`, `ngoId-index`, `donationId-index`, `userId-createdAt-index`).
5. **Direct Image Uploads (`Amazon S3` Presigned URLs):** When a donor attaches a photo, the frontend calls `POST /api/donations/upload-url`. Lambda uses `@aws-sdk/s3-request-presigner` to generate a short-lived presigned `PUT` URL (default 300 s expiry). The browser uploads the image straight to the private S3 bucket and saves the resulting object reference in DynamoDB.
6. **Notifications (`Amazon SNS` + `DynamoDB`):** On request creation, acceptance, rejection, and completion, `backend/src/sns.js` writes an in-app notification record to `sharebite-notifications` and publishes a structured message to the configured `SNS_TOPIC_ARN`. SNS failures are caught and logged without blocking the core request workflow.
7. **Monitoring (`Amazon CloudWatch`):** Every Lambda invocation logs its Request ID, operation events, warnings, and unhandled errors to CloudWatch Logs.

---

## 9. Food Request Lifecycle

```text
Available  ──►  Requested  ──►  Accepted  ──►  Picked Up  ──►  Completed
```

| Stage | Description |
| :--- | :--- |
| **Available** | Donor posts a surplus food listing (`status: available`). |
| **Requested** | A receiver/NGO submits a pickup request (`donation.status: requested`, `request.status: pending`, `collectionStatus: awaiting_decision`). Duplicate active requests by the same NGO are blocked. |
| **Accepted** | Donor accepts the request (`request.status: accepted`, `collectionStatus: awaiting_pickup`). Both sides receive notifications. Donors may also decline (`rejected`). |
| **Picked Up** | Receiver updates the collection progress once food is collected (`collectionStatus: picked_up`). |
| **Completed** | Receiver confirms final distribution to beneficiaries (`status: completed`), and the donor is notified. |

---

## 10. Project Folder Structure

```text
sharebite-cloud-ui/
├── docs/
│   └── sharebite-poster.png                # Original academic project poster
├── backend/
│   ├── scripts/
│   │   ├── package-lambda.ps1              # PowerShell script to build Lambda deployment zip
│   │   └── seed.js                         # Seeds default demo users & sample donations
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── adminController.js          # Admin stats, user moderation, full ledgers
│   │   │   ├── authController.js           # Register, login, profile, admin seed
│   │   │   ├── donationController.js       # Donation CRUD & S3 presigned upload URLs
│   │   │   ├── notificationController.js   # List & mark in-app notifications read
│   │   │   └── requestController.js        # Request lifecycle & donor accept/reject
│   │   ├── auth.js                         # bcrypt hashing & JWT signing/verification
│   │   ├── config.js                       # Env configuration & offline mode detection
│   │   ├── db.js                           # DynamoDB DocumentClient + in-memory fallback
│   │   ├── lambda.js                       # AWS Lambda handler (HTTP v2 & REST v1)
│   │   ├── local-server.js                 # Local HTTP server (default port 5001)
│   │   ├── router.js                       # REST router & CORS headers
│   │   ├── s3.js                           # S3 presigned PUT/GET URL service
│   │   └── sns.js                          # SNS publisher & DynamoDB notification logger
│   ├── tests/
│   │   └── api.test.js                     # Automated backend API test suite (36 tests)
│   ├── .env.example                        # Backend environment variable template
│   └── package.json                        # Backend dependencies & scripts
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/                             # Static images and SVGs
│   ├── components/
│   │   ├── common/                         # Badge, Modal, StatCard
│   │   ├── layout/                         # CloudDemoBanner, Footer, Navbar
│   │   └── ui/                             # ClaimModal, DonationModal, FoodCard, RoleSelectModal
│   ├── context/
│   │   ├── AuthContext.jsx                 # JWT authentication & session state
│   │   └── FoodContext.jsx                 # Donations, requests & notifications state
│   ├── pages/                              # Home, About, HowItWorks, FAQ, ContactUs, Login,
│   │                                       # Profile, DonorDashboard, ReceiverDashboard,
│   │                                       # AdminDashboard, AdminUsers (+ auxiliary pages)
│   ├── services/
│   │   ├── api.js                          # REST API client & direct S3 upload helper
│   │   └── mockData.js                     # Legacy mock data reference
│   ├── App.css
│   ├── App.jsx                             # Route definitions & role-based guards
│   ├── index.css                           # Tailwind entry & custom theme styles
│   └── main.jsx                            # React entry point
├── .env.example                            # Frontend environment variable template
├── .gitignore
├── DEPLOYMENT_GUIDE.md                     # AWS deployment guide
├── LEARNER_LAB_DEPLOYMENT_GUIDE.md         # Step-by-step AWS Academy Learner Lab guide
├── PROJECT_STATUS.md                       # Requirements checklist & implementation notes
├── index.html
├── package.json                            # Frontend dependencies & root scripts
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

---

## 11. Installation and Setup Instructions

### Prerequisites

- **Node.js** (v18+ recommended, ES module support)
- **npm**
- *(Optional)* **AWS Account / AWS Academy Learner Lab** only when deploying to AWS — local development runs offline with automatic in-memory fallback.

### Install Dependencies

```bash
git clone https://github.com/Devanshi12345678/sharebite-cloud-ui.git
cd sharebite-cloud-ui

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

---

## 12. Environment Variable Configuration

Copy the provided example files and fill in your values. Never commit real `.env` files or AWS credentials.

### Frontend (`.env.example` → `.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend base URL (local server or API Gateway Invoke URL) | `http://localhost:5001` |
| `VITE_APP_NAME` | Application display name | `ShareBite Cloud Food Platform` |

> **Security:** Never place `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, or `AWS_SESSION_TOKEN` in frontend environment variables. AWS access is handled on the backend via IAM execution roles in AWS Lambda.

### Backend (`backend/.env.example` → `backend/.env`)

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `AWS_REGION` | AWS region | `us-east-1` |
| `TABLE_USERS` | DynamoDB users table name | `sharebite-users` |
| `TABLE_DONATIONS` | DynamoDB donations table name | `sharebite-donations` |
| `TABLE_REQUESTS` | DynamoDB requests table name | `sharebite-requests` |
| `TABLE_NOTIFICATIONS` | DynamoDB notifications table name | `sharebite-notifications` |
| `S3_BUCKET_NAME` | Private S3 bucket for food images | `sharebite-food-images` |
| `S3_URL_EXPIRY` | Presigned URL expiry in seconds | `300` |
| `SNS_TOPIC_ARN` | Amazon SNS topic ARN for email alerts | `arn:aws:sns:us-east-1:123456789012:sharebite-notifications-topic` |
| `JWT_SECRET` | Secret key used to sign JWT tokens | `<your-strong-jwt-secret>` |
| `JWT_EXPIRES_IN` | JWT token expiration duration | `24h` |
| `ADMIN_SECRET_KEY` | Secret key for seeding an admin account | `<your-admin-setup-secret>` |
| `PORT` | Local backend HTTP port | `5001` |

---

## 13. Running the Application Locally

### 1. Start the Local Backend Server

```bash
npm run server
```

The backend runs on `http://localhost:5001` with automatic in-memory storage, mock S3 presigning, simulated SNS logging, and seeded sample accounts/donations.

### 2. Start the Frontend Dev Server

In a second terminal:

```bash
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### 3. Production Build & Lambda Packaging

```bash
# Build static frontend bundle to dist/
npm run build

# Package backend for AWS Lambda (Windows PowerShell)
npm run package:lambda
```

For full AWS deployment steps, see [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) and [LEARNER_LAB_DEPLOYMENT_GUIDE.md](LEARNER_LAB_DEPLOYMENT_GUIDE.md).

### Pre-Seeded Local Demo Accounts

These accounts are created automatically by `backend/scripts/seed.js` in local/offline mode for testing and evaluation:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Donor** | `donor@sharebite.org` | `Donor@123` |
| **NGO / Receiver** | `ngo@sharebite.org` | `Ngo@123` |
| **Admin** | `admin@sharebite.org` | `Admin@123` |

---

## 14. Testing

Run the automated backend API integration test suite:

```bash
npm run test:backend
```

**Verified result:** **36/36 tests passed (0 failed)** — matching the academic project poster.

| Test Group | Coverage |
| :--- | :--- |
| **Health & System** | `GET /api/health` returns `200 OK` and reports `healthy` status |
| **Authentication & Authorization** | Donor, NGO, and Admin logins, JWT issuance, invalid password rejection (`401`), new NGO registration (`201`), blocked admin self-registration (`403`) |
| **Food Donations Management** | Listing seeded donations, presigned S3 upload URL generation, creating a donation, and listing donor-specific donations |
| **Request & Distribution Lifecycle** | Request submission (`201`), duplicate request prevention (`400`), incoming donor request listing, donor acceptance (`200`), progress update to `picked_up`, and completion (`completed`) |
| **Administrator & Analytics** | Unauthorized access blocked (`403`), platform stats aggregation, donor/NGO counts, category breakdown, user listing, and password hash omission |

---

## 15. Future Enhancements

The following enhancements are identified as future scope beyond the current implementation (see `PROJECT_STATUS.md`):

- **OCR-Based Expiry-Date Detection:** Scanning printed packaging labels with Amazon Textract or Rekognition.
- **AI-Generated Food Descriptions:** Assisting donors with meal descriptions via foundation models (e.g., Amazon Bedrock).
- **Conversational AI Assistant:** In-app chatbot powered by Amazon Lex.
- **Demand Prediction:** Time-series demand forecasting with Amazon SageMaker.
- **Geocoding & Map Navigation:** Route and proximity support via Amazon Location Service or Google Maps Platform.

---

## 16. Project Contributors

| Name | Roll Number |
| :--- | :--- |
| **Yashvi Raja** | `25mca040` |
| **Devanshi J. Sanghvi** | `25mca044` |

---

## 17. Academic Project Information & Mentor Credits

- **Institution:** Nirma University
- **Program & Course:** MCA – III | `7CS103CC26` – Cloud Computing
- **Project Title:** ShareBite — Cloud-Based Digital Food Donation & Distribution Platform
- **Under the Mentorship of:** **Dr. Saurin Parikh**

# ShareBite — Cloud Project Implementation & Status Report

> **Project Title:** Cloud-Based Digital Food Donation and Distribution Platform  
> **Course:** MCA – III [7CS103CC26 – Cloud Computing]  
> **Authors:** 25mca040 (Yashvi Raja), 25mca044 (Devanshi J. Sanghvi)  
> **Evaluation Status:** Complete, Verified, & Cloud-Ready for AWS Academy Learner Lab

---

## 1. Executive Summary

The ShareBite application was originally a frontend React prototype relying on hardcoded mock JSON objects, in-browser `localStorage` state simulation, and nonfunctional mock buttons (e.g. simulated AI scans and mock Google OAuth).

Through this comprehensive cloud computing architecture upgrade:
1. **Decoupled Serverless Backend (`backend/`)**: Developed a standalone Node.js REST API with routing for Authentication, Food Donations, NGO Requests, In-App Notifications, and Administration.
2. **AWS Lambda**: Built and packaged `sharebite-backend.zip` (3.96 MB) ready for deployment to AWS Lambda with API Gateway HTTP/REST proxy routing.
3. **Amazon DynamoDB**: Designed and documented NoSQL data models with primary partition keys and Global Secondary Indexes (GSIs) for `sharebite-users`, `sharebite-donations`, `sharebite-requests`, and `sharebite-notifications`.
4. **Amazon S3**: Implemented secure presigned URL generation for direct browser-to-S3 image uploads and decoupled frontend static website hosting with SPA error document routing.
5. **Amazon SNS**: Implemented event-driven notification publishing on donation requests, acceptances, rejections, and distribution lifecycle updates.
6. **Amazon CloudWatch**: Instrumented structured logging for invocation tracking, error diagnostics, and system observability.
7. **AWS IAM Security**: Leveraged AWS Academy Learner Lab `LabRole` execution policies to securely access cloud services without exposing AWS credentials to the frontend.
8. **UI Cleanup without Redesign**: Preserved the original brand identity, typography, color palettes, and layouts while eliminating fake demonstration widgets, adding full donation metadata fields, incoming request approval workflows, distribution trackers, and unread notification alerts.

---

## 2. Requirement-to-Implementation Mapping Checklist

| Proposal Requirement | Original State | Updated Cloud State | Status |
| :--- | :--- | :--- | :---: |
| **User Authentication & Roles** | Simulated role switcher without backend auth | Real JWT-based authentication with bcrypt password hashing; separates Donor, NGO, and Admin roles | ✅ COMPLETE |
| **No Admin Self-Registration** | Anyone could click Admin button | Admin registration blocked; initial admin seeded securely via `adminSecret` (`admin@sharebite.org`) | ✅ COMPLETE |
| **Donor Surplus Posting** | Mock state with fake AI photo scanner | Real creation form with Food Name, Category, Quantity, Prep Date, Expiry Date, Address, and S3 Image Upload | ✅ COMPLETE |
| **Food Package Image Upload** | Hardcoded Unsplash image URLs | Presigned PUT URLs via AWS Lambda uploading directly to Amazon S3; image references persisted in DynamoDB | ✅ COMPLETE |
| **Donor Request Approval** | Missing from donor dashboard | Dedicated *Incoming NGO Requests* tab with Accept/Decline action buttons, auto-rejection of competing requests, and status sync | ✅ COMPLETE |
| **NGO Food Discovery** | Filtered mock array | Real-time querying of available donations from DynamoDB with category filters and keyword search | ✅ COMPLETE |
| **NGO Food Requests** | Instant mock claim | Request submission modal, prevention of duplicate requests by the same NGO, and pickup coordination notes | ✅ COMPLETE |
| **Distribution Lifecycle Tracking** | Static status pill | Multi-stage lifecycle: `available` → `requested` → `accepted` → `picked_up` → `completed` / `distributed` | ✅ COMPLETE |
| **Amazon SNS Notifications** | Not implemented | Automated SNS event publishing to topic upon request submission, donor decision, and delivery completion | ✅ COMPLETE |
| **In-App Notifications** | Not implemented | In-app notification bell with unread badge counter, alert drawer, and mark-as-read functionality | ✅ COMPLETE |
| **Admin Operations Center** | Hardcoded mock counts | Real-time aggregation of DynamoDB records: Total Donations, Active Meals, Distributed Count, Registered Donors/NGOs | ✅ COMPLETE |
| **User Account Moderation** | Simulated local blacklist | Administrative user table with account suspension, verification, and audit capability | ✅ COMPLETE |
| **CloudWatch Monitoring** | Not connected | Comprehensive request logging with Request IDs, operation metrics, and step-by-step console inspection guide | ✅ COMPLETE |
| **Learner Lab Deployability** | No deployment scripts or guide | 12-Phase beginner-friendly manual deployment guide + PowerShell packaging script + zero credential leaks | ✅ COMPLETE |

---

## 3. Architecture Overview

```
                                ┌─────────────────────────┐
                                │       Web Clients       │
                                │  Donors | NGOs | Admins │
                                └────────────┬────────────┘
                                             │ HTTPS
                                             ▼
                                ┌─────────────────────────┐
                                │     Amazon S3 Bucket    │
                                │ Frontend Static Hosting │
                                └────────────┬────────────┘
                                             │ API Requests
                                             ▼
                                ┌─────────────────────────┐
                                │   Amazon API Gateway    │
                                │   HTTP API / REST API   │
                                └────────────┬────────────┘
                                             │ Proxy Event
                                             ▼
                                ┌─────────────────────────┐
                                │       AWS Lambda        │
                                │    (Node.js Runtime)    │
                                └──────┬─────┬─────┬──────┘
                                       │     │     │
                 ┌─────────────────────┘     │     └─────────────────────┐
                 ▼                           ▼                           ▼
      ┌──────────────────────┐    ┌──────────────────────┐    ┌──────────────────────┐
      │   Amazon DynamoDB    │    │    Amazon S3 Bucket  │    │      Amazon SNS      │
      │   - sharebite-users  │    │  Private Food Images │    │  Notification Topic  │
      │ - sharebite-donations│    │  (Presigned PUT/GET) │    │  (Email Subscribers) │
      │  - sharebite-requests│    └──────────────────────┘    └──────────────────────┘
      │-sharebite-notificati.│
      └──────────────────────┘
                 │
                 ▼
      ┌──────────────────────┐
      │   Amazon CloudWatch  │
      │  Execution Logs &    │
      │     Diagnostics      │
      └──────────────────────┘
```

---

## 4. Local Testing & Verification Results

### 4.1 Backend Automated Test Suite
- **Command:** `npm run test:backend`
- **Total Assertions:** 36
- **Passed:** 36
- **Failed:** 0
- **Test Coverage:**
  - `Health Check`: Verified `/api/health` reports status `healthy`.
  - `Authentication`: Verified Donor, NGO, and Admin logins, password hashing, invalid password rejection, new registration, and blocked admin self-registration.
  - `Food Donations`: Verified listing, S3 presigned URL generation, creation, and donor-specific filtering.
  - `Request Lifecycle`: Verified request submission, duplicate prevention by same NGO, incoming request listing, donor acceptance, progress tracking, and distribution completion.
  - `Notifications`: Verified DynamoDB in-app alert storage and SNS publish dispatch.
  - `Administration`: Verified unauthorized access blockage, analytics calculation, and user password hash redaction.

### 4.2 Frontend Production Build
- **Command:** `npm run build`
- **Output:**
  - `dist/index.html` (0.85 kB)
  - `dist/assets/index-DPyC0pvi.css` (46.92 kB)
  - `dist/assets/index-Cs_L6m1E.js` (398.88 kB)
- **Status:** Built in 4.71 seconds with **0 errors** and **0 warnings**.

### 4.3 Packaging Lambda Archive
- **Command:** `npm run package:lambda`
- **Output:** `backend/sharebite-backend.zip` (3.96 MB)
- **Status:** Verified archive contains `src/`, `package.json`, and production `node_modules/`.

---

## 5. Security & Learner Lab Compliance

1. **No Frontend Credential Exposure**:
   - `VITE_API_URL` only holds the API Gateway endpoint.
   - Zero AWS IAM keys (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) exist in the client bundle.
2. **IAM Execution Role**:
   - Uses pre-provisioned `LabRole` in AWS Academy Learner Lab, respecting permission boundaries.
3. **Data Integrity & Ownership**:
   - Every sensitive mutation (updating a donation, deleting a post, accepting a request) verifies the user ID from the signed JWT against the record's `donorId` or `ngoId`.
4. **Duplicate Request Prevention**:
   - Prevents race conditions or multiple active requests for the same meal by the same NGO.

---

## 6. Known Limitations & Future Scope (As Identified in Proposal)

As outlined in Section 3 of the project proposal, the following items are considered **future research and enhancement scope** rather than core requirements:

1. **OCR-based Expiry-Date Detection**: Future integration with AWS Textract or Rekognition to scan printed packaging labels.
2. **AI-Generated Food Descriptions**: Future integration with Amazon Bedrock or Claude/Gemini foundation models.
3. **AI Chatbot**: Future implementation using Amazon Lex for conversational assistance.
4. **Demand Prediction**: Future time-series ML modeling via Amazon SageMaker.
5. **Geocoding / GPS Map Navigation**: Future integration with Amazon Location Service or Google Maps Platform.

The core cloud architecture (Lambda, API Gateway, DynamoDB, S3, SNS, CloudWatch, IAM) is 100% complete and demonstrable.

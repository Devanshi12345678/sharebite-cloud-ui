import React from 'react';
import {
  Code,
  Database,
  Cloud,
  Box,
  Layers,
  Cpu,
  Brain,
  ShieldCheck,
  Server,
  Globe,
  CheckCircle2,
} from 'lucide-react';

export default function TechStack() {
  return (
    <div className="max-w-5xl mx-auto mt-8 px-4 pb-20">
      
      {/* Top Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3.5 py-1 rounded-full text-xs font-bold text-emerald-800 mb-3">
          <Cloud className="w-3.5 h-3.5 text-emerald-600" />
          <span>Cloud Computing Architecture Spec</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-green-700 mb-4">
          Cloud-Native System Architecture
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          ShareBite is engineered as a serverless cloud platform designed for AWS Lambda, Amazon DynamoDB, API Gateway, and Amazon S3 hosting.
        </p>
      </div>

      {/* Tech Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        
        {/* Frontend Layer */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-blue-100 p-3 rounded-2xl">
              <Code className="text-blue-600 w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Decoupled UI Layer</h2>
              <span className="text-xs text-blue-600 font-semibold uppercase">Cloud Edge / S3 Ready</span>
            </div>
          </div>
          <ul className="text-sm text-gray-600 space-y-2.5">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>React 19 & Vite:</strong> Ultra-fast compiled SPA optimized for low latency and high concurrency.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Tailwind CSS 3:</strong> Atomic design system ensuring minimal CSS bundle size for CDN delivery.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Pluggable REST Client:</strong> Decoupled from hardcoded databases, connecting via <code>VITE_API_URL</code>.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Offline Mock Mode:</strong> Zero-dependency fallback for rapid testing, presentations, and grading.</span>
            </li>
          </ul>
        </div>

        {/* Serverless Backend & Microservices */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-emerald-100 p-3 rounded-2xl">
              <Server className="text-emerald-700 w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Serverless Microservices</h2>
              <span className="text-xs text-emerald-700 font-semibold uppercase">AWS Lambda & API Gateway</span>
            </div>
          </div>
          <ul className="text-sm text-gray-600 space-y-2.5">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>AWS Lambda (Node.js):</strong> Event-driven serverless compute executing business logic, auth, and CRUD operations with zero container overhead.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Amazon API Gateway:</strong> Managed HTTP/REST proxy routing requests with automated CORS headers directly to Lambda.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Amazon CloudWatch:</strong> Automated execution logging, invocation tracking, latency metrics, and error diagnostics.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Local Node Server:</strong> Lightweight built-in local development server (<code>npm run server</code>) with automated in-memory fallback.</span>
            </li>
          </ul>
        </div>

        {/* Cloud Hosting Targets */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-purple-100 p-3 rounded-2xl">
              <Globe className="text-purple-600 w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Cloud Architecture Targets</h2>
              <span className="text-xs text-purple-600 font-semibold uppercase">Pure Serverless Model</span>
            </div>
          </div>
          <ul className="text-sm text-gray-600 space-y-2.5">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Amazon Web Services:</strong> S3 Static Hosting, API Gateway, AWS Lambda, DynamoDB, and Amazon SNS.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>AWS Learner Lab:</strong> Fully compatible with AWS Academy Learner Lab using preconfigured LabRole credentials.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Zero Containers:</strong> Pure serverless deployment without requiring Docker, Kubernetes, or container runtimes.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Static Web Hosting:</strong> Frontend builds to pure static HTML/JS/CSS uploaded directly to an S3 bucket.</span>
            </li>
          </ul>
        </div>

        {/* AI & Microservice Vision */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-amber-100 p-3 rounded-2xl">
              <Brain className="text-amber-600 w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Cloud AI & Media</h2>
              <span className="text-xs text-amber-600 font-semibold uppercase">Intelligent Ingestion</span>
            </div>
          </div>
          <ul className="text-sm text-gray-600 space-y-2.5">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>AI Food Vision:</strong> Automated image inspection extracting item titles, estimated quantities, and categories.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Cloud Object Storage:</strong> Support for S3 buckets or Cloudinary image transformation pipelines.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>Role-Based Access Control:</strong> Strict client permission boundary between Donor, Receiver, and Admin states.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span><strong>REST / WebSocket Ready:</strong> Standard JSON schemas ready for real-time pub/sub or event-driven updates.</span>
            </li>
          </ul>
        </div>

      </div>

      {/* Cloud Architecture Diagram Box */}
      <div className="bg-gray-900 rounded-3xl p-8 md:p-10 text-white shadow-xl">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Server className="w-5 h-5 text-emerald-400" />
          <span>Cloud Computing Deployment Blueprint</span>
        </h3>
        
        <div className="font-mono text-xs text-emerald-300 bg-black/40 p-5 rounded-2xl border border-white/10 overflow-x-auto leading-relaxed">
          <pre>{`[ Client Browser / Web Clients ]
            │
            ▼ (HTTPS Static Files)
[ Amazon S3 (Static Website Hosting) ]
            │
            ▼ (REST API Calls)
[ Amazon API Gateway (HTTP API / REST) ]
            │
            ▼ (Proxy Integration Event)
[ AWS Lambda (Node.js Serverless Microservices) ]
       │                    │                    │
       ▼                    ▼                    ▼
[ Amazon DynamoDB ]  [ Amazon S3 Bucket ]  [ Amazon SNS ]
- sharebite-users    - Private Food Photos  - Real-time Email
- sharebite-donations (Presigned PUT/GET)    Notification Alerts
- sharebite-requests
- sharebite-notif.
       │
       ▼
[ Amazon CloudWatch (Invocation Logs & System Metrics) ]`}</pre>
        </div>
      </div>

    </div>
  );
}

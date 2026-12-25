import { handleRequest } from './router.js';

/**
 * AWS Lambda Handler for API Gateway (supports both HTTP API v2 and REST API v1 payloads)
 */
export const handler = async (event, context) => {
  // Ensure CloudWatch request tracking
  console.log(`[Lambda Invocation] Request ID: ${context?.awsRequestId || 'local-test'}`);

  // Normalize method
  const method =
    event.requestContext?.http?.method ||
    event.httpMethod ||
    'GET';

  // Normalize path
  const path =
    event.rawPath ||
    event.path ||
    '/';

  // Normalize headers (case-insensitive)
  const headers = {};
  if (event.headers) {
    for (const [k, v] of Object.entries(event.headers)) {
      headers[k.toLowerCase()] = v;
    }
  }

  // Normalize query parameters
  const queryParams = event.queryStringParameters || {};

  // Normalize body (handling base64 encoding if applicable)
  let body = event.body;
  if (event.isBase64Encoded && body) {
    body = Buffer.from(body, 'base64').toString('utf-8');
  }

  // Execute request through router
  const response = await handleRequest({
    method,
    path,
    headers,
    queryParams,
    body,
  });

  return {
    statusCode: response.status,
    headers: response.headers,
    body: JSON.stringify(response.data),
    isBase64Encoded: false,
  };
};

// Service pages that were permanently removed. Middleware serves them as 410
// Gone so search engines drop them from the index faster than a 404, and the
// /services listing hides them so the site doesn't link to dead pages.
const GONE_PATHS = new Set([
  "/services/cloud-accounting-services/xero-cloud-accounting-services",
  "/services/cloud-accounting-services/quickbooks-cloud-accounting-services",
  "/services/automation-integration/n8n-automation",
  "/services/automation-integration/corezoid-automation",
  "/services/automation-integration/ifttt-automation",
  "/services/automation-integration/zapier-automation",
  "/services/automation-integration/make-automation",
  "/services/website-analytics/gtml-google-tag-manager",
  "/services/website-analytics/hotjar-analytics",
  "/services/data-warehouse/keboola",
  "/services/data-warehouse/bigquery-datawarehouse",
  "/services/data-warehouse/airbyte",
  "/services/process-orchestration/camunda-process-orchestration",
  "/services/process-orchestration",
  "/services/payment-platforms/gocardless",
  "/services/email-marketing/sendpulse",

  // Removed top-level service pages and their sub-services.
  "/services/datadog-monitoring-solutions",
  "/services/payment-platforms",
  "/services/page-auth-verification",
  "/services/serverless-services",
  "/services/web-scraping",
  "/services/cloud-accounting-services",
  "/services/security-services-fingerprint",
  "/services/conversion-rate-personalization",
  "/services/algolia-search-recommendation",
  "/services/website-builder",
  "/services/quickbooks-services",
  "/services/xero-accounting",
  "/services/accounting-financial-management",
  "/services/payment-platforms/mollie",
  "/services/tele-voice-services/twilio-flex-services",
  "/services/tele-voice-services/aircall",
  "/services/iot-services/aws-iot",
  "/services/iot-services/ibm-iot",
  "/services/iot-services/azure-iot",
  "/services/serverless-services/gcp-functions",
  "/services/serverless-services/aws-functions",
  "/services/serverless-services/ibm-functions",
  "/services/serverless-services/azure-functions",
].map((path) => path.toLowerCase()));

/** True for a removed page. Ignores case and trailing slashes. */
export function isGonePath(pathname: string): boolean {
  return GONE_PATHS.has(pathname.replace(/\/+$/, "").toLowerCase());
}

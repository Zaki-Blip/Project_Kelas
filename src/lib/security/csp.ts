export const BLOB_PUBLIC_HOST = "https://*.public.blob.vercel-storage.com";

/**
 * Host used by `@vercel/blob/client` to request an upload token and to send
 * multipart parts. The SDK hardcodes `https://vercel.com/api/blob` (overridable
 * with `VERCEL_BLOB_API_URL`), so the client needs `connect-src` access.
 */
export const BLOB_UPLOAD_API_HOST = "https://vercel.com";

export type ContentSecurityPolicyOptions = {
  nonce: string;
  isDevelopment?: boolean;
  frameSources?: string[];
  blobUploadApiHost?: string;
};

export function buildContentSecurityPolicy({
  nonce,
  isDevelopment = false,
  frameSources = [],
  blobUploadApiHost = BLOB_UPLOAD_API_HOST,
}: ContentSecurityPolicyOptions): string {
  const frameSrc = frameSources.length > 0 ? frameSources.join(" ") : "'none'";
  const connectSources = ["'self'", blobUploadApiHost, BLOB_PUBLIC_HOST];

  if (isDevelopment) {
    connectSources.push("ws:", "wss:");
  }

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${
      isDevelopment ? " 'unsafe-eval'" : ""
    }`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${BLOB_PUBLIC_HOST}`,
    "font-src 'self'",
    `media-src 'self' ${BLOB_PUBLIC_HOST}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    `connect-src ${connectSources.join(" ")}`,
    `frame-src ${frameSrc}`,
    ...(isDevelopment ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

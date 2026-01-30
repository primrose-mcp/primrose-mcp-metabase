/**
 * Environment Bindings
 *
 * Type definitions for Cloudflare Worker environment variables and bindings.
 *
 * MULTI-TENANT ARCHITECTURE:
 * This server supports multiple tenants. Tenant-specific credentials (API keys,
 * session tokens, etc.) are passed via request headers, NOT stored in wrangler
 * secrets. This allows a single server instance to serve multiple customers.
 *
 * Request Headers:
 * - X-Metabase-API-Key: API key for Metabase authentication
 * - X-Metabase-Session: Session token (alternative to API key)
 * - X-Metabase-URL: Metabase instance URL (required)
 * - X-Metabase-Username: Username for session-based auth
 * - X-Metabase-Password: Password for session-based auth
 */

// =============================================================================
// Tenant Credentials (parsed from request headers)
// =============================================================================

export interface TenantCredentials {
  /** API Key for Metabase authentication (from X-Metabase-API-Key header) */
  apiKey?: string;

  /** Session token for Metabase authentication (from X-Metabase-Session header) */
  sessionToken?: string;

  /** Metabase instance URL (from X-Metabase-URL header) - REQUIRED */
  metabaseUrl?: string;

  /** Username for session-based authentication (from X-Metabase-Username header) */
  username?: string;

  /** Password for session-based authentication (from X-Metabase-Password header) */
  password?: string;
}

/**
 * Parse tenant credentials from request headers
 */
export function parseTenantCredentials(request: Request): TenantCredentials {
  const headers = request.headers;

  return {
    apiKey: headers.get('X-Metabase-API-Key') || undefined,
    sessionToken: headers.get('X-Metabase-Session') || undefined,
    metabaseUrl: headers.get('X-Metabase-URL') || undefined,
    username: headers.get('X-Metabase-Username') || undefined,
    password: headers.get('X-Metabase-Password') || undefined,
  };
}

/**
 * Validate that required credentials are present
 */
export function validateCredentials(credentials: TenantCredentials): void {
  if (!credentials.metabaseUrl) {
    throw new Error('Missing X-Metabase-URL header. Please provide your Metabase instance URL.');
  }

  const hasApiKey = !!credentials.apiKey;
  const hasSession = !!credentials.sessionToken;
  const hasLoginCreds = !!(credentials.username && credentials.password);

  if (!hasApiKey && !hasSession && !hasLoginCreds) {
    throw new Error(
      'Missing authentication. Provide one of: ' +
        'X-Metabase-API-Key, X-Metabase-Session, or both X-Metabase-Username and X-Metabase-Password.'
    );
  }
}

// =============================================================================
// Environment Configuration (from wrangler.jsonc vars and bindings)
// =============================================================================

export interface Env {
  // ===========================================================================
  // Environment Variables (from wrangler.jsonc vars)
  // ===========================================================================

  /** Maximum character limit for responses */
  CHARACTER_LIMIT: string;

  /** Default page size for list operations */
  DEFAULT_PAGE_SIZE: string;

  /** Maximum page size allowed */
  MAX_PAGE_SIZE: string;

  // ===========================================================================
  // Bindings
  // ===========================================================================

  /** KV namespace for session token caching (optional) */
  SESSION_KV?: KVNamespace;

  /** Durable Object namespace for MCP sessions */
  MCP_SESSIONS?: DurableObjectNamespace;

  /** Cloudflare AI binding (optional) */
  AI?: Ai;
}

// ===========================================================================
// Helper Functions
// ===========================================================================

/**
 * Get a numeric environment value with a default
 */
export function getEnvNumber(env: Env, key: keyof Env, defaultValue: number): number {
  const value = env[key];
  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * Get the character limit from environment
 */
export function getCharacterLimit(env: Env): number {
  return getEnvNumber(env, 'CHARACTER_LIMIT', 50000);
}

/**
 * Get the default page size from environment
 */
export function getDefaultPageSize(env: Env): number {
  return getEnvNumber(env, 'DEFAULT_PAGE_SIZE', 20);
}

/**
 * Get the maximum page size from environment
 */
export function getMaxPageSize(env: Env): number {
  return getEnvNumber(env, 'MAX_PAGE_SIZE', 100);
}

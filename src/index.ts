/**
 * Metabase MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It provides comprehensive access to the Metabase API.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API keys, session tokens, etc.) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers with different
 * Metabase instances.
 *
 * Required Headers:
 * - X-Metabase-URL: Your Metabase instance URL (e.g., https://metabase.example.com)
 *
 * Authentication (one of):
 * - X-Metabase-API-Key: API key for Metabase authentication (recommended)
 * - X-Metabase-Session: Session token from login
 * - X-Metabase-Username + X-Metabase-Password: Credentials for session-based auth
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createMetabaseClient } from './client.js';
import {
  registerAlertTools,
  registerCardTools,
  registerCollectionTools,
  registerDashboardTools,
  registerDatabaseTools,
  registerPermissionTools,
  registerQueryTools,
  registerSearchTools,
  registerSegmentTools,
  registerTableTools,
  registerUserTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-metabase';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode instead.
 * The stateful McpAgent is better suited for single-tenant deployments where
 * credentials can be stored as wrangler secrets.
 */
export class MetabaseMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Metabase-API-Key header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createMetabaseClient(credentials);

  // Register all tools
  registerCardTools(server, client);
  registerDashboardTools(server, client);
  registerCollectionTools(server, client);
  registerDatabaseTools(server, client);
  registerQueryTools(server, client);
  registerTableTools(server, client);
  registerUserTools(server, client);
  registerPermissionTools(server, client);
  registerAlertTools(server, client);
  registerSegmentTools(server, client);
  registerSearchTools(server, client);

  // Test connection tool
  server.tool(
    'metabase_test_connection',
    'Test the connection to the Metabase API',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: {
              'X-Metabase-URL': 'Your Metabase instance URL (required)',
              'X-Metabase-API-Key': 'API key (recommended) OR',
              'X-Metabase-Session': 'Session token OR',
              'X-Metabase-Username + X-Metabase-Password': 'Login credentials',
            },
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response - API documentation
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Metabase MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-Metabase-URL': 'Your Metabase instance URL (e.g., https://metabase.example.com)',
          },
          auth_options: {
            api_key: {
              header: 'X-Metabase-API-Key',
              description: 'API key for Metabase authentication (recommended)',
            },
            session_token: {
              header: 'X-Metabase-Session',
              description: 'Session token from login',
            },
            login_credentials: {
              headers: ['X-Metabase-Username', 'X-Metabase-Password'],
              description: 'Username and password for session-based authentication',
            },
          },
        },
        tools: {
          cards: [
            'metabase_list_cards',
            'metabase_get_card',
            'metabase_create_card',
            'metabase_update_card',
            'metabase_delete_card',
            'metabase_run_card',
            'metabase_favorite_card',
          ],
          dashboards: [
            'metabase_list_dashboards',
            'metabase_get_dashboard',
            'metabase_create_dashboard',
            'metabase_update_dashboard',
            'metabase_delete_dashboard',
            'metabase_add_card_to_dashboard',
            'metabase_remove_card_from_dashboard',
            'metabase_copy_dashboard',
            'metabase_favorite_dashboard',
          ],
          collections: [
            'metabase_list_collections',
            'metabase_get_collection',
            'metabase_create_collection',
            'metabase_update_collection',
            'metabase_get_collection_items',
            'metabase_get_collection_tree',
          ],
          databases: [
            'metabase_list_databases',
            'metabase_get_database',
            'metabase_get_database_metadata',
            'metabase_sync_database',
            'metabase_sync_database_schema',
            'metabase_rescan_database_field_values',
            'metabase_discard_database_field_values',
            'metabase_get_database_schemas',
            'metabase_get_database_tables',
          ],
          queries: ['metabase_run_native_query', 'metabase_run_query'],
          tables: [
            'metabase_list_tables',
            'metabase_get_table',
            'metabase_get_table_metadata',
            'metabase_update_table',
            'metabase_get_field',
            'metabase_update_field',
            'metabase_get_field_values',
            'metabase_rescan_field_values',
          ],
          users: [
            'metabase_list_users',
            'metabase_get_user',
            'metabase_get_current_user',
            'metabase_create_user',
            'metabase_update_user',
            'metabase_deactivate_user',
            'metabase_reactivate_user',
          ],
          permissions: [
            'metabase_list_permissions_groups',
            'metabase_get_permissions_group',
            'metabase_create_permissions_group',
            'metabase_delete_permissions_group',
            'metabase_get_permissions_graph',
            'metabase_get_permissions_membership',
            'metabase_add_user_to_group',
            'metabase_remove_user_from_group',
          ],
          alerts: [
            'metabase_list_alerts',
            'metabase_get_alerts_for_card',
            'metabase_create_alert',
            'metabase_update_alert',
            'metabase_delete_alert',
            'metabase_unsubscribe_from_alert',
          ],
          segments: [
            'metabase_list_segments',
            'metabase_get_segment',
            'metabase_create_segment',
            'metabase_update_segment',
            'metabase_delete_segment',
          ],
          metrics: [
            'metabase_list_metrics',
            'metabase_get_metric',
            'metabase_create_metric',
            'metabase_update_metric',
            'metabase_delete_metric',
          ],
          search: [
            'metabase_search',
            'metabase_list_settings',
            'metabase_get_setting',
            'metabase_update_setting',
            'metabase_get_recent_activity',
            'metabase_get_recent_views',
          ],
          connection: ['metabase_test_connection'],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};

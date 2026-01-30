/**
 * Search and Settings Tools
 *
 * MCP tools for Metabase search and settings.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register search and settings tools
 */
export function registerSearchTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // Search
  // ===========================================================================
  server.tool(
    'metabase_search',
    `Search across all Metabase content.

Searches cards, dashboards, collections, tables, and more.

Args:
  - query: Search query string
  - models: Filter by content types (card, dashboard, collection, table, database, segment, metric)
  - archived: Include archived items (default: false)
  - databaseId: Filter by database ID
  - limit: Maximum results to return
  - format: Response format`,
    {
      query: z.string().describe('Search query'),
      models: z
        .array(z.enum(['card', 'dashboard', 'collection', 'table', 'database', 'segment', 'metric']))
        .optional()
        .describe('Filter by content types'),
      archived: z.boolean().default(false).describe('Include archived'),
      databaseId: z.number().optional().describe('Filter by database'),
      limit: z.number().default(20).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, models, archived, databaseId, limit, format }) => {
      try {
        const results = await client.search({
          q: query,
          models,
          archived,
          table_db_id: databaseId,
          limit,
        });

        return formatResponse(
          { items: results, count: results.length, hasMore: false },
          format,
          'search'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Settings
  // ===========================================================================
  server.tool(
    'metabase_list_settings',
    `List all Metabase settings.

Returns all configurable settings with their current values.
Requires admin privileges for most settings.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const settings = await client.listSettings();
        return formatResponse(
          { items: settings, count: settings.length, hasMore: false },
          format,
          'settings'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Setting
  // ===========================================================================
  server.tool(
    'metabase_get_setting',
    `Get a specific Metabase setting value.

Args:
  - key: Setting key (e.g., 'site-name', 'admin-email')`,
    {
      key: z.string().describe('Setting key'),
    },
    async ({ key }) => {
      try {
        const setting = await client.getSetting(key);
        return {
          content: [{ type: 'text', text: JSON.stringify(setting, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Setting
  // ===========================================================================
  server.tool(
    'metabase_update_setting',
    `Update a Metabase setting.

Requires admin privileges.

Args:
  - key: Setting key
  - value: New value`,
    {
      key: z.string().describe('Setting key'),
      value: z.unknown().describe('New value'),
    },
    async ({ key, value }) => {
      try {
        await client.updateSetting(key, value);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Setting '${key}' updated` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Recent Activity
  // ===========================================================================
  server.tool(
    'metabase_get_recent_activity',
    `Get recent activity across Metabase.

Shows recent user actions like creating cards, viewing dashboards, etc.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const activity = await client.getRecentActivity();
        return formatResponse(
          { items: activity, count: activity.length, hasMore: false },
          format,
          'activity'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Recent Views
  // ===========================================================================
  server.tool(
    'metabase_get_recent_views',
    `Get the current user's recently viewed items.

Returns up to 10 most recently viewed cards and dashboards.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const views = await client.getRecentViews();
        return formatResponse(
          { items: views, count: views.length, hasMore: false },
          format,
          'views'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );
}

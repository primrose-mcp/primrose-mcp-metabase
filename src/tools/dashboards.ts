/**
 * Dashboard Tools
 *
 * MCP tools for Metabase dashboard management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all dashboard-related tools
 */
export function registerDashboardTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Dashboards
  // ===========================================================================
  server.tool(
    'metabase_list_dashboards',
    `List all dashboards in Metabase.

Returns a list of dashboards with their IDs, names, and collection info.

Args:
  - archived: Include archived dashboards (default: false)
  - format: Response format ('json' or 'markdown')`,
    {
      archived: z.boolean().default(false).describe('Include archived dashboards'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ archived, format }) => {
      try {
        const dashboards = await client.listDashboards({ archived });
        return formatResponse(
          { items: dashboards, count: dashboards.length, hasMore: false },
          format,
          'dashboards'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Dashboard
  // ===========================================================================
  server.tool(
    'metabase_get_dashboard',
    `Get details of a specific dashboard by ID.

Returns the full dashboard definition including cards, parameters, and layout.

Args:
  - dashboardId: The dashboard ID
  - format: Response format`,
    {
      dashboardId: z.number().describe('Dashboard ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ dashboardId, format }) => {
      try {
        const dashboard = await client.getDashboard(dashboardId);
        return formatResponse(dashboard, format, 'dashboard');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Dashboard
  // ===========================================================================
  server.tool(
    'metabase_create_dashboard',
    `Create a new dashboard in Metabase.

Args:
  - name: Dashboard name (required)
  - description: Dashboard description
  - collectionId: Collection to save the dashboard in`,
    {
      name: z.string().describe('Dashboard name'),
      description: z.string().optional().describe('Dashboard description'),
      collectionId: z.number().optional().describe('Collection ID'),
    },
    async ({ name, description, collectionId }) => {
      try {
        const dashboard = await client.createDashboard({
          name,
          description,
          collection_id: collectionId,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Dashboard created', dashboard }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Dashboard
  // ===========================================================================
  server.tool(
    'metabase_update_dashboard',
    `Update an existing dashboard.

Args:
  - dashboardId: Dashboard ID to update
  - name: New dashboard name
  - description: New description
  - archived: Archive/unarchive the dashboard
  - collectionId: Move to collection`,
    {
      dashboardId: z.number().describe('Dashboard ID to update'),
      name: z.string().optional().describe('New name'),
      description: z.string().optional().describe('New description'),
      archived: z.boolean().optional().describe('Archive/unarchive'),
      collectionId: z.number().optional().describe('Move to collection'),
    },
    async ({ dashboardId, ...input }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (input.name !== undefined) updateData.name = input.name;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.archived !== undefined) updateData.archived = input.archived;
        if (input.collectionId !== undefined) updateData.collection_id = input.collectionId;

        const dashboard = await client.updateDashboard(dashboardId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Dashboard updated', dashboard }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Dashboard
  // ===========================================================================
  server.tool(
    'metabase_delete_dashboard',
    `Delete a dashboard.

Args:
  - dashboardId: Dashboard ID to delete`,
    {
      dashboardId: z.number().describe('Dashboard ID to delete'),
    },
    async ({ dashboardId }) => {
      try {
        await client.deleteDashboard(dashboardId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Dashboard ${dashboardId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Card to Dashboard
  // ===========================================================================
  server.tool(
    'metabase_add_card_to_dashboard',
    `Add a saved question (card) to a dashboard.

Args:
  - dashboardId: Dashboard ID
  - cardId: Card ID to add
  - row: Row position (default: 0)
  - col: Column position (default: 0)
  - sizeX: Width in grid units (default: 4)
  - sizeY: Height in grid units (default: 4)`,
    {
      dashboardId: z.number().describe('Dashboard ID'),
      cardId: z.number().describe('Card ID to add'),
      row: z.number().default(0).describe('Row position'),
      col: z.number().default(0).describe('Column position'),
      sizeX: z.number().default(4).describe('Width in grid units'),
      sizeY: z.number().default(4).describe('Height in grid units'),
    },
    async ({ dashboardId, cardId, row, col, sizeX, sizeY }) => {
      try {
        const dashcard = await client.addCardToDashboard(dashboardId, {
          card_id: cardId,
          row,
          col,
          size_x: sizeX,
          size_y: sizeY,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Card added to dashboard', dashcard }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Remove Card from Dashboard
  // ===========================================================================
  server.tool(
    'metabase_remove_card_from_dashboard',
    `Remove a card from a dashboard.

Args:
  - dashboardId: Dashboard ID
  - dashcardId: Dashboard card ID (not the card ID)`,
    {
      dashboardId: z.number().describe('Dashboard ID'),
      dashcardId: z.number().describe('Dashboard card ID'),
    },
    async ({ dashboardId, dashcardId }) => {
      try {
        await client.removeCardFromDashboard(dashboardId, dashcardId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Card removed from dashboard ${dashboardId}`,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Copy Dashboard
  // ===========================================================================
  server.tool(
    'metabase_copy_dashboard',
    `Create a copy of a dashboard.

Args:
  - dashboardId: Dashboard ID to copy
  - name: Name for the new dashboard
  - collectionId: Collection for the new dashboard`,
    {
      dashboardId: z.number().describe('Dashboard ID to copy'),
      name: z.string().optional().describe('Name for the copy'),
      collectionId: z.number().optional().describe('Target collection'),
    },
    async ({ dashboardId, name, collectionId }) => {
      try {
        const dashboard = await client.copyDashboard(dashboardId, name, collectionId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Dashboard copied', dashboard }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Favorite/Unfavorite Dashboard
  // ===========================================================================
  server.tool(
    'metabase_favorite_dashboard',
    `Add or remove a dashboard from favorites.

Args:
  - dashboardId: Dashboard ID
  - favorite: true to favorite, false to unfavorite`,
    {
      dashboardId: z.number().describe('Dashboard ID'),
      favorite: z.boolean().describe('true to favorite, false to unfavorite'),
    },
    async ({ dashboardId, favorite }) => {
      try {
        if (favorite) {
          await client.favoriteDashboard(dashboardId);
        } else {
          await client.unfavoriteDashboard(dashboardId);
        }
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Dashboard ${dashboardId} ${favorite ? 'favorited' : 'unfavorited'}`,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}

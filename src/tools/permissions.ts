/**
 * Permission Tools
 *
 * MCP tools for Metabase permissions management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all permission-related tools
 */
export function registerPermissionTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Permission Groups
  // ===========================================================================
  server.tool(
    'metabase_list_permissions_groups',
    `List all permission groups in Metabase.

Permission groups control access to databases, tables, and features.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const groups = await client.listPermissionsGroups();
        return formatResponse(
          { items: groups, count: groups.length, hasMore: false },
          format,
          'groups'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Permission Group
  // ===========================================================================
  server.tool(
    'metabase_get_permissions_group',
    `Get details of a specific permission group.

Args:
  - groupId: Permission group ID
  - format: Response format`,
    {
      groupId: z.number().describe('Permission group ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ groupId, format }) => {
      try {
        const group = await client.getPermissionsGroup(groupId);
        return formatResponse(group, format, 'group');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Permission Group
  // ===========================================================================
  server.tool(
    'metabase_create_permissions_group',
    `Create a new permission group.

Requires admin privileges.

Args:
  - name: Group name`,
    {
      name: z.string().describe('Group name'),
    },
    async ({ name }) => {
      try {
        const group = await client.createPermissionsGroup({ name });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Group created', group }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Permission Group
  // ===========================================================================
  server.tool(
    'metabase_delete_permissions_group',
    `Delete a permission group.

Requires admin privileges. Cannot delete built-in groups.

Args:
  - groupId: Permission group ID`,
    {
      groupId: z.number().describe('Permission group ID'),
    },
    async ({ groupId }) => {
      try {
        await client.deletePermissionsGroup(groupId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Permission group ${groupId} deleted`,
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
  // Get Permissions Graph
  // ===========================================================================
  server.tool(
    'metabase_get_permissions_graph',
    `Get the full permissions graph.

Shows all database and table permissions for all groups.
Requires admin privileges.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const graph = await client.getPermissionsGraph();
        return formatResponse(graph, format, 'permissions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Permissions Membership
  // ===========================================================================
  server.tool(
    'metabase_get_permissions_membership',
    `Get all user-group memberships.

Shows which users belong to which groups.
Requires admin privileges.`,
    {},
    async () => {
      try {
        const membership = await client.getPermissionsMembership();
        return {
          content: [{ type: 'text', text: JSON.stringify(membership, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add User to Group
  // ===========================================================================
  server.tool(
    'metabase_add_user_to_group',
    `Add a user to a permission group.

Requires admin privileges.

Args:
  - groupId: Permission group ID
  - userId: User ID`,
    {
      groupId: z.number().describe('Permission group ID'),
      userId: z.number().describe('User ID'),
    },
    async ({ groupId, userId }) => {
      try {
        const membership = await client.addUserToGroup(groupId, userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User added to group', membership }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Remove User from Group
  // ===========================================================================
  server.tool(
    'metabase_remove_user_from_group',
    `Remove a user from a permission group.

Requires admin privileges.

Args:
  - membershipId: Membership ID (from permissions membership endpoint)`,
    {
      membershipId: z.number().describe('Membership ID'),
    },
    async ({ membershipId }) => {
      try {
        await client.removeUserFromGroup(membershipId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Membership ${membershipId} removed`,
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

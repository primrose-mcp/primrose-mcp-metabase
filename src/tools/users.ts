/**
 * User Tools
 *
 * MCP tools for Metabase user management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all user-related tools
 */
export function registerUserTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Users
  // ===========================================================================
  server.tool(
    'metabase_list_users',
    `List all users in Metabase.

Args:
  - limit: Maximum users to return (default: 20)
  - offset: Pagination offset
  - format: Response format`,
    {
      limit: z.number().default(20).describe('Maximum users'),
      offset: z.number().default(0).describe('Pagination offset'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ limit, offset, format }) => {
      try {
        const result = await client.listUsers({ limit, offset });
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User
  // ===========================================================================
  server.tool(
    'metabase_get_user',
    `Get details of a specific user by ID.

Args:
  - userId: User ID
  - format: Response format`,
    {
      userId: z.number().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, format }) => {
      try {
        const user = await client.getUser(userId);
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Current User
  // ===========================================================================
  server.tool(
    'metabase_get_current_user',
    `Get the currently authenticated user.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const user = await client.getCurrentUser();
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create User
  // ===========================================================================
  server.tool(
    'metabase_create_user',
    `Create a new user in Metabase.

Requires admin privileges.

Args:
  - email: User email (required)
  - firstName: First name
  - lastName: Last name
  - password: Initial password
  - groupIds: Permission group IDs to add user to`,
    {
      email: z.string().email().describe('Email address'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      password: z.string().optional().describe('Initial password'),
      groupIds: z.array(z.number()).optional().describe('Permission group IDs'),
    },
    async ({ email, firstName, lastName, password, groupIds }) => {
      try {
        const user = await client.createUser({
          email,
          first_name: firstName,
          last_name: lastName,
          password,
          group_ids: groupIds,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User created', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update User
  // ===========================================================================
  server.tool(
    'metabase_update_user',
    `Update an existing user.

Args:
  - userId: User ID to update
  - email: New email
  - firstName: New first name
  - lastName: New last name
  - locale: User locale
  - isSuperuser: Admin status (requires admin)
  - groupIds: Permission group IDs`,
    {
      userId: z.number().describe('User ID'),
      email: z.string().email().optional().describe('Email'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      locale: z.string().optional().describe('Locale'),
      isSuperuser: z.boolean().optional().describe('Admin status'),
      groupIds: z.array(z.number()).optional().describe('Permission groups'),
    },
    async ({ userId, email, firstName, lastName, locale, isSuperuser, groupIds }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (email !== undefined) updateData.email = email;
        if (firstName !== undefined) updateData.first_name = firstName;
        if (lastName !== undefined) updateData.last_name = lastName;
        if (locale !== undefined) updateData.locale = locale;
        if (isSuperuser !== undefined) updateData.is_superuser = isSuperuser;
        if (groupIds !== undefined) updateData.group_ids = groupIds;

        const user = await client.updateUser(userId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User updated', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Deactivate User
  // ===========================================================================
  server.tool(
    'metabase_deactivate_user',
    `Deactivate a user account.

The user will be unable to log in but their data is preserved.

Args:
  - userId: User ID to deactivate`,
    {
      userId: z.number().describe('User ID'),
    },
    async ({ userId }) => {
      try {
        await client.deactivateUser(userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `User ${userId} deactivated`,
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
  // Reactivate User
  // ===========================================================================
  server.tool(
    'metabase_reactivate_user',
    `Reactivate a deactivated user account.

Args:
  - userId: User ID to reactivate`,
    {
      userId: z.number().describe('User ID'),
    },
    async ({ userId }) => {
      try {
        await client.reactivateUser(userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `User ${userId} reactivated`,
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

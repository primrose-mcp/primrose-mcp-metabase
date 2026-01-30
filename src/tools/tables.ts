/**
 * Table and Field Tools
 *
 * MCP tools for Metabase table and field management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all table and field-related tools
 */
export function registerTableTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Tables
  // ===========================================================================
  server.tool(
    'metabase_list_tables',
    `List all tables, optionally filtered by database.

Args:
  - databaseId: Filter by database ID (optional)
  - format: Response format`,
    {
      databaseId: z.number().optional().describe('Filter by database'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ databaseId, format }) => {
      try {
        const tables = await client.listTables(databaseId);
        return formatResponse(
          { items: tables, count: tables.length, hasMore: false },
          format,
          'tables'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Table
  // ===========================================================================
  server.tool(
    'metabase_get_table',
    `Get details of a specific table by ID.

Args:
  - tableId: Table ID
  - format: Response format`,
    {
      tableId: z.number().describe('Table ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ tableId, format }) => {
      try {
        const table = await client.getTable(tableId);
        return formatResponse(table, format, 'table');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Table Metadata
  // ===========================================================================
  server.tool(
    'metabase_get_table_metadata',
    `Get full metadata for a table including all fields.

Args:
  - tableId: Table ID
  - format: Response format`,
    {
      tableId: z.number().describe('Table ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ tableId, format }) => {
      try {
        const metadata = await client.getTableMetadata(tableId);
        return formatResponse(metadata, format, 'table');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Table
  // ===========================================================================
  server.tool(
    'metabase_update_table',
    `Update table display settings.

Args:
  - tableId: Table ID
  - displayName: New display name
  - description: New description
  - visibilityType: Visibility type`,
    {
      tableId: z.number().describe('Table ID'),
      displayName: z.string().optional().describe('Display name'),
      description: z.string().optional().describe('Description'),
      visibilityType: z.string().optional().describe('Visibility type'),
    },
    async ({ tableId, displayName, description, visibilityType }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (displayName !== undefined) updateData.display_name = displayName;
        if (description !== undefined) updateData.description = description;
        if (visibilityType !== undefined) updateData.visibility_type = visibilityType;

        const table = await client.updateTable(tableId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Table updated', table }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Field
  // ===========================================================================
  server.tool(
    'metabase_get_field',
    `Get details of a specific field by ID.

Args:
  - fieldId: Field ID
  - format: Response format`,
    {
      fieldId: z.number().describe('Field ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ fieldId, format }) => {
      try {
        const field = await client.getField(fieldId);
        return formatResponse(field, format, 'field');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Field
  // ===========================================================================
  server.tool(
    'metabase_update_field',
    `Update field metadata and settings.

Args:
  - fieldId: Field ID
  - displayName: New display name
  - description: New description
  - semanticType: Semantic type (e.g., 'type/Email', 'type/URL')
  - visibilityType: Visibility ('normal', 'details-only', 'sensitive', 'retired')
  - hasFieldValues: How to handle values ('none', 'list', 'search')`,
    {
      fieldId: z.number().describe('Field ID'),
      displayName: z.string().optional().describe('Display name'),
      description: z.string().optional().describe('Description'),
      semanticType: z.string().optional().describe('Semantic type'),
      visibilityType: z
        .enum(['normal', 'details-only', 'sensitive', 'retired'])
        .optional()
        .describe('Visibility'),
      hasFieldValues: z.enum(['none', 'list', 'search']).optional().describe('Field values mode'),
    },
    async ({ fieldId, displayName, description, semanticType, visibilityType, hasFieldValues }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (displayName !== undefined) updateData.display_name = displayName;
        if (description !== undefined) updateData.description = description;
        if (semanticType !== undefined) updateData.semantic_type = semanticType;
        if (visibilityType !== undefined) updateData.visibility_type = visibilityType;
        if (hasFieldValues !== undefined) updateData.has_field_values = hasFieldValues;

        const field = await client.updateField(fieldId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Field updated', field }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Field Values
  // ===========================================================================
  server.tool(
    'metabase_get_field_values',
    `Get distinct values for a field.

Useful for understanding data distribution and for filter dropdowns.

Args:
  - fieldId: Field ID`,
    {
      fieldId: z.number().describe('Field ID'),
    },
    async ({ fieldId }) => {
      try {
        const values = await client.getFieldValues(fieldId);
        return {
          content: [{ type: 'text', text: JSON.stringify(values, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Rescan Field Values
  // ===========================================================================
  server.tool(
    'metabase_rescan_field_values',
    `Rescan values for a specific field.

Args:
  - fieldId: Field ID`,
    {
      fieldId: z.number().describe('Field ID'),
    },
    async ({ fieldId }) => {
      try {
        await client.rescanFieldValues(fieldId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Field ${fieldId} values rescan started`,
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

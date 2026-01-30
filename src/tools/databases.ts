/**
 * Database Tools
 *
 * MCP tools for Metabase database management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all database-related tools
 */
export function registerDatabaseTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Databases
  // ===========================================================================
  server.tool(
    'metabase_list_databases',
    `List all databases connected to Metabase.

Args:
  - includeTables: Include table information (default: false)
  - format: Response format ('json' or 'markdown')`,
    {
      includeTables: z.boolean().default(false).describe('Include tables'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ includeTables, format }) => {
      try {
        const databases = await client.listDatabases({ includeTables });
        return formatResponse(
          { items: databases, count: databases.length, hasMore: false },
          format,
          'databases'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Database
  // ===========================================================================
  server.tool(
    'metabase_get_database',
    `Get details of a specific database by ID.

Args:
  - databaseId: The database ID
  - format: Response format`,
    {
      databaseId: z.number().describe('Database ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ databaseId, format }) => {
      try {
        const database = await client.getDatabase(databaseId);
        return formatResponse(database, format, 'database');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Database Metadata
  // ===========================================================================
  server.tool(
    'metabase_get_database_metadata',
    `Get full metadata for a database including all tables and fields.

This is useful for understanding the schema before writing queries.

Args:
  - databaseId: The database ID
  - format: Response format`,
    {
      databaseId: z.number().describe('Database ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ databaseId, format }) => {
      try {
        const metadata = await client.getDatabaseMetadata(databaseId);
        return formatResponse(metadata, format, 'metadata');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Sync Database
  // ===========================================================================
  server.tool(
    'metabase_sync_database',
    `Trigger a sync of a database's metadata.

This refreshes Metabase's understanding of the database schema.

Args:
  - databaseId: The database ID`,
    {
      databaseId: z.number().describe('Database ID'),
    },
    async ({ databaseId }) => {
      try {
        await client.syncDatabase(databaseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Database ${databaseId} sync started`,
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
  // Sync Database Schema
  // ===========================================================================
  server.tool(
    'metabase_sync_database_schema',
    `Force a full schema sync of a database.

This is more thorough than a regular sync and requires admin privileges.

Args:
  - databaseId: The database ID`,
    {
      databaseId: z.number().describe('Database ID'),
    },
    async ({ databaseId }) => {
      try {
        await client.syncDatabaseSchema(databaseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Database ${databaseId} schema sync started`,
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
  // Rescan Database Field Values
  // ===========================================================================
  server.tool(
    'metabase_rescan_database_field_values',
    `Rescan field values for a database.

This updates the cached list of values for filter dropdowns.

Args:
  - databaseId: The database ID`,
    {
      databaseId: z.number().describe('Database ID'),
    },
    async ({ databaseId }) => {
      try {
        await client.rescanDatabaseFieldValues(databaseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Database ${databaseId} field values rescan started`,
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
  // Discard Database Field Values
  // ===========================================================================
  server.tool(
    'metabase_discard_database_field_values',
    `Discard cached field values for a database.

Args:
  - databaseId: The database ID`,
    {
      databaseId: z.number().describe('Database ID'),
    },
    async ({ databaseId }) => {
      try {
        await client.discardDatabaseFieldValues(databaseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Database ${databaseId} field values discarded`,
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
  // Get Database Schemas
  // ===========================================================================
  server.tool(
    'metabase_get_database_schemas',
    `Get all schemas in a database.

Args:
  - databaseId: The database ID`,
    {
      databaseId: z.number().describe('Database ID'),
    },
    async ({ databaseId }) => {
      try {
        const schemas = await client.getDatabaseSchemas(databaseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ schemas }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Database Tables
  // ===========================================================================
  server.tool(
    'metabase_get_database_tables',
    `Get all tables in a database, optionally filtered by schema.

Args:
  - databaseId: The database ID
  - schema: Filter by schema name
  - format: Response format`,
    {
      databaseId: z.number().describe('Database ID'),
      schema: z.string().optional().describe('Schema name filter'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ databaseId, schema, format }) => {
      try {
        const tables = await client.getDatabaseTables(databaseId, schema);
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
}

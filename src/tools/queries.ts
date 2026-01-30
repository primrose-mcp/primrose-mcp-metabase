/**
 * Query Tools
 *
 * MCP tools for executing queries in Metabase.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatQueryResultsAsMarkdown } from '../utils/formatters.js';

/**
 * Register all query-related tools
 */
export function registerQueryTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // Run Native Query
  // ===========================================================================
  server.tool(
    'metabase_run_native_query',
    `Execute a native SQL query against a database.

This runs the query directly and returns the results. Use this for ad-hoc analysis.

Args:
  - databaseId: Database ID to run the query against
  - query: SQL query to execute
  - format: Response format ('json' or 'markdown')`,
    {
      databaseId: z.number().describe('Database ID'),
      query: z.string().describe('SQL query'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ databaseId, query, format }) => {
      try {
        const result = await client.runNativeQuery(databaseId, query);

        if (format === 'markdown' && result.data) {
          const markdown = formatQueryResultsAsMarkdown(result.data.cols, result.data.rows);
          return {
            content: [
              {
                type: 'text',
                text: `## Query Results\n\n**Status:** ${result.status}\n**Rows:** ${result.row_count}\n**Time:** ${result.running_time}ms\n\n${markdown}`,
              },
            ],
          };
        }

        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Run Structured Query (MBQL)
  // ===========================================================================
  server.tool(
    'metabase_run_query',
    `Execute a structured query (MBQL) against a database.

MBQL is Metabase's query language for building queries without SQL.

Args:
  - databaseId: Database ID
  - sourceTable: Source table ID
  - fields: Field IDs to select (optional - returns all if not specified)
  - filter: Filter conditions in MBQL format (optional)
  - aggregation: Aggregation in MBQL format (optional)
  - breakout: Grouping fields in MBQL format (optional)
  - orderBy: Sort order in MBQL format (optional)
  - limit: Maximum rows to return (optional)
  - format: Response format`,
    {
      databaseId: z.number().describe('Database ID'),
      sourceTable: z.number().describe('Source table ID'),
      fields: z.array(z.unknown()).optional().describe('Field references to select'),
      filter: z.array(z.unknown()).optional().describe('Filter conditions'),
      aggregation: z.array(z.unknown()).optional().describe('Aggregation'),
      breakout: z.array(z.unknown()).optional().describe('Grouping fields'),
      orderBy: z.array(z.unknown()).optional().describe('Sort order'),
      limit: z.number().optional().describe('Maximum rows'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ databaseId, sourceTable, fields, filter, aggregation, breakout, orderBy, limit, format }) => {
      try {
        const query: Record<string, unknown> = {
          'source-table': sourceTable,
        };
        if (fields) query.fields = fields;
        if (filter) query.filter = filter;
        if (aggregation) query.aggregation = aggregation;
        if (breakout) query.breakout = breakout;
        if (orderBy) query['order-by'] = orderBy;
        if (limit) query.limit = limit;

        const result = await client.runQuery({
          database: databaseId,
          type: 'query',
          query,
        });

        if (format === 'markdown' && result.data) {
          const markdown = formatQueryResultsAsMarkdown(result.data.cols, result.data.rows);
          return {
            content: [
              {
                type: 'text',
                text: `## Query Results\n\n**Status:** ${result.status}\n**Rows:** ${result.row_count}\n**Time:** ${result.running_time}ms\n\n${markdown}`,
              },
            ],
          };
        }

        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}

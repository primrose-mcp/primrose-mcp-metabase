/**
 * Card (Question) Tools
 *
 * MCP tools for Metabase cards/questions management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import type { DatasetQuery } from '../types/entities.js';
import { formatError, formatQueryResultsAsMarkdown, formatResponse } from '../utils/formatters.js';

/**
 * Register all card-related tools
 */
export function registerCardTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Cards
  // ===========================================================================
  server.tool(
    'metabase_list_cards',
    `List all saved questions (cards) in Metabase.

Returns a list of cards with their IDs, names, display types, and collection info.

Args:
  - collectionId: Filter cards by collection ID (optional)
  - archived: Include archived cards (default: false)
  - format: Response format ('json' or 'markdown')`,
    {
      collectionId: z.number().optional().describe('Filter by collection ID'),
      archived: z.boolean().default(false).describe('Include archived cards'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ collectionId, archived, format }) => {
      try {
        const cards = await client.listCards({ collectionId, archived });
        return formatResponse(
          { items: cards, count: cards.length, hasMore: false },
          format,
          'cards'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Card
  // ===========================================================================
  server.tool(
    'metabase_get_card',
    `Get details of a specific card (question) by ID.

Returns the full card definition including query, visualization settings, and metadata.

Args:
  - cardId: The card ID
  - format: Response format`,
    {
      cardId: z.number().describe('Card ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ cardId, format }) => {
      try {
        const card = await client.getCard(cardId);
        return formatResponse(card, format, 'card');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Card
  // ===========================================================================
  server.tool(
    'metabase_create_card',
    `Create a new card (saved question) in Metabase.

Args:
  - name: Card name (required)
  - description: Card description
  - display: Visualization type (table, bar, line, pie, etc.)
  - databaseId: Database ID for the query
  - queryType: Query type ('query' for MBQL, 'native' for SQL)
  - nativeQuery: SQL query (if queryType is 'native')
  - sourceTable: Source table ID (if queryType is 'query')
  - collectionId: Collection to save the card in`,
    {
      name: z.string().describe('Card name'),
      description: z.string().optional().describe('Card description'),
      display: z
        .enum(['table', 'bar', 'line', 'pie', 'area', 'row', 'scalar', 'funnel', 'map', 'scatter'])
        .default('table')
        .describe('Visualization type'),
      databaseId: z.number().describe('Database ID'),
      queryType: z.enum(['query', 'native']).default('query').describe('Query type'),
      nativeQuery: z.string().optional().describe('SQL query for native type'),
      sourceTable: z.number().optional().describe('Source table ID for MBQL query'),
      collectionId: z.number().optional().describe('Collection ID'),
    },
    async ({ name, description, display, databaseId, queryType, nativeQuery, sourceTable, collectionId }) => {
      try {
        let datasetQuery: DatasetQuery;

        if (queryType === 'native' && nativeQuery) {
          datasetQuery = {
            database: databaseId,
            type: 'native',
            native: { query: nativeQuery },
          };
        } else if (sourceTable) {
          datasetQuery = {
            database: databaseId,
            type: 'query',
            query: { 'source-table': sourceTable },
          };
        } else {
          return formatError(new Error('Either nativeQuery or sourceTable must be provided'));
        }

        const card = await client.createCard({
          name,
          description,
          display,
          dataset_query: datasetQuery,
          collection_id: collectionId,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Card created', card }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Card
  // ===========================================================================
  server.tool(
    'metabase_update_card',
    `Update an existing card (question).

Args:
  - cardId: Card ID to update
  - name: New card name
  - description: New description
  - display: New visualization type
  - archived: Archive/unarchive the card
  - collectionId: Move to collection`,
    {
      cardId: z.number().describe('Card ID to update'),
      name: z.string().optional().describe('New name'),
      description: z.string().optional().describe('New description'),
      display: z
        .enum(['table', 'bar', 'line', 'pie', 'area', 'row', 'scalar', 'funnel', 'map', 'scatter'])
        .optional()
        .describe('New visualization type'),
      archived: z.boolean().optional().describe('Archive/unarchive'),
      collectionId: z.number().optional().describe('Move to collection'),
    },
    async ({ cardId, ...input }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (input.name !== undefined) updateData.name = input.name;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.display !== undefined) updateData.display = input.display;
        if (input.archived !== undefined) updateData.archived = input.archived;
        if (input.collectionId !== undefined) updateData.collection_id = input.collectionId;

        const card = await client.updateCard(cardId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Card updated', card }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete (Archive) Card
  // ===========================================================================
  server.tool(
    'metabase_delete_card',
    `Delete (archive) a card. Cards are not permanently deleted but moved to trash.

Args:
  - cardId: Card ID to delete`,
    {
      cardId: z.number().describe('Card ID to delete'),
    },
    async ({ cardId }) => {
      try {
        await client.deleteCard(cardId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Card ${cardId} archived` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Run Card Query
  // ===========================================================================
  server.tool(
    'metabase_run_card',
    `Execute a card's query and return the results.

Args:
  - cardId: Card ID to run
  - parameters: Query parameters (for parameterized queries)
  - format: Response format`,
    {
      cardId: z.number().describe('Card ID to run'),
      parameters: z.record(z.string(), z.unknown()).optional().describe('Query parameters'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ cardId, parameters, format }) => {
      try {
        const result = await client.runCardQuery(cardId, parameters);

        if (format === 'markdown' && result.data) {
          const markdown = formatQueryResultsAsMarkdown(result.data.cols, result.data.rows);
          return {
            content: [
              {
                type: 'text',
                text: `## Query Results\n\n**Rows:** ${result.row_count}\n**Time:** ${result.running_time}ms\n\n${markdown}`,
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
  // Favorite/Unfavorite Card
  // ===========================================================================
  server.tool(
    'metabase_favorite_card',
    `Add or remove a card from favorites.

Args:
  - cardId: Card ID
  - favorite: true to favorite, false to unfavorite`,
    {
      cardId: z.number().describe('Card ID'),
      favorite: z.boolean().describe('true to favorite, false to unfavorite'),
    },
    async ({ cardId, favorite }) => {
      try {
        if (favorite) {
          await client.favoriteCard(cardId);
        } else {
          await client.unfavoriteCard(cardId);
        }
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Card ${cardId} ${favorite ? 'favorited' : 'unfavorited'}`,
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

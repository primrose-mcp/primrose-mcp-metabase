/**
 * Collection Tools
 *
 * MCP tools for Metabase collection management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all collection-related tools
 */
export function registerCollectionTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Collections
  // ===========================================================================
  server.tool(
    'metabase_list_collections',
    `List all collections in Metabase.

Collections are folders that organize dashboards, questions, and other items.

Args:
  - archived: Include archived collections (default: false)
  - format: Response format ('json' or 'markdown')`,
    {
      archived: z.boolean().default(false).describe('Include archived collections'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ archived, format }) => {
      try {
        const collections = await client.listCollections({ archived });
        return formatResponse(
          { items: collections, count: collections.length, hasMore: false },
          format,
          'collections'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Collection
  // ===========================================================================
  server.tool(
    'metabase_get_collection',
    `Get details of a specific collection by ID.

Use 'root' as the ID to get the root collection.

Args:
  - collectionId: The collection ID (number or 'root')
  - format: Response format`,
    {
      collectionId: z.union([z.number(), z.literal('root')]).describe('Collection ID or "root"'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ collectionId, format }) => {
      try {
        const collection = await client.getCollection(collectionId);
        return formatResponse(collection, format, 'collection');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Collection
  // ===========================================================================
  server.tool(
    'metabase_create_collection',
    `Create a new collection in Metabase.

Args:
  - name: Collection name (required)
  - description: Collection description
  - color: Collection color (hex format, e.g., '#509EE3')
  - parentId: Parent collection ID ('root' or number)`,
    {
      name: z.string().describe('Collection name'),
      description: z.string().optional().describe('Collection description'),
      color: z.string().optional().describe('Collection color (hex)'),
      parentId: z.union([z.number(), z.literal('root')]).optional().describe('Parent collection'),
    },
    async ({ name, description, color, parentId }) => {
      try {
        const collection = await client.createCollection({
          name,
          description,
          color,
          parent_id: parentId,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Collection created', collection }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Collection
  // ===========================================================================
  server.tool(
    'metabase_update_collection',
    `Update an existing collection.

Args:
  - collectionId: Collection ID to update
  - name: New collection name
  - description: New description
  - color: New color
  - archived: Archive/unarchive the collection
  - parentId: Move to parent collection`,
    {
      collectionId: z.number().describe('Collection ID to update'),
      name: z.string().optional().describe('New name'),
      description: z.string().optional().describe('New description'),
      color: z.string().optional().describe('New color'),
      archived: z.boolean().optional().describe('Archive/unarchive'),
      parentId: z.union([z.number(), z.literal('root')]).optional().describe('Move to parent'),
    },
    async ({ collectionId, ...input }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (input.name !== undefined) updateData.name = input.name;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.color !== undefined) updateData.color = input.color;
        if (input.archived !== undefined) updateData.archived = input.archived;
        if (input.parentId !== undefined) updateData.parent_id = input.parentId;

        const collection = await client.updateCollection(collectionId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Collection updated', collection }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Collection Items
  // ===========================================================================
  server.tool(
    'metabase_get_collection_items',
    `Get items (cards, dashboards, etc.) in a collection.

Args:
  - collectionId: Collection ID (number or 'root')
  - models: Filter by item types (card, dashboard, collection, pulse)
  - archived: Include archived items
  - format: Response format`,
    {
      collectionId: z.union([z.number(), z.literal('root')]).describe('Collection ID or "root"'),
      models: z
        .array(z.enum(['card', 'dashboard', 'collection', 'pulse', 'snippet']))
        .optional()
        .describe('Filter by item types'),
      archived: z.boolean().default(false).describe('Include archived items'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ collectionId, models, archived, format }) => {
      try {
        const items = await client.getCollectionItems(collectionId, { models, archived });
        return formatResponse(
          { items, count: items.length, hasMore: false },
          format,
          'items'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Collection Tree
  // ===========================================================================
  server.tool(
    'metabase_get_collection_tree',
    `Get the collection hierarchy as a tree structure.

Returns all collections organized in their parent-child relationships.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const tree = await client.getCollectionTree();
        return formatResponse(tree, format, 'collections');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}

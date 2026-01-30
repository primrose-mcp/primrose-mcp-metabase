/**
 * Segment and Metric Tools
 *
 * MCP tools for Metabase segment and metric management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all segment and metric-related tools
 */
export function registerSegmentTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Segments
  // ===========================================================================
  server.tool(
    'metabase_list_segments',
    `List all segments in Metabase.

Segments are saved filter sets that can be reused in questions.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const segments = await client.listSegments();
        return formatResponse(
          { items: segments, count: segments.length, hasMore: false },
          format,
          'segments'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Segment
  // ===========================================================================
  server.tool(
    'metabase_get_segment',
    `Get details of a specific segment.

Args:
  - segmentId: Segment ID
  - format: Response format`,
    {
      segmentId: z.number().describe('Segment ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ segmentId, format }) => {
      try {
        const segment = await client.getSegment(segmentId);
        return formatResponse(segment, format, 'segment');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Segment
  // ===========================================================================
  server.tool(
    'metabase_create_segment',
    `Create a new segment.

Requires admin privileges.

Args:
  - name: Segment name
  - description: Segment description
  - tableId: Table ID the segment applies to
  - filter: Filter definition in MBQL format`,
    {
      name: z.string().describe('Segment name'),
      description: z.string().optional().describe('Description'),
      tableId: z.number().describe('Table ID'),
      filter: z.array(z.unknown()).describe('Filter in MBQL format'),
    },
    async ({ name, description, tableId, filter }) => {
      try {
        const segment = await client.createSegment({
          name,
          description,
          table_id: tableId,
          definition: { filter },
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Segment created', segment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Segment
  // ===========================================================================
  server.tool(
    'metabase_update_segment',
    `Update an existing segment.

Args:
  - segmentId: Segment ID
  - name: New name
  - description: New description
  - filter: New filter definition
  - archived: Archive/unarchive`,
    {
      segmentId: z.number().describe('Segment ID'),
      name: z.string().optional().describe('New name'),
      description: z.string().optional().describe('New description'),
      filter: z.array(z.unknown()).optional().describe('New filter'),
      archived: z.boolean().optional().describe('Archive'),
    },
    async ({ segmentId, name, description, filter, archived }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (filter !== undefined) updateData.definition = { filter };
        if (archived !== undefined) updateData.archived = archived;

        const segment = await client.updateSegment(segmentId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Segment updated', segment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Segment
  // ===========================================================================
  server.tool(
    'metabase_delete_segment',
    `Delete a segment.

Args:
  - segmentId: Segment ID`,
    {
      segmentId: z.number().describe('Segment ID'),
    },
    async ({ segmentId }) => {
      try {
        await client.deleteSegment(segmentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Segment ${segmentId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Metrics
  // ===========================================================================
  server.tool(
    'metabase_list_metrics',
    `List all metrics in Metabase.

Metrics are saved aggregations that can be reused in questions.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const metrics = await client.listMetrics();
        return formatResponse(
          { items: metrics, count: metrics.length, hasMore: false },
          format,
          'metrics'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Metric
  // ===========================================================================
  server.tool(
    'metabase_get_metric',
    `Get details of a specific metric.

Args:
  - metricId: Metric ID
  - format: Response format`,
    {
      metricId: z.number().describe('Metric ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ metricId, format }) => {
      try {
        const metric = await client.getMetric(metricId);
        return formatResponse(metric, format, 'metric');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Metric
  // ===========================================================================
  server.tool(
    'metabase_create_metric',
    `Create a new metric.

Requires admin privileges.

Args:
  - name: Metric name
  - description: Metric description
  - tableId: Table ID the metric applies to
  - aggregation: Aggregation definition in MBQL format
  - filter: Optional filter in MBQL format`,
    {
      name: z.string().describe('Metric name'),
      description: z.string().optional().describe('Description'),
      tableId: z.number().describe('Table ID'),
      aggregation: z.array(z.unknown()).describe('Aggregation in MBQL'),
      filter: z.array(z.unknown()).optional().describe('Filter in MBQL'),
    },
    async ({ name, description, tableId, aggregation, filter }) => {
      try {
        const metric = await client.createMetric({
          name,
          description,
          table_id: tableId,
          definition: {
            aggregation,
            filter,
          },
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metric created', metric }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Metric
  // ===========================================================================
  server.tool(
    'metabase_update_metric',
    `Update an existing metric.

Args:
  - metricId: Metric ID
  - name: New name
  - description: New description
  - aggregation: New aggregation
  - filter: New filter
  - archived: Archive/unarchive`,
    {
      metricId: z.number().describe('Metric ID'),
      name: z.string().optional().describe('New name'),
      description: z.string().optional().describe('New description'),
      aggregation: z.array(z.unknown()).optional().describe('New aggregation'),
      filter: z.array(z.unknown()).optional().describe('New filter'),
      archived: z.boolean().optional().describe('Archive'),
    },
    async ({ metricId, name, description, aggregation, filter, archived }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (aggregation !== undefined || filter !== undefined) {
          const definition: Record<string, unknown> = {};
          if (aggregation) definition.aggregation = aggregation;
          if (filter) definition.filter = filter;
          updateData.definition = definition;
        }
        if (archived !== undefined) updateData.archived = archived;

        const metric = await client.updateMetric(metricId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metric updated', metric }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Metric
  // ===========================================================================
  server.tool(
    'metabase_delete_metric',
    `Delete a metric.

Args:
  - metricId: Metric ID`,
    {
      metricId: z.number().describe('Metric ID'),
    },
    async ({ metricId }) => {
      try {
        await client.deleteMetric(metricId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Metric ${metricId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}

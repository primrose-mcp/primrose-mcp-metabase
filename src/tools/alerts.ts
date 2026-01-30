/**
 * Alert Tools
 *
 * MCP tools for Metabase alert management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { MetabaseClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all alert-related tools
 */
export function registerAlertTools(server: McpServer, client: MetabaseClient): void {
  // ===========================================================================
  // List Alerts
  // ===========================================================================
  server.tool(
    'metabase_list_alerts',
    `List all alerts in Metabase.

Alerts notify users when query results meet certain conditions.

Args:
  - archived: Include archived alerts (default: false)
  - format: Response format`,
    {
      archived: z.boolean().default(false).describe('Include archived'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ archived, format }) => {
      try {
        const alerts = await client.listAlerts({ archived });
        return formatResponse(
          { items: alerts, count: alerts.length, hasMore: false },
          format,
          'alerts'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Alerts for Card
  // ===========================================================================
  server.tool(
    'metabase_get_alerts_for_card',
    `Get all alerts set up for a specific card (question).

Args:
  - cardId: Card ID
  - format: Response format`,
    {
      cardId: z.number().describe('Card ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ cardId, format }) => {
      try {
        const alerts = await client.getAlertsForCard(cardId);
        return formatResponse(
          { items: alerts, count: alerts.length, hasMore: false },
          format,
          'alerts'
        );
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Alert
  // ===========================================================================
  server.tool(
    'metabase_create_alert',
    `Create a new alert for a card.

Args:
  - cardId: Card ID to monitor
  - alertCondition: 'rows' (alert when rows exist) or 'goal' (alert on goal status)
  - alertFirstOnly: Only alert the first time condition is met
  - alertAboveGoal: For goal alerts, alert when above goal (true) or below (false)
  - channelType: Notification channel ('email' or 'slack')
  - scheduleType: How often to check ('hourly', 'daily', 'weekly')
  - scheduleHour: Hour to check (for daily/weekly)
  - scheduleDay: Day to check (for weekly, e.g., 'mon', 'tue')
  - recipients: User IDs to notify (for email)`,
    {
      cardId: z.number().describe('Card ID'),
      alertCondition: z.enum(['rows', 'goal']).describe('Alert condition'),
      alertFirstOnly: z.boolean().default(false).describe('Alert first time only'),
      alertAboveGoal: z.boolean().optional().describe('Alert above goal'),
      channelType: z.enum(['email', 'slack']).default('email').describe('Channel'),
      scheduleType: z.enum(['hourly', 'daily', 'weekly']).describe('Schedule'),
      scheduleHour: z.number().optional().describe('Hour (0-23)'),
      scheduleDay: z.string().optional().describe('Day of week'),
      recipients: z.array(z.number()).optional().describe('User IDs'),
    },
    async ({
      cardId,
      alertCondition,
      alertFirstOnly,
      alertAboveGoal,
      channelType,
      scheduleType,
      scheduleHour,
      scheduleDay,
      recipients,
    }) => {
      try {
        const alert = await client.createAlert({
          card_id: cardId,
          alert_condition: alertCondition,
          alert_first_only: alertFirstOnly,
          alert_above_goal: alertAboveGoal,
          channels: [
            {
              channel_type: channelType,
              schedule_type: scheduleType,
              schedule_hour: scheduleHour,
              schedule_day: scheduleDay,
              recipients,
            },
          ],
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Alert created', alert }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Alert
  // ===========================================================================
  server.tool(
    'metabase_update_alert',
    `Update an existing alert.

Args:
  - alertId: Alert ID
  - alertCondition: New alert condition
  - alertFirstOnly: Alert first time only
  - alertAboveGoal: Alert above goal
  - archived: Archive/unarchive the alert`,
    {
      alertId: z.number().describe('Alert ID'),
      alertCondition: z.enum(['rows', 'goal']).optional().describe('Alert condition'),
      alertFirstOnly: z.boolean().optional().describe('First time only'),
      alertAboveGoal: z.boolean().optional().describe('Above goal'),
      archived: z.boolean().optional().describe('Archive'),
    },
    async ({ alertId, alertCondition, alertFirstOnly, alertAboveGoal, archived }) => {
      try {
        const updateData: Record<string, unknown> = {};
        if (alertCondition !== undefined) updateData.alert_condition = alertCondition;
        if (alertFirstOnly !== undefined) updateData.alert_first_only = alertFirstOnly;
        if (alertAboveGoal !== undefined) updateData.alert_above_goal = alertAboveGoal;
        if (archived !== undefined) updateData.archived = archived;

        const alert = await client.updateAlert(alertId, updateData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Alert updated', alert }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Alert
  // ===========================================================================
  server.tool(
    'metabase_delete_alert',
    `Delete an alert.

Args:
  - alertId: Alert ID to delete`,
    {
      alertId: z.number().describe('Alert ID'),
    },
    async ({ alertId }) => {
      try {
        await client.deleteAlert(alertId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Alert ${alertId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Unsubscribe from Alert
  // ===========================================================================
  server.tool(
    'metabase_unsubscribe_from_alert',
    `Unsubscribe the current user from an alert.

Args:
  - alertId: Alert ID`,
    {
      alertId: z.number().describe('Alert ID'),
    },
    async ({ alertId }) => {
      try {
        await client.unsubscribeFromAlert(alertId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Unsubscribed from alert ${alertId}`,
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

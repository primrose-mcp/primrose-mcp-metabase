/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  Card,
  Collection,
  Dashboard,
  Database,
  Field,
  PaginatedResponse,
  ResponseFormat,
  SearchResult,
  Table,
  User,
} from '../types/entities.js';
import { MetabaseApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof MetabaseApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  if (data.total !== undefined) {
    lines.push(`**Total:** ${data.total} | **Showing:** ${data.count}`);
  } else {
    lines.push(`**Showing:** ${data.count}`);
  }

  if (data.hasMore) {
    lines.push(`**More available:** Yes (offset: \`${data.nextOffset}\`)`);
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'cards':
      lines.push(formatCardsTable(data.items as Card[]));
      break;
    case 'dashboards':
      lines.push(formatDashboardsTable(data.items as Dashboard[]));
      break;
    case 'collections':
      lines.push(formatCollectionsTable(data.items as Collection[]));
      break;
    case 'databases':
      lines.push(formatDatabasesTable(data.items as Database[]));
      break;
    case 'tables':
      lines.push(formatTablesTable(data.items as Table[]));
      break;
    case 'fields':
      lines.push(formatFieldsTable(data.items as Field[]));
      break;
    case 'users':
      lines.push(formatUsersTable(data.items as User[]));
      break;
    case 'search':
      lines.push(formatSearchResultsTable(data.items as SearchResult[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format cards as Markdown table
 */
function formatCardsTable(cards: Card[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Display | Database | Collection |');
  lines.push('|---|---|---|---|---|');

  for (const card of cards) {
    lines.push(
      `| ${card.id} | ${card.name} | ${card.display} | ${card.database_id || '-'} | ${card.collection_id || 'Root'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format dashboards as Markdown table
 */
function formatDashboardsTable(dashboards: Dashboard[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Collection | Cards | Created |');
  lines.push('|---|---|---|---|---|');

  for (const dashboard of dashboards) {
    const cardCount = dashboard.dashcards?.length || 0;
    const created = dashboard.created_at ? dashboard.created_at.split('T')[0] : '-';
    lines.push(
      `| ${dashboard.id} | ${dashboard.name} | ${dashboard.collection_id || 'Root'} | ${cardCount} | ${created} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format collections as Markdown table
 */
function formatCollectionsTable(collections: Collection[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Parent | Official |');
  lines.push('|---|---|---|---|');

  for (const collection of collections) {
    const isOfficial = collection.authority_level === 'official' ? 'Yes' : 'No';
    lines.push(
      `| ${collection.id} | ${collection.name} | ${collection.parent_id || 'Root'} | ${isOfficial} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format databases as Markdown table
 */
function formatDatabasesTable(databases: Database[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Engine | Sample |');
  lines.push('|---|---|---|---|');

  for (const db of databases) {
    lines.push(`| ${db.id} | ${db.name} | ${db.engine} | ${db.is_sample ? 'Yes' : 'No'} |`);
  }

  return lines.join('\n');
}

/**
 * Format tables as Markdown table
 */
function formatTablesTable(tables: Table[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Schema | Database |');
  lines.push('|---|---|---|---|');

  for (const table of tables) {
    lines.push(`| ${table.id} | ${table.display_name} | ${table.schema || '-'} | ${table.db_id} |`);
  }

  return lines.join('\n');
}

/**
 * Format fields as Markdown table
 */
function formatFieldsTable(fields: Field[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Type | Semantic |');
  lines.push('|---|---|---|---|');

  for (const field of fields) {
    lines.push(
      `| ${field.id} | ${field.display_name} | ${field.base_type} | ${field.semantic_type || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format users as Markdown table
 */
function formatUsersTable(users: User[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Email | Admin | Active |');
  lines.push('|---|---|---|---|---|');

  for (const user of users) {
    const name = user.common_name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || '-';
    lines.push(
      `| ${user.id} | ${name} | ${user.email} | ${user.is_superuser ? 'Yes' : 'No'} | ${user.is_active ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format search results as Markdown table
 */
function formatSearchResultsTable(results: SearchResult[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Type | Collection |');
  lines.push('|---|---|---|---|');

  for (const result of results) {
    lines.push(
      `| ${result.id} | ${result.name} | ${result.model} | ${result.collection_name || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  switch (entityType) {
    case 'cards':
      return formatCardsTable(data as Card[]);
    case 'dashboards':
      return formatDashboardsTable(data as Dashboard[]);
    case 'collections':
      return formatCollectionsTable(data as Collection[]);
    case 'databases':
      return formatDatabasesTable(data as Database[]);
    default:
      return formatGenericTable(data);
  }
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Format query results as Markdown table
 */
export function formatQueryResultsAsMarkdown(
  cols: Array<{ display_name: string }>,
  rows: unknown[][]
): string {
  const lines: string[] = [];

  // Header
  const headers = cols.map((c) => c.display_name);
  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`|${headers.map(() => '---').join('|')}|`);

  // Rows (limit to 100 for readability)
  const displayRows = rows.slice(0, 100);
  for (const row of displayRows) {
    const values = row.map((v) => (v === null ? 'NULL' : String(v)));
    lines.push(`| ${values.join(' | ')} |`);
  }

  if (rows.length > 100) {
    lines.push('');
    lines.push(`_Showing 100 of ${rows.length} rows_`);
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

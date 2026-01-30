/**
 * Metabase Entity Types
 *
 * Type definitions for Metabase API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return */
  limit?: number;
  /** Offset for pagination */
  offset?: number;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Total count (if available) */
  total?: number;
  /** Whether more items are available */
  hasMore: boolean;
  /** Offset for next page */
  nextOffset?: number;
}

// =============================================================================
// Card (Question)
// =============================================================================

export interface Card {
  id: number;
  name: string;
  description?: string;
  display: string;
  visualization_settings: Record<string, unknown>;
  dataset_query: DatasetQuery;
  collection_id?: number;
  collection?: Collection;
  database_id?: number;
  table_id?: number;
  query_type?: string;
  archived: boolean;
  enable_embedding: boolean;
  embedding_params?: Record<string, unknown>;
  made_public_by_id?: number;
  public_uuid?: string;
  result_metadata?: ResultMetadata[];
  creator_id?: number;
  creator?: User;
  created_at: string;
  updated_at: string;
}

export interface CardCreateInput {
  name: string;
  description?: string;
  display: string;
  visualization_settings?: Record<string, unknown>;
  dataset_query: DatasetQuery;
  collection_id?: number;
}

export interface CardUpdateInput {
  name?: string;
  description?: string;
  display?: string;
  visualization_settings?: Record<string, unknown>;
  dataset_query?: DatasetQuery;
  collection_id?: number;
  archived?: boolean;
  enable_embedding?: boolean;
  embedding_params?: Record<string, unknown>;
}

// =============================================================================
// Dataset Query
// =============================================================================

export interface DatasetQuery {
  database: number;
  type: 'query' | 'native';
  query?: StructuredQuery;
  native?: NativeQuery;
}

export interface StructuredQuery {
  'source-table'?: number;
  'source-query'?: StructuredQuery;
  fields?: unknown[];
  filter?: unknown[];
  aggregation?: unknown[];
  breakout?: unknown[];
  'order-by'?: unknown[];
  limit?: number;
  joins?: unknown[];
}

export interface NativeQuery {
  query: string;
  'template-tags'?: Record<string, TemplateTag>;
}

export interface TemplateTag {
  id: string;
  name: string;
  'display-name': string;
  type: 'text' | 'number' | 'date' | 'dimension';
  dimension?: unknown[];
  'widget-type'?: string;
  default?: unknown;
  required?: boolean;
}

// =============================================================================
// Query Results
// =============================================================================

export interface QueryResult {
  data: QueryResultData;
  database_id: number;
  started_at: string;
  json_query: DatasetQuery;
  average_execution_time?: number;
  status: 'completed' | 'failed';
  context?: string;
  row_count: number;
  running_time: number;
}

export interface QueryResultData {
  rows: unknown[][];
  cols: ResultColumn[];
  native_form?: {
    query: string;
    params?: unknown[];
  };
  results_metadata?: {
    columns: ResultMetadata[];
  };
  insights?: unknown[];
}

export interface ResultColumn {
  name: string;
  display_name: string;
  base_type: string;
  effective_type?: string;
  semantic_type?: string;
  field_ref?: unknown[];
  source?: string;
}

export interface ResultMetadata {
  name: string;
  display_name: string;
  base_type: string;
  effective_type?: string;
  semantic_type?: string;
  field_ref?: unknown[];
  fingerprint?: unknown;
}

// =============================================================================
// Dashboard
// =============================================================================

export interface Dashboard {
  id: number;
  name: string;
  description?: string;
  collection_id?: number;
  collection?: Collection;
  parameters?: DashboardParameter[];
  dashcards?: DashboardCard[];
  creator_id?: number;
  creator?: User;
  made_public_by_id?: number;
  public_uuid?: string;
  enable_embedding: boolean;
  embedding_params?: Record<string, unknown>;
  archived: boolean;
  position?: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardCreateInput {
  name: string;
  description?: string;
  collection_id?: number;
  parameters?: DashboardParameter[];
}

export interface DashboardUpdateInput {
  name?: string;
  description?: string;
  collection_id?: number;
  parameters?: DashboardParameter[];
  archived?: boolean;
  enable_embedding?: boolean;
  embedding_params?: Record<string, unknown>;
}

export interface DashboardCard {
  id: number;
  card_id?: number;
  card?: Card;
  dashboard_id: number;
  visualization_settings: Record<string, unknown>;
  row: number;
  col: number;
  size_x: number;
  size_y: number;
  series?: Card[];
  parameter_mappings?: ParameterMapping[];
  created_at: string;
  updated_at: string;
}

export interface DashboardCardInput {
  card_id?: number;
  row?: number;
  col?: number;
  size_x?: number;
  size_y?: number;
  series?: number[];
  parameter_mappings?: ParameterMapping[];
  visualization_settings?: Record<string, unknown>;
}

export interface DashboardParameter {
  id: string;
  name: string;
  slug: string;
  type: string;
  default?: unknown;
  values_query_type?: string;
  values_source_type?: string;
  values_source_config?: Record<string, unknown>;
}

export interface ParameterMapping {
  parameter_id: string;
  card_id: number;
  target: unknown[];
}

// =============================================================================
// Collection
// =============================================================================

export interface Collection {
  id: number | 'root';
  name: string;
  description?: string;
  color?: string;
  slug?: string;
  namespace?: string;
  personal_owner_id?: number;
  location?: string;
  parent_id?: number;
  authority_level?: 'official' | null;
  archived: boolean;
  created_at?: string;
}

export interface CollectionCreateInput {
  name: string;
  description?: string;
  color?: string;
  parent_id?: number | 'root';
  namespace?: string;
  authority_level?: 'official' | null;
}

export interface CollectionUpdateInput {
  name?: string;
  description?: string;
  color?: string;
  parent_id?: number | 'root';
  archived?: boolean;
  authority_level?: 'official' | null;
}

export interface CollectionItem {
  id: number;
  name: string;
  description?: string;
  model: 'card' | 'dashboard' | 'collection' | 'pulse' | 'snippet';
  collection_id?: number;
  fully_parameterized?: boolean;
  display?: string;
}

// =============================================================================
// Database
// =============================================================================

export interface Database {
  id: number;
  name: string;
  description?: string;
  engine: string;
  details: Record<string, unknown>;
  features: string[];
  is_sample: boolean;
  is_full_sync: boolean;
  is_on_demand: boolean;
  schedules?: DatabaseSchedules;
  auto_run_queries: boolean;
  metadata_sync_schedule?: string;
  cache_field_values_schedule?: string;
  timezone?: string;
  native_permissions?: string;
  tables?: Table[];
  created_at: string;
  updated_at: string;
}

export interface DatabaseCreateInput {
  name: string;
  engine: string;
  details: Record<string, unknown>;
  is_full_sync?: boolean;
  is_on_demand?: boolean;
  schedules?: DatabaseSchedules;
  auto_run_queries?: boolean;
}

export interface DatabaseUpdateInput {
  name?: string;
  description?: string;
  engine?: string;
  details?: Record<string, unknown>;
  is_full_sync?: boolean;
  is_on_demand?: boolean;
  schedules?: DatabaseSchedules;
  auto_run_queries?: boolean;
}

export interface DatabaseSchedules {
  metadata_sync?: ScheduleConfig;
  cache_field_values?: ScheduleConfig;
}

export interface ScheduleConfig {
  schedule_type: 'hourly' | 'daily' | 'weekly' | 'monthly';
  schedule_day?: string;
  schedule_hour?: number;
  schedule_minute?: number;
}

export interface DatabaseMetadata {
  id: number;
  name: string;
  tables: TableMetadata[];
}

export interface TableMetadata {
  id: number;
  name: string;
  display_name: string;
  schema?: string;
  db_id: number;
  fields: FieldMetadata[];
}

export interface FieldMetadata {
  id: number;
  name: string;
  display_name: string;
  base_type: string;
  effective_type?: string;
  semantic_type?: string;
  table_id: number;
  description?: string;
  fk_target_field_id?: number;
}

// =============================================================================
// Table
// =============================================================================

export interface Table {
  id: number;
  name: string;
  display_name: string;
  description?: string;
  schema?: string;
  db_id: number;
  db?: Database;
  active: boolean;
  visibility_type?: string;
  field_order?: string;
  fields?: Field[];
  entity_type?: string;
  created_at: string;
  updated_at: string;
}

export interface TableUpdateInput {
  display_name?: string;
  description?: string;
  visibility_type?: string;
  field_order?: string;
}

// =============================================================================
// Field
// =============================================================================

export interface Field {
  id: number;
  name: string;
  display_name: string;
  description?: string;
  base_type: string;
  effective_type?: string;
  semantic_type?: string;
  table_id: number;
  table?: Table;
  active: boolean;
  visibility_type?: 'normal' | 'details-only' | 'sensitive' | 'retired';
  position?: number;
  preview_display?: boolean;
  fk_target_field_id?: number;
  has_field_values?: 'none' | 'list' | 'search';
  dimensions?: FieldDimension[];
  fingerprint?: FieldFingerprint;
  created_at: string;
  updated_at: string;
}

export interface FieldUpdateInput {
  display_name?: string;
  description?: string;
  semantic_type?: string;
  visibility_type?: 'normal' | 'details-only' | 'sensitive' | 'retired';
  has_field_values?: 'none' | 'list' | 'search';
}

export interface FieldDimension {
  id: number;
  field_id: number;
  name: string;
  type: 'internal' | 'external';
  human_readable_field_id?: number;
  created_at: string;
  updated_at: string;
}

export interface FieldFingerprint {
  global?: {
    'distinct-count'?: number;
    'nil%'?: number;
  };
  type?: Record<string, unknown>;
}

export interface FieldValues {
  field_id: number;
  values: unknown[][];
  human_readable_values?: Record<string, string>;
  has_more_values?: boolean;
}

// =============================================================================
// User
// =============================================================================

export interface User {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  common_name?: string;
  locale?: string;
  is_superuser: boolean;
  is_qbnewb: boolean;
  is_active: boolean;
  login_attributes?: Record<string, unknown>;
  group_ids?: number[];
  date_joined: string;
  last_login?: string;
  updated_at?: string;
}

export interface UserCreateInput {
  email: string;
  first_name?: string;
  last_name?: string;
  password?: string;
  group_ids?: number[];
  login_attributes?: Record<string, unknown>;
}

export interface UserUpdateInput {
  email?: string;
  first_name?: string;
  last_name?: string;
  locale?: string;
  is_superuser?: boolean;
  login_attributes?: Record<string, unknown>;
  group_ids?: number[];
}

// =============================================================================
// Permissions
// =============================================================================

export interface PermissionsGroup {
  id: number;
  name: string;
  member_count?: number;
}

export interface PermissionsGroupCreateInput {
  name: string;
}

export interface PermissionsGroupMembership {
  membership_id: number;
  group_id: number;
  user_id: number;
  is_group_manager: boolean;
}

export interface PermissionsGraph {
  groups: Record<string, Record<string, DatabasePermission>>;
  revision: number;
}

export interface DatabasePermission {
  data?: {
    native?: 'write' | 'none';
    schemas?: 'all' | 'none' | Record<string, TablePermission>;
  };
  download?: {
    native?: 'full' | 'limited' | 'none';
    schemas?: 'full' | 'limited' | 'none' | Record<string, SchemaDownloadPermission>;
  };
}

export interface TablePermission {
  query?: 'all' | 'none' | 'segmented';
}

export interface SchemaDownloadPermission {
  [tableName: string]: 'full' | 'limited' | 'none';
}

// =============================================================================
// Alert
// =============================================================================

export interface Alert {
  id: number;
  name?: string;
  alert_condition: 'rows' | 'goal';
  alert_first_only: boolean;
  alert_above_goal?: boolean;
  card: Card;
  channels: AlertChannel[];
  creator_id: number;
  creator?: User;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface AlertCreateInput {
  card_id: number;
  alert_condition: 'rows' | 'goal';
  alert_first_only?: boolean;
  alert_above_goal?: boolean;
  channels: AlertChannelInput[];
}

export interface AlertUpdateInput {
  alert_condition?: 'rows' | 'goal';
  alert_first_only?: boolean;
  alert_above_goal?: boolean;
  channels?: AlertChannelInput[];
  archived?: boolean;
}

export interface AlertChannel {
  id: number;
  channel_type: 'email' | 'slack';
  enabled: boolean;
  schedule_type: 'hourly' | 'daily' | 'weekly';
  schedule_hour?: number;
  schedule_day?: string;
  schedule_frame?: string;
  recipients?: User[];
  details?: Record<string, unknown>;
}

export interface AlertChannelInput {
  channel_type: 'email' | 'slack';
  enabled?: boolean;
  schedule_type: 'hourly' | 'daily' | 'weekly';
  schedule_hour?: number;
  schedule_day?: string;
  schedule_frame?: string;
  recipients?: number[];
  details?: Record<string, unknown>;
}

// =============================================================================
// Segment
// =============================================================================

export interface Segment {
  id: number;
  name: string;
  description?: string;
  table_id: number;
  definition: SegmentDefinition;
  archived: boolean;
  creator_id: number;
  creator?: User;
  created_at: string;
  updated_at: string;
}

export interface SegmentDefinition {
  filter: unknown[];
  'source-table'?: number;
}

export interface SegmentCreateInput {
  name: string;
  description?: string;
  table_id: number;
  definition: SegmentDefinition;
}

export interface SegmentUpdateInput {
  name?: string;
  description?: string;
  definition?: SegmentDefinition;
  archived?: boolean;
}

// =============================================================================
// Metric
// =============================================================================

export interface Metric {
  id: number;
  name: string;
  description?: string;
  table_id: number;
  definition: MetricDefinition;
  archived: boolean;
  creator_id: number;
  creator?: User;
  created_at: string;
  updated_at: string;
}

export interface MetricDefinition {
  aggregation: unknown[];
  filter?: unknown[];
  'source-table'?: number;
}

export interface MetricCreateInput {
  name: string;
  description?: string;
  table_id: number;
  definition: MetricDefinition;
}

export interface MetricUpdateInput {
  name?: string;
  description?: string;
  definition?: MetricDefinition;
  archived?: boolean;
}

// =============================================================================
// Pulse (Email Reports)
// =============================================================================

export interface Pulse {
  id: number;
  name: string;
  collection_id?: number;
  cards: PulseCard[];
  channels: PulseChannel[];
  skip_if_empty: boolean;
  creator_id: number;
  creator?: User;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface PulseCard {
  id: number;
  card_id: number;
  card?: Card;
  include_csv: boolean;
  include_xls: boolean;
}

export interface PulseChannel {
  id: number;
  channel_type: 'email' | 'slack';
  enabled: boolean;
  schedule_type: 'hourly' | 'daily' | 'weekly' | 'monthly';
  schedule_hour?: number;
  schedule_day?: string;
  schedule_frame?: string;
  recipients?: User[];
  details?: Record<string, unknown>;
}

// =============================================================================
// Session
// =============================================================================

export interface Session {
  id: string;
}

export interface SessionLoginInput {
  username: string;
  password: string;
}

// =============================================================================
// Activity
// =============================================================================

export interface Activity {
  id: number;
  topic: string;
  timestamp: string;
  user_id?: number;
  user?: User;
  model?: string;
  model_id?: number;
  database_id?: number;
  table_id?: number;
  custom_id?: string;
  details: Record<string, unknown>;
}

// =============================================================================
// Search
// =============================================================================

export interface SearchResult {
  id: number;
  name: string;
  description?: string;
  model: 'card' | 'dashboard' | 'collection' | 'table' | 'database' | 'segment' | 'metric';
  collection_id?: number;
  collection_name?: string;
  database_id?: number;
  table_id?: number;
  display?: string;
  archived?: boolean;
}

export interface SearchParams {
  q: string;
  models?: string[];
  archived?: boolean;
  table_db_id?: number;
  limit?: number;
  offset?: number;
}

// =============================================================================
// Settings
// =============================================================================

export interface Setting {
  key: string;
  value: unknown;
  is_env_setting: boolean;
  env_name?: string;
  description?: string;
  default?: unknown;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';

/**
 * Metabase API Client
 *
 * Comprehensive client for the Metabase REST API.
 * Supports both API key and session-based authentication.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different instances.
 */

import type {
  Alert,
  AlertCreateInput,
  AlertUpdateInput,
  Card,
  CardCreateInput,
  CardUpdateInput,
  Collection,
  CollectionCreateInput,
  CollectionItem,
  CollectionUpdateInput,
  Dashboard,
  DashboardCard,
  DashboardCardInput,
  DashboardCreateInput,
  DashboardUpdateInput,
  Database,
  DatabaseCreateInput,
  DatabaseMetadata,
  DatabaseUpdateInput,
  DatasetQuery,
  Field,
  FieldUpdateInput,
  FieldValues,
  Metric,
  MetricCreateInput,
  MetricUpdateInput,
  PaginatedResponse,
  PaginationParams,
  PermissionsGraph,
  PermissionsGroup,
  PermissionsGroupCreateInput,
  PermissionsGroupMembership,
  QueryResult,
  SearchParams,
  SearchResult,
  Segment,
  SegmentCreateInput,
  SegmentUpdateInput,
  Session,
  Setting,
  Table,
  TableUpdateInput,
  User,
  UserCreateInput,
  UserUpdateInput,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import {
  AuthenticationError,
  AuthorizationError,
  MetabaseApiError,
  NotFoundError,
  RateLimitError,
} from './utils/errors.js';

// =============================================================================
// Metabase Client Interface
// =============================================================================

export interface MetabaseClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;
  login(username: string, password: string): Promise<Session>;

  // Cards (Questions)
  listCards(params?: { collectionId?: number; archived?: boolean }): Promise<Card[]>;
  getCard(id: number): Promise<Card>;
  createCard(input: CardCreateInput): Promise<Card>;
  updateCard(id: number, input: CardUpdateInput): Promise<Card>;
  deleteCard(id: number): Promise<void>;
  runCardQuery(id: number, parameters?: Record<string, unknown>): Promise<QueryResult>;
  favoriteCard(id: number): Promise<void>;
  unfavoriteCard(id: number): Promise<void>;

  // Dashboards
  listDashboards(params?: { collectionId?: number; archived?: boolean }): Promise<Dashboard[]>;
  getDashboard(id: number): Promise<Dashboard>;
  createDashboard(input: DashboardCreateInput): Promise<Dashboard>;
  updateDashboard(id: number, input: DashboardUpdateInput): Promise<Dashboard>;
  deleteDashboard(id: number): Promise<void>;
  addCardToDashboard(dashboardId: number, input: DashboardCardInput): Promise<DashboardCard>;
  updateDashboardCards(dashboardId: number, cards: DashboardCardInput[]): Promise<void>;
  removeCardFromDashboard(dashboardId: number, dashcardId: number): Promise<void>;
  favoriteDashboard(id: number): Promise<void>;
  unfavoriteDashboard(id: number): Promise<void>;
  copyDashboard(
    id: number,
    name?: string,
    collectionId?: number
  ): Promise<Dashboard>;

  // Collections
  listCollections(params?: { namespace?: string; archived?: boolean }): Promise<Collection[]>;
  getCollection(id: number | 'root'): Promise<Collection>;
  createCollection(input: CollectionCreateInput): Promise<Collection>;
  updateCollection(id: number, input: CollectionUpdateInput): Promise<Collection>;
  getCollectionItems(
    id: number | 'root',
    params?: { models?: string[]; archived?: boolean }
  ): Promise<CollectionItem[]>;
  getCollectionTree(): Promise<Collection[]>;

  // Databases
  listDatabases(params?: { includeTables?: boolean }): Promise<Database[]>;
  getDatabase(id: number): Promise<Database>;
  createDatabase(input: DatabaseCreateInput): Promise<Database>;
  updateDatabase(id: number, input: DatabaseUpdateInput): Promise<Database>;
  deleteDatabase(id: number): Promise<void>;
  getDatabaseMetadata(id: number): Promise<DatabaseMetadata>;
  syncDatabase(id: number): Promise<void>;
  syncDatabaseSchema(id: number): Promise<void>;
  rescanDatabaseFieldValues(id: number): Promise<void>;
  discardDatabaseFieldValues(id: number): Promise<void>;
  getDatabaseSchemas(id: number): Promise<string[]>;
  getDatabaseTables(id: number, schema?: string): Promise<Table[]>;

  // Tables
  listTables(databaseId?: number): Promise<Table[]>;
  getTable(id: number): Promise<Table>;
  updateTable(id: number, input: TableUpdateInput): Promise<Table>;
  getTableMetadata(id: number): Promise<Table>;
  rescanTableFieldValues(id: number): Promise<void>;
  discardTableFieldValues(id: number): Promise<void>;

  // Fields
  getField(id: number): Promise<Field>;
  updateField(id: number, input: FieldUpdateInput): Promise<Field>;
  getFieldValues(id: number): Promise<FieldValues>;
  rescanFieldValues(id: number): Promise<void>;
  discardFieldValues(id: number): Promise<void>;

  // Dataset/Query
  runQuery(query: DatasetQuery): Promise<QueryResult>;
  runNativeQuery(databaseId: number, query: string, params?: unknown[]): Promise<QueryResult>;

  // Users
  listUsers(params?: PaginationParams): Promise<PaginatedResponse<User>>;
  getUser(id: number): Promise<User>;
  getCurrentUser(): Promise<User>;
  createUser(input: UserCreateInput): Promise<User>;
  updateUser(id: number, input: UserUpdateInput): Promise<User>;
  deactivateUser(id: number): Promise<void>;
  reactivateUser(id: number): Promise<void>;

  // Permissions
  listPermissionsGroups(): Promise<PermissionsGroup[]>;
  getPermissionsGroup(id: number): Promise<PermissionsGroup>;
  createPermissionsGroup(input: PermissionsGroupCreateInput): Promise<PermissionsGroup>;
  deletePermissionsGroup(id: number): Promise<void>;
  getPermissionsGraph(): Promise<PermissionsGraph>;
  updatePermissionsGraph(graph: PermissionsGraph): Promise<PermissionsGraph>;
  getPermissionsMembership(): Promise<Record<string, PermissionsGroupMembership[]>>;
  addUserToGroup(groupId: number, userId: number): Promise<PermissionsGroupMembership>;
  removeUserFromGroup(membershipId: number): Promise<void>;

  // Alerts
  listAlerts(params?: { archived?: boolean }): Promise<Alert[]>;
  getAlertsForCard(cardId: number): Promise<Alert[]>;
  createAlert(input: AlertCreateInput): Promise<Alert>;
  updateAlert(id: number, input: AlertUpdateInput): Promise<Alert>;
  deleteAlert(id: number): Promise<void>;
  unsubscribeFromAlert(id: number): Promise<void>;

  // Segments
  listSegments(): Promise<Segment[]>;
  getSegment(id: number): Promise<Segment>;
  createSegment(input: SegmentCreateInput): Promise<Segment>;
  updateSegment(id: number, input: SegmentUpdateInput): Promise<Segment>;
  deleteSegment(id: number): Promise<void>;

  // Metrics
  listMetrics(): Promise<Metric[]>;
  getMetric(id: number): Promise<Metric>;
  createMetric(input: MetricCreateInput): Promise<Metric>;
  updateMetric(id: number, input: MetricUpdateInput): Promise<Metric>;
  deleteMetric(id: number): Promise<void>;

  // Search
  search(params: SearchParams): Promise<SearchResult[]>;

  // Settings
  listSettings(): Promise<Setting[]>;
  getSetting(key: string): Promise<Setting>;
  updateSetting(key: string, value: unknown): Promise<void>;

  // Activity
  getRecentActivity(): Promise<unknown[]>;
  getRecentViews(): Promise<unknown[]>;
}

// =============================================================================
// Metabase Client Implementation
// =============================================================================

class MetabaseClientImpl implements MetabaseClient {
  private credentials: TenantCredentials;
  private baseUrl: string;
  private sessionToken?: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    // Normalize URL - remove trailing slash
    this.baseUrl = (credentials.metabaseUrl || '').replace(/\/$/, '');
    this.sessionToken = credentials.sessionToken;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // API Key authentication (preferred)
    if (this.credentials.apiKey) {
      headers['X-Api-Key'] = this.credentials.apiKey;
      return headers;
    }

    // Session token authentication
    if (this.sessionToken) {
      headers['X-Metabase-Session'] = this.sessionToken;
      return headers;
    }

    throw new AuthenticationError(
      'No credentials available. Provide X-Metabase-API-Key or X-Metabase-Session header.'
    );
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}/api${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Authentication failed. Check your API key or session token.');
    }

    // Handle authorization errors
    if (response.status === 403) {
      throw new AuthorizationError(
        'Access denied. You may not have permission for this operation.'
      );
    }

    // Handle not found
    if (response.status === 404) {
      throw new NotFoundError('Resource', endpoint);
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || errorJson.errors?.join(', ') || message;
      } catch {
        // Use default message
      }
      throw new MetabaseApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  // ===========================================================================
  // Connection & Authentication
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.getCurrentUser();
      return { connected: true, message: 'Successfully connected to Metabase' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  async login(username: string, password: string): Promise<Session> {
    const response = await fetch(`${this.baseUrl}/api/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new AuthenticationError('Login failed. Check username and password.');
    }

    const session = (await response.json()) as Session;
    this.sessionToken = session.id;
    return session;
  }

  // ===========================================================================
  // Cards (Questions)
  // ===========================================================================

  async listCards(params?: { collectionId?: number; archived?: boolean }): Promise<Card[]> {
    const queryParams = new URLSearchParams();
    if (params?.collectionId !== undefined) {
      queryParams.set('f', 'all');
    }
    if (params?.archived) {
      queryParams.set('f', 'archived');
    }

    const query = queryParams.toString();
    return this.request<Card[]>(`/card${query ? `?${query}` : ''}`);
  }

  async getCard(id: number): Promise<Card> {
    return this.request<Card>(`/card/${id}`);
  }

  async createCard(input: CardCreateInput): Promise<Card> {
    return this.request<Card>('/card', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateCard(id: number, input: CardUpdateInput): Promise<Card> {
    return this.request<Card>(`/card/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteCard(id: number): Promise<void> {
    // Archive the card (Metabase doesn't truly delete)
    await this.request<void>(`/card/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ archived: true }),
    });
  }

  async runCardQuery(id: number, parameters?: Record<string, unknown>): Promise<QueryResult> {
    return this.request<QueryResult>(`/card/${id}/query`, {
      method: 'POST',
      body: JSON.stringify({ parameters: parameters || {} }),
    });
  }

  async favoriteCard(id: number): Promise<void> {
    await this.request<void>(`/card/${id}/favorite`, {
      method: 'POST',
    });
  }

  async unfavoriteCard(id: number): Promise<void> {
    await this.request<void>(`/card/${id}/favorite`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Dashboards
  // ===========================================================================

  async listDashboards(params?: {
    collectionId?: number;
    archived?: boolean;
  }): Promise<Dashboard[]> {
    const queryParams = new URLSearchParams();
    if (params?.archived) {
      queryParams.set('f', 'archived');
    }

    const query = queryParams.toString();
    return this.request<Dashboard[]>(`/dashboard${query ? `?${query}` : ''}`);
  }

  async getDashboard(id: number): Promise<Dashboard> {
    return this.request<Dashboard>(`/dashboard/${id}`);
  }

  async createDashboard(input: DashboardCreateInput): Promise<Dashboard> {
    return this.request<Dashboard>('/dashboard', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateDashboard(id: number, input: DashboardUpdateInput): Promise<Dashboard> {
    return this.request<Dashboard>(`/dashboard/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteDashboard(id: number): Promise<void> {
    await this.request<void>(`/dashboard/${id}`, {
      method: 'DELETE',
    });
  }

  async addCardToDashboard(dashboardId: number, input: DashboardCardInput): Promise<DashboardCard> {
    return this.request<DashboardCard>(`/dashboard/${dashboardId}/cards`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateDashboardCards(dashboardId: number, cards: DashboardCardInput[]): Promise<void> {
    await this.request<void>(`/dashboard/${dashboardId}/cards`, {
      method: 'PUT',
      body: JSON.stringify({ cards }),
    });
  }

  async removeCardFromDashboard(dashboardId: number, dashcardId: number): Promise<void> {
    await this.request<void>(`/dashboard/${dashboardId}/cards`, {
      method: 'DELETE',
      body: JSON.stringify({ dashcardId }),
    });
  }

  async favoriteDashboard(id: number): Promise<void> {
    await this.request<void>(`/dashboard/${id}/favorite`, {
      method: 'POST',
    });
  }

  async unfavoriteDashboard(id: number): Promise<void> {
    await this.request<void>(`/dashboard/${id}/favorite`, {
      method: 'DELETE',
    });
  }

  async copyDashboard(
    id: number,
    name?: string,
    collectionId?: number
  ): Promise<Dashboard> {
    return this.request<Dashboard>(`/dashboard/${id}/copy`, {
      method: 'POST',
      body: JSON.stringify({
        name,
        collection_id: collectionId,
      }),
    });
  }

  // ===========================================================================
  // Collections
  // ===========================================================================

  async listCollections(params?: {
    namespace?: string;
    archived?: boolean;
  }): Promise<Collection[]> {
    const queryParams = new URLSearchParams();
    if (params?.namespace) {
      queryParams.set('namespace', params.namespace);
    }
    if (params?.archived) {
      queryParams.set('archived', 'true');
    }

    const query = queryParams.toString();
    return this.request<Collection[]>(`/collection${query ? `?${query}` : ''}`);
  }

  async getCollection(id: number | 'root'): Promise<Collection> {
    return this.request<Collection>(`/collection/${id}`);
  }

  async createCollection(input: CollectionCreateInput): Promise<Collection> {
    return this.request<Collection>('/collection', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateCollection(id: number, input: CollectionUpdateInput): Promise<Collection> {
    return this.request<Collection>(`/collection/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async getCollectionItems(
    id: number | 'root',
    params?: { models?: string[]; archived?: boolean }
  ): Promise<CollectionItem[]> {
    const queryParams = new URLSearchParams();
    if (params?.models?.length) {
      for (const model of params.models) {
        queryParams.append('models', model);
      }
    }
    if (params?.archived) {
      queryParams.set('archived', 'true');
    }

    const query = queryParams.toString();
    const response = await this.request<{ data: CollectionItem[] }>(
      `/collection/${id}/items${query ? `?${query}` : ''}`
    );
    return response.data;
  }

  async getCollectionTree(): Promise<Collection[]> {
    return this.request<Collection[]>('/collection/tree');
  }

  // ===========================================================================
  // Databases
  // ===========================================================================

  async listDatabases(params?: { includeTables?: boolean }): Promise<Database[]> {
    const queryParams = new URLSearchParams();
    if (params?.includeTables) {
      queryParams.set('include', 'tables');
    }

    const query = queryParams.toString();
    const response = await this.request<{ data: Database[] }>(
      `/database${query ? `?${query}` : ''}`
    );
    return response.data;
  }

  async getDatabase(id: number): Promise<Database> {
    return this.request<Database>(`/database/${id}`);
  }

  async createDatabase(input: DatabaseCreateInput): Promise<Database> {
    return this.request<Database>('/database', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateDatabase(id: number, input: DatabaseUpdateInput): Promise<Database> {
    return this.request<Database>(`/database/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteDatabase(id: number): Promise<void> {
    await this.request<void>(`/database/${id}`, {
      method: 'DELETE',
    });
  }

  async getDatabaseMetadata(id: number): Promise<DatabaseMetadata> {
    return this.request<DatabaseMetadata>(`/database/${id}/metadata`);
  }

  async syncDatabase(id: number): Promise<void> {
    await this.request<void>(`/database/${id}/sync`, {
      method: 'POST',
    });
  }

  async syncDatabaseSchema(id: number): Promise<void> {
    await this.request<void>(`/database/${id}/sync_schema`, {
      method: 'POST',
    });
  }

  async rescanDatabaseFieldValues(id: number): Promise<void> {
    await this.request<void>(`/database/${id}/rescan_values`, {
      method: 'POST',
    });
  }

  async discardDatabaseFieldValues(id: number): Promise<void> {
    await this.request<void>(`/database/${id}/discard_values`, {
      method: 'POST',
    });
  }

  async getDatabaseSchemas(id: number): Promise<string[]> {
    return this.request<string[]>(`/database/${id}/schemas`);
  }

  async getDatabaseTables(id: number, schema?: string): Promise<Table[]> {
    if (schema) {
      return this.request<Table[]>(`/database/${id}/schema/${encodeURIComponent(schema)}`);
    }
    const db = await this.getDatabase(id);
    return db.tables || [];
  }

  // ===========================================================================
  // Tables
  // ===========================================================================

  async listTables(databaseId?: number): Promise<Table[]> {
    const queryParams = new URLSearchParams();
    if (databaseId !== undefined) {
      queryParams.set('db', String(databaseId));
    }

    const query = queryParams.toString();
    return this.request<Table[]>(`/table${query ? `?${query}` : ''}`);
  }

  async getTable(id: number): Promise<Table> {
    return this.request<Table>(`/table/${id}`);
  }

  async updateTable(id: number, input: TableUpdateInput): Promise<Table> {
    return this.request<Table>(`/table/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async getTableMetadata(id: number): Promise<Table> {
    return this.request<Table>(`/table/${id}/query_metadata`);
  }

  async rescanTableFieldValues(id: number): Promise<void> {
    await this.request<void>(`/table/${id}/rescan_values`, {
      method: 'POST',
    });
  }

  async discardTableFieldValues(id: number): Promise<void> {
    await this.request<void>(`/table/${id}/discard_values`, {
      method: 'POST',
    });
  }

  // ===========================================================================
  // Fields
  // ===========================================================================

  async getField(id: number): Promise<Field> {
    return this.request<Field>(`/field/${id}`);
  }

  async updateField(id: number, input: FieldUpdateInput): Promise<Field> {
    return this.request<Field>(`/field/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async getFieldValues(id: number): Promise<FieldValues> {
    return this.request<FieldValues>(`/field/${id}/values`);
  }

  async rescanFieldValues(id: number): Promise<void> {
    await this.request<void>(`/field/${id}/rescan_values`, {
      method: 'POST',
    });
  }

  async discardFieldValues(id: number): Promise<void> {
    await this.request<void>(`/field/${id}/discard_values`, {
      method: 'POST',
    });
  }

  // ===========================================================================
  // Dataset/Query
  // ===========================================================================

  async runQuery(query: DatasetQuery): Promise<QueryResult> {
    return this.request<QueryResult>('/dataset', {
      method: 'POST',
      body: JSON.stringify(query),
    });
  }

  async runNativeQuery(
    databaseId: number,
    query: string,
    params?: unknown[]
  ): Promise<QueryResult> {
    const datasetQuery: DatasetQuery = {
      database: databaseId,
      type: 'native',
      native: {
        query,
        ...(params && { params }),
      },
    };
    return this.runQuery(datasetQuery);
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async listUsers(params?: PaginationParams): Promise<PaginatedResponse<User>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) {
      queryParams.set('limit', String(params.limit));
    }
    if (params?.offset) {
      queryParams.set('offset', String(params.offset));
    }

    const query = queryParams.toString();
    const response = await this.request<{ data: User[]; total: number; limit: number; offset: number }>(
      `/user${query ? `?${query}` : ''}`
    );

    return {
      items: response.data,
      count: response.data.length,
      total: response.total,
      hasMore: response.offset + response.data.length < response.total,
      nextOffset:
        response.offset + response.data.length < response.total
          ? response.offset + response.data.length
          : undefined,
    };
  }

  async getUser(id: number): Promise<User> {
    return this.request<User>(`/user/${id}`);
  }

  async getCurrentUser(): Promise<User> {
    return this.request<User>('/user/current');
  }

  async createUser(input: UserCreateInput): Promise<User> {
    return this.request<User>('/user', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateUser(id: number, input: UserUpdateInput): Promise<User> {
    return this.request<User>(`/user/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deactivateUser(id: number): Promise<void> {
    await this.request<void>(`/user/${id}`, {
      method: 'DELETE',
    });
  }

  async reactivateUser(id: number): Promise<void> {
    await this.request<void>(`/user/${id}/reactivate`, {
      method: 'PUT',
    });
  }

  // ===========================================================================
  // Permissions
  // ===========================================================================

  async listPermissionsGroups(): Promise<PermissionsGroup[]> {
    return this.request<PermissionsGroup[]>('/permissions/group');
  }

  async getPermissionsGroup(id: number): Promise<PermissionsGroup> {
    return this.request<PermissionsGroup>(`/permissions/group/${id}`);
  }

  async createPermissionsGroup(input: PermissionsGroupCreateInput): Promise<PermissionsGroup> {
    return this.request<PermissionsGroup>('/permissions/group', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async deletePermissionsGroup(id: number): Promise<void> {
    await this.request<void>(`/permissions/group/${id}`, {
      method: 'DELETE',
    });
  }

  async getPermissionsGraph(): Promise<PermissionsGraph> {
    return this.request<PermissionsGraph>('/permissions/graph');
  }

  async updatePermissionsGraph(graph: PermissionsGraph): Promise<PermissionsGraph> {
    return this.request<PermissionsGraph>('/permissions/graph', {
      method: 'PUT',
      body: JSON.stringify(graph),
    });
  }

  async getPermissionsMembership(): Promise<Record<string, PermissionsGroupMembership[]>> {
    return this.request<Record<string, PermissionsGroupMembership[]>>('/permissions/membership');
  }

  async addUserToGroup(groupId: number, userId: number): Promise<PermissionsGroupMembership> {
    return this.request<PermissionsGroupMembership>('/permissions/membership', {
      method: 'POST',
      body: JSON.stringify({ group_id: groupId, user_id: userId }),
    });
  }

  async removeUserFromGroup(membershipId: number): Promise<void> {
    await this.request<void>(`/permissions/membership/${membershipId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Alerts
  // ===========================================================================

  async listAlerts(params?: { archived?: boolean }): Promise<Alert[]> {
    const queryParams = new URLSearchParams();
    if (params?.archived) {
      queryParams.set('archived', 'true');
    }

    const query = queryParams.toString();
    return this.request<Alert[]>(`/alert${query ? `?${query}` : ''}`);
  }

  async getAlertsForCard(cardId: number): Promise<Alert[]> {
    return this.request<Alert[]>(`/alert/question/${cardId}`);
  }

  async createAlert(input: AlertCreateInput): Promise<Alert> {
    return this.request<Alert>('/alert', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateAlert(id: number, input: AlertUpdateInput): Promise<Alert> {
    return this.request<Alert>(`/alert/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteAlert(id: number): Promise<void> {
    await this.request<void>(`/alert/${id}`, {
      method: 'DELETE',
    });
  }

  async unsubscribeFromAlert(id: number): Promise<void> {
    await this.request<void>(`/alert/${id}/unsubscribe`, {
      method: 'PUT',
    });
  }

  // ===========================================================================
  // Segments
  // ===========================================================================

  async listSegments(): Promise<Segment[]> {
    return this.request<Segment[]>('/segment');
  }

  async getSegment(id: number): Promise<Segment> {
    return this.request<Segment>(`/segment/${id}`);
  }

  async createSegment(input: SegmentCreateInput): Promise<Segment> {
    return this.request<Segment>('/segment', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateSegment(id: number, input: SegmentUpdateInput): Promise<Segment> {
    return this.request<Segment>(`/segment/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteSegment(id: number): Promise<void> {
    await this.request<void>(`/segment/${id}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Metrics
  // ===========================================================================

  async listMetrics(): Promise<Metric[]> {
    return this.request<Metric[]>('/metric');
  }

  async getMetric(id: number): Promise<Metric> {
    return this.request<Metric>(`/metric/${id}`);
  }

  async createMetric(input: MetricCreateInput): Promise<Metric> {
    return this.request<Metric>('/metric', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateMetric(id: number, input: MetricUpdateInput): Promise<Metric> {
    return this.request<Metric>(`/metric/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteMetric(id: number): Promise<void> {
    await this.request<void>(`/metric/${id}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Search
  // ===========================================================================

  async search(params: SearchParams): Promise<SearchResult[]> {
    const queryParams = new URLSearchParams();
    queryParams.set('q', params.q);
    if (params.models?.length) {
      for (const model of params.models) {
        queryParams.append('models', model);
      }
    }
    if (params.archived !== undefined) {
      queryParams.set('archived', String(params.archived));
    }
    if (params.table_db_id) {
      queryParams.set('table_db_id', String(params.table_db_id));
    }
    if (params.limit) {
      queryParams.set('limit', String(params.limit));
    }
    if (params.offset) {
      queryParams.set('offset', String(params.offset));
    }

    const response = await this.request<{ data: SearchResult[] }>(`/search?${queryParams}`);
    return response.data;
  }

  // ===========================================================================
  // Settings
  // ===========================================================================

  async listSettings(): Promise<Setting[]> {
    return this.request<Setting[]>('/setting');
  }

  async getSetting(key: string): Promise<Setting> {
    return this.request<Setting>(`/setting/${key}`);
  }

  async updateSetting(key: string, value: unknown): Promise<void> {
    await this.request<void>(`/setting/${key}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
    });
  }

  // ===========================================================================
  // Activity
  // ===========================================================================

  async getRecentActivity(): Promise<unknown[]> {
    return this.request<unknown[]>('/activity');
  }

  async getRecentViews(): Promise<unknown[]> {
    return this.request<unknown[]>('/activity/recent_views');
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Metabase client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createMetabaseClient(credentials: TenantCredentials): MetabaseClient {
  return new MetabaseClientImpl(credentials);
}

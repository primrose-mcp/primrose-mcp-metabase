# Metabase MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/metabase)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for integrating with Metabase, the open-source business intelligence platform. This server enables AI assistants to run queries, access dashboards, and manage content through Metabase's API.

## Features

- **Alert Management** - Configure and manage data alerts
- **Card (Question) Management** - Create, run, and manage saved questions
- **Collection Management** - Organize content in collections
- **Dashboard Management** - Access and manage dashboards
- **Database Management** - Connect and manage data sources
- **Permission Management** - Configure access permissions
- **Query Execution** - Run native and structured queries
- **Search Functionality** - Search across all content
- **Segment Management** - Create and manage segments
- **Table Management** - Access table metadata and fields
- **User Management** - Manage users and groups

## Quick Start

The easiest way to get started is using the [Primrose SDK](https://github.com/primrose-ai/primrose-mcp):

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseClient } from 'primrose-mcp';

const client = new PrimroseClient({
  service: 'metabase',
  headers: {
    'X-Metabase-URL': 'https://metabase.example.com',
    'X-Metabase-API-Key': 'your-api-key'
  }
});
```

## Manual Installation

```bash
# Clone and install
git clone https://github.com/primrose-ai/primrose-mcp-metabase.git
cd primrose-mcp-metabase
npm install

# Build
npm run build

# Run locally
npm run dev
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Metabase-URL` | Your Metabase instance URL (e.g., https://metabase.example.com) |

Plus one of the following authentication methods:

| Header | Description |
|--------|-------------|
| `X-Metabase-API-Key` | Your Metabase API key (recommended) |
| `X-Metabase-Session` | Session token from login |

### Optional Headers (for session-based auth)

| Header | Description |
|--------|-------------|
| `X-Metabase-Username` | Username for session login |
| `X-Metabase-Password` | Password for session login |

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CHARACTER_LIMIT` | 50000 | Maximum response character limit |
| `DEFAULT_PAGE_SIZE` | 20 | Default pagination size |
| `MAX_PAGE_SIZE` | 100 | Maximum pagination size |

## Available Tools

### Alert Tools
- List alerts
- Create alerts
- Update alerts
- Delete alerts

### Card Tools
- List cards (questions)
- Create cards
- Run card queries
- Update cards
- Delete cards
- Get card results

### Collection Tools
- List collections
- Create collections
- Get collection items
- Move items
- Update collections

### Dashboard Tools
- List dashboards
- Get dashboard details
- Create dashboards
- Update dashboards
- Add/remove cards
- Get dashboard results

### Database Tools
- List databases
- Get database details
- Sync database schema
- Get database metadata

### Permission Tools
- Get permissions
- Update permissions
- Manage groups

### Query Tools
- Run native queries
- Run structured queries
- Get query results
- Cancel queries

### Search Tools
- Search all content
- Filter by type
- Search within collections

### Segment Tools
- List segments
- Create segments
- Update segments
- Delete segments

### Table Tools
- List tables
- Get table metadata
- Get table fields
- Update table settings

### User Tools
- List users
- Get user details
- Create users
- Update users
- Manage user groups

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Run type checking
npm run typecheck
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Metabase API Documentation](https://www.metabase.com/docs/latest/api-documentation)
- [Metabase Documentation](https://www.metabase.com/docs/)
- [Model Context Protocol](https://modelcontextprotocol.io/)

## License

MIT

# Audit Logging Module Documentation

## Overview

The Audit Logging module provides immutable, queryable audit trails for all critical actions in the system. This ensures accountability, compliance, and the ability to investigate issues.

## Design Principles

1. **Immutability**: Audit logs are append-only; they cannot be modified or deleted.
2. **Completeness**: All critical actions generate audit logs.
3. **Queryability**: Logs are indexed and easily searchable.
4. **Context Preservation**: Metadata captures relevant context for each action.

## Database Schema

### AuditLog Model
- `id`: Unique identifier (CUID)
- `userId`: ID of user who performed action (nullable for system actions)
- `action`: Action type (e.g., "create", "update", "delete", "view", "export")
- `entity`: Entity type (e.g., "income", "expense", "user", "role")
- `entityId`: ID of the affected entity (nullable for list/query actions)
- `metadata`: JSON object with additional context
- `ipAddress`: IP address of request (optional)
- `userAgent`: User agent string (optional)
- `createdAt`: Timestamp (immutable)

## Actions Tracked

### Financial Domain
- `income.create`: When income record is created
- `income.view`: When income records are viewed (list or detail)
- `income.delete`: When income record is soft-deleted
- `expense.create`: When expense record is created
- `expense.view`: When expense records are viewed (list or detail)
- `expense.delete`: When expense record is soft-deleted

### Authentication
- `user.login`: Successful login
- `user.login_failed`: Failed login attempt
- `user.logout`: User logout

### User Management
- `user.create`: User account created
- `user.update`: User account updated
- `user.deactivate`: User account deactivated
- `role.assign`: Role assigned to user
- `role.remove`: Role removed from user

### Configuration
- `config.update`: System configuration updated
- `income_type.create`: Income type created
- `income_type.update`: Income type updated
- `expense_category.create`: Expense category created
- `expense_category.update`: Expense category updated

### Reporting
- `report.view`: Report viewed
- `report.export`: Report exported (PDF/CSV)

### Authorization
- `permission.denied`: Unauthorized access attempt

## Service Layer

### Audit Service

#### `logAction(params: LogActionParams): Promise<AuditLog>`
```typescript
interface LogActionParams {
  userId?: string;        // Nullable for system actions
  action: string;         // Action type
  entity: string;         // Entity type
  entityId?: string;      // Affected entity ID
  metadata?: Record<string, any>; // Additional context
  ipAddress?: string;
  userAgent?: string;
}
```

**Usage:**
```typescript
await auditService.logAction({
  userId: user.id,
  action: 'create',
  entity: 'income',
  entityId: income.id,
  metadata: {
    amount: income.amount,
    incomeType: income.incomeType.name,
  },
  ipAddress: req.headers['x-forwarded-for'],
  userAgent: req.headers['user-agent'],
});
```

#### `getAuditLogs(filters: AuditLogFilters): Promise<AuditLog[]>`
```typescript
interface AuditLogFilters {
  userId?: string;
  action?: string;
  entity?: string;
  entityId?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}
```

**Usage:**
```typescript
const logs = await auditService.getAuditLogs({
  entity: 'income',
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-12-31'),
  limit: 100,
});
```

#### `getAuditLogsForEntity(entity: string, entityId: string): Promise<AuditLog[]>`
- Gets all audit logs for a specific entity
- Useful for viewing history of a record

#### `getUserActivity(userId: string, startDate?: Date, endDate?: Date): Promise<AuditLog[]>`
- Gets all activity for a specific user
- Useful for user activity reports

## Integration Points

### Automatic Logging
Audit logs are automatically created by:
1. **Service Layer**: Each service method logs its actions
2. **Middleware**: Authorization failures are logged
3. **API Routes**: Request metadata (IP, user agent) is captured

### Manual Logging
For custom scenarios:
```typescript
import { auditService } from '@/services/audit';

await auditService.logAction({
  userId: user.id,
  action: 'custom_action',
  entity: 'custom_entity',
  metadata: { customData: 'value' },
});
```

## Metadata Structure

### Income/Expense Creation
```json
{
  "amount": "1000.00",
  "incomeType": "Tithes",
  "date": "2024-01-15T00:00:00Z",
  "description": "Weekly tithes"
}
```

### User Management
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "roles": ["Treasurer"]
}
```

### Permission Denied
```json
{
  "requiredPermission": "income.create",
  "userPermissions": ["income.view", "expense.view"],
  "endpoint": "/api/income",
  "method": "POST"
}
```

### Report Export
```json
{
  "reportType": "financial_summary",
  "format": "PDF",
  "filters": {
    "startDate": "2024-01-01",
    "endDate": "2024-12-31"
  }
}
```

## API Contracts

### GET `/api/audit/logs`
**Query Parameters:**
- `userId?: string`
- `action?: string`
- `entity?: string`
- `entityId?: string`
- `startDate?: string` (ISO date)
- `endDate?: string` (ISO date)
- `limit?: number` (default: 50, max: 500)
- `offset?: number` (default: 0)

**Response:**
```typescript
{
  logs: AuditLog[];
  total: number;
  limit: number;
  offset: number;
}
```

**Authorization:** Requires `audit.view` permission

### GET `/api/audit/entity/:entity/:entityId`
**Response:**
```typescript
{
  logs: AuditLog[];
}
```

**Authorization:** Requires `audit.view` permission

### GET `/api/audit/user/:userId`
**Query Parameters:**
- `startDate?: string`
- `endDate?: string`

**Response:**
```typescript
{
  logs: AuditLog[];
}
```

**Authorization:** Requires `audit.view` permission

## Frontend Integration

### Audit Log Viewer Component
- Table view with filters
- Sortable columns
- Date range picker
- Entity/action filters
- Export to CSV

### Entity History Component
- Shows audit trail for specific entity
- Timeline view
- Expandable metadata

## Performance Considerations

1. **Indexing**: All queryable fields are indexed
2. **Pagination**: Large result sets are paginated
3. **Archival**: Old logs can be archived (future feature)
4. **Retention**: Configurable retention policy (future feature)

## Security Considerations

1. **Access Control**: Only users with `audit.view` permission can view logs
2. **Immutability**: Database constraints prevent modification
3. **Sensitive Data**: Avoid logging passwords, tokens, or PII in metadata
4. **Privacy**: Consider GDPR/privacy requirements for log retention

## Extension Points

### Custom Actions
- Add new action types as needed
- No code changes required (just use new action string)

### Enhanced Metadata
- Add more context fields as needed
- Metadata is JSON, so flexible

### Log Aggregation (Future)
- Aggregate logs for analytics
- Generate audit reports
- Alert on suspicious patterns

### External Logging (Future)
- Send logs to external service (e.g., Splunk, Datadog)
- Real-time log streaming
- Compliance reporting

---

*Last Updated: [Current Date]*
*Version: 1.0*


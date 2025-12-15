# Authentication & RBAC Module Documentation

## Overview

The Authentication & RBAC (Role-Based Access Control) module provides secure user authentication and permission-based authorization for the entire system. This module is foundational and must be implemented before any other modules.

## Design Principles

1. **Permission-Based, Not Role-Based**: While we use roles for convenience, authorization is always checked against permissions, not role names.
2. **No Hard-Coded Roles**: All roles and permissions are stored in the database and can be modified without code changes.
3. **Multiple Roles Per User**: Users can have multiple roles, and permissions are unioned.
4. **Defense in Depth**: Authorization is checked at both API and service layers.

## Database Schema

### User Model
- `id`: Unique identifier (CUID)
- `email`: Unique email address (used for login)
- `passwordHash`: Bcrypt-hashed password
- `name`: User's display name
- `isActive`: Whether the account is active
- `createdAt`, `updatedAt`: Timestamps

### Role Model
- `id`: Unique identifier
- `name`: Unique role name (e.g., "Admin", "Treasurer")
- `description`: Human-readable description
- `isSystem`: Whether this is a system role (cannot be deleted)
- `createdAt`, `updatedAt`: Timestamps

### Permission Model
- `id`: Unique identifier
- `name`: Unique permission name (e.g., "income.create", "expense.view")
- `description`: Human-readable description
- `module`: Module this permission belongs to (for organization)
- `createdAt`: Timestamp

### Relationships
- `UserRole`: Many-to-many between Users and Roles
- `RolePermission`: Many-to-many between Roles and Permissions

## Core Permissions

### User Management
- `user.manage`: Full user management (create, update, delete users)

### Configuration
- `config.manage`: Manage system configuration

### Income
- `income.create`: Create income records
- `income.view`: View income records
- `income.delete`: Delete income records (admin only, soft delete)

### Expenses
- `expense.create`: Create expense records
- `expense.view`: View expense records
- `expense.delete`: Delete expense records (admin only, soft delete)

### Reporting
- `report.view`: View financial reports
- `report.export`: Export reports to PDF/CSV

### Audit
- `audit.view`: View audit logs

## API Contracts

### Authentication Endpoints

#### POST `/api/auth/login`
**Request:**
```typescript
{
  email: string;
  password: string;
}
```

**Response (Success):**
```typescript
{
  success: true;
  user: {
    id: string;
    email: string;
    name: string | null;
  };
}
```

**Response (Error):**
```typescript
{
  success: false;
  error: string;
}
```

#### POST `/api/auth/logout`
**Response:**
```typescript
{
  success: true;
}
```

#### GET `/api/auth/session`
**Response:**
```typescript
{
  user: {
    id: string;
    email: string;
    name: string | null;
    permissions: string[];
  } | null;
}
```

### Permission Endpoints

#### GET `/api/permissions/user/:userId`
**Response:**
```typescript
{
  permissions: string[];
  roles: string[];
}
```

## Service Layer

### Authentication Service

#### `authenticateUser(email: string, password: string): Promise<User | null>`
- Validates credentials
- Returns user if valid, null otherwise
- Throws on database errors

#### `createUser(email: string, password: string, name?: string): Promise<User>`
- Creates new user with hashed password
- Requires `user.manage` permission
- Returns created user

#### `updateUser(userId: string, data: Partial<User>): Promise<User>`
- Updates user information
- Requires `user.manage` permission or user updating themselves (limited fields)
- Returns updated user

### Permission Service

#### `getUserPermissions(userId: string): Promise<string[]>`
- Fetches all permissions for a user (from all their roles)
- Returns array of permission names
- Cached per request (not persisted cache)

#### `checkPermission(userId: string, permission: string): Promise<boolean>`
- Checks if user has specific permission
- Returns true if user has permission, false otherwise

#### `requirePermission(userId: string, permission: string): Promise<void>`
- Checks permission and throws `UnauthorizedError` if missing
- Used in service layer for authorization

#### `getUserRoles(userId: string): Promise<Role[]>`
- Fetches all roles for a user
- Returns array of role objects

### Role Management Service

#### `createRole(name: string, description?: string, permissions?: string[]): Promise<Role>`
- Creates new role
- Requires `user.manage` permission
- Returns created role

#### `assignRoleToUser(userId: string, roleId: string): Promise<void>`
- Assigns role to user
- Requires `user.manage` permission
- Prevents duplicate assignments

#### `removeRoleFromUser(userId: string, roleId: string): Promise<void>`
- Removes role from user
- Requires `user.manage` permission
- Cannot remove last role from user (business rule)

## Middleware

### `withAuth(handler: ApiHandler): ApiHandler`
- Extracts user from NextAuth session
- Adds `user` to request context
- Returns 401 if not authenticated

### `withPermission(permission: string)(handler: ApiHandler): ApiHandler`
- Wraps `withAuth`
- Checks if user has required permission
- Returns 403 if unauthorized
- Logs unauthorized attempts

## Frontend Integration

### `useAuth()` Hook
```typescript
const { user, permissions, isLoading } = useAuth();
```
- Provides current user and permissions
- Handles loading state
- Refetches on mount

### `usePermission(permission: string)` Hook
```typescript
const hasPermission = usePermission('income.create');
```
- Returns boolean indicating if user has permission
- Reactive to permission changes

### `<PermissionGuard>` Component
```tsx
<PermissionGuard permission="income.create">
  <CreateIncomeButton />
</PermissionGuard>
```
- Conditionally renders children based on permission
- Hides content if user lacks permission

## Security Considerations

1. **Password Hashing**: Use bcrypt with 10+ salt rounds
2. **Session Security**: HTTP-only cookies, secure in production
3. **Rate Limiting**: Implement on login endpoint (future)
4. **Password Policy**: Enforce strong passwords (future)
5. **Account Lockout**: Lock after failed attempts (future)

## Seeding

Initial data to seed:
- **System Roles:**
  - "Admin" (with all permissions)
  - "Treasurer" (with income.create, income.view, expense.create, expense.view, report.view)
  - "Viewer" (with income.view, expense.view, report.view)

- **Permissions:** All core permissions listed above

- **Default Admin User:**
  - Email: admin@church.local
  - Password: (set via environment variable)
  - Role: Admin

## Extension Points

### Adding New Permissions
1. Add permission to database (via seed or admin UI)
2. Add permission constant to `lib/permissions.ts`
3. Use in authorization checks

### Custom Role Creation
- Roles can be created via admin UI
- Permissions can be assigned to roles
- No code changes required

### Multi-Factor Authentication (Future)
- Extend User model with MFA fields
- Add MFA verification to login flow
- Store MFA secrets securely

### OAuth Integration (Future)
- Add OAuth providers to NextAuth config
- Map OAuth users to local User records
- Preserve permission system

---

*Last Updated: [Current Date]*
*Version: 1.0*


# System Configuration Module Documentation

## Overview

The System Configuration module manages all configurable entities and system-wide settings. This ensures the system can be customized without code changes or redeployment.

## Design Principles

1. **Database-Driven**: All configuration stored in database
2. **No Redeployment**: Configuration changes don't require code changes
3. **Validation**: Configuration values are validated
4. **Auditability**: Configuration changes are logged
5. **Extensibility**: Easy to add new configurable entities

## Configurable Entities

### Income Types
- Name, description, active status
- Managed via admin UI
- Used when creating income records

### Expense Categories
- Name, description, active status
- Managed via admin UI
- Used when creating expense records

### System Settings
- Key-value pairs for system-wide configuration
- Examples: church name, fiscal year start, currency symbol

## Database Schema

### IncomeType
- Already documented in Financial Domain
- Managed via configuration module

### ExpenseCategory
- Already documented in Financial Domain
- Managed via configuration module

### SystemConfig
- `id`: Unique identifier
- `key`: Unique configuration key
- `value`: Configuration value (JSON string for complex values)
- `type`: Value type ("string", "number", "boolean", "json")
- `description`: Human-readable description
- `updatedAt`, `createdAt`: Timestamps

## API Contracts

### Income Types

#### GET `/api/config/income-types`
**Response:**
```typescript
{
  types: Array<{
    id: string;
    name: string;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  }>;
}
```

**Authorization:** Requires `config.manage` permission (or `income.view` for read-only)

#### POST `/api/config/income-types`
**Request:**
```typescript
{
  name: string;
  description?: string;
  isActive?: boolean;
}
```

**Response:**
```typescript
{
  success: true;
  type: IncomeType;
}
```

**Authorization:** Requires `config.manage` permission

#### PUT `/api/config/income-types/:id`
**Request:**
```typescript
{
  name?: string;
  description?: string;
  isActive?: boolean;
}
```

**Response:**
```typescript
{
  success: true;
  type: IncomeType;
}
```

**Authorization:** Requires `config.manage` permission

#### DELETE `/api/config/income-types/:id`
**Response:**
```typescript
{
  success: true;
}
```

**Authorization:** Requires `config.manage` permission
**Note:** Cannot delete if income records reference this type (soft delete by setting isActive = false)

### Expense Categories

#### GET `/api/config/expense-categories`
**Response:**
```typescript
{
  categories: Array<{
    id: string;
    name: string;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  }>;
}
```

**Authorization:** Requires `config.manage` permission (or `expense.view` for read-only)

#### POST `/api/config/expense-categories`
**Request:**
```typescript
{
  name: string;
  description?: string;
  isActive?: boolean;
}
```

**Response:**
```typescript
{
  success: true;
  category: ExpenseCategory;
}
```

**Authorization:** Requires `config.manage` permission

#### PUT `/api/config/expense-categories/:id`
**Request:**
```typescript
{
  name?: string;
  description?: string;
  isActive?: boolean;
}
```

**Response:**
```typescript
{
  success: true;
  category: ExpenseCategory;
}
```

**Authorization:** Requires `config.manage` permission

#### DELETE `/api/config/expense-categories/:id`
**Response:**
```typescript
{
  success: true;
}
```

**Authorization:** Requires `config.manage` permission
**Note:** Cannot delete if expense records reference this category (soft delete by setting isActive = false)

### System Configuration

#### GET `/api/config/system`
**Query Parameters:**
- `key?: string` (if provided, returns single config value)

**Response (all):**
```typescript
{
  configs: Array<{
    id: string;
    key: string;
    value: string;
    type: string;
    description: string | null;
  }>;
}
```

**Response (single key):**
```typescript
{
  key: string;
  value: string | number | boolean | object;
  type: string;
}
```

**Authorization:** Requires `config.manage` permission

#### POST `/api/config/system`
**Request:**
```typescript
{
  key: string;
  value: string | number | boolean | object;
  type?: 'string' | 'number' | 'boolean' | 'json';
  description?: string;
}
```

**Response:**
```typescript
{
  success: true;
  config: SystemConfig;
}
```

**Authorization:** Requires `config.manage` permission

#### PUT `/api/config/system/:key`
**Request:**
```typescript
{
  value: string | number | boolean | object;
  description?: string;
}
```

**Response:**
```typescript
{
  success: true;
  config: SystemConfig;
}
```

**Authorization:** Requires `config.manage` permission

#### DELETE `/api/config/system/:key`
**Response:**
```typescript
{
  success: true;
}
```

**Authorization:** Requires `config.manage` permission

## Service Layer

### Configuration Service

#### `getIncomeTypes(includeInactive?: boolean): Promise<IncomeType[]>`
**Responsibilities:**
- Fetches all income types
- Filters inactive if `includeInactive` is false
- Returns sorted by name

#### `createIncomeType(data: CreateIncomeTypeInput): Promise<IncomeType>`
```typescript
interface CreateIncomeTypeInput {
  name: string;
  description?: string;
  isActive?: boolean;
}
```

**Responsibilities:**
- Validates name is unique
- Creates income type
- Logs audit event
- Returns created type

#### `updateIncomeType(id: string, data: UpdateIncomeTypeInput): Promise<IncomeType>`
**Responsibilities:**
- Validates name is unique (if changing)
- Updates income type
- Logs audit event
- Returns updated type

#### `deleteIncomeType(id: string): Promise<void>`
**Responsibilities:**
- Checks if any income records reference this type
- If referenced, throws error (must deactivate instead)
- If not referenced, deletes type
- Logs audit event

#### `getExpenseCategories(includeInactive?: boolean): Promise<ExpenseCategory[]>`
**Responsibilities:**
- Fetches all expense categories
- Filters inactive if `includeInactive` is false
- Returns sorted by name

#### `createExpenseCategory(data: CreateExpenseCategoryInput): Promise<ExpenseCategory>`
**Responsibilities:**
- Validates name is unique
- Creates expense category
- Logs audit event
- Returns created category

#### `updateExpenseCategory(id: string, data: UpdateExpenseCategoryInput): Promise<ExpenseCategory>`
**Responsibilities:**
- Validates name is unique (if changing)
- Updates expense category
- Logs audit event
- Returns updated category

#### `deleteExpenseCategory(id: string): Promise<void>`
**Responsibilities:**
- Checks if any expense records reference this category
- If referenced, throws error (must deactivate instead)
- If not referenced, deletes category
- Logs audit event

#### `getSystemConfig(key?: string): Promise<SystemConfig | SystemConfig[]>`
**Responsibilities:**
- If key provided, returns single config value (parsed by type)
- If no key, returns all configs
- Returns typed values (string, number, boolean, object)

#### `setSystemConfig(key: string, value: any, type?: string, description?: string): Promise<SystemConfig>`
**Responsibilities:**
- Validates value matches type
- Creates or updates config
- Logs audit event
- Returns config

#### `deleteSystemConfig(key: string): Promise<void>`
**Responsibilities:**
- Deletes system config
- Logs audit event

## Validation

### Income Type
- `name`: Required, string, unique, 1-100 characters
- `description`: Optional, string, max 500 characters
- `isActive`: Optional, boolean, default true

### Expense Category
- `name`: Required, string, unique, 1-100 characters
- `description`: Optional, string, max 500 characters
- `isActive`: Optional, boolean, default true

### System Config
- `key`: Required, string, unique, 1-100 characters, alphanumeric + underscore
- `value`: Required, matches type
- `type`: Optional, one of: "string", "number", "boolean", "json"
- `description`: Optional, string, max 500 characters

## Frontend Components

### Admin Configuration UI
- `ConfigSidebar`: Navigation for different config sections
- `IncomeTypesManager`: CRUD interface for income types
- `ExpenseCategoriesManager`: CRUD interface for expense categories
- `SystemConfigManager`: Key-value editor for system config

### Shared Components
- `ConfigForm`: Reusable form for creating/editing config entities
- `ActiveToggle`: Toggle for isActive status
- `ConfigTable`: Table displaying config entities

## Default Configuration

### Seeded Income Types
- "Tithes"
- "Offerings"
- "Donations"
- "Fundraising"

### Seeded Expense Categories
- "Salaries"
- "Utilities"
- "Maintenance"
- "Supplies"
- "Outreach"

### System Config Defaults
- `church.name`: "Our Church"
- `fiscal.year.start`: "01-01" (January 1)
- `currency.symbol`: "$"
- `currency.code`: "USD"

## Extension Points

### New Configurable Entities (Future)
- Member types
- Event categories
- Giving methods
- Branch locations

### Configuration Validation (Future)
- Custom validation rules
- Dependent configurations
- Configuration templates

### Configuration Import/Export (Future)
- Export configuration to JSON
- Import configuration from JSON
- Configuration versioning

---

*Last Updated: [Current Date]*
*Version: 1.0*


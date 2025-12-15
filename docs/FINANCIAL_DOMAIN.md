# Financial Domain Module Documentation

## Overview

The Financial Domain module manages income and expense records for the church. This is the first fully implemented domain, and its architecture serves as a template for future modules.

## Design Principles

1. **Immutability**: Financial records cannot be modified after creation (except soft-delete by admins)
2. **Configurability**: Income types and expense categories are stored in the database
3. **Auditability**: All financial actions generate audit logs
4. **Authorization**: Permission-based access control at all levels
5. **Data Integrity**: Decimal precision for monetary amounts, required fields, constraints

## Database Schema

### IncomeType Model
- `id`: Unique identifier
- `name`: Unique name (e.g., "Tithes", "Offerings", "Donations")
- `description`: Optional description
- `isActive`: Whether this type is currently available
- `createdAt`, `updatedAt`: Timestamps

### Income Model
- `id`: Unique identifier
- `amount`: Decimal(10, 2) - monetary amount
- `description`: Optional description/notes
- `date`: Transaction date
- `incomeTypeId`: Reference to IncomeType
- `createdById`: Reference to User who created the record
- `deletedAt`: Soft delete timestamp (admin only)
- `createdAt`: Creation timestamp (immutable)

**Constraints:**
- Amount must be positive (> 0)
- Date cannot be in the future (business rule)
- Cannot be updated or hard-deleted

### ExpenseCategory Model
- `id`: Unique identifier
- `name`: Unique name (e.g., "Utilities", "Salaries", "Maintenance")
- `description`: Optional description
- `isActive`: Whether this category is currently available
- `createdAt`, `updatedAt`: Timestamps

### Expense Model
- `id`: Unique identifier
- `amount`: Decimal(10, 2) - monetary amount
- `description`: Optional description/notes
- `date`: Transaction date
- `expenseCategoryId`: Reference to ExpenseCategory
- `createdById`: Reference to User who created the record
- `deletedAt`: Soft delete timestamp (admin only)
- `createdAt`: Creation timestamp (immutable)

**Constraints:**
- Amount must be positive (> 0)
- Date cannot be in the future (business rule)
- Cannot be updated or hard-deleted

## Business Rules

### Income Rules
1. **Creation**: Requires `income.create` permission
2. **Viewing**: Requires `income.view` permission
3. **Deletion**: Requires `income.delete` permission (admin only, soft delete)
4. **Immutability**: Records cannot be modified after creation
5. **Validation**: Amount must be positive, date cannot be future

### Expense Rules
1. **Creation**: Requires `expense.create` permission
2. **Viewing**: Requires `expense.view` permission
3. **Deletion**: Requires `expense.delete` permission (admin only, soft delete)
4. **Immutability**: Records cannot be modified after creation
5. **Validation**: Amount must be positive, date cannot be future

### Authorization Rules
- **Treasurers**: Can create and view records, cannot delete
- **Admins**: Full access (create, view, delete)
- **Viewers**: Can only view records
- All unauthorized attempts are logged

## API Contracts

### Income Endpoints

#### POST `/api/income`
**Request:**
```typescript
{
  amount: number;
  description?: string;
  date: string; // ISO date string
  incomeTypeId: string;
}
```

**Response (Success):**
```typescript
{
  success: true;
  income: {
    id: string;
    amount: string;
    description: string | null;
    date: string;
    incomeType: {
      id: string;
      name: string;
    };
    createdBy: {
      id: string;
      name: string | null;
    };
    createdAt: string;
  };
}
```

**Response (Error):**
```typescript
{
  success: false;
  error: string;
  field?: string; // For validation errors
}
```

**Authorization:** Requires `income.create` permission

#### GET `/api/income`
**Query Parameters:**
- `startDate?: string` (ISO date)
- `endDate?: string` (ISO date)
- `incomeTypeId?: string`
- `limit?: number` (default: 50, max: 500)
- `offset?: number` (default: 0)
- `includeDeleted?: boolean` (default: false, admin only)

**Response:**
```typescript
{
  incomes: Income[];
  total: number;
  limit: number;
  offset: number;
}
```

**Authorization:** Requires `income.view` permission

#### GET `/api/income/:id`
**Response:**
```typescript
{
  income: Income;
}
```

**Authorization:** Requires `income.view` permission

#### DELETE `/api/income/:id`
**Response:**
```typescript
{
  success: true;
}
```

**Authorization:** Requires `income.delete` permission (admin only)

### Expense Endpoints

#### POST `/api/expenses`
**Request:**
```typescript
{
  amount: number;
  description?: string;
  date: string; // ISO date string
  expenseCategoryId: string;
}
```

**Response (Success):**
```typescript
{
  success: true;
  expense: {
    id: string;
    amount: string;
    description: string | null;
    date: string;
    expenseCategory: {
      id: string;
      name: string;
    };
    createdBy: {
      id: string;
      name: string | null;
    };
    createdAt: string;
  };
}
```

**Authorization:** Requires `expense.create` permission

#### GET `/api/expenses`
**Query Parameters:**
- `startDate?: string` (ISO date)
- `endDate?: string` (ISO date)
- `expenseCategoryId?: string`
- `limit?: number` (default: 50, max: 500)
- `offset?: number` (default: 0)
- `includeDeleted?: boolean` (default: false, admin only)

**Response:**
```typescript
{
  expenses: Expense[];
  total: number;
  limit: number;
  offset: number;
}
```

**Authorization:** Requires `expense.view` permission

#### GET `/api/expenses/:id`
**Response:**
```typescript
{
  expense: Expense;
}
```

**Authorization:** Requires `expense.view` permission

#### DELETE `/api/expenses/:id`
**Response:**
```typescript
{
  success: true;
}
```

**Authorization:** Requires `expense.delete` permission (admin only)

## Service Layer

### Income Service

#### `createIncome(data: CreateIncomeInput, userId: string): Promise<Income>`
```typescript
interface CreateIncomeInput {
  amount: number;
  description?: string;
  date: Date;
  incomeTypeId: string;
}
```

**Responsibilities:**
- Validates input (amount > 0, date not future, incomeType exists and is active)
- Checks `income.create` permission
- Creates income record
- Logs audit event
- Returns created income with relations

**Throws:**
- `UnauthorizedError` if user lacks permission
- `ValidationError` if input is invalid
- `NotFoundError` if incomeType doesn't exist

#### `getIncomes(filters: IncomeFilters, userId: string): Promise<{incomes: Income[], total: number}>`
```typescript
interface IncomeFilters {
  startDate?: Date;
  endDate?: Date;
  incomeTypeId?: string;
  limit?: number;
  offset?: number;
  includeDeleted?: boolean;
}
```

**Responsibilities:**
- Checks `income.view` permission
- Applies filters
- Excludes soft-deleted records unless `includeDeleted` is true and user is admin
- Returns paginated results

#### `getIncomeById(id: string, userId: string): Promise<Income>`
**Responsibilities:**
- Checks `income.view` permission
- Returns income with relations
- Throws `NotFoundError` if not found or soft-deleted

#### `deleteIncome(id: string, userId: string): Promise<void>`
**Responsibilities:**
- Checks `expense.delete` permission
- Soft-deletes income (sets `deletedAt`)
- Logs audit event
- Throws `NotFoundError` if not found

### Expense Service

#### `createExpense(data: CreateExpenseInput, userId: string): Promise<Expense>`
```typescript
interface CreateExpenseInput {
  amount: number;
  description?: string;
  date: Date;
  expenseCategoryId: string;
}
```

**Responsibilities:**
- Validates input (amount > 0, date not future, category exists and is active)
- Checks `expense.create` permission
- Creates expense record
- Logs audit event
- Returns created expense with relations

#### `getExpenses(filters: ExpenseFilters, userId: string): Promise<{expenses: Expense[], total: number}>`
```typescript
interface ExpenseFilters {
  startDate?: Date;
  endDate?: Date;
  expenseCategoryId?: string;
  limit?: number;
  offset?: number;
  includeDeleted?: boolean;
}
```

**Responsibilities:**
- Checks `expense.view` permission
- Applies filters
- Excludes soft-deleted records unless `includeDeleted` is true and user is admin
- Returns paginated results

#### `getExpenseById(id: string, userId: string): Promise<Expense>`
**Responsibilities:**
- Checks `expense.view` permission
- Returns expense with relations
- Throws `NotFoundError` if not found or soft-deleted

#### `deleteExpense(id: string, userId: string): Promise<void>`
**Responsibilities:**
- Checks `expense.delete` permission
- Soft-deletes expense (sets `deletedAt`)
- Logs audit event
- Throws `NotFoundError` if not found

## Validation

### Income Validation
- `amount`: Required, number, > 0, max 99999999.99
- `date`: Required, valid date, not in future
- `incomeTypeId`: Required, exists in database, isActive = true
- `description`: Optional, string, max 1000 characters

### Expense Validation
- `amount`: Required, number, > 0, max 99999999.99
- `date`: Required, valid date, not in future
- `expenseCategoryId`: Required, exists in database, isActive = true
- `description`: Optional, string, max 1000 characters

## Frontend Components

### Income Management
- `IncomeForm`: Form for creating income records
- `IncomeTable`: Table displaying income records with filters
- `IncomeDetail`: Detail view for single income record
- `IncomeTypeSelector`: Dropdown for selecting income type

### Expense Management
- `ExpenseForm`: Form for creating expense records
- `ExpenseTable`: Table displaying expense records with filters
- `ExpenseDetail`: Detail view for single expense record
- `ExpenseCategorySelector`: Dropdown for selecting expense category

### Shared Components
- `AmountInput`: Formatted input for monetary amounts
- `DatePicker`: Date selection component
- `FinancialRecordCard`: Card component for displaying records

## Error Handling

### Validation Errors
- Return 400 with field-specific errors
- Client displays errors next to relevant fields

### Authorization Errors
- Return 403 with clear message
- Log unauthorized attempt
- Client shows permission denied message

### Not Found Errors
- Return 404
- Client shows "Record not found" message

### Server Errors
- Return 500 with generic message
- Log detailed error server-side
- Client shows "Something went wrong" message

## Extension Points

### Additional Fields (Future)
- Add fields to Income/Expense models
- Update validation and forms
- No breaking changes to existing records

### Recurring Transactions (Future)
- Add `RecurringIncome` and `RecurringExpense` models
- Schedule generation of records
- Link generated records to recurring template

### Attachments (Future)
- Add file attachments to records
- Store in Vercel Blob
- Link in metadata

### Budgeting (Future)
- Add budget targets per category/type
- Compare actuals vs budget
- Generate budget variance reports

---

*Last Updated: [Current Date]*
*Version: 1.0*


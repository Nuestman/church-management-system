# Church Management System - Architecture Documentation

## Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Folder Structure](#folder-structure)
4. [Database Schema Design](#database-schema-design)
5. [Module Boundaries](#module-boundaries)
6. [Security Architecture](#security-architecture)
7. [Extension Points](#extension-points)

---

## Overview

The Church Management System (CMS) is a production-grade, modular application designed for long-term use and continuous expansion. The system follows a domain-driven design approach with clear boundaries between modules.

### Core Principles
- **Permission-based RBAC**: Never hard-code roles; all authorization is permission-based
- **Auditability**: All critical actions are logged immutably
- **Configurability**: Business rules and entities are stored in the database
- **Modularity**: Clear domain boundaries with minimal coupling
- **Data Integrity**: Financial records are immutable by default

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend Layer                        │
│  Next.js App Router + React + TailwindCSS + shadcn/ui       │
│  - Role-aware UI components                                  │
│  - Client-side permission checks                             │
│  - Form validation with react-hook-form + zod               │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP/API
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                      API Layer                               │
│  Next.js API Routes / Server Actions                         │
│  - Request validation                                        │
│  - Authentication middleware                                 │
│  - Authorization checks                                      │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ Service Calls
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    Service Layer                             │
│  - Business logic                                           │
│  - Permission enforcement                                    │
│  - Audit logging                                             │
│  - Transaction management                                    │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ Prisma ORM
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    Database Layer                            │
│  Neon PostgreSQL (development & production branches)        │
│  - Relational data with constraints                          │
│  - Audit logs                                                │
│  - Configuration tables                                      │
└──────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- Next.js 14+ (App Router)
- React 18+
- TypeScript
- TailwindCSS
- shadcn/ui components
- Framer Motion for animations
- react-hook-form + zod for forms

**Backend:**
- Next.js API Routes / Server Actions
- Prisma ORM
- NextAuth.js for authentication
- bcryptjs for password hashing

**Database:**
- Neon PostgreSQL (development branch)
- Neon PostgreSQL (production branch)

**File Storage:**
- Local filesystem (development)
- Vercel Blob (production)

---

## Folder Structure

```
church-management-system/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth routes group
│   │   ├── login/
│   │   └── layout.tsx
│   ├── (dashboard)/              # Protected routes group
│   │   ├── layout.tsx            # Dashboard layout with sidebar
│   │   ├── income/               # Income management
│   │   ├── expenses/             # Expense management
│   │   ├── reports/              # Reporting
│   │   └── admin/                # Admin configuration
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── income/               # Income CRUD
│   │   ├── expenses/             # Expense CRUD
│   │   ├── reports/              # Report generation
│   │   ├── audit/                # Audit log queries
│   │   └── config/               # Configuration management
│   ├── globals.css               # Global styles
│   └── layout.tsx                # Root layout
│
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   ├── auth/                    # Auth-related components
│   ├── financial/               # Financial domain components
│   │   ├── IncomeForm.tsx
│   │   ├── IncomeTable.tsx
│   │   ├── ExpenseForm.tsx
│   │   └── ExpenseTable.tsx
│   ├── reports/                 # Reporting components
│   ├── admin/                   # Admin components
│   └── layout/                  # Layout components
│       ├── Sidebar.tsx
│       ├── Header.tsx
│       └── PermissionGuard.tsx
│
├── lib/                         # Shared utilities and configurations
│   ├── prisma.ts                # Prisma client singleton
│   ├── auth.ts                  # NextAuth configuration
│   ├── permissions.ts           # Permission definitions and helpers
│   ├── utils.ts                 # Utility functions
│   └── validations.ts           # Zod schemas
│
├── services/                    # Business logic layer
│   ├── auth/                    # Authentication services
│   ├── permissions/             # Permission checking services
│   ├── audit/                   # Audit logging services
│   ├── financial/               # Financial domain services
│   │   ├── income.service.ts
│   │   └── expense.service.ts
│   ├── reporting/               # Reporting services
│   └── config/                  # Configuration services
│
├── types/                       # TypeScript type definitions
│   ├── auth.ts
│   ├── permissions.ts
│   ├── financial.ts
│   └── audit.ts
│
├── prisma/                      # Prisma configuration
│   ├── schema.prisma            # Database schema
│   └── seed.ts                  # Database seeding
│
├── docs/                        # Documentation
│   ├── ARCHITECTURE.md          # This file
│   ├── AUTHENTICATION.md        # Auth & RBAC documentation
│   ├── AUDIT_LOGGING.md         # Audit system documentation
│   ├── FINANCIAL_DOMAIN.md      # Financial module documentation
│   ├── REPORTING.md             # Reporting module documentation
│   └── CONFIGURATION.md         # System configuration documentation
│
└── public/                      # Static assets
```

---

## Database Schema Design

### Core Tables

#### Users & Authentication
- `User`: User accounts with email, password hash, active status
- `Role`: Named roles (e.g., "Admin", "Treasurer") - stored in DB, not hard-coded
- `Permission`: Individual permissions (e.g., "income.create", "expense.view")
- `RolePermission`: Many-to-many relationship between roles and permissions
- `UserRole`: Many-to-many relationship between users and roles

#### Financial Domain
- `IncomeType`: Configurable income types (e.g., "Tithes", "Offerings", "Donations")
- `Income`: Income records (immutable after creation)
- `ExpenseCategory`: Configurable expense categories (e.g., "Utilities", "Salaries")
- `Expense`: Expense records (immutable after creation)

#### Audit & Configuration
- `AuditLog`: Immutable audit trail of all critical actions
- `SystemConfig`: System-wide configuration key-value pairs

### Schema Highlights

**Multi-tenancy Support:**
- All tables include `organizationId` (nullable for now, required in future)
- Indexes on `organizationId` for efficient queries

**Immutability:**
- Financial records (`Income`, `Expense`) have no `update` or `delete` operations
- Only soft-delete via `deletedAt` timestamp (admin-only)
- Audit logs are append-only

**Relationships:**
- All financial records reference `createdBy` (User)
- All records reference configurable types/categories
- Audit logs reference users and entities

---

## Module Boundaries

### 1. Authentication & RBAC Module
**Responsibilities:**
- User authentication (login, session management)
- Permission checking
- Role management
- User management

**Dependencies:** None (foundational module)

**Exports:**
- `checkPermission(userId, permission)`
- `getUserPermissions(userId)`
- `requirePermission(permission)` middleware

### 2. Audit Logging Module
**Responsibilities:**
- Logging all critical actions
- Querying audit logs
- Generating audit reports

**Dependencies:** Authentication (for user context)

**Exports:**
- `logAction(action, entity, entityId, metadata)`
- `getAuditLogs(filters)`

### 3. Financial Domain Module
**Responsibilities:**
- Income record management
- Expense record management
- Financial data validation
- Authorization enforcement (treasurer vs admin)

**Dependencies:** Authentication, Audit Logging

**Exports:**
- `createIncome(data, userId)`
- `getIncomes(filters)`
- `createExpense(data, userId)`
- `getExpenses(filters)`

### 4. Reporting Module
**Responsibilities:**
- Financial summaries and analytics
- Period-based aggregations
- Export generation (PDF, CSV)

**Dependencies:** Financial Domain

**Exports:**
- `generateIncomeReport(filters)`
- `generateExpenseReport(filters)`
- `generateFinancialSummary(filters)`
- `exportToPDF(data)`
- `exportToCSV(data)`

### 5. System Configuration Module
**Responsibilities:**
- Managing configurable entities (income types, expense categories)
- System-wide settings
- Future: module-specific configurations

**Dependencies:** Authentication (admin-only)

**Exports:**
- `getIncomeTypes()`
- `createIncomeType(data)`
- `getExpenseCategories()`
- `createExpenseCategory(data)`
- `getSystemConfig(key)`
- `setSystemConfig(key, value)`

---

## Security Architecture

### Authentication Flow
1. User submits credentials
2. Server validates against database
3. NextAuth creates session with JWT
4. Session includes user ID and permissions (fetched on each request)

### Authorization Flow
1. API route receives request
2. Middleware extracts user from session
3. Service layer checks required permissions
4. If unauthorized, return 403; log attempt
5. If authorized, proceed with business logic

### Permission Checking Strategy
- **API Layer**: Validate permissions before processing
- **Service Layer**: Re-validate permissions (defense in depth)
- **Frontend**: Hide/disable unauthorized actions (UX only, not security)

### Data Protection
- Passwords: bcrypt with salt rounds
- Sessions: Secure HTTP-only cookies
- SQL Injection: Prisma ORM prevents injection
- XSS: React escapes by default; sanitize user inputs
- CSRF: NextAuth handles CSRF protection

---

## Extension Points

### Adding New Modules

1. **Database Schema:**
   - Add tables to `prisma/schema.prisma`
   - Run migration: `npm run db:migrate`

2. **Permissions:**
   - Add new permissions to `lib/permissions.ts`
   - Seed permissions in database

3. **Service Layer:**
   - Create service in `services/{module-name}/`
   - Follow existing patterns (authorization, audit logging)

4. **API Routes:**
   - Create routes in `app/api/{module-name}/`
   - Use authorization middleware

5. **Frontend:**
   - Create components in `components/{module-name}/`
   - Add routes in `app/(dashboard)/{module-name}/`
   - Use `PermissionGuard` for role-aware UI

### Multi-Tenancy (Future)
- Add `organizationId` to all tables
- Add organization context to all queries
- Implement organization switching in UI
- Add organization-level permissions

### Additional Financial Features (Future)
- Budgeting module
- Recurring transactions
- Bank reconciliation
- Financial forecasting

---

## Design Decisions

### Why Prisma?
- Type-safe database access
- Automatic migration generation
- Excellent developer experience
- Strong relationship handling

### Why Next.js App Router?
- Server Components for better performance
- Server Actions for form handling
- Built-in API routes
- Excellent TypeScript support

### Why Permission-Based RBAC?
- Flexibility: roles can be reconfigured without code changes
- Granularity: fine-grained access control
- Auditability: clear permission checks in logs
- Scalability: easy to add new permissions

### Why Immutable Financial Records?
- Data integrity: prevents accidental or malicious changes
- Audit trail: complete history of all transactions
- Compliance: meets financial record-keeping requirements
- Simplicity: no complex update/delete logic needed

---

## Next Steps

1. Review and approve this architecture
2. Implement Authentication & RBAC module
3. Implement Audit Logging infrastructure
4. Implement Financial Domain
5. Implement Reporting
6. Implement System Configuration
7. Hardening and testing

---

*Last Updated: [Current Date]*
*Version: 1.0*


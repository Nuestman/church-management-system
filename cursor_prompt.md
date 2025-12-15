

# Cursor Development Prompt
Project: Church Management System (CMS)

You are a senior software architect and full-stack engineer. 
Design and build a production-grade Church Management System (CMS) intended for long-term use and continuous expansion.

This is NOT an MVP.
Assume the system will grow over years and must be secure, extensible, auditable, and maintainable.
Financial management is the first fully implemented domain, but the architecture must support future modules without refactoring.

---

## 1. High-Level Requirements

- Permission-based RBAC (never hard-code roles)
- Auditability of all critical actions
- Configurability over hard-coding
- Modular architecture with clear domain boundaries
- Financial data integrity (immutability by default)
- Comprehensive documentation created as a prerequisite for all parts and modules

---

## 2. Architecture & Tech Stack

### Backend
- Next.js API routes or Node.js service
- PostgreSQL for local dev, Neon for production
- Prisma ORM:
  - Maps tables to TypeScript types
  - Handles relations (one-to-many, many-to-many)
  - Manages migrations and seeding
  - Use raw SQL only for complex reporting queries
- File storage:
  - Local filesystem (dev)
  - Vercel Blob (prod)
- Modular structure:
  - Authentication & RBAC
  - Financial domain (Income & Expenses)
  - Reporting & Analytics
  - Audit logging
  - System configuration
- Authorization enforced at API and service layers

### Frontend
- Next.js with React
- TailwindCSS for styling
- shadcn/ui for UI components
- Framer Motion for animations
- Role-aware UI: hide/disable unauthorized actions
- Modular UI per feature (Income, Expenses, Reporting, Admin)

### Database
- PostgreSQL schema supports:
  - Configurable entities (income types, expense categories)
  - Audit logs
  - Multi-tenancy support for the future

---

## 3. Authentication & RBAC

- Secure authentication
- Permission-based authorization
- Users can have multiple roles
- Roles are collections of permissions

Core Permissions (extendable):
- user.manage
- config.manage
- income.create, income.view
- expense.create, expense.view
- report.view, report.export
- audit.view

Guardrails:
- Do not hard-code role names
- Always check permissions

---

## 4. Financial Domain

- Income Management: configurable types, immutable records, track createdBy and timestamp
- Expense Management: configurable categories, immutable records, track createdBy and timestamp
- Authorization Rules:
  - Treasurers can create records but cannot modify/delete
  - Admins have full access
  - All violations logged

---

## 5. Reporting

- Income vs Expense summaries
- Period-based (monthly, quarterly, yearly)
- Filterable by date range, type/category
- Exportable as PDF and CSV

---

## 6. Audit Logging

- Track user, action, entity, entityId, timestamp
- Immutable and queryable
- All financial actions generate logs

---

## 7. System Configuration

- Configurable entities stored in database
- No redeployment required for configuration changes
- Supports future modules: Members, Events, Giving, Branches

---

## 8. Implementation Plan (Follow This Order)

1. Project scaffolding & configuration
2. Comprehensive documentation for each module before coding
3. Authentication & RBAC foundation
4. Audit logging infrastructure
5. Financial domain (income & expenses)
6. Reporting
7. Admin configuration UI
8. Hardening (authorization checks, edge cases)
9. Documentation updates for any changes

---

## 9. Coding Standards & Constraints

- Use Prisma ORM for all standard database operations
- Prisma queries must be type-safe
- Use Prisma migrations for schema evolution
- Use raw SQL only for complex reporting or aggregation, with clear comments
- Always use Prisma relation fields for connected entities
- Wrap multiple related DB changes in transactions
- Clean, readable, well-documented code
- Prefer composition over inheritance
- Avoid tight coupling
- Leave clear extension points

---

## 10. Output Expectations

- Propose folder/file structure (Next.js, React, Tailwind, shadcn/ui, Framer Motion)
- Design database schema (Prisma)
- Implement core features end-to-end
- Create comprehensive documentation for all parts/modules as a prerequisite
- Explain assumptions inline
- Add comments for future module extension points

Do NOT:
- Treat as a prototype
- Hard-code business rules
- Skip authorization checks
- Skip documentation

---

## 11. Final Instruction

- Build incrementally
- After each major component:
  - Explain what was built
  - Explain architectural decisions
  - Highlight extension points
- Documentation must be updated before building the module



# Church Management System (CMS)

A production-grade, modular church management system designed for long-term use and continuous expansion.

## Features

- **Permission-Based RBAC**: Flexible role and permission system stored in database
- **Financial Management**: Income and expense tracking with immutable records
- **Comprehensive Reporting**: Financial summaries with PDF and CSV export
- **Audit Logging**: Complete audit trail of all critical actions
- **System Configuration**: Database-driven configuration (no redeployment needed)
- **Secure & Extensible**: Built for production with clear extension points

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), React, TypeScript, TailwindCSS, shadcn/ui
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: Neon PostgreSQL (development and production branches)
- **Authentication**: NextAuth.js
- **File Storage**: Local filesystem (dev) / Vercel Blob (prod)

## Getting Started

See [SETUP.md](./SETUP.md) for detailed setup instructions.

### Quick Start

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and configure
3. Set up database: `npm run db:generate && npm run db:push && npm run db:seed`
4. Start dev server: `npm run dev`
5. Login with: `admin@church.local` / `admin123` (or your `ADMIN_PASSWORD`)

For complete setup instructions, see [SETUP.md](./SETUP.md).

## Project Structure

```
church-management-system/
├── app/              # Next.js App Router (pages, API routes)
├── components/       # React components
├── lib/              # Shared utilities and configurations
├── services/         # Business logic layer
├── types/            # TypeScript type definitions
├── prisma/           # Prisma schema and migrations
└── docs/             # Comprehensive documentation
```

## Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [Authentication & RBAC](./docs/AUTHENTICATION.md)
- [Audit Logging](./docs/AUDIT_LOGGING.md)
- [Financial Domain](./docs/FINANCIAL_DOMAIN.md)
- [Reporting](./docs/REPORTING.md)
- [System Configuration](./docs/CONFIGURATION.md)

## Development

### Database Commands

- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with initial data

### Code Standards

- Use Prisma ORM for all database operations
- Always check permissions at API and service layers
- Log all critical actions to audit log
- Follow TypeScript strict mode
- Use zod for validation

## License

[Your License Here]


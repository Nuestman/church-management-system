# Setup Guide

## Prerequisites

- Node.js 18+ and npm
- Neon PostgreSQL database (development branch configured)
- Git

## Initial Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure:

```env
# Database - Neon PostgreSQL
# Development branch connection string
DATABASE_URL="postgresql://neondb_owner:npg_NFL9SzJs3nKQ@ep-dawn-frost-abvzcwqc-pooler.eu-west-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Production branch connection string (update when deploying to production)
# DATABASE_URL="postgresql://neondb_owner:YOUR_PRODUCTION_PASSWORD@ep-dawn-frost-abvzcwqc-pooler.eu-west-2.aws.neon.tech/neondb_production?sslmode=require&channel_binding=require"

# NextAuth
NEXTAUTH_URL="http://localhost:17010"
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"

# Admin Password (for seeding)
ADMIN_PASSWORD="admin123"

# Environment
NODE_ENV="development"
```

**Important:** 
- The development Neon database connection string is pre-configured
- Generate a secure `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```
- Update `NEXTAUTH_URL` to match your deployment URL in production

### 3. Database Setup

Generate Prisma Client:
```bash
npm run db:generate
```

Push schema to database:
```bash
npm run db:push
```

Seed the database with initial data:
```bash
npm run db:seed
```

This creates:
- Default permissions
- System roles (Admin, Treasurer, Viewer)
- Default admin user (email: `admin@church.local`, password: from `ADMIN_PASSWORD`)
- Default income types and expense categories
- System configuration

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:17010](http://localhost:17010)

## Default Login Credentials

After seeding:
- **Email:** `admin@church.local`
- **Password:** Value from `ADMIN_PASSWORD` environment variable (default: `admin123`)

**⚠️ Change the default password in production!**

## Project Structure

```
church-management-system/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Protected dashboard pages
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── financial/        # Financial domain components
│   └── layout/           # Layout components
├── lib/                  # Utilities and configurations
├── services/             # Business logic layer
├── prisma/               # Database schema and migrations
└── docs/                 # Documentation
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database

## Troubleshooting

### Database Connection Issues

1. Verify `DATABASE_URL` in `.env` matches your Neon development branch connection string
2. Ensure the Neon database is accessible and the branch is active
3. Check database credentials and connection string format
4. Verify SSL mode is set to `require` in the connection string

### Authentication Issues

1. Verify `NEXTAUTH_SECRET` is set
2. Check `NEXTAUTH_URL` matches your development URL
3. Clear browser cookies and try again

### Permission Errors

1. Ensure database is seeded (run `npm run db:seed`)
2. Check user has correct roles assigned
3. Verify permissions in database

## Next Steps

1. Review the [Architecture Documentation](./docs/ARCHITECTURE.md)
2. Read module-specific documentation in `docs/`
3. Customize income types and expense categories via admin UI
4. Configure system settings

## Production Deployment

1. Set `NODE_ENV=production`
2. Use secure `NEXTAUTH_SECRET`
3. Update `DATABASE_URL` to point to your Neon production branch
4. Update `NEXTAUTH_URL` to your production domain
5. Set up environment variables in hosting platform
6. Run migrations: `npm run db:migrate`
7. Build: `npm run build`
8. Start: `npm run start`

**Note:** The production branch in Neon should be separate from the development branch to ensure data isolation.

## Support

For issues or questions, refer to the documentation in the `docs/` directory.


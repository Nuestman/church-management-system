# Database Setup Steps

## After stopping the dev server, run these commands in order:

1. **Generate Prisma Client:**
   ```powershell
   npm run db:generate
   ```

2. **Push schema to Neon database:**
   ```powershell
   npm run db:push
   ```
   This will create all the tables in your Neon database.

3. **Seed the database with initial data:**
   ```powershell
   npm run db:seed
   ```
   This creates:
   - Default permissions
   - System roles (Admin, Treasurer, Viewer)
   - Default admin user
   - Default income types and expense categories
   - System configuration

4. **Restart the dev server:**
   ```powershell
   npm run dev
   ```

## Troubleshooting

If you get permission errors during `db:generate`:
- Make sure the dev server is stopped
- Close any other processes that might be using Prisma files
- Try running PowerShell as Administrator


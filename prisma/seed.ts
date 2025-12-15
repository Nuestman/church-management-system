import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create Permissions
  console.log('Creating permissions...')
  const permissions = [
    { name: 'user.manage', description: 'Manage users', module: 'user' },
    { name: 'config.manage', description: 'Manage system configuration', module: 'config' },
    { name: 'income.create', description: 'Create income records', module: 'income' },
    { name: 'income.view', description: 'View income records', module: 'income' },
    { name: 'income.delete', description: 'Delete income records', module: 'income' },
    { name: 'expense.create', description: 'Create expense records', module: 'expense' },
    { name: 'expense.view', description: 'View expense records', module: 'expense' },
    { name: 'expense.delete', description: 'Delete expense records', module: 'expense' },
    { name: 'report.view', description: 'View financial reports', module: 'report' },
    { name: 'report.export', description: 'Export reports', module: 'report' },
    { name: 'audit.view', description: 'View audit logs', module: 'audit' },
  ]

  const createdPermissions = await Promise.all(
    permissions.map((p) =>
      prisma.permission.upsert({
        where: { name: p.name },
        update: {},
        create: p,
      })
    )
  )

  console.log(`✅ Created ${createdPermissions.length} permissions`)

  // Create Roles
  console.log('Creating roles...')
  const adminRole = await prisma.role.upsert({
    where: { name: 'Admin' },
    update: {},
    create: {
      name: 'Admin',
      description: 'Full system access',
      isSystem: true,
    },
  })

  const treasurerRole = await prisma.role.upsert({
    where: { name: 'Treasurer' },
    update: {},
    create: {
      name: 'Treasurer',
      description: 'Can manage financial records',
      isSystem: true,
    },
  })

  const viewerRole = await prisma.role.upsert({
    where: { name: 'Viewer' },
    update: {},
    create: {
      name: 'Viewer',
      description: 'Read-only access',
      isSystem: true,
    },
  })

  console.log('✅ Created roles')

  // Assign permissions to Admin role (all permissions)
  console.log('Assigning permissions to Admin role...')
  await Promise.all(
    createdPermissions.map((permission) =>
      prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: adminRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      })
    )
  )

  // Assign permissions to Treasurer role
  const treasurerPermissions = ['income.create', 'income.view', 'expense.create', 'expense.view', 'report.view']
  await Promise.all(
    createdPermissions
      .filter((p) => treasurerPermissions.includes(p.name))
      .map((permission) =>
        prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: treasurerRole.id,
              permissionId: permission.id,
            },
          },
          update: {},
          create: {
            roleId: treasurerRole.id,
            permissionId: permission.id,
          },
        })
      )
  )

  // Assign permissions to Viewer role
  const viewerPermissions = ['income.view', 'expense.view', 'report.view']
  await Promise.all(
    createdPermissions
      .filter((p) => viewerPermissions.includes(p.name))
      .map((permission) =>
        prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: viewerRole.id,
              permissionId: permission.id,
            },
          },
          update: {},
          create: {
            roleId: viewerRole.id,
            permissionId: permission.id,
          },
        })
      )
  )

  console.log('✅ Assigned permissions to roles')

  // Create default admin user
  console.log('Creating default admin user...')
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10)

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@church.local' },
    update: {},
    create: {
      email: 'admin@church.local',
      passwordHash: adminPasswordHash,
      name: 'System Administrator',
      isActive: true,
    },
  })

  // Assign Admin role to admin user
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  })

  console.log('✅ Created admin user (email: admin@church.local)')

  // Create default income types
  console.log('Creating default income types...')
  const incomeTypes = [
    { name: 'Tithes', description: 'Regular tithes from members' },
    { name: 'Offerings', description: 'General offerings' },
    { name: 'Donations', description: 'One-time donations' },
    { name: 'Fundraising', description: 'Fundraising events' },
  ]

  await Promise.all(
    incomeTypes.map((type) =>
      prisma.incomeType.upsert({
        where: { name: type.name },
        update: {},
        create: type,
      })
    )
  )

  console.log('✅ Created income types')

  // Create default expense categories
  console.log('Creating default expense categories...')
  const expenseCategories = [
    { name: 'Salaries', description: 'Staff salaries and wages' },
    { name: 'Utilities', description: 'Electricity, water, internet, etc.' },
    { name: 'Maintenance', description: 'Building and equipment maintenance' },
    { name: 'Supplies', description: 'Office and church supplies' },
    { name: 'Outreach', description: 'Community outreach programs' },
  ]

  await Promise.all(
    expenseCategories.map((category) =>
      prisma.expenseCategory.upsert({
        where: { name: category.name },
        update: {},
        create: category,
      })
    )
  )

  console.log('✅ Created expense categories')

  // Create default system config
  console.log('Creating default system configuration...')
  const systemConfigs = [
    { key: 'church.name', value: 'Our Church', type: 'string', description: 'Church name' },
    { key: 'fiscal.year.start', value: '01-01', type: 'string', description: 'Fiscal year start date (MM-DD)' },
    { key: 'currency.symbol', value: '$', type: 'string', description: 'Currency symbol' },
    { key: 'currency.code', value: 'USD', type: 'string', description: 'Currency code' },
  ]

  await Promise.all(
    systemConfigs.map((config) =>
      prisma.systemConfig.upsert({
        where: { key: config.key },
        update: {},
        create: config,
      })
    )
  )

  console.log('✅ Created system configuration')

  console.log('🎉 Database seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })


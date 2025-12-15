import { prisma } from '@/lib/prisma'
import { requirePermission } from '@/services/permissions/permission.service'
import { logAction } from '@/services/audit/audit.service'
import { ValidationError, NotFoundError } from '@/lib/errors'
import { Decimal } from '@prisma/client/runtime/library'

export interface CreateIncomeInput {
  amount: number
  description?: string
  date: Date
  incomeTypeId: string
}

export interface IncomeFilters {
  startDate?: Date
  endDate?: Date
  incomeTypeId?: string
  limit?: number
  offset?: number
  includeDeleted?: boolean
}

/**
 * Create an income record
 */
export async function createIncome(data: CreateIncomeInput, userId: string, metadata?: { ipAddress?: string; userAgent?: string }) {
  // Check permission
  await requirePermission('income.create')

  // Validate amount
  if (data.amount <= 0) {
    throw new ValidationError('Amount must be greater than 0', 'amount')
  }

  if (data.amount > 99999999.99) {
    throw new ValidationError('Amount exceeds maximum value', 'amount')
  }

  // Validate date (cannot be in future)
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  if (data.date > today) {
    throw new ValidationError('Date cannot be in the future', 'date')
  }

  // Validate income type exists and is active
  const incomeType = await prisma.incomeType.findUnique({
    where: { id: data.incomeTypeId },
  })

  if (!incomeType) {
    throw new NotFoundError('Income type not found')
  }

  if (!incomeType.isActive) {
    throw new ValidationError('Income type is not active', 'incomeTypeId')
  }

  // Create income record
  const income = await prisma.income.create({
    data: {
      amount: new Decimal(data.amount),
      description: data.description,
      date: data.date,
      incomeTypeId: data.incomeTypeId,
      createdById: userId,
    },
    include: {
      incomeType: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  })

  // Log audit event
  await logAction({
    userId,
    action: 'create',
    entity: 'income',
    entityId: income.id,
    metadata: {
      amount: income.amount.toString(),
      incomeType: incomeType.name,
      date: income.date.toISOString(),
    },
    ipAddress: metadata?.ipAddress,
    userAgent: metadata?.userAgent,
  })

  return income
}

/**
 * Get income records with filters
 */
export async function getIncomes(filters: IncomeFilters, userId: string) {
  // Check permission
  await requirePermission('income.view')

  const where: any = {}

  // Date filters
  if (filters.startDate || filters.endDate) {
    where.date = {}
    if (filters.startDate) {
      where.date.gte = filters.startDate
    }
    if (filters.endDate) {
      where.date.lte = filters.endDate
    }
  }

  // Income type filter
  if (filters.incomeTypeId) {
    where.incomeTypeId = filters.incomeTypeId
  }

  // Soft delete filter
  if (!filters.includeDeleted) {
    where.deletedAt = null
  }

  const [incomes, total] = await Promise.all([
    prisma.income.findMany({
      where,
      include: {
        incomeType: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
      take: filters.limit || 50,
      skip: filters.offset || 0,
    }),
    prisma.income.count({ where }),
  ])

  return { incomes, total }
}

/**
 * Get income by ID
 */
export async function getIncomeById(id: string, userId: string) {
  // Check permission
  await requirePermission('income.view')

  const income = await prisma.income.findUnique({
    where: { id },
    include: {
      incomeType: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  })

  if (!income || income.deletedAt) {
    throw new NotFoundError('Income record not found')
  }

  return income
}

/**
 * Soft delete an income record (admin only)
 */
export async function deleteIncome(id: string, userId: string, metadata?: { ipAddress?: string; userAgent?: string }) {
  // Check permission
  await requirePermission('income.delete')

  const income = await prisma.income.findUnique({
    where: { id },
  })

  if (!income) {
    throw new NotFoundError('Income record not found')
  }

  if (income.deletedAt) {
    throw new ValidationError('Income record already deleted')
  }

  // Soft delete
  await prisma.income.update({
    where: { id },
    data: {
      deletedAt: new Date(),
    },
  })

  // Log audit event
  await logAction({
    userId,
    action: 'delete',
    entity: 'income',
    entityId: id,
    metadata: {
      amount: income.amount.toString(),
      date: income.date.toISOString(),
    },
    ipAddress: metadata?.ipAddress,
    userAgent: metadata?.userAgent,
  })
}


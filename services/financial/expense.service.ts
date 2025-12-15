import { prisma } from '@/lib/prisma'
import { requirePermission } from '@/services/permissions/permission.service'
import { logAction } from '@/services/audit/audit.service'
import { ValidationError, NotFoundError } from '@/lib/errors'
import { Decimal } from '@prisma/client/runtime/library'

export interface CreateExpenseInput {
  amount: number
  description?: string
  date: Date
  expenseCategoryId: string
}

export interface ExpenseFilters {
  startDate?: Date
  endDate?: Date
  expenseCategoryId?: string
  limit?: number
  offset?: number
  includeDeleted?: boolean
}

/**
 * Create an expense record
 */
export async function createExpense(data: CreateExpenseInput, userId: string, metadata?: { ipAddress?: string; userAgent?: string }) {
  // Check permission
  await requirePermission('expense.create')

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

  // Validate expense category exists and is active
  const expenseCategory = await prisma.expenseCategory.findUnique({
    where: { id: data.expenseCategoryId },
  })

  if (!expenseCategory) {
    throw new NotFoundError('Expense category not found')
  }

  if (!expenseCategory.isActive) {
    throw new ValidationError('Expense category is not active', 'expenseCategoryId')
  }

  // Create expense record
  const expense = await prisma.expense.create({
    data: {
      amount: new Decimal(data.amount),
      description: data.description,
      date: data.date,
      expenseCategoryId: data.expenseCategoryId,
      createdById: userId,
    },
    include: {
      expenseCategory: true,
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
    entity: 'expense',
    entityId: expense.id,
    metadata: {
      amount: expense.amount.toString(),
      category: expenseCategory.name,
      date: expense.date.toISOString(),
    },
    ipAddress: metadata?.ipAddress,
    userAgent: metadata?.userAgent,
  })

  return expense
}

/**
 * Get expense records with filters
 */
export async function getExpenses(filters: ExpenseFilters, userId: string) {
  // Check permission
  await requirePermission('expense.view')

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

  // Expense category filter
  if (filters.expenseCategoryId) {
    where.expenseCategoryId = filters.expenseCategoryId
  }

  // Soft delete filter
  if (!filters.includeDeleted) {
    where.deletedAt = null
  }

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      include: {
        expenseCategory: true,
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
    prisma.expense.count({ where }),
  ])

  return { expenses, total }
}

/**
 * Get expense by ID
 */
export async function getExpenseById(id: string, userId: string) {
  // Check permission
  await requirePermission('expense.view')

  const expense = await prisma.expense.findUnique({
    where: { id },
    include: {
      expenseCategory: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  })

  if (!expense || expense.deletedAt) {
    throw new NotFoundError('Expense record not found')
  }

  return expense
}

/**
 * Soft delete an expense record (admin only)
 */
export async function deleteExpense(id: string, userId: string, metadata?: { ipAddress?: string; userAgent?: string }) {
  // Check permission
  await requirePermission('expense.delete')

  const expense = await prisma.expense.findUnique({
    where: { id },
  })

  if (!expense) {
    throw new NotFoundError('Expense record not found')
  }

  if (expense.deletedAt) {
    throw new ValidationError('Expense record already deleted')
  }

  // Soft delete
  await prisma.expense.update({
    where: { id },
    data: {
      deletedAt: new Date(),
    },
  })

  // Log audit event
  await logAction({
    userId,
    action: 'delete',
    entity: 'expense',
    entityId: id,
    metadata: {
      amount: expense.amount.toString(),
      date: expense.date.toISOString(),
    },
    ipAddress: metadata?.ipAddress,
    userAgent: metadata?.userAgent,
  })
}


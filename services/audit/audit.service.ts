import { prisma } from '@/lib/prisma'
import { AuditLog } from '@prisma/client'

export interface LogActionParams {
  userId?: string
  action: string
  entity: string
  entityId?: string
  metadata?: Record<string, any>
  ipAddress?: string
  userAgent?: string
}

export interface AuditLogFilters {
  userId?: string
  action?: string
  entity?: string
  entityId?: string
  startDate?: Date
  endDate?: Date
  limit?: number
  offset?: number
}

/**
 * Log an action to the audit log
 */
export async function logAction(params: LogActionParams): Promise<AuditLog> {
  return prisma.auditLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      metadata: params.metadata ? params.metadata : undefined,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    },
  })
}

/**
 * Get audit logs with filters
 */
export async function getAuditLogs(filters: AuditLogFilters = {}): Promise<{
  logs: AuditLog[]
  total: number
}> {
  const where: any = {}

  if (filters.userId) {
    where.userId = filters.userId
  }

  if (filters.action) {
    where.action = filters.action
  }

  if (filters.entity) {
    where.entity = filters.entity
  }

  if (filters.entityId) {
    where.entityId = filters.entityId
  }

  if (filters.startDate || filters.endDate) {
    where.createdAt = {}
    if (filters.startDate) {
      where.createdAt.gte = filters.startDate
    }
    if (filters.endDate) {
      where.createdAt.lte = filters.endDate
    }
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: filters.limit || 50,
      skip: filters.offset || 0,
    }),
    prisma.auditLog.count({ where }),
  ])

  return { logs, total }
}

/**
 * Get audit logs for a specific entity
 */
export async function getAuditLogsForEntity(
  entity: string,
  entityId: string
): Promise<AuditLog[]> {
  return prisma.auditLog.findMany({
    where: {
      entity,
      entityId,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

/**
 * Get user activity
 */
export async function getUserActivity(
  userId: string,
  startDate?: Date,
  endDate?: Date
): Promise<AuditLog[]> {
  const where: any = {
    userId,
  }

  if (startDate || endDate) {
    where.createdAt = {}
    if (startDate) {
      where.createdAt.gte = startDate
    }
    if (endDate) {
      where.createdAt.lte = endDate
    }
  }

  return prisma.auditLog.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}


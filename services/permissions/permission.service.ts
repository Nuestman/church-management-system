import { prisma } from '@/lib/prisma'
import { UnauthorizedError } from '@/lib/errors'

/**
 * Get all permissions for a user (from all their roles)
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  })

  if (!user) {
    return []
  }

  // Collect all unique permissions from all roles
  const permissionSet = new Set<string>()
  
  for (const userRole of user.roles) {
    for (const rolePermission of userRole.role.permissions) {
      permissionSet.add(rolePermission.permission.name)
    }
  }

  return Array.from(permissionSet)
}

/**
 * Check if user has a specific permission
 */
export async function checkPermission(userId: string, permission: string): Promise<boolean> {
  const permissions = await getUserPermissions(userId)
  return permissions.includes(permission)
}

/**
 * Require a permission - throws if user doesn't have it
 */
export async function requirePermission(userId: string, permission: string): Promise<void> {
  const hasPermission = await checkPermission(userId, permission)
  if (!hasPermission) {
    throw new UnauthorizedError(`User does not have permission: ${permission}`)
  }
}

/**
 * Get all roles for a user
 */
export async function getUserRoles(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          role: true,
        },
      },
    },
  })

  if (!user) {
    return []
  }

  return user.roles.map(ur => ur.role)
}


import { User, Role, Permission } from '@prisma/client'

export interface SessionUser {
  id: string
  email: string
  name: string | null
  permissions: string[]
  roles: string[]
}

export interface AuthUser extends User {
  roles: (Role & {
    permissions: (Permission & {
      rolePermissions: unknown[]
    })[]
  })[]
}


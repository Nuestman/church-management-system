'use client'

import { useSession } from 'next-auth/react'

interface PermissionGuardProps {
  permission: string
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function PermissionGuard({
  permission,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const { data: session } = useSession()
  const permissions = (session?.user as any)?.permissions || []
  const hasPermission = permissions.includes(permission)

  if (!hasPermission) {
    return <>{fallback}</>
  }

  return <>{children}</>
}


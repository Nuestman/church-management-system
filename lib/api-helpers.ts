import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { UnauthorizedError } from './errors'
import { checkPermission } from '@/services/permissions/permission.service'
import { NextRequest } from 'next/server'

/**
 * Get the current user from the session
 * Throws UnauthorizedError if not authenticated
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    throw new UnauthorizedError('Not authenticated')
  }

  return {
    id: session.user.id,
    email: session.user.email!,
    name: session.user.name,
    permissions: (session.user as any).permissions || [],
  }
}

/**
 * Require a specific permission
 * Throws UnauthorizedError if user doesn't have permission
 */
export async function requirePermission(permission: string) {
  const user = await getCurrentUser()
  const hasPermission = await checkPermission(user.id, permission)
  
  if (!hasPermission) {
    throw new UnauthorizedError(`Missing required permission: ${permission}`)
  }

  return user
}

/**
 * Get request metadata (IP address, user agent)
 */
export function getRequestMetadata(request: NextRequest) {
  const ipAddress = 
    request.headers.get('x-forwarded-for') ||
    request.headers.get('x-real-ip') ||
    'unknown'
  
  const userAgent = request.headers.get('user-agent') || 'unknown'

  return { ipAddress, userAgent }
}

/**
 * Create a standardized API response
 */
export function apiResponse<T>(data: T, success: boolean = true) {
  return Response.json({ success, ...(success ? { data } : { error: data }) })
}

/**
 * Handle API errors
 */
export function handleApiError(error: unknown) {
  console.error('API Error:', error)

  if (error instanceof UnauthorizedError) {
    return Response.json(
      { success: false, error: error.message },
      { status: 403 }
    )
  }

  if (error instanceof Error && error.name === 'NotFoundError') {
    return Response.json(
      { success: false, error: error.message },
      { status: 404 }
    )
  }

  if (error instanceof Error && error.name === 'ValidationError') {
    return Response.json(
      { success: false, error: error.message, field: (error as any).field },
      { status: 400 }
    )
  }

  return Response.json(
    { success: false, error: 'Internal server error' },
    { status: 500 }
  )
}


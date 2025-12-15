import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { apiResponse } from '@/lib/api-helpers'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return apiResponse({ user: null })
    }

    return apiResponse({
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        permissions: (session.user as any).permissions || [],
      },
    })
  } catch (error) {
    return apiResponse('Failed to get session', false)
  }
}


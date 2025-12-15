import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiResponse, handleApiError } from '@/lib/api-helpers'
import { z } from 'zod'
import crypto from 'crypto'

const forgotPasswordSchema = z.object({
  email: z.string().email(),
})

// In production, you would send an email with the reset token
// For now, we'll just generate the token and return it (for development)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = forgotPasswordSchema.parse(body)

    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    // Don't reveal if user exists (security best practice)
    if (!user) {
      return apiResponse({
        message: 'If an account exists with this email, you will receive a password reset link.',
      })
    }

    // Generate reset token (in production, store this in a separate table with expiration)
    const resetToken = crypto.randomBytes(32).toString('hex')
    
    // In production:
    // 1. Store resetToken in PasswordResetToken table with expiration
    // 2. Send email with reset link containing token
    // 3. Return success message
    
    // For development, log the token (remove in production!)
    console.log(`Password reset token for ${validated.email}: ${resetToken}`)
    console.log(`Reset URL: ${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`)

    return apiResponse({
      message: 'If an account exists with this email, you will receive a password reset link.',
      // Remove this in production - only for development
      ...(process.env.NODE_ENV === 'development' && {
        devToken: resetToken,
        devUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`,
      }),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      )
    }
    return handleApiError(error)
  }
}


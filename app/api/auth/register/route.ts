import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiResponse, handleApiError } from '@/lib/api-helpers'
import { ValidationError } from '@/lib/errors'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const registerSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = registerSchema.parse(body)

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    if (existingUser) {
      throw new ValidationError('User with this email already exists', 'email')
    }

    // Hash password
    const passwordHash = await bcrypt.hash(validated.password, 10)

    // Create user (inactive by default - requires admin activation)
    const user = await prisma.user.create({
      data: {
        email: validated.email,
        passwordHash,
        name: validated.name,
        isActive: false, // Admin must activate
      },
    })

    return apiResponse({
      id: user.id,
      email: user.email,
      name: user.name,
      message: 'Account created. Please contact an administrator to activate your account.',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        { success: false, error: error.errors[0].message, field: error.errors[0].path[0] },
        { status: 400 }
      )
    }
    return handleApiError(error)
  }
}


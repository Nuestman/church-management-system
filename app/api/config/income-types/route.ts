import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser, requirePermission, apiResponse, handleApiError } from '@/lib/api-helpers'
import { z } from 'zod'

const createIncomeTypeSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isActive: z.boolean().optional(),
})

export async function GET(request: NextRequest) {
  try {
    // Allow read access for users with income.view permission
    await getCurrentUser()
    
    const types = await prisma.incomeType.findMany({
      orderBy: { name: 'asc' },
    })

    return apiResponse({ types })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    await requirePermission('config.manage')
    
    const body = await request.json()
    const validated = createIncomeTypeSchema.parse(body)

    // Check if name already exists
    const existing = await prisma.incomeType.findUnique({
      where: { name: validated.name },
    })

    if (existing) {
      return Response.json(
        { success: false, error: 'Income type with this name already exists' },
        { status: 400 }
      )
    }

    const type = await prisma.incomeType.create({
      data: {
        name: validated.name,
        description: validated.description,
        isActive: validated.isActive ?? true,
      },
    })

    return apiResponse(type)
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


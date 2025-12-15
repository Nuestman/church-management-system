import { NextRequest } from 'next/server'
import { getCurrentUser, getRequestMetadata, apiResponse, handleApiError } from '@/lib/api-helpers'
import { createIncome, getIncomes } from '@/services/financial/income.service'
import { z } from 'zod'

const createIncomeSchema = z.object({
  amount: z.number().positive().max(99999999.99),
  description: z.string().max(1000).optional(),
  date: z.string().datetime(),
  incomeTypeId: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    const body = await request.json()
    const metadata = getRequestMetadata(request)

    // Validate input
    const validated = createIncomeSchema.parse(body)

    const income = await createIncome(
      {
        ...validated,
        date: new Date(validated.date),
      },
      user.id,
      metadata
    )

    return apiResponse(income)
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

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    const { searchParams } = new URL(request.url)

    const filters = {
      startDate: searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined,
      endDate: searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined,
      incomeTypeId: searchParams.get('incomeTypeId') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0,
      includeDeleted: searchParams.get('includeDeleted') === 'true',
    }

    const result = await getIncomes(filters, user.id)

    return apiResponse({
      incomes: result.incomes,
      total: result.total,
      limit: filters.limit,
      offset: filters.offset,
    })
  } catch (error) {
    return handleApiError(error)
  }
}


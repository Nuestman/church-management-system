import { NextRequest } from 'next/server'
import { getCurrentUser, getRequestMetadata, apiResponse, handleApiError } from '@/lib/api-helpers'
import { getIncomeById, deleteIncome } from '@/services/financial/income.service'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    const income = await getIncomeById(params.id, user.id)
    return apiResponse(income)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    const metadata = getRequestMetadata(request)
    await deleteIncome(params.id, user.id, metadata)
    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}


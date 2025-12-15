import { NextRequest } from 'next/server'
import { getCurrentUser, getRequestMetadata, apiResponse, handleApiError } from '@/lib/api-helpers'
import { getExpenseById, deleteExpense } from '@/services/financial/expense.service'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    const expense = await getExpenseById(params.id, user.id)
    return apiResponse(expense)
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
    await deleteExpense(params.id, user.id, metadata)
    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}


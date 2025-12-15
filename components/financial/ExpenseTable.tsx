'use client'

import { formatCurrency, formatDateShort } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'

interface Expense {
  id: string
  amount: string
  description: string | null
  date: string
  expenseCategory: {
    name: string
  }
  createdBy: {
    name: string | null
    email: string
  }
  createdAt: string
}

interface ExpenseTableProps {
  expenses: Expense[]
  onDelete?: (id: string) => void
  canDelete?: boolean
}

export function ExpenseTable({ expenses, onDelete, canDelete = false }: ExpenseTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this expense record?')) {
      return
    }

    setDeletingId(id)
    try {
      await fetch(`/api/expenses/${id}`, { method: 'DELETE' })
      onDelete?.(id)
    } catch (error) {
      console.error('Failed to delete expense:', error)
      alert('Failed to delete expense record')
    } finally {
      setDeletingId(null)
    }
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No expense records found
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="h-12 px-4 text-left align-middle font-medium">Date</th>
            <th className="h-12 px-4 text-left align-middle font-medium">Category</th>
            <th className="h-12 px-4 text-left align-middle font-medium">Description</th>
            <th className="h-12 px-4 text-right align-middle font-medium">Amount</th>
            <th className="h-12 px-4 text-left align-middle font-medium">Created By</th>
            {canDelete && <th className="h-12 px-4 text-center align-middle font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id} className="border-b">
              <td className="p-4">{formatDateShort(expense.date)}</td>
              <td className="p-4">{expense.expenseCategory.name}</td>
              <td className="p-4">{expense.description || '-'}</td>
              <td className="p-4 text-right font-medium text-red-600">
                {formatCurrency(parseFloat(expense.amount))}
              </td>
              <td className="p-4">{expense.createdBy.name || expense.createdBy.email}</td>
              {canDelete && (
                <td className="p-4 text-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(expense.id)}
                    disabled={deletingId === expense.id}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


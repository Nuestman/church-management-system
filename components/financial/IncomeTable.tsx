'use client'

import { formatCurrency, formatDateShort } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'

interface Income {
  id: string
  amount: string
  description: string | null
  date: string
  incomeType: {
    name: string
  }
  createdBy: {
    name: string | null
    email: string
  }
  createdAt: string
}

interface IncomeTableProps {
  incomes: Income[]
  onDelete?: (id: string) => void
  canDelete?: boolean
}

export function IncomeTable({ incomes, onDelete, canDelete = false }: IncomeTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this income record?')) {
      return
    }

    setDeletingId(id)
    try {
      await fetch(`/api/income/${id}`, { method: 'DELETE' })
      onDelete?.(id)
    } catch (error) {
      console.error('Failed to delete income:', error)
      alert('Failed to delete income record')
    } finally {
      setDeletingId(null)
    }
  }

  if (incomes.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No income records found
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="h-12 px-4 text-left align-middle font-medium">Date</th>
            <th className="h-12 px-4 text-left align-middle font-medium">Type</th>
            <th className="h-12 px-4 text-left align-middle font-medium">Description</th>
            <th className="h-12 px-4 text-right align-middle font-medium">Amount</th>
            <th className="h-12 px-4 text-left align-middle font-medium">Created By</th>
            {canDelete && <th className="h-12 px-4 text-center align-middle font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {incomes.map((income) => (
            <tr key={income.id} className="border-b">
              <td className="p-4">{formatDateShort(income.date)}</td>
              <td className="p-4">{income.incomeType.name}</td>
              <td className="p-4">{income.description || '-'}</td>
              <td className="p-4 text-right font-medium text-green-600">
                {formatCurrency(parseFloat(income.amount))}
              </td>
              <td className="p-4">{income.createdBy.name || income.createdBy.email}</td>
              {canDelete && (
                <td className="p-4 text-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(income.id)}
                    disabled={deletingId === income.id}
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


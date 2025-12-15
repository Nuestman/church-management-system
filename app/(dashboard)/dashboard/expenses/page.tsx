'use client'

import { useState, useEffect } from 'react'
import { ExpenseForm } from '@/components/financial/ExpenseForm'
import { ExpenseTable } from '@/components/financial/ExpenseTable'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { LoadingPage } from '@/components/ui/loading'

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

export default function ExpensesPage() {
  const { data: session } = useSession()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [canCreate, setCanCreate] = useState(false)
  const [canDelete, setCanDelete] = useState(false)

  useEffect(() => {
    const permissions = (session?.user as any)?.permissions || []
    setCanCreate(permissions.includes('expense.create'))
    setCanDelete(permissions.includes('expense.delete'))
  }, [session])

  const fetchExpenses = async () => {
    try {
      const now = new Date()
      const startOfYear = new Date(now.getFullYear(), 0, 1)
      const endOfYear = new Date(now.getFullYear(), 11, 31)

      const response = await fetch(
        `/api/expenses?startDate=${startOfYear.toISOString()}&endDate=${endOfYear.toISOString()}&limit=100`
      )
      const data = await response.json()

      if (data.success) {
        setExpenses(data.data.expenses)
      }
    } catch (error) {
      console.error('Failed to fetch expenses:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExpenses()
  }, [])

  const handleSubmit = async (formData: any) => {
    const response = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create expense')
    }

    setShowForm(false)
    fetchExpenses()
  }

  const handleDelete = () => {
    fetchExpenses()
  }

  if (loading) {
    return <LoadingPage />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Expense Management</h1>
          <p className="text-muted-foreground">Manage expense records</p>
        </div>
        {canCreate && (
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Expense
          </Button>
        )}
      </div>

      {showForm && canCreate && (
        <ExpenseForm
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}

      <ExpenseTable expenses={expenses} onDelete={handleDelete} canDelete={canDelete} />
    </div>
  )
}


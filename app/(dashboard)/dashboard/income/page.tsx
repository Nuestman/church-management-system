'use client'

import { useState, useEffect } from 'react'
import { IncomeForm } from '@/components/financial/IncomeForm'
import { IncomeTable } from '@/components/financial/IncomeTable'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { LoadingPage } from '@/components/ui/loading'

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

export default function IncomePage() {
  const { data: session } = useSession()
  const [incomes, setIncomes] = useState<Income[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [canCreate, setCanCreate] = useState(false)
  const [canDelete, setCanDelete] = useState(false)

  useEffect(() => {
    const permissions = (session?.user as any)?.permissions || []
    setCanCreate(permissions.includes('income.create'))
    setCanDelete(permissions.includes('income.delete'))
  }, [session])

  const fetchIncomes = async () => {
    try {
      const now = new Date()
      const startOfYear = new Date(now.getFullYear(), 0, 1)
      const endOfYear = new Date(now.getFullYear(), 11, 31)

      const response = await fetch(
        `/api/income?startDate=${startOfYear.toISOString()}&endDate=${endOfYear.toISOString()}&limit=100`
      )
      const data = await response.json()

      if (data.success) {
        setIncomes(data.data.incomes)
      }
    } catch (error) {
      console.error('Failed to fetch incomes:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIncomes()
  }, [])

  const handleSubmit = async (formData: any) => {
    const response = await fetch('/api/income', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create income')
    }

    setShowForm(false)
    fetchIncomes()
  }

  const handleDelete = () => {
    fetchIncomes()
  }

  if (loading) {
    return <LoadingPage />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Income Management</h1>
          <p className="text-muted-foreground">Manage income records</p>
        </div>
        {canCreate && (
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Income
          </Button>
        )}
      </div>

      {showForm && canCreate && (
        <IncomeForm
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}

      <IncomeTable incomes={incomes} onDelete={handleDelete} canDelete={canDelete} />
    </div>
  )
}


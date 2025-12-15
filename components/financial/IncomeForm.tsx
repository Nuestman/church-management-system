'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface IncomeType {
  id: string
  name: string
}

interface IncomeFormProps {
  onSubmit: (data: {
    amount: number
    description?: string
    date: string
    incomeTypeId: string
  }) => Promise<void>
  onCancel?: () => void
  initialData?: any
}

export function IncomeForm({ onSubmit, onCancel, initialData }: IncomeFormProps) {
  const [incomeTypes, setIncomeTypes] = useState<IncomeType[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    amount: initialData?.amount || '',
    description: initialData?.description || '',
    date: initialData?.date
      ? new Date(initialData.date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    incomeTypeId: initialData?.incomeTypeId || '',
  })

  useEffect(() => {
    // Fetch income types
    fetch('/api/config/income-types')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setIncomeTypes(data.data.types.filter((t: any) => t.isActive))
        }
      })
      .catch(console.error)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await onSubmit({
        amount: parseFloat(formData.amount as string),
        description: formData.description || undefined,
        date: new Date(formData.date).toISOString(),
        incomeTypeId: formData.incomeTypeId,
      })
    } catch (err: any) {
      setError(err.message || 'Failed to save income')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initialData ? 'Edit Income' : 'Add Income'}</CardTitle>
        <CardDescription>
          {initialData ? 'Update income record' : 'Create a new income record'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="incomeType">Income Type *</Label>
            <select
              id="incomeType"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={formData.incomeTypeId}
              onChange={(e) =>
                setFormData({ ...formData, incomeTypeId: e.target.value })
              }
              required
              disabled={loading}
            >
              <option value="">Select income type</option>
              {incomeTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date *</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              required
              disabled={loading}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              type="text"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              disabled={loading}
              maxLength={1000}
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : initialData ? 'Update' : 'Create'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}


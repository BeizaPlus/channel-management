// app/components/goals.tsx
import React from "react"
import clsx from "clsx"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useRevalidator } from "react-router"
import { startOfMonth, endOfMonth, format } from "date-fns"
import { Button } from "./button"
import { Input } from "./input"

interface Goal {
  id: number
  title: string
  target: number
  current: number
  month: string
  authorId: number
}

interface GoalsProps {
  projectId: number
}

export function Goals({ projectId }: GoalsProps) {
  const [isAdding, setIsAdding] = React.useState(false)
  const [selectedMonth, setSelectedMonth] = React.useState<Date>(startOfMonth(new Date()))
  const [newGoal, setNewGoal] = React.useState({ title: "", target: "" })
  const [editState, setEditState] = React.useState({
    id: null as number | null,
    field: null as 'title' | 'target' | null,
    value: ''
  })
  const queryClient = useQueryClient()
  const { revalidate } = useRevalidator()

  const { data: goals = [] } = useQuery<Goal[]>({
    queryKey: ["goals", projectId, selectedMonth.toISOString()],
    queryFn: async () => {
      const res = await fetch(
        `/goals?projectId=${projectId}&month=${selectedMonth.toISOString()}`
      )
      const data = await res.json()
      return data.goals
    },
  })

  const create = useMutation({
    mutationFn: async (goal: { title: string; target: number; month: Date }) => {
      const res = await fetch("/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...goal,
          projectId,
          month: goal.month.toISOString(),
        }),
        credentials: "include",
      })
      const data = await res.json()
      return data.goal
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["goals"] }),
        revalidate(),
      ])
      setIsAdding(false)
      setNewGoal({ title: "", target: "" })
    },
  })

  const update = useMutation({
    mutationFn: async (data: { id: number; title?: string; target?: number }) => {
      const res = await fetch(`/goals/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      })
      if (!res.ok) throw new Error('Failed to update goal')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] })
      setEditState({ id: null, field: null, value: '' })
    },
    onError: (error) => {
      console.error('Update error:', error)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGoal.title || !newGoal.target) return

    create.mutate({
      title: newGoal.title,
      target: Number(newGoal.target),
      month: selectedMonth,
    })
  }

  const handleProgress = (goal: Goal, increment: number) => {
    const newCurrent = Math.max(0, goal.current + increment)
    update.mutate({ id: goal.id, current: newCurrent })
  }

  const handleEdit = (goal: Goal, field: 'title' | 'target') => {
    setEditState({
      id: goal.id,
      field,
      value: field === 'title' ? goal.title : goal.target.toString()
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!editState.id || !editState.field) return
    if (editState.field === 'title' && editState.value.trim() === '') return

    try {
      await update.mutateAsync({
        id: editState.id,
        ...(editState.field === 'title' && { title: editState.value }),
        ...(editState.field === 'target' && { target: Number(editState.value) })
      })
    } catch (error) {
      console.error('Failed to update goal:', error)
    }
  }

  const handleCancelEdit = () => {
    setEditState({ id: null, field: null, value: '' })
  }

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [year, month] = e.target.value.split('-').map(Number)
    setSelectedMonth(startOfMonth(new Date(year, month - 1)))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Monthly Goals</h2>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={format(selectedMonth, "yyyy-MM")}
            onChange={handleMonthChange}
            className="bg-transparent border rounded px-2 py-1 text-sm"
          />
          <Button
            onClick={() => setIsAdding(!isAdding)}
            className="gap-1"
          >
            {isAdding ? "Cancel" : "Add Goal"}
            <div className={clsx("i-lucide-plus", { "rotate-45": isAdding })} />
          </Button>
        </div>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="space-y-2">
          <Input
            placeholder="Goal title"
            value={newGoal.title}
            onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
          />
          <Input
            type="number"
            placeholder="Target number"
            value={newGoal.target}
            onChange={(e) => setNewGoal(prev => ({ ...prev, target: e.target.value }))}
          />
          <Button type="submit" className="w-full">
            Create Goal
          </Button>
        </form>
      )}

      <div className="space-y-3">
        {goals.map((goal) => (
          <div
            key={goal.id}
            className="bg-white dark:bg-neutral-800 rounded-lg border dark:border-neutral-700 p-3"
          >
            <div className="flex items-center justify-between mb-2">
              {editState.id === goal.id && editState.field === 'title' ? (
                <form onSubmit={handleSave} className="flex-1 mr-2">
                  <Input
                    value={editState.value}
                    onChange={(e) => setEditState(prev => ({ ...prev, value: e.target.value }))}
                    className="w-full"
                    autoFocus
                  />
                </form>
              ) : (
                <h3
                  className="font-medium flex-1 cursor-pointer hover:underline"
                  onClick={() => handleEdit(goal, 'title')}
                >
                  {goal.title}
                </h3>
              )}

              <div className="flex items-center gap-2">
                <Button
                  className="p-1 bg-transparent hover:bg-stone-100 dark:hover:bg-neutral-700"
                  onClick={() => handleProgress(goal, -1)}
                >
                  <div className="i-lucide-minus" />
                </Button>

                {editState.id === goal.id && editState.field === 'target' ? (
                  <form onSubmit={handleSave} className="flex items-center gap-2">
                    <span className="font-mono">{goal.current}/</span>
                    <Input
                      type="number"
                      value={editState.value}
                      onChange={(e) => setEditState(prev => ({ ...prev, value: e.target.value }))}
                      className="w-20 h-8"
                      autoFocus
                    />
                  </form>
                ) : (
                  <div
                    className="flex items-center gap-1 cursor-pointer hover:underline"
                    onClick={() => handleEdit(goal, 'target')}
                  >
                    <span className="font-mono">
                      {goal.current}/{goal.target}
                    </span>
                    <div className="i-lucide-pencil w-3 h-3" />
                  </div>
                )}

                <Button
                  className="p-1 bg-transparent hover:bg-stone-100 dark:hover:bg-neutral-700"
                  onClick={() => handleProgress(goal, 1)}
                >
                  <div className="i-lucide-plus" />
                </Button>
              </div>
            </div>

            <div className="w-full bg-stone-100 dark:bg-neutral-700 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-200"
                style={{
                  width: `${Math.min(100, (goal.current / goal.target) * 100)}%`,
                }}
              />
            </div>

            {(editState.id === goal.id) && (
              <div className="flex justify-end gap-2 mt-2">
                <Button
                  type="button"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={update.isPending}
                >
                  {update.isPending ? 'Saving...' : 'Save'}
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
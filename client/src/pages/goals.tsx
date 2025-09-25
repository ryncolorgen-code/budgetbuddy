import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, Edit, Trash2, Target, AlertTriangle, CheckCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { budgetStorage } from "@/lib/storage"
import { BudgetGoal, InsertBudgetGoal, insertBudgetGoalSchema, BudgetEntry } from "@shared/schema"
import {
  formatCurrency,
  getCategoryIcon,
  calculateGoalProgress,
  getGoalStatus,
  formatGoalPeriod
} from "@/lib/utils"

export default function Goals() {
  const { toast } = useToast()
  const [goals, setGoals] = useState<BudgetGoal[]>([])
  const [entries, setEntries] = useState<BudgetEntry[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<BudgetGoal | null>(null)

  const form = useForm<InsertBudgetGoal>({
    resolver: zodResolver(insertBudgetGoalSchema),
    defaultValues: {
      type: "monthly",
      amount: 0,
      category: "total"
    }
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const goalsData = budgetStorage.getAllGoals()
    const entriesData = budgetStorage.getAllEntries()
    setGoals(goalsData)
    setEntries(entriesData)
  }

  const onSubmit = (data: InsertBudgetGoal) => {
    try {
      if (editingGoal) {
        budgetStorage.updateGoal(editingGoal.id, data)
        toast({
          title: "Goal Updated",
          description: "Budget goal has been updated successfully.",
        })
      } else {
        budgetStorage.saveGoal(data)
        toast({
          title: "Goal Created",
          description: "New budget goal has been created successfully.",
        })
      }
      
      loadData()
      setIsDialogOpen(false)
      setEditingGoal(null)
      form.reset()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save goal. Please try again.",
        variant: "destructive"
      })
    }
  }

  const handleEdit = (goal: BudgetGoal) => {
    setEditingGoal(goal)
    form.reset({
      type: goal.type,
      amount: goal.amount,
      category: goal.category || "total"
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this goal?")) {
      const success = budgetStorage.deleteGoal(id)
      if (success) {
        loadData()
        toast({
          title: "Goal Deleted",
          description: "Budget goal has been deleted successfully.",
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to delete goal. Please try again.",
          variant: "destructive"
        })
      }
    }
  }

  const categories = [
    { value: "total", label: "Total Spending", icon: "🎯" },
    { value: "food", label: "Food", icon: "🍽️" },
    { value: "transport", label: "Transport", icon: "🚗" },
    { value: "entertainment", label: "Entertainment", icon: "🎬" },
    { value: "bills", label: "Bills", icon: "📋" },
    { value: "shopping", label: "Shopping", icon: "🛍️" },
    { value: "health", label: "Health", icon: "🏥" },
    { value: "education", label: "Education", icon: "📚" },
    { value: "other", label: "Other", icon: "📦" }
  ]

  const getStatusIcon = (status: "safe" | "warning" | "danger") => {
    switch (status) {
      case "safe":
        return <CheckCircle className="h-4 w-4 text-success" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-warning" />
      case "danger":
        return <AlertTriangle className="h-4 w-4 text-destructive" />
    }
  }

  const getStatusColor = (status: "safe" | "warning" | "danger") => {
    switch (status) {
      case "safe":
        return "bg-success"
      case "warning":
        return "bg-warning"
      case "danger":
        return "bg-destructive"
    }
  }

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Budget Goals</h1>
          <p className="text-muted-foreground">Set and track your spending limits</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-goal">
              <Plus className="h-4 w-4 mr-2" />
              Add Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingGoal ? "Edit Budget Goal" : "Create Budget Goal"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Budget Amount</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="pl-8"
                    data-testid="input-goal-amount"
                    {...form.register("amount", { valueAsNumber: true })}
                  />
                </div>
                {form.formState.errors.amount && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.amount.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Time Period</Label>
                <Select 
                  onValueChange={(value) => form.setValue("type", value as "daily" | "monthly")}
                  defaultValue={form.getValues("type")}
                >
                  <SelectTrigger data-testid="select-goal-type">
                    <SelectValue placeholder="Select time period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select 
                  onValueChange={(value) => form.setValue("category", value as any)}
                  defaultValue={form.getValues("category")}
                >
                  <SelectTrigger data-testid="select-goal-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        <div className="flex items-center space-x-2">
                          <span>{category.icon}</span>
                          <span>{category.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false)
                    setEditingGoal(null)
                    form.reset()
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" data-testid="button-save-goal">
                  {editingGoal ? "Update Goal" : "Create Goal"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals List */}
      {goals.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Budget Goals Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first budget goal to start tracking your spending limits
            </p>
            <Button
              onClick={() => setIsDialogOpen(true)}
              data-testid="button-create-first-goal"
            >
              Create Your First Goal
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => {
            const progress = calculateGoalProgress(goal, entries)
            const status = getGoalStatus(goal, entries)
            const categoryInfo = categories.find(c => c.value === (goal.category || "total"))

            return (
              <Card key={goal.id} className="shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">
                        {categoryInfo?.icon || "🎯"}
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {formatGoalPeriod(goal.type)} {categoryInfo?.label || "Total"} Budget
                        </CardTitle>
                        <div className="flex items-center space-x-2 mt-1">
                          {getStatusIcon(status)}
                          <Badge 
                            variant={status === "safe" ? "secondary" : status === "warning" ? "outline" : "destructive"}
                          >
                            {status === "safe" ? "On Track" : status === "warning" ? "Warning" : "Over Budget"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(goal)}
                        data-testid={`button-edit-goal-${goal.id}`}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(goal.id)}
                        data-testid={`button-delete-goal-${goal.id}`}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Spent: {formatCurrency(progress.spent)}</span>
                        <span>Budget: {formatCurrency(goal.amount)}</span>
                      </div>
                      <Progress 
                        value={progress.percentage} 
                        className="h-2"
                        data-testid={`progress-goal-${goal.id}`}
                      />
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{progress.percentage.toFixed(1)}% used</span>
                        <span>
                          {progress.isOverBudget 
                            ? `Over by ${formatCurrency(progress.spent - goal.amount)}`
                            : `${formatCurrency(progress.remaining)} remaining`
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
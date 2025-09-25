import { useState } from "react"
import { useLocation } from "wouter"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { insertBudgetEntrySchema, InsertBudgetEntry } from "@shared/schema"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { budgetStorage } from "@/lib/storage"
import { getTodayString, getCategoryIcon } from "@/lib/utils"
import { TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"

export default function AddEntry() {
  const [, setLocation] = useLocation()
  const { toast } = useToast()
  const [entryType, setEntryType] = useState<"income" | "expense">("expense")

  const form = useForm<InsertBudgetEntry>({
    resolver: zodResolver(insertBudgetEntrySchema),
    defaultValues: {
      date: getTodayString(),
      type: "expense",
      amount: 0,
      category: "food",
      notes: ""
    }
  })

  const onSubmit = (data: InsertBudgetEntry) => {
    try {
      const entry = budgetStorage.saveEntry({
        ...data,
        type: entryType
      })

      toast({
        title: "Transaction Added",
        description: `Successfully added ${entryType} of $${data.amount.toFixed(2)}`,
      })

      setLocation("/")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add transaction. Please try again.",
        variant: "destructive"
      })
    }
  }

  const categories = [
    { value: "food", label: "Food", icon: "🍽️" },
    { value: "transport", label: "Transport", icon: "🚗" },
    { value: "entertainment", label: "Entertainment", icon: "🎬" },
    { value: "bills", label: "Bills", icon: "📋" },
    { value: "shopping", label: "Shopping", icon: "🛍️" },
    { value: "health", label: "Health", icon: "🏥" },
    { value: "education", label: "Education", icon: "📚" },
    { value: "salary", label: "Salary", icon: "💼" },
    { value: "freelance", label: "Freelance", icon: "💻" },
    { value: "investment", label: "Investment", icon: "📈" },
    { value: "other", label: "Other", icon: "📦" }
  ]

  return (
    <div className="p-4 pb-24">
      <Card>
        <CardContent className="p-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Amount Input */}
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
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
                  data-testid="input-amount"
                  {...form.register("amount", { valueAsNumber: true })}
                />
              </div>
              {form.formState.errors.amount && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.amount.message}
                </p>
              )}
            </div>

            {/* Type Selection */}
            <div className="space-y-2">
              <Label>Type</Label>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEntryType("income")
                    form.setValue("type", "income")
                  }}
                  data-testid="button-income"
                  className={cn(
                    "flex items-center justify-center p-4 h-auto",
                    entryType === "income" && "bg-success/10 border-success text-success"
                  )}
                >
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Income
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEntryType("expense")
                    form.setValue("type", "expense")
                  }}
                  data-testid="button-expense"
                  className={cn(
                    "flex items-center justify-center p-4 h-auto",
                    entryType === "expense" && "bg-destructive/10 border-destructive text-destructive"
                  )}
                >
                  <TrendingDown className="mr-2 h-4 w-4" />
                  Expense
                </Button>
              </div>
            </div>

            {/* Category Selection */}
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select 
                onValueChange={(value) => form.setValue("category", value as any)}
                defaultValue={form.getValues("category")}
              >
                <SelectTrigger data-testid="select-category">
                  <SelectValue placeholder="Select a category" />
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
              {form.formState.errors.category && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.category.message}
                </p>
              )}
            </div>

            {/* Date Input */}
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                data-testid="input-date"
                {...form.register("date")}
              />
              {form.formState.errors.date && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.date.message}
                </p>
              )}
            </div>

            {/* Notes Input */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                rows={3}
                placeholder="Add any additional notes..."
                data-testid="textarea-notes"
                {...form.register("notes")}
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              data-testid="button-submit"
            >
              Add {entryType === "income" ? "Income" : "Expense"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

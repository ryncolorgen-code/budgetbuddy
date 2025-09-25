import { useEffect, useState } from "react"
import { useLocation } from "wouter"
import { Plus, Wallet, TrendingUp, TrendingDown, Target, AlertTriangle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { budgetStorage } from "@/lib/storage"
import { BudgetEntry, BudgetGoal } from "@shared/schema"
import {
  formatCurrency,
  getTodayString,
  getMonthStart,
  getMonthEnd,
  calculateBalance,
  calculateIncomeTotal,
  calculateExpenseTotal,
  getCategoryIcon,
  getRelativeTimeString,
  calculateGoalProgress,
  getGoalStatus
} from "@/lib/utils"

export default function Dashboard() {
  const [, setLocation] = useLocation()
  const [todayEntries, setTodayEntries] = useState<BudgetEntry[]>([])
  const [monthlyEntries, setMonthlyEntries] = useState<BudgetEntry[]>([])
  const [recentEntries, setRecentEntries] = useState<BudgetEntry[]>([])
  const [goals, setGoals] = useState<BudgetGoal[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const today = getTodayString()
    const monthStart = getMonthStart()
    const monthEnd = getMonthEnd()
    
    const todayData = budgetStorage.getEntriesByDate(today)
    const monthlyData = budgetStorage.getEntriesByDateRange(monthStart, monthEnd)
    const allEntries = budgetStorage.getAllEntries()
    const recent = allEntries
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
    const goalsData = budgetStorage.getAllGoals()

    setTodayEntries(todayData)
    setMonthlyEntries(monthlyData)
    setRecentEntries(recent)
    setGoals(goalsData)
  }

  const todayBalance = calculateBalance(todayEntries)
  const todayIncome = calculateIncomeTotal(todayEntries)
  const todayExpenses = calculateExpenseTotal(todayEntries)
  const monthlyBalance = calculateBalance(monthlyEntries)

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Floating Action Button */}
      <Button
        onClick={() => setLocation("/add")}
        data-testid="fab-add"
        className="fixed bottom-24 right-4 z-50 w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Today's Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Daily Balance Card */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Balance</p>
                <p 
                  className={`text-3xl font-bold ${
                    todayBalance >= 0 ? "text-success" : "text-destructive"
                  }`}
                  data-testid="text-today-balance"
                >
                  {formatCurrency(todayBalance)}
                </p>
              </div>
              <div className="p-3 bg-primary/10 rounded-full">
                <Wallet className="text-primary h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Income Card */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Income</p>
                <p className="text-2xl font-bold text-success" data-testid="text-today-income">
                  {formatCurrency(todayIncome)}
                </p>
              </div>
              <div className="p-3 bg-success/10 rounded-full">
                <TrendingUp className="text-success h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Expenses Card */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Expenses</p>
                <p className="text-2xl font-bold text-destructive" data-testid="text-today-expenses">
                  {formatCurrency(todayExpenses)}
                </p>
              </div>
              <div className="p-3 bg-destructive/10 rounded-full">
                <TrendingDown className="text-destructive h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Overview */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Monthly Overview</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Monthly Balance</p>
              <p 
                className={`text-xl font-bold ${
                  monthlyBalance >= 0 ? "text-success" : "text-destructive"
                }`}
                data-testid="text-monthly-balance"
              >
                {formatCurrency(monthlyBalance)}
              </p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Transactions</p>
              <p className="text-xl font-bold text-primary" data-testid="text-monthly-transactions">
                {monthlyEntries.length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Budget Goals Progress */}
      {goals.length > 0 && (
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Budget Goals</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/goals")}
                data-testid="button-view-goals"
              >
                Manage Goals
              </Button>
            </div>
            
            <div className="space-y-4">
              {goals.slice(0, 3).map((goal) => {
                const allEntries = budgetStorage.getAllEntries()
                const progress = calculateGoalProgress(goal, allEntries)
                const status = getGoalStatus(goal, allEntries)
                
                return (
                  <div key={goal.id} className="space-y-2" data-testid={`goal-progress-${goal.id}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Target className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {goal.type === "daily" ? "Daily" : "Monthly"} {goal.category || "Total"} Budget
                        </span>
                        {status === "warning" || status === "danger" ? (
                          <AlertTriangle className={`h-4 w-4 ${status === "warning" ? "text-warning" : "text-destructive"}`} />
                        ) : null}
                      </div>
                      <Badge 
                        variant={status === "safe" ? "secondary" : status === "warning" ? "outline" : "destructive"}
                      >
                        {formatCurrency(progress.spent)} / {formatCurrency(goal.amount)}
                      </Badge>
                    </div>
                    <Progress 
                      value={progress.percentage} 
                      className={`h-2 ${status === "danger" ? "bg-destructive/20" : status === "warning" ? "bg-warning/20" : ""}`}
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
                )
              })}
              {goals.length > 3 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation("/goals")}
                  className="w-full mt-2"
                  data-testid="button-view-more-goals"
                >
                  View {goals.length - 3} More Goals
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent Transactions</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/history")}
              data-testid="button-view-all"
            >
              View All
            </Button>
          </div>
          
          {recentEntries.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No transactions yet</p>
              <Button 
                onClick={() => setLocation("/add")}
                className="mt-4"
                data-testid="button-add-first"
              >
                Add your first transaction
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEntries.map((entry) => (
                <div 
                  key={entry.id} 
                  className="flex items-center justify-between p-3 rounded-lg bg-muted"
                  data-testid={`transaction-${entry.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">
                      {getCategoryIcon(entry.category)}
                    </div>
                    <div>
                      <p className="font-medium">
                        {entry.category.charAt(0).toUpperCase() + entry.category.slice(1)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {entry.type} • {getRelativeTimeString(entry.createdAt)}
                      </p>
                      {entry.notes && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {entry.notes}
                        </p>
                      )}
                    </div>
                  </div>
                  <span 
                    className={`font-semibold ${
                      entry.type === "income" ? "text-success" : "text-destructive"
                    }`}
                  >
                    {entry.type === "income" ? "+" : "-"}{formatCurrency(entry.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

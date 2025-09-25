import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Download, FileText, BarChart3 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { budgetStorage } from "@/lib/storage"
import { BudgetEntry } from "@shared/schema"
import { createCategoryChart, createDailyChart, createWeeklyChart, createYearlyChart, destroyChart } from "@/lib/charts"
import {
  formatCurrency,
  getMonthStart,
  getMonthEnd,
  calculateBalance,
  calculateIncomeTotal,
  calculateExpenseTotal,
  exportToCSV,
  downloadFile,
  getCategoryIcon
} from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { Chart } from 'chart.js'

export default function Reports() {
  const { toast } = useToast()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [monthlyEntries, setMonthlyEntries] = useState<BudgetEntry[]>([])
  const [chartView, setChartView] = useState<"daily" | "weekly" | "yearly">("daily")
  const categoryChartRef = useRef<HTMLCanvasElement>(null)
  const timeChartRef = useRef<HTMLCanvasElement>(null)
  const categoryChartInstance = useRef<Chart | null>(null)
  const timeChartInstance = useRef<Chart | null>(null)

  useEffect(() => {
    loadMonthlyData()
  }, [currentDate])

  useEffect(() => {
    initializeCharts()
    return () => {
      destroyChart(categoryChartInstance.current)
      destroyChart(timeChartInstance.current)
    }
  }, [monthlyEntries, chartView])

  const loadMonthlyData = () => {
    const monthStart = getMonthStart(currentDate)
    const monthEnd = getMonthEnd(currentDate)
    const entries = budgetStorage.getEntriesByDateRange(monthStart, monthEnd)
    setMonthlyEntries(entries)
  }

  const initializeCharts = () => {
    // Destroy existing charts
    destroyChart(categoryChartInstance.current)
    destroyChart(timeChartInstance.current)

    // Get data based on chart view for time charts
    let timeChartEntries = monthlyEntries
    if (chartView === "weekly" || chartView === "yearly") {
      timeChartEntries = budgetStorage.getAllEntries()
    }

    // Create new charts
    if (categoryChartRef.current) {
      // Category chart always uses monthly data to stay consistent with monthly stats
      categoryChartInstance.current = createCategoryChart(categoryChartRef.current, monthlyEntries)
    }
    if (timeChartRef.current) {
      switch (chartView) {
        case "daily":
          timeChartInstance.current = createDailyChart(timeChartRef.current, monthlyEntries)
          break
        case "weekly":
          timeChartInstance.current = createWeeklyChart(timeChartRef.current, timeChartEntries)
          break
        case "yearly":
          timeChartInstance.current = createYearlyChart(timeChartRef.current, timeChartEntries)
          break
      }
    }
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const monthlyIncome = calculateIncomeTotal(monthlyEntries)
  const monthlyExpenses = calculateExpenseTotal(monthlyEntries)
  const netBalance = calculateBalance(monthlyEntries)
  const avgDaily = monthlyEntries.length > 0 ? monthlyExpenses / new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate() : 0

  // Calculate top categories
  const expenseEntries = monthlyEntries.filter(entry => entry.type === 'expense')
  const categoryTotals = expenseEntries.reduce((acc, entry) => {
    acc[entry.category] = (acc[entry.category] || 0) + entry.amount
    return acc
  }, {} as Record<string, number>)

  const topCategories = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      count: expenseEntries.filter(e => e.category === category).length,
      percentage: monthlyExpenses > 0 ? (amount / monthlyExpenses * 100) : 0
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)

  const handleExportCSV = () => {
    try {
      const csvContent = exportToCSV(monthlyEntries)
      const filename = `budget-report-${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}.csv`
      downloadFile(csvContent, filename, 'text/csv')
      
      toast({
        title: "Export Successful",
        description: "CSV file has been downloaded successfully.",
      })
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export CSV file. Please try again.",
        variant: "destructive"
      })
    }
  }

  const handleExportJSON = () => {
    try {
      const data = budgetStorage.exportData()
      const jsonContent = JSON.stringify(data, null, 2)
      const filename = `budget-data-${new Date().toISOString().split('T')[0]}.json`
      downloadFile(jsonContent, filename, 'application/json')
      
      toast({
        title: "Export Successful",
        description: "JSON file has been downloaded successfully.",
      })
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export JSON file. Please try again.",
        variant: "destructive"
      })
    }
  }

  const currentMonthName = currentDate.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long' 
  })

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Month Selector */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('prev')}
              data-testid="button-prev-month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold" data-testid="text-current-month">
              {currentMonthName}
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('next')}
              disabled={currentDate >= new Date()}
              data-testid="button-next-month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Income</p>
            <p className="text-xl font-bold text-success" data-testid="text-monthly-income">
              {formatCurrency(monthlyIncome)}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Expenses</p>
            <p className="text-xl font-bold text-destructive" data-testid="text-monthly-expenses">
              {formatCurrency(monthlyExpenses)}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Net Balance</p>
            <p 
              className={`text-xl font-bold ${netBalance >= 0 ? 'text-success' : 'text-destructive'}`}
              data-testid="text-net-balance"
            >
              {formatCurrency(netBalance)}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Avg Daily</p>
            <p className="text-xl font-bold" data-testid="text-avg-daily">
              {formatCurrency(avgDaily)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Expense Categories Chart */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Expense Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="chart-container">
            <canvas ref={categoryChartRef} data-testid="chart-categories"></canvas>
          </div>
        </CardContent>
      </Card>

      {/* Time-based Spending Trend */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle>Income vs Expenses Trend</CardTitle>
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <Select value={chartView} onValueChange={(value: "daily" | "weekly" | "yearly") => setChartView(value)}>
                <SelectTrigger className="w-32" data-testid="select-chart-view">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="chart-container">
            <canvas ref={timeChartRef} data-testid={`chart-${chartView}`}></canvas>
          </div>
        </CardContent>
      </Card>

      {/* Top Categories */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Top Spending Categories</CardTitle>
        </CardHeader>
        <CardContent>
          {topCategories.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No expense data available for this month
            </p>
          ) : (
            <div className="space-y-3">
              {topCategories.map((category) => (
                <div 
                  key={category.category}
                  className="flex items-center justify-between"
                  data-testid={`category-${category.category}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">
                      {getCategoryIcon(category.category)}
                    </div>
                    <div>
                      <p className="font-medium">
                        {category.category.charAt(0).toUpperCase() + category.category.slice(1)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {category.count} transactions
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(category.amount)}</p>
                    <p className="text-sm text-muted-foreground">
                      {category.percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Export Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant="outline"
              onClick={handleExportCSV}
              className="flex items-center justify-center"
              data-testid="button-export-csv"
            >
              <FileText className="mr-2 h-4 w-4" />
              Export as CSV
            </Button>
            <Button
              variant="outline"
              onClick={handleExportJSON}
              className="flex items-center justify-center"
              data-testid="button-export-json"
            >
              <Download className="mr-2 h-4 w-4" />
              Export as JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

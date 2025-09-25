import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { BudgetEntry, BudgetGoal } from "@shared/schema"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount)
}

export function formatDate(date: string | Date, format = "MM/dd/yyyy"): string {
  const dateObj = typeof date === "string" ? new Date(date) : date
  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export function formatDateTime(date: string | Date): string {
  const dateObj = typeof date === "string" ? new Date(date) : date
  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function getTodayString(): string {
  return new Date().toISOString().split("T")[0]
}

export function getMonthStart(date = new Date()): string {
  const start = new Date(date.getFullYear(), date.getMonth(), 1)
  return start.toISOString().split("T")[0]
}

export function getMonthEnd(date = new Date()): string {
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  return end.toISOString().split("T")[0]
}

export function calculateBalance(entries: BudgetEntry[]): number {
  return entries.reduce((total, entry) => {
    return entry.type === "income" ? total + entry.amount : total - entry.amount
  }, 0)
}

export function calculateIncomeTotal(entries: BudgetEntry[]): number {
  return entries
    .filter(entry => entry.type === "income")
    .reduce((total, entry) => total + entry.amount, 0)
}

export function calculateExpenseTotal(entries: BudgetEntry[]): number {
  return entries
    .filter(entry => entry.type === "expense")
    .reduce((total, entry) => total + entry.amount, 0)
}

export function groupEntriesByDate(entries: BudgetEntry[]): Record<string, BudgetEntry[]> {
  return entries.reduce((groups, entry) => {
    const date = entry.date
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(entry)
    return groups
  }, {} as Record<string, BudgetEntry[]>)
}

export function exportToCSV(entries: BudgetEntry[]): string {
  const headers = ["Date", "Type", "Amount", "Category", "Notes", "Created At"]
  const rows = entries.map(entry => [
    entry.date,
    entry.type,
    entry.amount.toString(),
    entry.category,
    entry.notes || "",
    formatDateTime(entry.createdAt)
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(field => `"${field}"`).join(","))
    .join("\n")

  return csvContent
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    food: "🍽️",
    transport: "🚗", 
    entertainment: "🎬",
    bills: "📋",
    shopping: "🛍️",
    health: "🏥",
    education: "📚",
    salary: "💼",
    freelance: "💻",
    investment: "📈",
    other: "📦"
  }
  return icons[category] || icons.other
}

export function getRelativeTimeString(date: string | Date): string {
  const dateObj = typeof date === "string" ? new Date(date) : date
  const now = new Date()
  const diffMs = now.getTime() - dateObj.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Yesterday"
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
  return formatDate(dateObj)
}

// Budget Goal Utilities
export function calculateGoalProgress(goal: BudgetGoal, entries: BudgetEntry[]): {
  spent: number
  remaining: number
  percentage: number
  isOverBudget: boolean
} {
  const now = new Date()
  let relevantEntries: BudgetEntry[] = []

  if (goal.type === "daily") {
    const today = getTodayString()
    relevantEntries = entries.filter(entry => entry.date === today && entry.type === "expense")
  } else if (goal.type === "monthly") {
    const monthStart = getMonthStart(now)
    const monthEnd = getMonthEnd(now)
    relevantEntries = entries.filter(entry => 
      entry.date >= monthStart && 
      entry.date <= monthEnd && 
      entry.type === "expense"
    )
  }

  // Filter by category if goal has a specific category
  if (goal.category && goal.category !== "total") {
    relevantEntries = relevantEntries.filter(entry => entry.category === goal.category)
  }

  const spent = relevantEntries.reduce((total, entry) => total + entry.amount, 0)
  const remaining = Math.max(0, goal.amount - spent)
  const percentage = goal.amount > 0 ? Math.min(100, (spent / goal.amount) * 100) : 0
  const isOverBudget = spent > goal.amount

  return {
    spent,
    remaining,
    percentage,
    isOverBudget
  }
}

export function getGoalStatus(goal: BudgetGoal, entries: BudgetEntry[]): "safe" | "warning" | "danger" {
  const { percentage } = calculateGoalProgress(goal, entries)
  
  if (percentage >= 100) return "danger"
  if (percentage >= 80) return "warning"
  return "safe"
}

export function formatGoalPeriod(type: "daily" | "monthly"): string {
  return type === "daily" ? "Daily" : "Monthly"
}

import { useState, useEffect, useMemo } from "react"
import { Search, Edit, Trash2, Filter } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { budgetStorage } from "@/lib/storage"
import { BudgetEntry } from "@shared/schema"
import {
  formatCurrency,
  getCategoryIcon,
  getRelativeTimeString,
  groupEntriesByDate
} from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function History() {
  const { toast } = useToast()
  const [entries, setEntries] = useState<BudgetEntry[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [activeFilter, setActiveFilter] = useState("all")

  useEffect(() => {
    loadEntries()
  }, [])

  const loadEntries = () => {
    const allEntries = budgetStorage.getAllEntries()
    const sortedEntries = allEntries.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    setEntries(sortedEntries)
  }

  const filteredEntries = useMemo(() => {
    let filtered = entries

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(entry =>
        entry.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.amount.toString().includes(searchTerm)
      )
    }

    // Apply type/date filters
    const today = new Date().toISOString().split("T")[0]
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

    switch (activeFilter) {
      case "income":
        filtered = filtered.filter(entry => entry.type === "income")
        break
      case "expense":
        filtered = filtered.filter(entry => entry.type === "expense")
        break
      case "today":
        filtered = filtered.filter(entry => entry.date === today)
        break
      case "week":
        filtered = filtered.filter(entry => entry.date >= weekAgo)
        break
    }

    return filtered
  }, [entries, searchTerm, activeFilter])

  const groupedEntries = useMemo(() => {
    return groupEntriesByDate(filteredEntries)
  }, [filteredEntries])

  const handleDeleteEntry = (id: string) => {
    if (confirm("Are you sure you want to delete this transaction?")) {
      const success = budgetStorage.deleteEntry(id)
      if (success) {
        loadEntries()
        toast({
          title: "Transaction Deleted",
          description: "The transaction has been successfully deleted.",
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to delete transaction. Please try again.",
          variant: "destructive"
        })
      }
    }
  }

  const filters = [
    { id: "all", label: "All" },
    { id: "income", label: "Income" },
    { id: "expense", label: "Expenses" },
    { id: "today", label: "Today" },
    { id: "week", label: "This Week" }
  ]

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Search and Filter */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
        
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {filters.map((filter) => (
            <Button
              key={filter.id}
              variant={activeFilter === filter.id ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilter(filter.id)}
              className="whitespace-nowrap"
              data-testid={`filter-${filter.id}`}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Transaction Groups */}
      {Object.keys(groupedEntries).length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">No transactions found</p>
            {searchTerm && (
              <Button
                variant="outline"
                onClick={() => setSearchTerm("")}
                className="mt-4"
                data-testid="button-clear-search"
              >
                Clear Search
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedEntries)
            .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
            .map(([date, dateEntries]) => (
              <div key={date} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-foreground">
                    {getRelativeTimeString(date)}
                  </h3>
                  <Badge variant="secondary" data-testid={`count-${date}`}>
                    {dateEntries.length} transaction{dateEntries.length !== 1 ? 's' : ''}
                  </Badge>
                </div>

                <div className="space-y-2">
                  {dateEntries.map((entry) => (
                    <Card key={entry.id} className="shadow-sm">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="text-2xl">
                              {getCategoryIcon(entry.category)}
                            </div>
                            <div>
                              <p className="font-medium">
                                {entry.category.charAt(0).toUpperCase() + entry.category.slice(1)}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {entry.type} • {new Date(entry.createdAt).toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                              {entry.notes && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  {entry.notes}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span 
                              className={`font-semibold ${
                                entry.type === "income" ? "text-success" : "text-destructive"
                              }`}
                              data-testid={`amount-${entry.id}`}
                            >
                              {entry.type === "income" ? "+" : "-"}{formatCurrency(entry.amount)}
                            </span>
                            <div className="flex space-x-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  // TODO: Implement edit functionality
                                  toast({
                                    title: "Coming Soon",
                                    description: "Edit functionality will be available soon.",
                                  })
                                }}
                                data-testid={`button-edit-${entry.id}`}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteEntry(entry.id)}
                                data-testid={`button-delete-${entry.id}`}
                              >
                                <Trash2 className="h-3 w-3 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

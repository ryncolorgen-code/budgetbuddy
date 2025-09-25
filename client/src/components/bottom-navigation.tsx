import { useLocation } from "wouter"
import { cn } from "@/lib/utils"
import { Home, Plus, History, BarChart3, Target } from "lucide-react"

export function BottomNavigation() {
  const [location, setLocation] = useLocation()

  const navigation = [
    {
      name: "Home",
      path: "/",
      icon: Home,
      testId: "nav-home"
    },
    {
      name: "Add",
      path: "/add",
      icon: Plus,
      testId: "nav-add"
    },
    {
      name: "Goals",
      path: "/goals",
      icon: Target,
      testId: "nav-goals"
    },
    {
      name: "History",
      path: "/history",
      icon: History,
      testId: "nav-history"
    },
    {
      name: "Reports",
      path: "/reports",
      icon: BarChart3,
      testId: "nav-reports"
    }
  ]

  return (
    <nav className="bg-card border-t border-border fixed bottom-0 left-0 right-0 z-40">
      <div className="flex">
        {navigation.map((item) => {
          const isActive = location === item.path
          const Icon = item.icon
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              data-testid={item.testId}
              className={cn(
                "flex-1 flex flex-col items-center py-3 px-2 transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5 mb-1" />
              <span className="text-xs font-medium">{item.name}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

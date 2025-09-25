import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { BudgetEntry } from '@shared/schema';

Chart.register(...registerables);

export interface CategoryData {
  category: string;
  amount: number;
  count: number;
  color: string;
}

export interface DailyData {
  date: string;
  income: number;
  expenses: number;
  balance: number;
}

const CATEGORY_COLORS = {
  food: 'hsl(210 83% 53%)',
  transport: 'hsl(36 100% 66%)', 
  entertainment: 'hsl(122 39% 49%)',
  bills: 'hsl(0 84% 60%)',
  shopping: 'hsl(280 65% 60%)',
  health: 'hsl(190 85% 55%)',
  education: 'hsl(45 85% 55%)',
  salary: 'hsl(120 85% 45%)',
  freelance: 'hsl(150 85% 45%)',
  investment: 'hsl(240 85% 55%)',
  other: 'hsl(300 65% 60%)'
};

export function createCategoryChart(canvas: HTMLCanvasElement, entries: BudgetEntry[]): Chart | null {
  if (!canvas) return null;

  const expenseEntries = entries.filter(entry => entry.type === 'expense');
  const categoryTotals = expenseEntries.reduce((acc, entry) => {
    acc[entry.category] = (acc[entry.category] || 0) + entry.amount;
    return acc;
  }, {} as Record<string, number>);

  const categoryData = Object.entries(categoryTotals).map(([category, amount]) => ({
    category,
    amount,
    count: expenseEntries.filter(e => e.category === category).length,
    color: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] || CATEGORY_COLORS.other
  }));

  if (categoryData.length === 0) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'hsl(215.4 16.3% 46.9%)';
      ctx.font = '16px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('No expense data available', canvas.width / 2, canvas.height / 2);
    }
    return null;
  }

  const config: ChartConfiguration = {
    type: 'pie',
    data: {
      labels: categoryData.map(d => d.category.charAt(0).toUpperCase() + d.category.slice(1)),
      datasets: [{
        data: categoryData.map(d => d.amount),
        backgroundColor: categoryData.map(d => d.color),
        borderWidth: 2,
        borderColor: 'hsl(0 0% 100%)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 20,
            usePointStyle: true,
            font: {
              size: 12
            }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const value = context.parsed;
              const total = categoryData.reduce((sum, d) => sum + d.amount, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `$${value.toFixed(2)} (${percentage}%)`;
            }
          }
        }
      }
    }
  };

  return new Chart(canvas, config);
}

export function createDailyChart(canvas: HTMLCanvasElement, entries: BudgetEntry[]): Chart | null {
  if (!canvas) return null;

  // Group entries by date
  const dailyData = entries.reduce((acc, entry) => {
    if (!acc[entry.date]) {
      acc[entry.date] = { income: 0, expenses: 0 };
    }
    
    if (entry.type === 'income') {
      acc[entry.date].income += entry.amount;
    } else {
      acc[entry.date].expenses += entry.amount;
    }
    
    return acc;
  }, {} as Record<string, { income: number; expenses: number }>);

  // Convert to array and sort by date
  const sortedData = Object.entries(dailyData)
    .map(([date, data]) => ({
      date,
      income: data.income,
      expenses: data.expenses,
      balance: data.income - data.expenses
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-30); // Last 30 days

  if (sortedData.length === 0) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'hsl(215.4 16.3% 46.9%)';
      ctx.font = '16px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
    }
    return null;
  }

  const config: ChartConfiguration = {
    type: 'line',
    data: {
      labels: sortedData.map(d => new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        {
          label: 'Income',
          data: sortedData.map(d => d.income),
          borderColor: 'hsl(122 39% 49%)',
          backgroundColor: 'hsla(122 39% 49% / 0.1)',
          tension: 0.4,
          fill: false
        },
        {
          label: 'Expenses',
          data: sortedData.map(d => d.expenses),
          borderColor: 'hsl(0 84% 60%)',
          backgroundColor: 'hsla(0 84% 60% / 0.1)',
          tension: 0.4,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            padding: 20
          }
        },
        tooltip: {
          mode: 'index',
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'hsl(214.3 31.8% 91.4%)'
          },
          ticks: {
            callback: function(value) {
              return '$' + value;
            }
          }
        },
        x: {
          grid: {
            color: 'hsl(214.3 31.8% 91.4%)'
          }
        }
      }
    }
  };

  return new Chart(canvas, config);
}

export function createWeeklyChart(canvas: HTMLCanvasElement, entries: BudgetEntry[]): Chart | null {
  if (!canvas) return null;

  // Get ISO week number
  const getISOWeek = (date: Date): string => {
    const target = new Date(date.valueOf());
    const dayNr = (date.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = target.valueOf();
    target.setMonth(0, 1);
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
    }
    const weekNumber = 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
    return `${target.getFullYear()}-W${weekNumber.toString().padStart(2, '0')}`;
  };

  // Get the last 12 weeks of data
  const weeks: Record<string, { income: number; expenses: number }> = {};
  const now = new Date();
  
  // Generate week labels for last 12 weeks
  for (let i = 11; i >= 0; i--) {
    const weekDate = new Date(now);
    weekDate.setDate(now.getDate() - (i * 7));
    const weekKey = getISOWeek(weekDate);
    weeks[weekKey] = { income: 0, expenses: 0 };
  }

  // Group entries by week
  entries.forEach(entry => {
    const entryDate = new Date(entry.date);
    const weekKey = getISOWeek(entryDate);
    
    if (weeks[weekKey]) {
      if (entry.type === 'income') {
        weeks[weekKey].income += entry.amount;
      } else {
        weeks[weekKey].expenses += entry.amount;
      }
    }
  });

  const weeklyData = Object.entries(weeks)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, data]) => ({
      week,
      income: data.income,
      expenses: data.expenses,
      balance: data.income - data.expenses
    }));

  if (weeklyData.length === 0) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'hsl(215.4 16.3% 46.9%)';
      ctx.font = '16px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('No weekly data available', canvas.width / 2, canvas.height / 2);
    }
    return null;
  }

  const config: ChartConfiguration = {
    type: 'bar',
    data: {
      labels: weeklyData.map(d => d.week),
      datasets: [
        {
          label: 'Income',
          data: weeklyData.map(d => d.income),
          backgroundColor: 'hsla(122 39% 49% / 0.8)',
          borderColor: 'hsl(122 39% 49%)',
          borderWidth: 1
        },
        {
          label: 'Expenses',
          data: weeklyData.map(d => d.expenses),
          backgroundColor: 'hsla(0 84% 60% / 0.8)',
          borderColor: 'hsl(0 84% 60%)',
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            padding: 20
          }
        },
        tooltip: {
          mode: 'index',
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'hsl(214.3 31.8% 91.4%)'
          },
          ticks: {
            callback: function(value) {
              return '$' + value;
            }
          }
        },
        x: {
          grid: {
            color: 'hsl(214.3 31.8% 91.4%)'
          }
        }
      }
    }
  };

  return new Chart(canvas, config);
}

export function createYearlyChart(canvas: HTMLCanvasElement, entries: BudgetEntry[]): Chart | null {
  if (!canvas) return null;

  // Group entries by year
  const yearlyData = entries.reduce((acc, entry) => {
    const year = new Date(entry.date).getFullYear().toString();
    if (!acc[year]) {
      acc[year] = { income: 0, expenses: 0 };
    }
    
    if (entry.type === 'income') {
      acc[year].income += entry.amount;
    } else {
      acc[year].expenses += entry.amount;
    }
    
    return acc;
  }, {} as Record<string, { income: number; expenses: number }>);

  // Convert to array and sort by year
  const sortedData = Object.entries(yearlyData)
    .map(([year, data]) => ({
      year,
      income: data.income,
      expenses: data.expenses,
      balance: data.income - data.expenses
    }))
    .sort((a, b) => parseInt(a.year) - parseInt(b.year));

  if (sortedData.length === 0) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'hsl(215.4 16.3% 46.9%)';
      ctx.font = '16px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('No yearly data available', canvas.width / 2, canvas.height / 2);
    }
    return null;
  }

  const config: ChartConfiguration = {
    type: 'bar',
    data: {
      labels: sortedData.map(d => d.year),
      datasets: [
        {
          label: 'Income',
          data: sortedData.map(d => d.income),
          backgroundColor: 'hsla(122 39% 49% / 0.8)',
          borderColor: 'hsl(122 39% 49%)',
          borderWidth: 1
        },
        {
          label: 'Expenses',
          data: sortedData.map(d => d.expenses),
          backgroundColor: 'hsla(0 84% 60% / 0.8)',
          borderColor: 'hsl(0 84% 60%)',
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            padding: 20
          }
        },
        tooltip: {
          mode: 'index',
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'hsl(214.3 31.8% 91.4%)'
          },
          ticks: {
            callback: function(value) {
              return '$' + value;
            }
          }
        },
        x: {
          grid: {
            color: 'hsl(214.3 31.8% 91.4%)'
          }
        }
      }
    }
  };

  return new Chart(canvas, config);
}

export function destroyChart(chart: Chart | null): void {
  if (chart) {
    chart.destroy();
  }
}

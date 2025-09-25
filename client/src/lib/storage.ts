import { BudgetEntry, InsertBudgetEntry, Settings, BudgetGoal, InsertBudgetGoal } from "@shared/schema";
import { nanoid } from "nanoid";

const STORAGE_KEYS = {
  ENTRIES: "budget_entries",
  SETTINGS: "app_settings",
  GOALS: "budget_goals"
} as const;

export class BudgetStorage {
  
  getAllEntries(): BudgetEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ENTRIES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Failed to load entries:", error);
      return [];
    }
  }

  saveEntry(entry: InsertBudgetEntry): BudgetEntry {
    const now = new Date().toISOString();
    const newEntry: BudgetEntry = {
      ...entry,
      id: nanoid(),
      createdAt: now,
      updatedAt: now
    };

    const entries = this.getAllEntries();
    entries.push(newEntry);
    this.saveAllEntries(entries);
    return newEntry;
  }

  updateEntry(id: string, updates: Partial<InsertBudgetEntry>): BudgetEntry | null {
    const entries = this.getAllEntries();
    const index = entries.findIndex(entry => entry.id === id);
    
    if (index === -1) return null;

    entries[index] = {
      ...entries[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.saveAllEntries(entries);
    return entries[index];
  }

  deleteEntry(id: string): boolean {
    const entries = this.getAllEntries();
    const filteredEntries = entries.filter(entry => entry.id !== id);
    
    if (filteredEntries.length === entries.length) return false;
    
    this.saveAllEntries(filteredEntries);
    return true;
  }

  getEntriesByDateRange(startDate: string, endDate: string): BudgetEntry[] {
    const entries = this.getAllEntries();
    return entries.filter(entry => 
      entry.date >= startDate && entry.date <= endDate
    );
  }

  getEntriesByDate(date: string): BudgetEntry[] {
    const entries = this.getAllEntries();
    return entries.filter(entry => entry.date === date);
  }

  private saveAllEntries(entries: BudgetEntry[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
    } catch (error) {
      console.error("Failed to save entries:", error);
    }
  }

  getSettings(): Settings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : { 
        theme: "light", 
        currency: "USD", 
        dateFormat: "MM/dd/yyyy",
        enableGoalNotifications: true
      };
    } catch (error) {
      console.error("Failed to load settings:", error);
      return { 
        theme: "light", 
        currency: "USD", 
        dateFormat: "MM/dd/yyyy",
        enableGoalNotifications: true
      };
    }
  }

  saveSettings(settings: Partial<Settings>): void {
    try {
      const currentSettings = this.getSettings();
      const updatedSettings = { ...currentSettings, ...settings };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error("Failed to save settings:", error);
    }
  }

  exportData(): { entries: BudgetEntry[], settings: Settings, goals: BudgetGoal[] } {
    return {
      entries: this.getAllEntries(),
      settings: this.getSettings(),
      goals: this.getAllGoals()
    };
  }

  importData(data: { entries?: BudgetEntry[], settings?: Settings, goals?: BudgetGoal[] }): void {
    try {
      if (data.entries) {
        this.saveAllEntries(data.entries);
      }
      if (data.settings) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
      }
      if (data.goals) {
        this.saveAllGoals(data.goals);
      }
    } catch (error) {
      console.error("Failed to import data:", error);
    }
  }

  // Budget Goals methods
  getAllGoals(): BudgetGoal[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.GOALS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Failed to load goals:", error);
      return [];
    }
  }

  saveGoal(goal: InsertBudgetGoal): BudgetGoal {
    const now = new Date().toISOString();
    const newGoal: BudgetGoal = {
      ...goal,
      id: nanoid(),
      createdAt: now,
      updatedAt: now
    };

    const goals = this.getAllGoals();
    goals.push(newGoal);
    this.saveAllGoals(goals);
    return newGoal;
  }

  updateGoal(id: string, updates: Partial<InsertBudgetGoal>): BudgetGoal | null {
    const goals = this.getAllGoals();
    const index = goals.findIndex(goal => goal.id === id);
    
    if (index === -1) return null;

    goals[index] = {
      ...goals[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.saveAllGoals(goals);
    return goals[index];
  }

  deleteGoal(id: string): boolean {
    const goals = this.getAllGoals();
    const filteredGoals = goals.filter(goal => goal.id !== id);
    
    if (filteredGoals.length === goals.length) return false;
    
    this.saveAllGoals(filteredGoals);
    return true;
  }

  getGoalsByType(type: "daily" | "monthly"): BudgetGoal[] {
    const goals = this.getAllGoals();
    return goals.filter(goal => goal.type === type);
  }

  private saveAllGoals(goals: BudgetGoal[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    } catch (error) {
      console.error("Failed to save goals:", error);
    }
  }

  clearAllData(): void {
    localStorage.removeItem(STORAGE_KEYS.ENTRIES);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.GOALS);
  }
}

export const budgetStorage = new BudgetStorage();

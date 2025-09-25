import { z } from "zod";

export const budgetEntrySchema = z.object({
  id: z.string(),
  date: z.string(), // ISO date string
  type: z.enum(["income", "expense"]),
  amount: z.number().positive(),
  category: z.enum([
    "food",
    "transport", 
    "entertainment",
    "bills",
    "shopping",
    "health",
    "education",
    "salary",
    "freelance",
    "investment",
    "other"
  ]),
  notes: z.string().optional(),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string() // ISO date string
});

export const insertBudgetEntrySchema = budgetEntrySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type BudgetEntry = z.infer<typeof budgetEntrySchema>;
export type InsertBudgetEntry = z.infer<typeof insertBudgetEntrySchema>;

export const budgetGoalSchema = z.object({
  id: z.string(),
  type: z.enum(["daily", "monthly"]),
  amount: z.number().positive(),
  category: z.enum([
    "food",
    "transport", 
    "entertainment",
    "bills",
    "shopping",
    "health",
    "education",
    "salary",
    "freelance",
    "investment",
    "other",
    "total" // For overall spending goals
  ]).optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const insertBudgetGoalSchema = budgetGoalSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type BudgetGoal = z.infer<typeof budgetGoalSchema>;
export type InsertBudgetGoal = z.infer<typeof insertBudgetGoalSchema>;

export const settingsSchema = z.object({
  theme: z.enum(["light", "dark"]),
  monthlyBudgetGoal: z.number().positive().optional(),
  dailyBudgetGoal: z.number().positive().optional(),
  currency: z.string().default("USD"),
  dateFormat: z.string().default("MM/dd/yyyy"),
  enableGoalNotifications: z.boolean().default(true)
});

export type Settings = z.infer<typeof settingsSchema>;

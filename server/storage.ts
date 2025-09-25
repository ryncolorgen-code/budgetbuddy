// This file is not used in the budget tracker PWA
// All storage is handled by localStorage in client/src/lib/storage.ts

export interface IStorage {
  // Placeholder interface - not used in this budget tracker app
}

export class MemStorage implements IStorage {
  constructor() {
    // This class is not used in the budget tracker app
  }
}

export const storage = new MemStorage();

const store: Record<string, string> = {};

export const localStorageSimulator = {
  setItem: (key: string, value: string): void => {
    store[key] = value;
  },

  getItem: (key: string): string | null => {
    return store[key] ?? null;
  },

  removeItem: (key: string): void => {
    delete store[key];
  },

  clear: (): void => {
    Object.keys(store).forEach(key => delete store[key]);
  },

  key: (index: number): string | null => {
    const keys = Object.keys(store);
    return keys[index] ?? null;
  },

  get length(): number {
    return Object.keys(store).length;
  },
};
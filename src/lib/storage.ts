import { Thread } from '@/types';

// Storage keys
const STORAGE_KEYS = {
  THREADS: 't3chat:threads',
  ACTIVE_THREAD: 't3chat:activeThreadId',
  SELECTED_MODEL: 't3chat:selectedModel',
  SELECTED_TOOLS: 't3chat:selectedTools',
  TOOLKITS: 't3chat:toolkits',
} as const;

// Generic storage interface
interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

// Browser localStorage adapter
class LocalStorageAdapter implements StorageAdapter {
  getItem(key: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  setItem(key: string, value: string): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors
    }
  }

  removeItem(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
}

// Storage service following Single Responsibility Principle
export class StorageService {
  constructor(private adapter: StorageAdapter = new LocalStorageAdapter()) {}

  // Thread management
  getThreads(): Thread[] {
    const data = this.adapter.getItem(STORAGE_KEYS.THREADS);
    if (!data) return [];
    
    try {
      const threads = JSON.parse(data) as Thread[];
      return Array.isArray(threads) ? threads : [];
    } catch {
      return [];
    }
  }

  saveThreads(threads: Thread[]): void {
    try {
      this.adapter.setItem(STORAGE_KEYS.THREADS, JSON.stringify(threads));
    } catch {
      // Ignore storage errors
    }
  }

  deleteThread(threadId: string): void {
    const threads = this.getThreads();
    const updatedThreads = threads.filter(thread => thread.id !== threadId);
    this.saveThreads(updatedThreads);
  }

  getActiveThreadId(): string | null {
    return this.adapter.getItem(STORAGE_KEYS.ACTIVE_THREAD);
  }

  saveActiveThreadId(threadId: string): void {
    this.adapter.setItem(STORAGE_KEYS.ACTIVE_THREAD, threadId);
  }

  // Model management
  getSelectedModel(): string | null {
    return this.adapter.getItem(STORAGE_KEYS.SELECTED_MODEL);
  }

  saveSelectedModel(model: string): void {
    this.adapter.setItem(STORAGE_KEYS.SELECTED_MODEL, model);
  }

  // Tools management
  getSelectedTools(): string[] {
    const data = this.adapter.getItem(STORAGE_KEYS.SELECTED_TOOLS);
    if (!data) return [];
    
    try {
      const tools = JSON.parse(data) as string[];
      return Array.isArray(tools) ? tools : [];
    } catch {
      return [];
    }
  }

  saveSelectedTools(tools: string[]): void {
    try {
      this.adapter.setItem(STORAGE_KEYS.SELECTED_TOOLS, JSON.stringify(tools));
    } catch {
      // Ignore storage errors
    }
  }

  // Generic data storage
  getData<T>(key: string, defaultValue: T): T {
    const data = this.adapter.getItem(key);
    if (!data) return defaultValue;
    
    try {
      return JSON.parse(data) as T;
    } catch {
      return defaultValue;
    }
  }

  saveData<T>(key: string, value: T): void {
    try {
      this.adapter.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors
    }
  }
}

// Singleton instance
export const storageService = new StorageService();
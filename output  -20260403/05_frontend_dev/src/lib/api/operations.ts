import apiClient from '@/lib/axios';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  assignedTo?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  productName: string;
  sku?: string;
  quantity: number;
  unit: string;
  unitCost?: number;
  averageDailyUsage: number;
  leadTimeDays: number;
  safetyStockDays: number;
  category?: string;
  location?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrioritizedTask {
  id: string;
  title: string;
  priority: string;
  reasoning: string;
}

export interface ReorderSuggestion {
  reorderPoint: number;
  safetyStock: number;
  recommendedOrderQuantity: number;
  reasoning: string;
  rawContent: string;
}

interface PaginatedResponse<T> {
  data: T[];
  hasMore: boolean;
  nextCursor: string | null;
}

export const operationsAPI = {
  // ── 업무 ──────────────────────────────────────────
  getTasks: async (params?: {
    status?: string;
    priority?: string;
    limit?: number;
  }): Promise<PaginatedResponse<Task>> => {
    const res = await apiClient.get<{ data: PaginatedResponse<Task> }>('/operations/tasks', { params });
    return res.data.data;
  },

  createTask: async (data: {
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high';
    dueDate?: string;
    tags?: string[];
  }): Promise<Task> => {
    const res = await apiClient.post<{ data: Task }>('/operations/tasks', data);
    return res.data.data;
  },

  updateTask: async (id: string, data: Partial<Task>): Promise<Task> => {
    const res = await apiClient.put<{ data: Task }>(`/operations/tasks/${id}`, data);
    return res.data.data;
  },

  deleteTask: async (id: string): Promise<void> => {
    await apiClient.delete(`/operations/tasks/${id}`);
  },

  prioritizeTasks: async (): Promise<{ prioritizedTasks: PrioritizedTask[]; rawContent: string }> => {
    const res = await apiClient.get<{ data: { prioritizedTasks: PrioritizedTask[]; rawContent: string } }>(
      '/operations/tasks/prioritize',
      { timeout: 60000 },
    );
    return res.data.data;
  },

  // ── 재고 ──────────────────────────────────────────
  getInventory: async (): Promise<InventoryItem[]> => {
    const res = await apiClient.get<{ data: InventoryItem[] }>('/operations/inventory');
    return res.data.data;
  },

  createInventoryItem: async (data: Omit<InventoryItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<InventoryItem> => {
    const res = await apiClient.post<{ data: InventoryItem }>('/operations/inventory', data);
    return res.data.data;
  },

  updateInventoryItem: async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
    const res = await apiClient.put<{ data: InventoryItem }>(`/operations/inventory/${id}`, data);
    return res.data.data;
  },

  adjustQuantity: async (id: string, quantity: number): Promise<InventoryItem> => {
    const res = await apiClient.patch<{ data: InventoryItem }>(`/operations/inventory/${id}/quantity`, { quantity });
    return res.data.data;
  },

  deleteInventoryItem: async (id: string): Promise<void> => {
    await apiClient.delete(`/operations/inventory/${id}`);
  },

  suggestReorderPoint: async (id: string): Promise<ReorderSuggestion> => {
    const res = await apiClient.get<{ data: ReorderSuggestion }>(`/operations/inventory/${id}/reorder-suggest`, { timeout: 60000 });
    return res.data.data;
  },
};

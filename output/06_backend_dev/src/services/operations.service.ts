import { db, FieldValue } from '../config/firebase';
import { aiService, InventoryData } from './ai.service';
import { paginateQuery } from '../utils/firestore';
import { logger } from '../utils/logger';
import type { TaskInput, TaskUpdate, TaskFilters } from '../models/task.schema';
import type { InventoryInput, InventoryUpdate } from '../models/inventory.schema';
import type { Task } from '../types/models';

const TASKS_COL = 'tasks';
const INVENTORY_COL = 'inventory';

// ── 내부 인벤토리 타입 ─────────────────────────────────
interface InventoryItem {
  id: string;
  userId: string;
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
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}

export class OperationsService {
  // ── 업무 목록 조회 (7.4) ────────────────────────────
  async getTasks(userId: string, filters: TaskFilters) {
    logger.debug(`getTasks: userId=${userId}`);
    const queryFilters = [{ field: 'userId', operator: '==' as const, value: userId }];
    if (filters.status) {
      queryFilters.push({ field: 'status', operator: '==', value: filters.status });
    }
    if (filters.priority) {
      queryFilters.push({ field: 'priority', operator: '==', value: filters.priority });
    }

    let cursorDoc: FirebaseFirestore.DocumentSnapshot | undefined;
    if (filters.cursor) {
      const snap = await db.collection(TASKS_COL).doc(filters.cursor).get();
      if (snap.exists) cursorDoc = snap;
    }

    const result = await paginateQuery<Task>(
      TASKS_COL,
      { limit: filters.limit, cursor: cursorDoc },
      queryFilters,
    );

    return {
      data: result.data,
      hasMore: result.hasMore,
      nextCursor: result.lastDoc?.id ?? null,
    };
  }

  // ── 업무 단건 조회 (7.4) ────────────────────────────
  async getTask(userId: string, taskId: string): Promise<Task> {
    logger.debug(`getTask: ${taskId}`);
    const doc = await db.collection(TASKS_COL).doc(taskId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    const task = { id: doc.id, ...doc.data() } as Task;
    if (task.userId !== userId) throw new Error('FORBIDDEN');
    return task;
  }

  // ── 업무 생성 (7.4) ─────────────────────────────────
  async createTask(userId: string, data: TaskInput): Promise<Task> {
    logger.debug(`createTask: userId=${userId}`);
    const docRef = await db.collection(TASKS_COL).add({
      userId,
      ...data,
      status: 'todo',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    const snap = await docRef.get();
    return { id: snap.id, ...snap.data() } as Task;
  }

  // ── 업무 수정 (7.4) ─────────────────────────────────
  async updateTask(userId: string, taskId: string, data: TaskUpdate): Promise<Task> {
    logger.debug(`updateTask: ${taskId}`);
    const doc = await db.collection(TASKS_COL).doc(taskId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.userId !== userId) throw new Error('FORBIDDEN');

    await db
      .collection(TASKS_COL)
      .doc(taskId)
      .update({ ...data, updatedAt: FieldValue.serverTimestamp() });

    return this.getTask(userId, taskId);
  }

  // ── 업무 삭제 (7.4) ─────────────────────────────────
  async deleteTask(userId: string, taskId: string): Promise<void> {
    logger.debug(`deleteTask: ${taskId}`);
    const doc = await db.collection(TASKS_COL).doc(taskId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.userId !== userId) throw new Error('FORBIDDEN');
    await db.collection(TASKS_COL).doc(taskId).delete();
  }

  // ── AI 업무 우선순위 추천 (7.5) ──────────────────────
  async prioritizeTasks(userId: string) {
    logger.debug(`prioritizeTasks: userId=${userId}`);
    const result = await this.getTasks(userId, { status: 'todo', limit: 50 });
    const pendingTasks = result.data.map((t) => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      dueDate: t.dueDate,
    }));
    if (pendingTasks.length === 0) {
      return { prioritizedTasks: [], rawContent: '우선순위를 추천할 할일 상태의 업무가 없습니다.' };
    }
    return aiService.prioritizeTasks(pendingTasks);
  }

  // ── 재고 목록 조회 (7.6) ────────────────────────────
  async getInventory(userId: string): Promise<InventoryItem[]> {
    logger.debug(`getInventory: userId=${userId}`);
    const snap = await db.collection(INVENTORY_COL).where('userId', '==', userId).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as InventoryItem));
  }

  // ── 재고 단건 조회 (7.6) ────────────────────────────
  async getInventoryItem(userId: string, itemId: string): Promise<InventoryItem> {
    logger.debug(`getInventoryItem: ${itemId}`);
    const doc = await db.collection(INVENTORY_COL).doc(itemId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    const item = { id: doc.id, ...doc.data() } as InventoryItem;
    if (item.userId !== userId) throw new Error('FORBIDDEN');
    return item;
  }

  // ── 재고 생성 (7.6) ─────────────────────────────────
  async createInventoryItem(userId: string, data: InventoryInput): Promise<InventoryItem> {
    logger.debug(`createInventoryItem: userId=${userId}`);
    const docRef = await db.collection(INVENTORY_COL).add({
      userId,
      ...data,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    const snap = await docRef.get();
    return { id: snap.id, ...snap.data() } as InventoryItem;
  }

  // ── 재고 수정 (7.6) ─────────────────────────────────
  async updateInventoryItem(
    userId: string,
    itemId: string,
    data: InventoryUpdate,
  ): Promise<InventoryItem> {
    logger.debug(`updateInventoryItem: ${itemId}`);
    const doc = await db.collection(INVENTORY_COL).doc(itemId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.userId !== userId) throw new Error('FORBIDDEN');

    await db
      .collection(INVENTORY_COL)
      .doc(itemId)
      .update({ ...data, updatedAt: FieldValue.serverTimestamp() });

    return this.getInventoryItem(userId, itemId);
  }

  // ── 재고 수량 조정 (7.6) ────────────────────────────
  async adjustInventoryQuantity(
    userId: string,
    itemId: string,
    quantity: number,
  ): Promise<InventoryItem> {
    logger.debug(`adjustInventoryQuantity: ${itemId}, qty=${quantity}`);
    const doc = await db.collection(INVENTORY_COL).doc(itemId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.userId !== userId) throw new Error('FORBIDDEN');

    const currentQty = (doc.data()?.quantity as number) ?? 0;
    const newQty = currentQty + quantity;
    if (newQty < 0) throw new Error('INSUFFICIENT_STOCK');

    await db
      .collection(INVENTORY_COL)
      .doc(itemId)
      .update({ quantity: newQty, updatedAt: FieldValue.serverTimestamp() });

    return this.getInventoryItem(userId, itemId);
  }

  // ── 재고 삭제 (7.6) ─────────────────────────────────
  async deleteInventoryItem(userId: string, itemId: string): Promise<void> {
    logger.debug(`deleteInventoryItem: ${itemId}`);
    const doc = await db.collection(INVENTORY_COL).doc(itemId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.userId !== userId) throw new Error('FORBIDDEN');
    await db.collection(INVENTORY_COL).doc(itemId).delete();
  }

  // ── AI 재주문 시점 제안 (7.7) ────────────────────────
  async suggestReorderPoints(userId: string, itemId: string) {
    logger.debug(`suggestReorderPoints: ${itemId}`);
    const item = await this.getInventoryItem(userId, itemId);
    const inventoryData: InventoryData = {
      productName: item.productName,
      currentStock: item.quantity,
      averageDailyUsage: item.averageDailyUsage,
      leadTimeDays: item.leadTimeDays,
      safetyStockDays: item.safetyStockDays,
    };
    return aiService.suggestReorderPoint(inventoryData);
  }
}

export const operationsService = new OperationsService();

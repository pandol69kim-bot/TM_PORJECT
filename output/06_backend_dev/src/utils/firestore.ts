import { db, FieldValue } from '../config/firebase';
import { firestore } from 'firebase-admin';

export interface QueryFilter {
  field: string;
  operator: firestore.WhereFilterOp;
  value: unknown;
}

export interface PaginationOptions {
  limit: number;
  cursor?: firestore.DocumentSnapshot;
  orderBy?: { field: string; direction?: 'asc' | 'desc' };
}

export interface PaginatedResult<T> {
  data: T[];
  lastDoc: firestore.DocumentSnapshot | null;
  hasMore: boolean;
}

// 문서 생성
export const createDocument = async <T>(
  collection: string,
  data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>,
  id?: string,
): Promise<string> => {
  const payload = {
    ...data,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };
  if (id) {
    await db.collection(collection).doc(id).set(payload);
    return id;
  }
  const ref = await db.collection(collection).add(payload);
  return ref.id;
};

// 단일 문서 조회
export const getDocument = async <T>(
  collection: string,
  id: string,
): Promise<T | null> => {
  const doc = await db.collection(collection).doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as T;
};

// 조건부 쿼리
export const queryDocuments = async <T>(
  collection: string,
  filters: QueryFilter[] = [],
): Promise<T[]> => {
  let query: firestore.Query = db.collection(collection);
  for (const filter of filters) {
    query = query.where(filter.field, filter.operator, filter.value);
  }
  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as T));
};

// 문서 업데이트
export const updateDocument = async (
  collection: string,
  id: string,
  data: Record<string, unknown>,
): Promise<void> => {
  await db
    .collection(collection)
    .doc(id)
    .update({ ...data, updatedAt: FieldValue.serverTimestamp() });
};

// 문서 삭제
export const deleteDocument = async (
  collection: string,
  id: string,
): Promise<void> => {
  await db.collection(collection).doc(id).delete();
};

// 커서 기반 페이지네이션 쿼리
// Note: orderBy + where on different fields requires a Firestore composite index.
// To avoid index requirements, filters are applied first, then results are sorted in memory.
export const paginateQuery = async <T>(
  collection: string,
  options: PaginationOptions,
  filters: QueryFilter[] = [],
): Promise<PaginatedResult<T>> => {
  const { limit, orderBy = { field: 'createdAt', direction: 'desc' } } = options;

  // Apply filters only (no orderBy in Firestore query to avoid composite index requirement)
  let query: firestore.Query = db.collection(collection);
  for (const filter of filters) {
    query = query.where(filter.field, filter.operator, filter.value);
  }

  const snapshot = await query.get();
  let docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as unknown as T & { [key: string]: unknown }));

  // Sort in memory
  const dir = orderBy.direction ?? 'desc';
  const field = orderBy.field;
  docs.sort((a, b) => {
    const aVal = (a[field] as { toMillis?: () => number } | null | undefined);
    const bVal = (b[field] as { toMillis?: () => number } | null | undefined);
    const aMs = aVal?.toMillis?.() ?? (typeof aVal === 'number' ? aVal : 0);
    const bMs = bVal?.toMillis?.() ?? (typeof bVal === 'number' ? bVal : 0);
    return dir === 'desc' ? bMs - aMs : aMs - bMs;
  });

  const hasMore = docs.length > limit;
  const resultDocs = docs.slice(0, limit);

  return {
    data: resultDocs as T[],
    lastDoc: null, // cursor-based pagination not supported without Firestore orderBy
    hasMore,
  };
};

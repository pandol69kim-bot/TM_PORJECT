import { firestore } from 'firebase-admin';

// ── User ──────────────────────────────────────────────
export interface UserSettings {
  notifications: boolean;
  theme: 'light' | 'dark';
  language: string;
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'admin' | 'user';
  settings: UserSettings;
  createdAt: firestore.Timestamp;
  updatedAt: firestore.Timestamp;
}

// ── Customer (CRM) ────────────────────────────────────
export interface Purchase {
  id: string;
  amount: number;
  date: firestore.Timestamp;
  items: string[];
}

export interface Communication {
  id: string;
  type: 'email' | 'sms' | 'call' | 'meeting';
  content: string;
  date: firestore.Timestamp;
  direction: 'inbound' | 'outbound';
}

export interface Customer {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  segment: 'vip' | 'regular' | 'new' | 'at_risk';
  purchaseHistory: Purchase[];
  communicationHistory: Communication[];
  churnRisk?: number;
  upsellScore?: number;
  createdAt: firestore.Timestamp;
  updatedAt: firestore.Timestamp;
}

// ── Campaign (마케팅) ─────────────────────────────────
export interface CampaignTarget {
  segment?: string[];
  customIds?: string[];
}

export interface Campaign {
  id: string;
  userId: string;
  title: string;
  type: 'email' | 'sms' | 'push';
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'cancelled';
  target: CampaignTarget;
  content: string;
  scheduledAt?: firestore.Timestamp;
  sentCount: number;
  openCount: number;
  clickCount: number;
  createdAt: firestore.Timestamp;
  updatedAt: firestore.Timestamp;
}

// ── Task (운영) ───────────────────────────────────────
export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  dueDate?: firestore.Timestamp;
  assignedTo?: string;
  tags: string[];
  createdAt: firestore.Timestamp;
  updatedAt: firestore.Timestamp;
}

// ── MarketAnalysis (비즈니스 분석) ────────────────────
export interface MarketAnalysis {
  id: string;
  userId: string;
  title: string;
  industry: string;
  summary: string;
  insights: string[];
  dataPoints: Record<string, number>;
  analyzedAt: firestore.Timestamp;
  createdAt: firestore.Timestamp;
}

// ── TokenBlacklist (인증) ─────────────────────────────
export interface TokenBlacklist {
  id: string;
  token: string;
  userId: string;
  expiresAt: firestore.Timestamp;
  createdAt: firestore.Timestamp;
}

import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { eq, and, desc, ilike, sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { expenses } from '../../db/schema.js';
import { verifyToken } from './auth.functions.js';
import { detectCategory } from '../lib/ai-classifier.js';

const AuthInput = z.object({ token: z.string() });

async function requireAuth(token: string) {
  const payload = await verifyToken(token);
  if (!payload) throw new Error('Unauthorized');
  return payload;
}

export const getExpenses = createServerFn({ method: 'GET' })
  .inputValidator(
    z.object({
      token: z.string(),
      search: z.string().optional(),
      category: z.string().optional(),
      month: z.string().optional(), // YYYY-MM
    })
  )
  .handler(async ({ data }) => {
    const { userId } = await requireAuth(data.token);

    let query = db
      .select()
      .from(expenses)
      .where(eq(expenses.userId, userId))
      .$dynamic();

    if (data.search) {
      query = query.where(
        and(eq(expenses.userId, userId), ilike(expenses.description, `%${data.search}%`))
      ) as typeof query;
    }

    if (data.category && data.category !== 'All') {
      query = query.where(
        and(eq(expenses.userId, userId), eq(expenses.category, data.category))
      ) as typeof query;
    }

    if (data.month) {
      query = query.where(
        and(
          eq(expenses.userId, userId),
          sql`${expenses.date} LIKE ${data.month + '%'}`
        )
      ) as typeof query;
    }

    const rows = await query.orderBy(desc(expenses.date), desc(expenses.createdAt));
    return rows;
  });

export const createExpense = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      token: z.string(),
      description: z.string().min(1),
      amount: z.number().positive(),
      category: z.string(),
      date: z.string(),
      notes: z.string().optional(),
    })
  )
  .handler(async ({ data }) => {
    const { userId } = await requireAuth(data.token);
    const [row] = await db
      .insert(expenses)
      .values({
        userId,
        description: data.description,
        amount: data.amount,
        category: data.category,
        date: data.date,
        notes: data.notes || '',
      })
      .returning();
    return row;
  });

export const updateExpense = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      token: z.string(),
      id: z.number(),
      description: z.string().min(1),
      amount: z.number().positive(),
      category: z.string(),
      date: z.string(),
      notes: z.string().optional(),
    })
  )
  .handler(async ({ data }) => {
    const { userId } = await requireAuth(data.token);
    const [row] = await db
      .update(expenses)
      .set({
        description: data.description,
        amount: data.amount,
        category: data.category,
        date: data.date,
        notes: data.notes || '',
        updatedAt: new Date(),
      })
      .where(and(eq(expenses.id, data.id), eq(expenses.userId, userId)))
      .returning();
    if (!row) throw new Error('Expense not found');
    return row;
  });

export const deleteExpense = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: z.string(), id: z.number() }))
  .handler(async ({ data }) => {
    const { userId } = await requireAuth(data.token);
    await db
      .delete(expenses)
      .where(and(eq(expenses.id, data.id), eq(expenses.userId, userId)));
    return { success: true };
  });

export const getAnalytics = createServerFn({ method: 'GET' })
  .inputValidator(AuthInput)
  .handler(async ({ data }) => {
    const { userId } = await requireAuth(data.token);

    const allExpenses = await db
      .select()
      .from(expenses)
      .where(eq(expenses.userId, userId))
      .orderBy(desc(expenses.date));

    const total = allExpenses.reduce((s, e) => s + e.amount, 0);

    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthlyTotal = allExpenses
      .filter(e => e.date.startsWith(thisMonth))
      .reduce((s, e) => s + e.amount, 0);

    // Category breakdown
    const byCategory: Record<string, number> = {};
    for (const e of allExpenses) {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    }

    // Monthly breakdown (last 6 months)
    const monthlyBreakdown: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyBreakdown[key] = 0;
    }
    for (const e of allExpenses) {
      const key = e.date.substring(0, 7);
      if (key in monthlyBreakdown) {
        monthlyBreakdown[key] += e.amount;
      }
    }

    return { total, monthlyTotal, byCategory, monthlyBreakdown, count: allExpenses.length };
  });

export const classifyDescription = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ description: z.string() }))
  .handler(async ({ data }) => {
    return { category: detectCategory(data.description) };
  });

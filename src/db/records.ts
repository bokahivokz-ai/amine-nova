import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { orders, supportTickets, users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string | null) {
  try {
    const role = email === 'cowinbo@gmail.com' ? 'admin' : 'customer';
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
        role,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName ?? null,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export interface CreateSqlOrderInput {
  userId?: number | null;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deviceType: string;
  planId: string;
  planName: string;
  durationMonths: number;
  amountEur: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference: string;
  status: string;
  locale: string;
}

export async function createSqlOrder(input: CreateSqlOrderInput) {
  try {
    const [created] = await db
      .insert(orders)
      .values({
        userId: input.userId ?? null,
        orderNumber: input.orderNumber,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        deviceType: input.deviceType,
        planId: input.planId,
        planName: input.planName,
        durationMonths: input.durationMonths,
        amountEur: input.amountEur,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentStatus,
        paymentReference: input.paymentReference,
        status: input.status,
        locale: input.locale,
      })
      .onConflictDoNothing({ target: orders.orderNumber })
      .returning();
    return created ?? null;
  } catch (error) {
    console.error('Database order insert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getOrdersForFirebaseUid(uid: string) {
  try {
    return await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        planName: orders.planName,
        amountEur: orders.amountEur,
        paymentStatus: orders.paymentStatus,
        paymentReference: orders.paymentReference,
        status: orders.status,
        deviceType: orders.deviceType,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(orders.createdAt))
      .limit(20);
  } catch (error) {
    console.error('Database user orders query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listAllSqlOrders(limitCount = 100) {
  try {
    return await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(limitCount);
  } catch (error) {
    console.error('Database admin orders query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateSqlOrderStatus(
  orderNumber: string,
  updates: { status?: string; paymentStatus?: string },
) {
  try {
    const patch: { status?: string; paymentStatus?: string; updatedAt: Date } = {
      updatedAt: new Date(),
    };
    if (updates.status) patch.status = updates.status;
    if (updates.paymentStatus) patch.paymentStatus = updates.paymentStatus;

    const [updated] = await db
      .update(orders)
      .set(patch)
      .where(eq(orders.orderNumber, orderNumber))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database order update failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export interface CreateSqlTicketInput {
  userId?: number | null;
  ticketRef: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function createSqlTicket(input: CreateSqlTicketInput) {
  try {
    const [created] = await db
      .insert(supportTickets)
      .values({
        userId: input.userId ?? null,
        ticketRef: input.ticketRef,
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
        status: 'open',
      })
      .onConflictDoNothing({ target: supportTickets.ticketRef })
      .returning();
    return created ?? null;
  } catch (error) {
    console.error('Database ticket insert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getTicketsForFirebaseUid(uid: string) {
  try {
    return await db
      .select({
        id: supportTickets.id,
        ticketRef: supportTickets.ticketRef,
        subject: supportTickets.subject,
        message: supportTickets.message,
        status: supportTickets.status,
        adminReply: supportTickets.adminReply,
        createdAt: supportTickets.createdAt,
      })
      .from(supportTickets)
      .innerJoin(users, eq(supportTickets.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(supportTickets.createdAt))
      .limit(20);
  } catch (error) {
    console.error('Database user tickets query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listAllSqlTickets(limitCount = 100) {
  try {
    return await db
      .select()
      .from(supportTickets)
      .orderBy(desc(supportTickets.createdAt))
      .limit(limitCount);
  } catch (error) {
    console.error('Database admin tickets query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateSqlTicket(
  ticketRef: string,
  status: string,
  adminReply?: string,
) {
  try {
    const [updated] = await db
      .update(supportTickets)
      .set({
        status,
        adminReply: adminReply ?? null,
        updatedAt: new Date(),
      })
      .where(eq(supportTickets.ticketRef, ticketRef))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database ticket update failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

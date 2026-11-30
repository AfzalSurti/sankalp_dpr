import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'production' ? ['warn', 'error'] : ['warn', 'error'],
});

export async function audit({ userId = null, action, entity = '', entityId = '', detail = null, ip = '' }) {
  try {
    await prisma.auditLog.create({ data: { userId, action, entity, entityId, detail, ip } });
  } catch {
    // the audit trail must never take a request down with it
  }
}

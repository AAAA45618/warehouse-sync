import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;

/**
 * 初始化同步服务，注入 Socket.IO 实例
 */
export function initSyncService(socketIO: SocketIOServer): void {
  io = socketIO;
}

/**
 * 获取 Socket.IO 实例
 */
function getIO(): SocketIOServer {
  if (!io) {
    throw new Error('SyncService not initialized. Call initSyncService first.');
  }
  return io;
}

/**
 * 广播新装备创建
 */
export function broadcastEquipmentCreated(equipment: any): void {
  try {
    getIO().to('warehouse').emit('equipment:created', equipment);
  } catch (err) {
    console.error('[SyncService] broadcastEquipmentCreated error:', err);
  }
}

/**
 * 广播装备更新
 */
export function broadcastEquipmentUpdated(equipment: any): void {
  try {
    getIO().to('warehouse').emit('equipment:updated', equipment);
  } catch (err) {
    console.error('[SyncService] broadcastEquipmentUpdated error:', err);
  }
}

/**
 * 广播装备删除
 */
export function broadcastEquipmentDeleted(id: string): void {
  try {
    getIO().to('warehouse').emit('equipment:deleted', { id });
  } catch (err) {
    console.error('[SyncService] broadcastEquipmentDeleted error:', err);
  }
}

/**
 * 广播新操作记录
 */
export function broadcastRecordCreated(record: any): void {
  try {
    getIO().to('warehouse').emit('record:created', record);
  } catch (err) {
    console.error('[SyncService] broadcastRecordCreated error:', err);
  }
}

/**
 * 广播系统设置更新
 */
export function broadcastSettingsUpdated(settings: any): void {
  try {
    getIO().to('warehouse').emit('settings:updated', settings);
  } catch (err) {
    console.error('[SyncService] broadcastSettingsUpdated error:', err);
  }
}

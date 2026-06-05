import { Server as SocketIOServer, Socket } from 'socket.io';
import { Equipment } from '../models/Equipment.js';
import { Record } from '../models/Record.js';
import { Settings } from '../models/Settings.js';

/**
 * 注册 Socket 事件处理器
 */
export function registerHandlers(io: SocketIOServer, socket: Socket): void {
  /**
   * join:warehouse — 加入仓库房间
   */
  socket.on('join:warehouse', (_data: { warehouseId?: string }) => {
    socket.join('warehouse');
    console.log(`[Socket] ${socket.id} 加入仓库房间`);
  });

  /**
   * sync:request — 请求同步数据
   */
  socket.on('sync:request', async (data: { lastSyncTimestamp?: string }) => {
    try {
      if (!data.lastSyncTimestamp) {
        // 无 timestamp → 发送全量数据
        const [equipment, records, settings] = await Promise.all([
          Equipment.find({}).lean(),
          Record.find({}).lean(),
          Settings.findOne({ key: 'warehouse_config' }).lean(),
        ]);

        socket.emit('sync:full', {
          equipment,
          records,
          settings,
        });
      } else {
        // 有 timestamp → 发送增量数据
        const lastSyncDate = new Date(data.lastSyncTimestamp);

        const [updatedEquipments, newRecords, settings] = await Promise.all([
          Equipment.find({ updatedAt: { $gt: lastSyncDate } }).lean(),
          Record.find({ createdAt: { $gt: lastSyncDate } }).lean(),
          Settings.findOne({ key: 'warehouse_config' }).lean(),
        ]);

        // 分类装备为新建和更新
        const createdEquipments: any[] = [];
        const updatedEquipList: any[] = [];

        for (const eq of updatedEquipments) {
          if (new Date(eq.createdAt!) > lastSyncDate) {
            createdEquipments.push(eq);
          } else {
            updatedEquipList.push(eq);
          }
        }

        socket.emit('sync:incremental', {
          equipment: {
            created: createdEquipments,
            updated: updatedEquipList,
            deleted: [],
          },
          records: {
            created: newRecords,
            deleted: [],
          },
          settings: settings || undefined,
        });
      }
    } catch (err) {
      console.error('[Socket] sync:request error:', err);
      socket.emit('error', { message: '同步数据失败' });
    }
  });
}

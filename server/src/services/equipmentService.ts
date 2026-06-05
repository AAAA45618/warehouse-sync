import { Equipment, IEquipmentDocument } from '../models/Equipment.js';
import { Record, IRecordDocument } from '../models/Record.js';
import { broadcastEquipmentCreated, broadcastEquipmentUpdated, broadcastEquipmentDeleted, broadcastRecordCreated } from './syncService.js';

/**
 * 获取装备列表（分页+筛选）
 */
export async function listEquipments(
  page: number = 1,
  pageSize: number = 20,
  category?: string,
  status?: string,
  keyword?: string
): Promise<{ list: IEquipmentDocument[]; total: number; page: number; pageSize: number }> {
  const filter: any = {};

  if (category) {
    filter.category = category;
  }
  if (status) {
    filter.status = status;
  }
  if (keyword) {
    filter.$or = [
      { name: { $regex: keyword, $options: 'i' } },
      { code: { $regex: keyword, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * pageSize;
  const [list, total] = await Promise.all([
    Equipment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Equipment.countDocuments(filter),
  ]);

  return { list, total, page, pageSize };
}

/**
 * 获取装备详情
 */
export async function getEquipment(id: string): Promise<IEquipmentDocument> {
  const equipment = await Equipment.findById(id);
  if (!equipment) {
    throw Object.assign(new Error('装备不存在'), { statusCode: 404, code: 40401 });
  }
  return equipment;
}

/**
 * 创建装备（同时创建入库记录，通过syncService广播）
 */
export async function createEquipment(data: any, userId: string): Promise<IEquipmentDocument> {
  const equipment = await Equipment.create({
    ...data,
    createdBy: userId,
  });

  // 创建入库记录
  const record = await Record.create({
    type: 'in',
    equipmentId: equipment._id,
    equipmentName: equipment.name,
    quantity: equipment.stock,
    operator: equipment.inOperator || '',
    operatorId: userId,
    reason: '新装备入库',
    remark: '',
    imageUrl: '',
    timestamp: new Date(),
  });

  // 广播
  broadcastEquipmentCreated(equipment);
  broadcastRecordCreated(record);

  return equipment;
}

/**
 * 更新装备
 */
export async function updateEquipment(id: string, data: any): Promise<IEquipmentDocument> {
  // 移除不应由客户端修改的字段
  const updateData = { ...data };
  delete updateData._id;
  delete updateData.createdBy;
  delete updateData.createdAt;
  delete updateData.updatedAt; // updatedAt以服务器时间为准

  const equipment = await Equipment.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!equipment) {
    throw Object.assign(new Error('装备不存在'), { statusCode: 404, code: 40401 });
  }

  broadcastEquipmentUpdated(equipment);

  return equipment;
}

/**
 * 删除装备
 */
export async function deleteEquipment(id: string): Promise<{ deleted: boolean }> {
  const equipment = await Equipment.findByIdAndDelete(id);
  if (!equipment) {
    throw Object.assign(new Error('装备不存在'), { statusCode: 404, code: 40401 });
  }

  broadcastEquipmentDeleted(id);

  return { deleted: true };
}

/**
 * 批量入库
 */
export async function batchInbound(
  items: any[],
  userId: string
): Promise<{ equipments: IEquipmentDocument[]; records: IRecordDocument[] }> {
  const equipments: IEquipmentDocument[] = [];
  const records: IRecordDocument[] = [];

  for (const item of items) {
    const equipment = await Equipment.create({
      code: item.code || '',
      name: item.name,
      brand: item.brand || '',
      category: item.category || '',
      location: item.location || '',
      stock: item.quantity || 0,
      minStock: 0,
      status: '正常',
      inOperator: item.operator || '',
      createdBy: userId,
    });

    const record = await Record.create({
      type: 'batch_in',
      equipmentId: equipment._id,
      equipmentName: equipment.name,
      quantity: item.quantity || 0,
      operator: item.operator || '',
      operatorId: userId,
      reason: '批量入库',
      remark: '',
      imageUrl: '',
      timestamp: new Date(),
    });

    equipments.push(equipment);
    records.push(record);

    broadcastEquipmentCreated(equipment);
    broadcastRecordCreated(record);
  }

  return { equipments, records };
}

/**
 * 批量出库
 */
export async function batchOutbound(
  items: any[],
  userId: string
): Promise<{ records: IRecordDocument[] }> {
  const records: IRecordDocument[] = [];

  for (const item of items) {
    const equipment = await Equipment.findById(item.equipmentId);
    if (!equipment) {
      throw Object.assign(new Error(`装备 ${item.equipmentId} 不存在`), { statusCode: 404, code: 40401 });
    }

    // 扣减库存
    equipment.stock = Math.max(0, equipment.stock - (item.quantity || 0));
    await equipment.save();

    const record = await Record.create({
      type: 'batch_out',
      equipmentId: equipment._id,
      equipmentName: equipment.name,
      quantity: item.quantity || 0,
      operator: item.operator || '',
      operatorId: userId,
      reason: item.reason || '批量出库',
      remark: '',
      imageUrl: '',
      timestamp: new Date(),
    });

    records.push(record);

    broadcastEquipmentUpdated(equipment);
    broadcastRecordCreated(record);
  }

  return { records };
}

/**
 * 出库操作
 */
export async function outboundEquipment(
  id: string,
  data: { quantity: number; operator: string; reason: string; remark?: string; image?: string },
  userId: string
): Promise<IRecordDocument> {
  const equipment = await Equipment.findById(id);
  if (!equipment) {
    throw Object.assign(new Error('装备不存在'), { statusCode: 404, code: 40401 });
  }

  // 扣减库存
  equipment.stock = Math.max(0, equipment.stock - data.quantity);
  await equipment.save();

  const record = await Record.create({
    type: 'out',
    equipmentId: equipment._id,
    equipmentName: equipment.name,
    quantity: data.quantity,
    operator: data.operator,
    operatorId: userId,
    reason: data.reason || '出库',
    remark: data.remark || '',
    imageUrl: data.image || '',
    timestamp: new Date(),
  });

  broadcastEquipmentUpdated(equipment);
  broadcastRecordCreated(record);

  return record;
}

/**
 * 报损操作
 */
export async function damageEquipment(
  id: string,
  data: { quantity: number; operator: string; reason: string; remark?: string; image?: string },
  userId: string
): Promise<IRecordDocument> {
  const equipment = await Equipment.findById(id);
  if (!equipment) {
    throw Object.assign(new Error('装备不存在'), { statusCode: 404, code: 40401 });
  }

  // 扣减库存
  equipment.stock = Math.max(0, equipment.stock - data.quantity);
  if (equipment.stock <= 0) {
    equipment.status = '报损';
  }
  await equipment.save();

  const record = await Record.create({
    type: 'damage',
    equipmentId: equipment._id,
    equipmentName: equipment.name,
    quantity: data.quantity,
    operator: data.operator,
    operatorId: userId,
    reason: data.reason || '报损',
    remark: data.remark || '',
    imageUrl: data.image || '',
    timestamp: new Date(),
  });

  broadcastEquipmentUpdated(equipment);
  broadcastRecordCreated(record);

  return record;
}

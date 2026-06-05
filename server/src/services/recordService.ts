import { Record, IRecordDocument } from '../models/Record.js';

/**
 * 获取操作记录列表（分页+筛选）
 */
export async function listRecords(
  page: number = 1,
  pageSize: number = 20,
  type?: string,
  equipmentId?: string
): Promise<{ list: IRecordDocument[]; total: number }> {
  const filter: any = {};

  if (type) {
    filter.type = type;
  }
  if (equipmentId) {
    filter.equipmentId = equipmentId;
  }

  const skip = (page - 1) * pageSize;
  const [list, total] = await Promise.all([
    Record.find(filter).sort({ timestamp: -1 }).skip(skip).limit(pageSize),
    Record.countDocuments(filter),
  ]);

  return { list, total };
}

/**
 * 创建操作记录
 */
export async function createRecord(data: any, userId: string): Promise<IRecordDocument> {
  const record = await Record.create({
    ...data,
    operatorId: userId,
    timestamp: new Date(),
  });

  return record;
}

/**
 * 清空所有记录
 */
export async function clearAllRecords(): Promise<{ deleted: boolean }> {
  await Record.deleteMany({});
  return { deleted: true };
}

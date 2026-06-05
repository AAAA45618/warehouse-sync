import { Equipment } from '../models/Equipment.js';
import { Record } from '../models/Record.js';
import { Settings } from '../models/Settings.js';

/**
 * 导出所有数据
 */
export async function exportData(): Promise<{
  equipment: any[];
  records: any[];
  settings: any | null;
  exportedAt: string;
}> {
  const [equipment, records, settings] = await Promise.all([
    Equipment.find({}).lean(),
    Record.find({}).lean(),
    Settings.findOne({ key: 'warehouse_config' }).lean(),
  ]);

  return {
    equipment,
    records,
    settings,
    exportedAt: new Date().toISOString(),
  };
}

/**
 * 导入数据
 */
export async function importData(
  equipmentData: any[] = [],
  recordsData: any[] = [],
  settingsData?: any
): Promise<{ imported: { equipments: number; records: number } }> {
  let equipmentsImported = 0;
  let recordsImported = 0;

  // 清空现有数据
  await Equipment.deleteMany({});
  await Record.deleteMany({});

  // 导入装备
  if (equipmentData && equipmentData.length > 0) {
    const cleanEquipment = equipmentData.map((item: any) => {
      const { _id, ...rest } = item;
      return rest;
    });
    const result = await Equipment.insertMany(cleanEquipment, { ordered: false });
    equipmentsImported = result.length;
  }

  // 导入记录
  if (recordsData && recordsData.length > 0) {
    const cleanRecords = recordsData.map((item: any) => {
      const { _id, ...rest } = item;
      return rest;
    });
    const result = await Record.insertMany(cleanRecords, { ordered: false });
    recordsImported = result.length;
  }

  // 导入设置
  if (settingsData) {
    await Settings.findOneAndUpdate(
      { key: 'warehouse_config' },
      { $set: { ...settingsData, key: 'warehouse_config' } },
      { upsert: true, new: true }
    );
  }

  return {
    imported: {
      equipments: equipmentsImported,
      records: recordsImported,
    },
  };
}

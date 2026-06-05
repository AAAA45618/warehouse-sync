/**
 * 本地存储服务层 — 离线模式
 * 所有数据操作使用 localStorage，无需后端服务器
 */
import { Equipment, OperationRecord, Settings } from '../types';
import { v4 } from '../hooks/uuid';

// ========== Storage Keys ==========
const KEYS = {
  EQUIPMENT: 'wh_equipment',
  RECORDS: 'wh_records',
  SETTINGS: 'wh_settings',
} as const;

// ========== 默认设置 ==========
export const DEFAULT_SETTINGS: Settings = {
  warehouseName: '蓟州蓝天救援队仓库',
  adminName: '',
  alertThreshold: 5,
  categories: '水域救援,绳索技术,医疗急救,通讯设备,照明设备,防护装备,其他装备',
};

// ========== 通用读写 ==========
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ========== Equipment ==========

export function listEquipment(): Equipment[] {
  return load<Equipment[]>(KEYS.EQUIPMENT, []);
}

export function getEquipment(id: string): Equipment | undefined {
  return listEquipment().find(e => e.id === id);
}

export function createEquipment(data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>): Equipment {
  const list = listEquipment();
  const item: Equipment = {
    ...data,
    id: v4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  list.unshift(item);
  save(KEYS.EQUIPMENT, list);
  return item;
}

export function updateEquipment(id: string, updates: Partial<Equipment>): Equipment | null {
  const list = listEquipment();
  const idx = list.findIndex(e => e.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
  save(KEYS.EQUIPMENT, list);
  return list[idx];
}

export function deleteEquipment(id: string): boolean {
  const list = listEquipment();
  const filtered = list.filter(e => e.id !== id);
  if (filtered.length === list.length) return false;
  save(KEYS.EQUIPMENT, filtered);
  return true;
}

export function outboundEquipment(id: string, data: {
  quantity: number; operator: string; reason: string; remark: string; imageUrl: string;
}): { equipment: Equipment | null; record: OperationRecord } {
  const list = listEquipment();
  const idx = list.findIndex(e => e.id === id);
  if (idx === -1) {
    // 装备不存在，仍创建记录
    const record = createRecord({
      type: 'out',
      equipmentId: id,
      equipmentName: '',
      quantity: data.quantity,
      operator: data.operator,
      reason: data.reason,
      remark: data.remark,
      imageUrl: data.imageUrl,
    });
    return { equipment: null, record };
  }

  list[idx].stock = Math.max(0, list[idx].stock - data.quantity);
  list[idx].updatedAt = new Date().toISOString();
  save(KEYS.EQUIPMENT, list);

  const record = createRecord({
    type: 'out',
    equipmentId: id,
    equipmentName: list[idx].name,
    quantity: data.quantity,
    operator: data.operator,
    reason: data.reason,
    remark: data.remark,
    imageUrl: data.imageUrl,
  });

  return { equipment: list[idx], record };
}

export function damageEquipment(id: string, data: {
  quantity: number; reason: string; remark: string; operator: string; imageUrl: string;
}): { equipment: Equipment | null; record: OperationRecord } {
  const list = listEquipment();
  const idx = list.findIndex(e => e.id === id);
  if (idx === -1) {
    const record = createRecord({
      type: 'damage',
      equipmentId: id,
      equipmentName: '',
      quantity: data.quantity,
      operator: data.operator,
      reason: data.reason,
      remark: data.remark,
      imageUrl: data.imageUrl,
    });
    return { equipment: null, record };
  }

  list[idx].stock = Math.max(0, list[idx].stock - data.quantity);
  list[idx].updatedAt = new Date().toISOString();
  save(KEYS.EQUIPMENT, list);

  const record = createRecord({
    type: 'damage',
    equipmentId: id,
    equipmentName: list[idx].name,
    quantity: data.quantity,
    operator: data.operator,
    reason: data.reason,
    remark: data.remark,
    imageUrl: data.imageUrl,
  });

  return { equipment: list[idx], record };
}

export function batchInboundEquipment(items: Array<{
  name: string; code: string; brand: string; category: string;
  quantity: number; location: string; operator: string;
}>): Equipment[] {
  const list = listEquipment();
  const created: Equipment[] = [];

  for (const item of items) {
    const eq: Equipment = {
      id: v4(),
      code: item.code || '',
      name: item.name || '',
      brand: item.brand || '',
      category: item.category || '',
      location: item.location || '',
      stock: item.quantity || 0,
      minStock: 0,
      status: '正常',
      weight: 0,
      volume: 0,
      packaging: '',
      inDate: new Date().toISOString().slice(0, 10),
      inOperator: item.operator || '',
      remark: '',
      imageUrl: '',
      expiryDate: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(eq);
    created.push(eq);

    createRecord({
      type: 'batch_in',
      equipmentId: eq.id,
      equipmentName: eq.name,
      quantity: eq.stock,
      operator: item.operator || '',
      reason: '批量入库',
      remark: '',
      imageUrl: '',
    });
  }

  save(KEYS.EQUIPMENT, list);
  return created;
}

export function batchOutboundEquipment(items: Array<{
  equipmentId: string; quantity: number; operator: string; reason: string;
}>): Equipment[] {
  const list = listEquipment();
  const updated: Equipment[] = [];

  for (const item of items) {
    const idx = list.findIndex(e => e.id === item.equipmentId);
    if (idx === -1) continue;

    list[idx].stock = Math.max(0, list[idx].stock - item.quantity);
    list[idx].updatedAt = new Date().toISOString();
    updated.push(list[idx]);

    createRecord({
      type: 'batch_out',
      equipmentId: item.equipmentId,
      equipmentName: list[idx].name,
      quantity: item.quantity,
      operator: item.operator || '',
      reason: item.reason || '',
      remark: '',
      imageUrl: '',
    });
  }

  save(KEYS.EQUIPMENT, list);
  return updated;
}

// ========== Records ==========

export function listRecords(): OperationRecord[] {
  return load<OperationRecord[]>(KEYS.RECORDS, []);
}

export function createRecord(data: Omit<OperationRecord, 'id' | 'timestamp'>): OperationRecord {
  const list = listRecords();
  const item: OperationRecord = {
    ...data,
    id: v4(),
    timestamp: new Date().toISOString(),
  };
  list.unshift(item);
  save(KEYS.RECORDS, list);
  return item;
}

export function clearRecords(): void {
  save(KEYS.RECORDS, []);
}

// ========== Settings ==========

export function getSettings(): Settings {
  return load<Settings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function updateSettings(data: Partial<Settings>): Settings {
  const current = getSettings();
  const updated = { ...current, ...data };
  save(KEYS.SETTINGS, updated);
  return updated;
}

// ========== Data Import/Export ==========

export function exportAllData(): {
  equipment: Equipment[];
  records: OperationRecord[];
  settings: Settings;
  exportedAt: string;
} {
  return {
    equipment: listEquipment(),
    records: listRecords(),
    settings: getSettings(),
    exportedAt: new Date().toISOString(),
  };
}

export function importAllData(data: {
  equipment?: Equipment[];
  records?: OperationRecord[];
  settings?: Settings;
}): { equipmentCount: number; recordCount: number } {
  if (data.equipment) {
    save(KEYS.EQUIPMENT, data.equipment);
  }
  if (data.records) {
    save(KEYS.RECORDS, data.records);
  }
  if (data.settings) {
    save(KEYS.SETTINGS, data.settings);
  }
  return {
    equipmentCount: (data.equipment || []).length,
    recordCount: (data.records || []).length,
  };
}

export function clearAllData(): void {
  save(KEYS.EQUIPMENT, []);
  save(KEYS.RECORDS, []);
  save(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

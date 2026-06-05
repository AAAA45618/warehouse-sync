import { useState, useCallback, useEffect, useRef } from 'react';
import { Equipment, OperationRecord, Settings, User } from '../types';
import * as ls from '../services/localStorage';

const DEFAULT_SETTINGS: Settings = ls.DEFAULT_SETTINGS;

/** 全局仓库数据管理Hook — 纯离线模式，数据存储在 localStorage */
export function useStore(isAuthenticated: boolean, _user: User | null) {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [records, setRecords] = useState<OperationRecord[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const isMountedRef = useRef(true);

  // 初始化：从 localStorage 加载数据
  useEffect(() => {
    if (!isAuthenticated) {
      setEquipment([]);
      setRecords([]);
      setSettings(DEFAULT_SETTINGS);
      setInitialLoaded(false);
      return;
    }

    const eqData = ls.listEquipment();
    const recData = ls.listRecords();
    const setData = ls.getSettings();

    if (!isMountedRef.current) return;

    setEquipment(eqData);
    setRecords(recData);
    setSettings(setData);
    setInitialLoaded(true);
  }, [isAuthenticated]);

  // 清理
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // ========== 装备操作 ==========

  /** 添加装备（入库登记） */
  const addEquipment = useCallback(async (eq: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newEq = ls.createEquipment(eq);
    setEquipment(prev => [newEq, ...prev]);
    // 同步刷新记录（因为 createEquipment 可能创建了入库记录）
    setRecords(ls.listRecords());
    return newEq;
  }, []);

  /** 更新装备 */
  const updateEquipment = useCallback(async (id: string, updates: Partial<Equipment>) => {
    const updated = ls.updateEquipment(id, updates);
    if (updated) {
      setEquipment(prev => prev.map(e => e.id === id ? updated : e));
    }
  }, []);

  /** 删除装备 */
  const deleteEquipment = useCallback(async (id: string) => {
    ls.deleteEquipment(id);
    setEquipment(prev => prev.filter(e => e.id !== id));
  }, []);

  /** 出库操作 */
  const outbound = useCallback(async (
    equipmentId: string,
    quantity: number,
    operator: string,
    reason: string,
    remark: string,
    imageUrl: string
  ) => {
    const result = ls.outboundEquipment(equipmentId, { quantity, operator, reason, remark, imageUrl });
    if (result.equipment) {
      setEquipment(prev => prev.map(e => e.id === equipmentId ? result.equipment! : e));
    }
    setRecords(ls.listRecords());
  }, []);

  /** 报损操作 */
  const damage = useCallback(async (
    equipmentId: string,
    quantity: number,
    reason: string,
    remark: string,
    operator: string,
    imageUrl: string
  ) => {
    const result = ls.damageEquipment(equipmentId, { quantity, reason, remark, operator, imageUrl });
    if (result.equipment) {
      setEquipment(prev => prev.map(e => e.id === equipmentId ? result.equipment! : e));
    }
    setRecords(ls.listRecords());
  }, []);

  /** 批量入库 */
  const batchInbound = useCallback(async (
    rows: Array<{
      name: string; code: string; brand: string; category: string;
      quantity: number; location: string; operator: string;
    }>
  ) => {
    const newEquipments = ls.batchInboundEquipment(rows);
    setEquipment(prev => [...newEquipments, ...prev]);
    setRecords(ls.listRecords());
  }, []);

  /** 批量出库 */
  const batchOutbound = useCallback(async (
    rows: Array<{ equipmentId: string; quantity: number; operator: string; reason: string }>
  ) => {
    ls.batchOutboundEquipment(rows);
    setEquipment(ls.listEquipment());
    setRecords(ls.listRecords());
  }, []);

  /** 更新设置 */
  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    const result = ls.updateSettings(updates);
    setSettings(result);
  }, []);

  /** 清空所有记录 */
  const clearRecords = useCallback(async () => {
    ls.clearRecords();
    setRecords([]);
  }, []);

  /** 清空所有数据 */
  const clearAllData = useCallback(async () => {
    ls.clearAllData();
    setEquipment([]);
    setRecords([]);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  /** 导入恢复数据（直接写入 localStorage） */
  const importData = useCallback(async (data: { equipment: Equipment[]; records: OperationRecord[]; settings: Settings }) => {
    ls.importAllData(data);
    setEquipment(ls.listEquipment());
    setRecords(ls.listRecords());
    setSettings(ls.getSettings());
  }, []);

  /** 导出全部数据（直接从 localStorage 读取） */
  const exportData = useCallback(() => {
    return ls.exportAllData();
  }, []);

  return {
    equipment,
    records,
    settings,
    initialLoaded,
    addEquipment,
    updateEquipment,
    deleteEquipment,
    outbound,
    damage,
    batchInbound,
    batchOutbound,
    updateSettings,
    clearRecords,
    clearAllData,
    importData,
    exportData,
  };
}

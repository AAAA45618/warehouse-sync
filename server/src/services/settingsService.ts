import { Settings, ISettingsDocument } from '../models/Settings.js';
import { broadcastSettingsUpdated } from './syncService.js';

/**
 * 获取系统设置（单文档，key='warehouse_config'）
 */
export async function getSettings(): Promise<ISettingsDocument> {
  let settings = await Settings.findOne({ key: 'warehouse_config' });
  if (!settings) {
    // 如果不存在则创建默认设置
    settings = await Settings.create({ key: 'warehouse_config' });
  }
  return settings;
}

/**
 * 更新系统设置
 */
export async function updateSettings(data: any, userId: string): Promise<ISettingsDocument> {
  let settings = await Settings.findOne({ key: 'warehouse_config' });

  if (!settings) {
    settings = await Settings.create({
      key: 'warehouse_config',
      ...data,
      updatedBy: userId,
    });
  } else {
    // 只更新提供的字段
    if (data.warehouseName !== undefined) settings.warehouseName = data.warehouseName;
    if (data.adminName !== undefined) settings.adminName = data.adminName;
    if (data.alertThreshold !== undefined) settings.alertThreshold = data.alertThreshold;
    if (data.categories !== undefined) settings.categories = data.categories;
    settings.updatedBy = userId as any;
    await settings.save();
  }

  broadcastSettingsUpdated(settings);

  return settings;
}

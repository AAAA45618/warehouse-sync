/** 用户数据模型 */
export interface User {
  _id: string;
  phone: string;
  name: string;
  role: string;
  avatar?: string;
}

/** 装备数据模型 */
export interface Equipment {
  id: string;
  code: string;           // 装备编号
  name: string;           // 装备名称
  brand: string;          // 品牌型号
  category: string;       // 装备类别
  location: string;       // 存放位置
  stock: number;          // 当前库存
  minStock: number;       // 最低库存预警
  status: string;         // 状态
  weight: number;         // 重量KG
  volume: number;         // 体积
  packaging: string;      // 包装方式
  inDate: string;         // 入库日期
  inOperator: string;     // 入库人
  remark: string;         // 备注
  imageUrl: string;       // 图片URL
  expiryDate: string;     // 过期日期
  createdAt: string;
  updatedAt: string;
}

/** 操作记录 */
export interface OperationRecord {
  id: string;
  type: 'in' | 'out' | 'damage' | 'batch_in' | 'batch_out';
  equipmentId: string;
  equipmentName: string;
  quantity: number;
  operator: string;
  reason: string;
  remark: string;
  imageUrl: string;
  timestamp: string;
}

/** 系统设置 */
export interface Settings {
  warehouseName: string;
  adminName: string;
  alertThreshold: number;
  categories: string; // 逗号分隔
}

/** 批量入库行数据 */
export interface BatchInboundRow {
  id: string;
  name: string;
  category: string;
  quantity: number;
  location: string;
  code: string;
  brand: string;
}

/** 批量出库行数据 */
export interface BatchOutboundRow {
  equipmentId: string;
  equipmentName: string;
  equipmentCode: string;
  quantity: number;
  operator: string;
  reason: string;
}

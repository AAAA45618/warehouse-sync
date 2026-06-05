import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISettingsDocument extends Document {
  key: string;
  warehouseName: string;
  adminName: string;
  alertThreshold: number;
  categories: string;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettingsDocument>(
  {
    key: {
      type: String,
      unique: true,
      default: 'warehouse_config',
    },
    warehouseName: {
      type: String,
      default: '蓟州蓝天救援队仓库',
    },
    adminName: {
      type: String,
      default: '',
    },
    alertThreshold: {
      type: Number,
      default: 5,
    },
    categories: {
      type: String,
      default: '水域救援,绳索技术,山野搜救,医疗急救,通讯设备,后勤保障,个人防护,交通车辆',
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

export const Settings = mongoose.model<ISettingsDocument>('Settings', SettingsSchema);

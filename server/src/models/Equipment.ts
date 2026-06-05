import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IEquipmentDocument extends Document {
  code: string;
  name: string;
  brand: string;
  category: string;
  location: string;
  stock: number;
  minStock: number;
  status: string;
  weight: number;
  volume: number;
  packaging: string;
  inDate: string;
  inOperator: string;
  remark: string;
  imageUrl: string;
  expiryDate: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EquipmentSchema = new Schema<IEquipmentDocument>(
  {
    code: {
      type: String,
      index: true,
    },
    name: {
      type: String,
      index: true,
    },
    brand: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      index: true,
      default: '',
    },
    location: {
      type: String,
      default: '',
    },
    stock: {
      type: Number,
      default: 0,
    },
    minStock: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      index: true,
      default: '正常',
    },
    weight: {
      type: Number,
      default: 0,
    },
    volume: {
      type: Number,
      default: 0,
    },
    packaging: {
      type: String,
      default: '',
    },
    inDate: {
      type: String,
      default: '',
    },
    inOperator: {
      type: String,
      default: '',
    },
    remark: {
      type: String,
      default: '',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    expiryDate: {
      type: String,
      default: '',
    },
    createdBy: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// 全文搜索索引
EquipmentSchema.index({ name: 'text', code: 'text' });

export const Equipment = mongoose.model<IEquipmentDocument>('Equipment', EquipmentSchema);

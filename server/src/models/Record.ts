import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IRecordDocument extends Document {
  type: 'in' | 'out' | 'damage' | 'batch_in' | 'batch_out';
  equipmentId: Types.ObjectId;
  equipmentName: string;
  quantity: number;
  operator: string;
  operatorId?: Types.ObjectId;
  reason: string;
  remark: string;
  imageUrl: string;
  timestamp: Date;
  createdAt: Date;
}

const RecordSchema = new Schema<IRecordDocument>(
  {
    type: {
      type: String,
      enum: ['in', 'out', 'damage', 'batch_in', 'batch_out'],
      required: true,
      index: true,
    },
    equipmentId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    equipmentName: {
      type: String,
      default: '',
    },
    quantity: {
      type: Number,
      default: 0,
    },
    operator: {
      type: String,
      default: '',
    },
    operatorId: {
      type: String,
      default: '',
    },
    reason: {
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
    timestamp: {
      type: Date,
      default: Date.now,
      index: -1,
    },
  },
  {
    timestamps: true,
  }
);

RecordSchema.index({ createdAt: 1 });

export const Record = mongoose.model<IRecordDocument>('Record', RecordSchema);

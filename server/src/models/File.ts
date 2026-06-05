import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IFileDocument extends Document {
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
}

const FileSchema = new Schema<IFileDocument>(
  {
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

FileSchema.index({ uploadedBy: 1 });
FileSchema.index({ createdAt: -1 });

export const FileModel = mongoose.model<IFileDocument>('File', FileSchema);

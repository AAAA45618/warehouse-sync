import mongoose, { Schema, Document } from 'mongoose';

export interface IUserDocument extends Document {
  phone: string;
  password: string;
  name: string;
  role: 'admin' | 'member';
  wechatOpenId?: string;
  wechatUnionId?: string;
  avatar?: string;
  refreshToken?: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    phone: {
      type: String,
      required: [true, '手机号不能为空'],
      unique: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, '密码不能为空'],
    },
    name: {
      type: String,
      required: [true, '姓名不能为空'],
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member',
    },
    wechatOpenId: {
      type: String,
      sparse: true,
      index: true,
    },
    wechatUnionId: {
      type: String,
    },
    avatar: {
      type: String,
    },
    refreshToken: {
      type: String,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model<IUserDocument>('User', UserSchema);

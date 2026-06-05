import bcrypt from 'bcryptjs';
import { User, IUserDocument } from '../models/User.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';

export interface AuthResult {
  user: Partial<IUserDocument>;
  accessToken: string;
  refreshToken: string;
}

/**
 * 用户注册
 */
export async function register(phone: string, password: string, name: string): Promise<AuthResult> {
  // 检查手机号是否已注册
  const existingUser = await User.findOne({ phone });
  if (existingUser) {
    throw Object.assign(new Error('该手机号已注册'), { statusCode: 409, code: 40901 });
  }

  // 加密密码
  const hashedPassword = await bcrypt.hash(password, 10);

  // 创建用户
  const user = await User.create({
    phone,
    password: hashedPassword,
    name,
    role: 'member',
  });

  // 生成 Token
  const accessToken = generateAccessToken(user._id.toString(), user.role);
  const refreshToken = generateRefreshToken(user._id.toString());

  // 保存 refreshToken 和登录时间
  user.refreshToken = refreshToken;
  user.lastLoginAt = new Date();
  await user.save();

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

/**
 * 用户登录
 */
export async function login(phone: string, password: string): Promise<AuthResult> {
  // 查找用户
  const user = await User.findOne({ phone });
  if (!user) {
    throw Object.assign(new Error('手机号或密码错误'), { statusCode: 401 });
  }

  // 验证密码
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw Object.assign(new Error('手机号或密码错误'), { statusCode: 401 });
  }

  // 生成 Token
  const accessToken = generateAccessToken(user._id.toString(), user.role);
  const refreshToken = generateRefreshToken(user._id.toString());

  // 更新 refreshToken 和登录时间
  user.refreshToken = refreshToken;
  user.lastLoginAt = new Date();
  await user.save();

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

/**
 * 刷新 Token
 */
export async function refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
  // 查找拥有此 refreshToken 的用户
  const user = await User.findOne({ refreshToken });
  if (!user) {
    throw Object.assign(new Error('无效的刷新令牌'), { statusCode: 401 });
  }

  // 生成新 Token
  const accessToken = generateAccessToken(user._id.toString(), user.role);
  const newRefreshToken = generateRefreshToken(user._id.toString());

  // 更新 refreshToken
  user.refreshToken = newRefreshToken;
  await user.save();

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
}

/**
 * 获取当前用户信息
 */
export async function getMe(userId: string): Promise<Partial<IUserDocument>> {
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error('用户不存在'), { statusCode: 404, code: 40401 });
  }
  return sanitizeUser(user);
}

/**
 * 移除敏感信息
 */
function sanitizeUser(user: IUserDocument): Partial<IUserDocument> {
  const obj = user.toObject();
  const { password, refreshToken, ...safeUser } = obj;
  return safeUser;
}

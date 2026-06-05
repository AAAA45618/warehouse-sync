// 离线模式：此文件已弃用
// 所有数据操作已迁移到 services/localStorage.ts
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

export default api;

// 离线模式：Socket.IO 已弃用
// 数据直接存储在 localStorage，无需实时同步
export function useSocket() {
  return { current: null };
}

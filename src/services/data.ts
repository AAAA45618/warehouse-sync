// 离线模式：此文件已弃用，保留空导出防止编译错误
export const dataApi = {
  export: async () => ({ equipment: [], records: [], settings: null, exportedAt: '' }),
  import: async () => ({ imported: { equipments: 0, records: 0 } }),
};

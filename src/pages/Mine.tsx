import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Avatar from '@mui/material/Avatar';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import CircularProgress from '@mui/material/CircularProgress';
import PersonIcon from '@mui/icons-material/Person';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import BackupIcon from '@mui/icons-material/Backup';
import RestoreIcon from '@mui/icons-material/Restore';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import SettingsIcon from '@mui/icons-material/Settings';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import CloudIcon from '@mui/icons-material/Cloud';
import * as XLSX from 'xlsx';
import { useAppStore, useAuthContext } from '../App';
import { Equipment, OperationRecord, Settings } from '../types';
import * as ls from '../services/localStorage';

// ========== 云同步服务 ==========

/** 从环境变量/Settings读取云端地址；若未配置则为空 */
function getCloudBaseUrl(): string {
  // 优先读 localStorage 中用户配置的云端地址
  const stored = localStorage.getItem('wh_cloud_url') || '';
  return stored.trim().replace(/\/$/, '');
}

async function uploadToCloud(baseUrl: string, data: object): Promise<void> {
  const res = await fetch(`${baseUrl}/api/data/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`上传失败：${res.status} ${text}`);
  }
}

async function downloadFromCloud(baseUrl: string): Promise<{
  equipment: Equipment[];
  records: OperationRecord[];
  settings: Settings;
  exportedAt: string;
}> {
  const res = await fetch(`${baseUrl}/api/data/export`);
  if (!res.ok) throw new Error(`下载失败：${res.status}`);
  const json = await res.json();
  // 兼容后端返回格式 { code, data, message }
  return json.data ?? json;
}

// ========== 组件 ==========

const Mine: React.FC = () => {
  const { equipment, records, settings, updateSettings, clearAllData, importData, exportData } = useAppStore();
  const { user } = useAuthContext();
  const [localSettings, setLocalSettings] = useState<Settings>({ ...settings });
  const [confirmClear, setConfirmClear] = useState(false);
  const [snack, setSnack] = useState<{ msg: string; severity: 'success' | 'error' | 'info' }>({ msg: '', severity: 'success' });

  // 云同步相关
  const [cloudUrl, setCloudUrl] = useState(() => localStorage.getItem('wh_cloud_url') || '');
  const [showCloudDialog, setShowCloudDialog] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [confirmDownload, setConfirmDownload] = useState(false);

  const showSnack = (msg: string, severity: 'success' | 'error' | 'info' = 'success') => {
    setSnack({ msg, severity });
  };

  // 导出Excel（含图片base64列）
  const handleExportExcel = () => {
    const rows = equipment.map(eq => ({
      装备编号: eq.code,
      装备名称: eq.name,
      品牌型号: eq.brand,
      装备类别: eq.category,
      存放位置: eq.location,
      当前库存: eq.stock,
      最低库存预警: eq.minStock,
      装备状态: eq.status,
      重量KG: eq.weight,
      体积m2: eq.volume,
      包装方式: eq.packaging,
      入库日期: eq.inDate,
      过期日期: eq.expiryDate || '',
      入库人: eq.inOperator,
      备注: eq.remark,
      创建时间: eq.createdAt,
      更新时间: eq.updatedAt,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '装备列表');

    const recRows = records.map(r => ({
      操作类型: r.type,
      装备名称: r.equipmentName,
      数量: r.quantity,
      操作人: r.operator,
      原因: r.reason,
      备注: r.remark,
      时间: r.timestamp,
    }));
    const ws2 = recRows.length > 0 ? XLSX.utils.json_to_sheet(recRows) : XLSX.utils.aoa_to_sheet([['暂无记录']]);
    XLSX.utils.book_append_sheet(wb, ws2, '操作记录');

    XLSX.writeFile(wb, '蓟州蓝天仓库数据.xlsx');
    showSnack('Excel导出成功');
  };

  // 导入Excel
  const handleImportExcel = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls';
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = new Uint8Array(ev.target?.result as ArrayBuffer);
          const wb = XLSX.read(data, { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
          const imported: Equipment[] = rows.map((row: Record<string, unknown>, idx: number) => ({
            id: `import_${Date.now()}_${idx}`,
            code: String(row['装备编号'] || ''),
            name: String(row['装备名称'] || ''),
            brand: String(row['品牌型号'] || ''),
            category: String(row['装备类别'] || ''),
            location: String(row['存放位置'] || ''),
            stock: Number(row['当前库存'] || 0),
            minStock: Number(row['最低库存预警'] || 0),
            status: String(row['装备状态'] || '正常'),
            weight: Number(row['重量KG'] || 0),
            volume: Number(row['体积m2'] || 0),
            packaging: String(row['包装方式'] || ''),
            inDate: String(row['入库日期'] || ''),
            expiryDate: String(row['过期日期'] || ''),
            inOperator: String(row['入库人'] || ''),
            remark: String(row['备注'] || ''),
            imageUrl: String(row['图片URL'] || ''),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }));
          importData({ equipment: [...imported, ...equipment], records, settings });
          showSnack(`成功导入 ${imported.length} 条装备数据`);
        } catch {
          showSnack('导入失败，请检查文件格式', 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    };
    input.click();
  };

  // 导出备份JSON（纯本地）
  const handleExportBackup = () => {
    try {
      const data = exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `warehouse_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showSnack(`备份导出成功（装备${(data.equipment || []).length}条，记录${(data.records || []).length}条）`);
    } catch {
      showSnack('备份导出失败，请重试', 'error');
    }
  };

  // 导入恢复JSON（纯本地）
  const handleImportBackup = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string) as {
            equipment: Equipment[];
            records: OperationRecord[];
            settings: Settings;
          };
          await importData(data);
          setLocalSettings(data.settings || settings);
          showSnack('数据恢复成功');
        } catch {
          showSnack('恢复失败，文件格式不正确', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  // 上传到云端
  const handleUploadToCloud = async () => {
    const base = getCloudBaseUrl();
    if (!base) { setShowCloudDialog(true); return; }
    setCloudLoading(true);
    try {
      const data = ls.exportAllData();
      await uploadToCloud(base, data);
      showSnack(`上传成功（装备${data.equipment.length}条，记录${data.records.length}条）`);
    } catch (err: any) {
      showSnack(err.message || '上传失败，请检查云端地址', 'error');
    } finally {
      setCloudLoading(false);
    }
  };

  // 从云端下载（覆盖本地）
  const handleDownloadFromCloud = async () => {
    const base = getCloudBaseUrl();
    if (!base) { setShowCloudDialog(true); return; }
    setConfirmDownload(true);
  };

  const doDownloadFromCloud = async () => {
    setConfirmDownload(false);
    const base = getCloudBaseUrl();
    if (!base) return;
    setCloudLoading(true);
    try {
      const data = await downloadFromCloud(base);
      // 兼容后端返回字段名（_id → id 等）
      const eqList: Equipment[] = (data.equipment || []).map((e: any) => ({
        ...e,
        id: e.id || e._id?.toString() || String(Date.now()),
      }));
      const recList: OperationRecord[] = (data.records || []).map((r: any) => ({
        ...r,
        id: r.id || r._id?.toString() || String(Date.now()),
      }));
      await importData({ equipment: eqList, records: recList, settings: data.settings || settings });
      showSnack(`从云端下载成功（装备${eqList.length}条，记录${recList.length}条）`);
    } catch (err: any) {
      showSnack(err.message || '下载失败，请检查云端地址', 'error');
    } finally {
      setCloudLoading(false);
    }
  };

  // 保存云端地址
  const handleSaveCloudUrl = () => {
    localStorage.setItem('wh_cloud_url', cloudUrl.trim());
    setShowCloudDialog(false);
    showSnack('云端地址已保存', 'success');
  };

  const handleSaveSettings = async () => {
    try {
      await updateSettings(localSettings);
      showSnack('设置已保存');
    } catch {
      showSnack('设置保存失败', 'error');
    }
  };

  const hasCloudUrl = !!getCloudBaseUrl();

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ background: 'linear-gradient(135deg, #10218D 0%, #1976D2 100%)', px: 2, pt: 3, pb: 3, color: 'white' }}>
        <Typography variant="h6" fontWeight={700}>我的</Typography>
      </Box>

      <Box sx={{ px: 2, pt: 2 }}>
        {/* 个人中心 */}
        <Paper sx={{ borderRadius: 2, mb: 2, overflow: 'hidden' }} elevation={0}>
          <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar src={user?.avatar} sx={{ bgcolor: '#10218D', width: 48, height: 48 }}>
              <PersonIcon />
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {user?.name || settings.adminName || '管理员'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {settings.warehouseName || '蓟州蓝天救援队仓库'}
                {hasCloudUrl ? ' · 云同步已启用' : ' · 离线模式'}
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* 云同步 */}
        <Paper sx={{ borderRadius: 2, mb: 2 }} elevation={0}>
          <Box sx={{ px: 2, py: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CloudIcon fontSize="small" sx={{ color: '#1976D2' }} />
              <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                多端同步（云端）
              </Typography>
            </Box>
            {!hasCloudUrl && (
              <Alert severity="info" sx={{ mb: 1.5, fontSize: '0.78rem' }}>
                配置云端地址后可多台手机同步数据
              </Alert>
            )}
          </Box>
          <Divider />
          <List dense disablePadding>
            <ListItem button onClick={handleUploadToCloud} disabled={cloudLoading} sx={{ px: 2, py: 1.2 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                {cloudLoading ? <CircularProgress size={20} /> : <CloudUploadIcon sx={{ color: '#1976D2' }} />}
              </ListItemIcon>
              <ListItemText
                primary="上传本地数据到云端"
                secondary={hasCloudUrl ? '覆盖云端数据' : '请先配置云端地址'}
                primaryTypographyProps={{ fontSize: '0.9rem' }}
                secondaryTypographyProps={{ fontSize: '0.75rem' }}
              />
            </ListItem>
            <Divider variant="inset" component="li" />
            <ListItem button onClick={handleDownloadFromCloud} disabled={cloudLoading} sx={{ px: 2, py: 1.2 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                {cloudLoading ? <CircularProgress size={20} /> : <CloudDownloadIcon sx={{ color: '#43a047' }} />}
              </ListItemIcon>
              <ListItemText
                primary="从云端下载数据到本地"
                secondary={hasCloudUrl ? '覆盖本地数据（操作前请备份）' : '请先配置云端地址'}
                primaryTypographyProps={{ fontSize: '0.9rem' }}
                secondaryTypographyProps={{ fontSize: '0.75rem' }}
              />
            </ListItem>
            <Divider variant="inset" component="li" />
            <ListItem button onClick={() => setShowCloudDialog(true)} sx={{ px: 2, py: 1.2 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <SettingsIcon sx={{ color: '#757575' }} fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="配置云端服务器地址"
                secondary={hasCloudUrl ? getCloudBaseUrl() : '点击填写 Render 部署地址'}
                primaryTypographyProps={{ fontSize: '0.9rem' }}
                secondaryTypographyProps={{ fontSize: '0.75rem', noWrap: true }}
              />
            </ListItem>
          </List>
        </Paper>

        {/* 数据管理 */}
        <Paper sx={{ borderRadius: 2, mb: 2 }} elevation={0}>
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1 }}>
              本地数据管理
            </Typography>
          </Box>
          <Divider />
          <List dense disablePadding>
            <ListItem button onClick={handleExportExcel} sx={{ px: 2, py: 1.2 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <FileDownloadIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="导出Excel"
                secondary={`${equipment.length} 种装备`}
                primaryTypographyProps={{ fontSize: '0.9rem' }}
                secondaryTypographyProps={{ fontSize: '0.75rem' }}
              />
            </ListItem>
            <Divider variant="inset" component="li" />
            <ListItem button onClick={handleImportExcel} sx={{ px: 2, py: 1.2 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <FileUploadIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="导入Excel"
                secondary="导入xlsx文件中的装备数据"
                primaryTypographyProps={{ fontSize: '0.9rem' }}
                secondaryTypographyProps={{ fontSize: '0.75rem' }}
              />
            </ListItem>
            <Divider variant="inset" component="li" />
            <ListItem button onClick={handleExportBackup} sx={{ px: 2, py: 1.2 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <BackupIcon color="secondary" />
              </ListItemIcon>
              <ListItemText
                primary="导出备份（JSON）"
                secondary="导出全部数据为JSON备份文件"
                primaryTypographyProps={{ fontSize: '0.9rem' }}
                secondaryTypographyProps={{ fontSize: '0.75rem' }}
              />
            </ListItem>
            <Divider variant="inset" component="li" />
            <ListItem button onClick={handleImportBackup} sx={{ px: 2, py: 1.2 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <RestoreIcon color="secondary" />
              </ListItemIcon>
              <ListItemText
                primary="导入恢复数据（JSON）"
                secondary="从JSON备份文件恢复所有数据"
                primaryTypographyProps={{ fontSize: '0.9rem' }}
                secondaryTypographyProps={{ fontSize: '0.75rem' }}
              />
            </ListItem>
            <Divider variant="inset" component="li" />
            <ListItem button onClick={() => setConfirmClear(true)} sx={{ px: 2, py: 1.2 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <DeleteForeverIcon color="error" />
              </ListItemIcon>
              <ListItemText
                primary={<Typography fontSize="0.9rem" color="error">清除所有数据</Typography>}
                secondary="装备、记录、设置全部清除"
                secondaryTypographyProps={{ fontSize: '0.75rem' }}
              />
            </ListItem>
          </List>
        </Paper>

        {/* 系统设置 */}
        <Paper sx={{ borderRadius: 2, mb: 2 }} elevation={0}>
          <Box sx={{ px: 2, py: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <SettingsIcon fontSize="small" color="action" />
              <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                系统设置
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <TextField
                label="仓库名称"
                size="small"
                fullWidth
                value={localSettings.warehouseName}
                onChange={e => setLocalSettings({ ...localSettings, warehouseName: e.target.value })}
              />
              <TextField
                label="管理员/联系人"
                size="small"
                fullWidth
                value={localSettings.adminName}
                onChange={e => setLocalSettings({ ...localSettings, adminName: e.target.value })}
              />
              <TextField
                label="全局预警阈值"
                size="small"
                fullWidth
                type="number"
                value={localSettings.alertThreshold}
                onChange={e => setLocalSettings({ ...localSettings, alertThreshold: Number(e.target.value) })}
                helperText="库存量≤此值时触发低库存预警"
              />
              <TextField
                label="装备分类"
                size="small"
                fullWidth
                value={localSettings.categories}
                onChange={e => setLocalSettings({ ...localSettings, categories: e.target.value })}
                helperText="逗号分隔，如：水域救援,绳索技术"
                multiline
                rows={2}
              />
              <Button
                variant="contained"
                onClick={handleSaveSettings}
                fullWidth
                sx={{ bgcolor: '#10218D', mt: 0.5 }}
              >
                保存设置
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* 版本信息 */}
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Typography variant="caption" color="text.disabled">
            蓟州蓝天救援队仓库管理系统 v2.1.0
          </Typography>
        </Box>
      </Box>

      {/* 云端地址配置 Dialog */}
      <Dialog open={showCloudDialog} onClose={() => setShowCloudDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>配置云端服务器地址</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            填写部署在 Render.com 上的后端地址，例如：<br />
            <code>https://jizhou-warehouse-server.onrender.com</code>
          </Typography>
          <TextField
            label="云端服务器地址"
            fullWidth
            size="small"
            value={cloudUrl}
            onChange={e => setCloudUrl(e.target.value)}
            placeholder="https://your-app.onrender.com"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCloudDialog(false)}>取消</Button>
          <Button variant="contained" onClick={handleSaveCloudUrl} disabled={!cloudUrl.trim()}>保存</Button>
        </DialogActions>
      </Dialog>

      {/* 从云端下载确认 */}
      <Dialog open={confirmDownload} onClose={() => setConfirmDownload(false)}>
        <DialogTitle>确认从云端下载</DialogTitle>
        <DialogContent>
          <Typography>此操作将用云端数据<strong>覆盖</strong>本地所有数据，建议先导出备份。确定继续？</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDownload(false)}>取消</Button>
          <Button color="warning" variant="contained" onClick={doDownloadFromCloud}>确定覆盖</Button>
        </DialogActions>
      </Dialog>

      {/* 清除确认 */}
      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)}>
        <DialogTitle>确认清除所有数据</DialogTitle>
        <DialogContent>
          <Typography>此操作将删除所有装备、操作记录和系统设置，且不可恢复。确定继续吗？</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmClear(false)}>取消</Button>
          <Button color="error" variant="contained" onClick={async () => {
            try {
              await clearAllData();
              setConfirmClear(false);
              setLocalSettings(settings);
              showSnack('所有数据已清除');
            } catch {
              showSnack('清除失败', 'error');
            }
          }}>清除</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack.msg} autoHideDuration={3000} onClose={() => setSnack({ msg: '', severity: 'success' })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snack.severity} onClose={() => setSnack({ msg: '', severity: 'success' })}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Mine;

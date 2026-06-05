import React from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import PlaylistRemoveIcon from '@mui/icons-material/PlaylistRemove';
import ReportIcon from '@mui/icons-material/Report';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import HistoryIcon from '@mui/icons-material/History';
import { useAppStore } from '../App';
import { format } from 'date-fns';

/** 统计卡片 */
interface StatCardProps {
  label: string;
  value: number | string;
  color?: string;
  bgColor?: string;
}
const StatCard: React.FC<StatCardProps> = ({ label, value, color = '#10218D', bgColor = '#EEF2FF' }) => (
  <Card sx={{ bgcolor: bgColor, boxShadow: 'none', borderRadius: 2 }}>
    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
      <Typography variant="h5" fontWeight={800} color={color}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
        {label}
      </Typography>
    </CardContent>
  </Card>
);

/** 功能按钮 */
interface ActionBtnProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  color?: string;
}
const ActionBtn: React.FC<ActionBtnProps> = ({ icon, label, onClick, color = '#10218D' }) => (
  <Paper
    onClick={onClick}
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      p: 1.5,
      borderRadius: 2,
      cursor: 'pointer',
      bgcolor: '#FFFFFF',
      transition: 'all 0.15s',
      '&:active': { transform: 'scale(0.95)', bgcolor: '#F0F4FF' },
      boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
      minHeight: 72,
    }}
    elevation={0}
  >
    <Box sx={{ color, mb: 0.5, display: 'flex', fontSize: 28 }}>{icon}</Box>
    <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', textAlign: 'center' }}>
      {label}
    </Typography>
  </Paper>
);

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { equipment, records, settings } = useAppStore();

  const now = new Date();

  // 统计数据
  const totalCategories = new Set(equipment.map(e => e.category).filter(Boolean)).size;
  const totalStock = equipment.reduce((sum, e) => sum + (e.stock || 0), 0);
  const expiredCount = equipment.filter(e => e.expiryDate && new Date(e.expiryDate) < now).length;
  const normalCount = equipment.filter(e => e.status === '正常' || !e.status).length;
  const alertThreshold = settings.alertThreshold || 5;
  const lowStockCount = equipment.filter(e => e.stock <= (e.minStock || alertThreshold) && (e.minStock > 0 || e.stock <= alertThreshold)).length;
  const emptyStockCount = equipment.filter(e => e.stock === 0).length;
  const repairingCount = equipment.filter(e => e.status === '维修中').length;
  const damagedCount = equipment.filter(e => e.status === '报损').length;
  const borrowedCount = equipment.filter(e => e.status === '已借出').length;

  // 最近10条记录
  const recentRecords = records.slice(0, 10);

  const typeLabels: Record<string, string> = {
    in: '入库', out: '出库', damage: '报损', batch_in: '批量入库', batch_out: '批量出库',
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #10218D 0%, #1976D2 100%)',
          px: 2,
          pt: 3,
          pb: 2.5,
          color: 'white',
        }}
      >
        <Typography variant="h6" fontWeight={700}>
          {settings.warehouseName || '蓟州蓝天救援队仓库'}
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.8 }}>
          {format(now, 'yyyy年MM月dd日 HH:mm')}
        </Typography>
      </Box>

      <Box sx={{ px: 2, pt: 2 }}>
        {/* 统计卡片 */}
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: 'text.primary' }}>
          库存概况
        </Typography>
        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          <Grid item xs={4}><StatCard label="装备种类" value={totalCategories} color="#10218D" bgColor="#EEF2FF" /></Grid>
          <Grid item xs={4}><StatCard label="库存总量" value={totalStock} color="#1976D2" bgColor="#E3F2FD" /></Grid>
          <Grid item xs={4}><StatCard label="检查过期" value={expiredCount} color="#FF6B35" bgColor="#FFF3EE" /></Grid>
          <Grid item xs={4}><StatCard label="正常装备" value={normalCount} color="#2E7D32" bgColor="#E8F5E9" /></Grid>
          <Grid item xs={4}><StatCard label="低库存/缺货" value={lowStockCount} color="#F57C00" bgColor="#FFF8E1" /></Grid>
          <Grid item xs={4}><StatCard label="装备缺少" value={emptyStockCount} color="#C62828" bgColor="#FFEBEE" /></Grid>
          <Grid item xs={4}><StatCard label="维修中" value={repairingCount} color="#7B1FA2" bgColor="#F3E5F5" /></Grid>
          <Grid item xs={4}><StatCard label="报损" value={damagedCount} color="#C62828" bgColor="#FFEBEE" /></Grid>
          <Grid item xs={4}><StatCard label="已借出" value={borrowedCount} color="#0277BD" bgColor="#E1F5FE" /></Grid>
        </Grid>

        {/* 功能按钮 */}
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: 'text.primary' }}>
          快捷操作
        </Typography>
        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          <Grid item xs={3}>
            <ActionBtn icon={<AddCircleIcon fontSize="large" />} label="入库登记" onClick={() => navigate('/inbound')} color="#10218D" />
          </Grid>
          <Grid item xs={3}>
            <ActionBtn icon={<RemoveCircleIcon fontSize="large" />} label="出库登记" onClick={() => navigate('/outbound')} color="#1976D2" />
          </Grid>
          <Grid item xs={3}>
            <ActionBtn icon={<PlaylistAddIcon fontSize="large" />} label="批量入库" onClick={() => navigate('/batch-inbound')} color="#2E7D32" />
          </Grid>
          <Grid item xs={3}>
            <ActionBtn icon={<PlaylistRemoveIcon fontSize="large" />} label="批量出库" onClick={() => navigate('/batch-outbound')} color="#0277BD" />
          </Grid>
          <Grid item xs={3}>
            <ActionBtn icon={<ReportIcon fontSize="large" />} label="报损" onClick={() => navigate('/damage')} color="#C62828" />
          </Grid>
          <Grid item xs={3}>
            <ActionBtn icon={<WarningAmberIcon fontSize="large" />} label="预警清单" onClick={() => navigate('/alert-list')} color="#FF6B35" />
          </Grid>
          <Grid item xs={3}>
            <ActionBtn icon={<NotificationsActiveIcon fontSize="large" />} label="检查提醒" onClick={() => navigate('/alert-list')} color="#7B1FA2" />
          </Grid>
          <Grid item xs={3}>
            <ActionBtn icon={<HistoryIcon fontSize="large" />} label="最近操作" onClick={() => navigate('/records')} color="#5D4037" />
          </Grid>
        </Grid>

        {/* 最近操作记录 */}
        {recentRecords.length > 0 && (
          <>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, color: 'text.primary' }}>
              最近操作
            </Typography>
            <Paper sx={{ borderRadius: 2, overflow: 'hidden', mb: 2 }} elevation={0}>
              {recentRecords.map((rec, idx) => (
                <Box
                  key={rec.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    px: 2,
                    py: 1,
                    borderBottom: idx < recentRecords.length - 1 ? '1px solid #F0F0F0' : 'none',
                  }}
                >
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {typeLabels[rec.type] || rec.type} · {rec.equipmentName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {rec.operator || '—'} · {rec.timestamp ? format(new Date(rec.timestamp), 'MM-dd HH:mm') : ''}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    fontWeight={700}
                    color={rec.type === 'in' || rec.type === 'batch_in' ? 'success.main' : 'error.main'}
                  >
                    {rec.type === 'in' || rec.type === 'batch_in' ? '+' : '-'}{rec.quantity}
                  </Typography>
                </Box>
              ))}
            </Paper>
          </>
        )}
      </Box>
    </Box>
  );
};

export default Home;

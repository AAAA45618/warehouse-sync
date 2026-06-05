import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import IconButton from '@mui/material/IconButton';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BuildIcon from '@mui/icons-material/Build';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import ErrorIcon from '@mui/icons-material/Error';
import { useAppStore } from '../App';
import { Equipment } from '../types';

const AlertList: React.FC = () => {
  const navigate = useNavigate();
  const { equipment, settings } = useAppStore();
  const [tab, setTab] = useState(0);

  const alertThreshold = settings.alertThreshold || 5;

  const lowStock = equipment.filter(eq =>
    eq.stock <= (eq.minStock > 0 ? eq.minStock : alertThreshold) && (eq.minStock > 0 || eq.stock <= alertThreshold)
  );
  const emptyStock = equipment.filter(eq => eq.stock === 0);
  const repairing = equipment.filter(eq => eq.status === '维修中');
  const borrowed = equipment.filter(eq => eq.status === '已借出');
  const damaged = equipment.filter(eq => eq.status === '报损');
  const expiredList = equipment.filter(eq => eq.expiryDate && new Date(eq.expiryDate) < new Date());

  const tabs = [
    { label: `低库存(${lowStock.length})`, data: lowStock, color: '#F57C00', icon: <WarningAmberIcon fontSize="small" /> },
    { label: `库存为0(${emptyStock.length})`, data: emptyStock, color: '#C62828', icon: <ErrorIcon fontSize="small" /> },
    { label: `维修中(${repairing.length})`, data: repairing, color: '#7B1FA2', icon: <BuildIcon fontSize="small" /> },
    { label: `已借出(${borrowed.length})`, data: borrowed, color: '#0277BD', icon: <CardGiftcardIcon fontSize="small" /> },
    { label: `报损(${damaged.length})`, data: damaged, color: '#C62828', icon: <ErrorIcon fontSize="small" /> },
    { label: `过期(${expiredList.length})`, data: expiredList, color: '#FF6B35', icon: <WarningAmberIcon fontSize="small" /> },
  ];

  const currentTab = tabs[tab];

  const EquipmentRow: React.FC<{ eq: Equipment }> = ({ eq }) => (
    <Box sx={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      px: 2, py: 1.5, borderBottom: '1px solid #F0F0F0',
    }}>
      <Box>
        <Typography variant="body2" fontWeight={600}>{eq.name || '未命名'}</Typography>
        {eq.code && <Typography variant="caption" color="text.secondary">编号：{eq.code}</Typography>}
        {eq.category && <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>类别：{eq.category}</Typography>}
        {eq.location && <Typography variant="caption" color="text.secondary" display="block">位置：{eq.location}</Typography>}
        {eq.expiryDate && <Typography variant="caption" color="warning.main" display="block">过期：{eq.expiryDate}</Typography>}
      </Box>
      <Box sx={{ textAlign: 'right', ml: 1, flexShrink: 0 }}>
        <Typography variant="h6" fontWeight={700} color={eq.stock === 0 ? 'error.main' : 'warning.main'}>
          {eq.stock}
        </Typography>
        <Typography variant="caption" color="text.secondary">库存</Typography>
        {eq.minStock > 0 && (
          <Typography variant="caption" color="text.disabled" display="block">
            预警≤{eq.minStock}
          </Typography>
        )}
        <Chip label={eq.status || '正常'} size="small"
          sx={{ height: 18, fontSize: '0.62rem', mt: 0.3 }}
          color={eq.status === '维修中' ? 'warning' : eq.status === '报损' ? 'error' : eq.status === '已借出' ? 'info' : 'default'}
        />
      </Box>
    </Box>
  );

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box sx={{ background: 'linear-gradient(135deg, #FF6B35 0%, #F57C00 100%)', px: 1, pt: 2, pb: 2, color: 'white', display: 'flex', alignItems: 'center' }}>
        <IconButton onClick={() => navigate(-1)} sx={{ color: 'white' }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" fontWeight={700}>预警与异常清单</Typography>
      </Box>

      {/* 分类Tab */}
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="scrollable"
        scrollButtons={false}
        sx={{
          bgcolor: 'white',
          px: 1,
          '& .MuiTab-root': { minWidth: 'auto', px: 1.5, fontSize: '0.72rem', minHeight: 44 },
          '& .MuiTabs-indicator': { bgcolor: '#FF6B35' },
          borderBottom: '1px solid #F0F0F0',
        }}
      >
        {tabs.map((t, i) => (
          <Tab key={i} label={t.label} sx={{ '&.Mui-selected': { color: '#FF6B35' } }} />
        ))}
      </Tabs>

      {/* 当前Tab内容 */}
      <Box sx={{ px: 2, pt: 1.5 }}>
        {currentTab.data.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
              🎉 暂无异常装备
            </Typography>
            <Typography variant="caption" color="text.disabled">
              该类别下所有装备状态正常
            </Typography>
          </Box>
        ) : (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <Box sx={{ color: currentTab.color }}>{currentTab.icon}</Box>
              <Typography variant="subtitle2" color="text.secondary">
                共 <strong style={{ color: currentTab.color }}>{currentTab.data.length}</strong> 件装备需关注
              </Typography>
            </Box>
            <Paper sx={{ borderRadius: 2, overflow: 'hidden' }} elevation={0}>
              {currentTab.data.map(eq => (
                <EquipmentRow key={eq.id} eq={eq} />
              ))}
            </Paper>
          </>
        )}
      </Box>
    </Box>
  );
};

export default AlertList;

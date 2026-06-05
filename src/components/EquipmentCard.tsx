import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { Equipment } from '../types';

interface EquipmentCardProps {
  equipment: Equipment;
  onEdit: (eq: Equipment) => void;
  onDelete: (id: string) => void;
}

/** 获取状态颜色 */
export function getStatusColor(status: string): 'success' | 'warning' | 'info' | 'error' | 'default' {
  switch (status) {
    case '正常': return 'success';
    case '维修中': return 'warning';
    case '已借出': return 'info';
    case '报损': return 'error';
    default: return 'default';
  }
}

const EquipmentCard: React.FC<EquipmentCardProps> = ({ equipment, onEdit, onDelete }) => {
  const isLowStock = equipment.stock <= equipment.minStock && equipment.minStock > 0;

  return (
    <Card sx={{ mb: 1.5, borderRadius: 2 }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          {/* 左侧信息 */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ maxWidth: 160 }}>
                {equipment.name || '未命名装备'}
              </Typography>
              <Chip
                label={equipment.status || '正常'}
                size="small"
                color={getStatusColor(equipment.status)}
                sx={{ height: 20, fontSize: '0.68rem' }}
              />
            </Box>
            {equipment.code && (
              <Typography variant="caption" color="text.secondary" display="block">
                编号：{equipment.code}
              </Typography>
            )}
            {equipment.category && (
              <Typography variant="caption" color="text.secondary" display="block">
                类别：{equipment.category}
              </Typography>
            )}
            {equipment.location && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mt: 0.3 }}>
                <LocationOnIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">
                  {equipment.location}
                </Typography>
              </Box>
            )}
          </Box>

          {/* 右侧库存+操作 */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5, ml: 1 }}>
            <Box sx={{ textAlign: 'right' }}>
              <Typography
                variant="h6"
                fontWeight={700}
                color={isLowStock ? 'warning.main' : equipment.stock === 0 ? 'error.main' : 'primary.main'}
              >
                {equipment.stock}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                库存
              </Typography>
            </Box>
            {isLowStock && (
              <Chip label="低库存" size="small" color="warning" sx={{ height: 18, fontSize: '0.62rem' }} />
            )}
            <Box sx={{ display: 'flex' }}>
              <IconButton size="small" onClick={() => onEdit(equipment)} sx={{ p: 0.5 }}>
                <EditIcon fontSize="small" color="primary" />
              </IconButton>
              <IconButton size="small" onClick={() => onDelete(equipment.id)} sx={{ p: 0.5 }}>
                <DeleteIcon fontSize="small" color="error" />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default EquipmentCard;

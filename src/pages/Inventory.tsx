import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { useAppStore } from '../App';
import EquipmentCard from '../components/EquipmentCard';
import ImageUpload from '../components/ImageUpload';
import { Equipment } from '../types';

const STATUS_FILTERS = ['全部', '低库存/缺货', '正常', '维修中', '已借出', '报损'];
const BASE_CATEGORIES = ['防护装备', '照明设备', '通讯设备', '医疗急救', '绳索设备', '水域救援'];

const STATUS_OPTIONS = ['正常', '维修中', '已借出', '报损'];
const CATEGORY_OPTIONS = ['水域救援', '绳索技术', '医疗急救', '通讯设备', '照明设备', '防护装备', '其他装备'];

const Inventory: React.FC = () => {
  const { equipment, settings, updateEquipment, deleteEquipment } = useAppStore();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [editingEq, setEditingEq] = useState<Equipment | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [snack, setSnack] = useState('');
  const [customStatus, setCustomStatus] = useState('');
  const [customCategory, setCustomCategory] = useState('');

  // 获取所有分类标签
  const extraCategories = settings.categories
    ? settings.categories.split(',').map(s => s.trim()).filter(Boolean)
    : [];
  const allTabs = [...STATUS_FILTERS, ...BASE_CATEGORIES, ...extraCategories.filter(c => !BASE_CATEGORIES.includes(c))];

  const alertThreshold = settings.alertThreshold || 5;

  // 筛选逻辑
  const filtered = equipment.filter(eq => {
    const tabLabel = allTabs[activeTab];
    const matchSearch =
      !search ||
      eq.name.toLowerCase().includes(search.toLowerCase()) ||
      eq.code.toLowerCase().includes(search.toLowerCase()) ||
      eq.category.toLowerCase().includes(search.toLowerCase());

    let matchTab = true;
    if (tabLabel === '全部') {
      matchTab = true;
    } else if (tabLabel === '低库存/缺货') {
      matchTab = eq.stock <= (eq.minStock || alertThreshold) && (eq.minStock > 0 || eq.stock <= alertThreshold);
    } else if (['正常', '维修中', '已借出', '报损'].includes(tabLabel)) {
      matchTab = eq.status === tabLabel || (tabLabel === '正常' && (!eq.status || eq.status === '正常'));
    } else {
      matchTab = eq.category === tabLabel;
    }
    return matchSearch && matchTab;
  });

  const handleEdit = (eq: Equipment) => {
    setEditingEq({ ...eq });
    setCustomStatus('');
    setCustomCategory('');
  };

  const handleEditSave = () => {
    if (!editingEq) return;
    const finalStatus = customStatus || editingEq.status;
    const finalCategory = customCategory || editingEq.category;
    updateEquipment(editingEq.id, { ...editingEq, status: finalStatus, category: finalCategory });
    setEditingEq(null);
    setSnack('装备信息已更新');
  };

  const handleDeleteConfirm = () => {
    if (!deleteId) return;
    deleteEquipment(deleteId);
    setDeleteId(null);
    setSnack('装备已删除');
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ background: 'linear-gradient(135deg, #10218D 0%, #1976D2 100%)', px: 2, pt: 3, pb: 2, color: 'white' }}>
        <Typography variant="h6" fontWeight={700}>库存管理</Typography>
        <Typography variant="caption" sx={{ opacity: 0.8 }}>共 {equipment.length} 种装备</Typography>
      </Box>

      {/* 搜索 */}
      <Box sx={{ px: 2, pt: 1.5 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="搜索装备名称、编号、类别..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" color="action" /></InputAdornment>,
          }}
          sx={{ bgcolor: 'white', borderRadius: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        />
      </Box>

      {/* 分类Tab */}
      <Tabs
        value={activeTab}
        onChange={(_, v) => setActiveTab(v)}
        variant="scrollable"
        scrollButtons={false}
        sx={{
          px: 1,
          '& .MuiTab-root': { minWidth: 'auto', px: 1.5, fontSize: '0.75rem', minHeight: 40 },
          '& .MuiTabs-indicator': { bgcolor: '#10218D' },
        }}
      >
        {allTabs.map((tab, i) => (
          <Tab key={i} label={tab} sx={{ '&.Mui-selected': { color: '#10218D' } }} />
        ))}
      </Tabs>

      {/* 装备列表 */}
      <Box sx={{ px: 2, pt: 1, pb: 2 }}>
        {filtered.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <Typography variant="body2">暂无装备数据</Typography>
          </Box>
        ) : (
          filtered.map(eq => (
            <EquipmentCard
              key={eq.id}
              equipment={eq}
              onEdit={handleEdit}
              onDelete={id => setDeleteId(id)}
            />
          ))
        )}
      </Box>

      {/* 编辑装备对话框 */}
      <Dialog open={!!editingEq} onClose={() => setEditingEq(null)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700, color: '#10218D' }}>编辑装备</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          {editingEq && (
            <Grid container spacing={1.5} sx={{ mt: 0 }}>
              <Grid item xs={6}>
                <TextField label="装备编号" size="small" fullWidth value={editingEq.code}
                  onChange={e => setEditingEq({ ...editingEq, code: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="装备名称" size="small" fullWidth value={editingEq.name}
                  onChange={e => setEditingEq({ ...editingEq, name: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="品牌型号" size="small" fullWidth value={editingEq.brand}
                  onChange={e => setEditingEq({ ...editingEq, brand: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <FormControl size="small" fullWidth>
                  <InputLabel>装备类别</InputLabel>
                  <Select label="装备类别" value={editingEq.category}
                    onChange={e => {
                      const v = e.target.value as string;
                      if (v === '__custom__') return;
                      setEditingEq({ ...editingEq, category: v });
                      setCustomCategory('');
                    }}>
                    {CATEGORY_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                    <MenuItem value="__custom__">自定义...</MenuItem>
                  </Select>
                </FormControl>
                {editingEq.category === '__custom__' || customCategory !== '' ? (
                  <TextField size="small" fullWidth placeholder="输入自定义类别" value={customCategory}
                    onChange={e => { setCustomCategory(e.target.value); setEditingEq({ ...editingEq, category: e.target.value }); }}
                    sx={{ mt: 0.5 }} />
                ) : null}
              </Grid>
              <Grid item xs={6}>
                <TextField label="存放位置" size="small" fullWidth value={editingEq.location}
                  onChange={e => setEditingEq({ ...editingEq, location: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="当前库存" size="small" fullWidth type="number" value={editingEq.stock}
                  onChange={e => setEditingEq({ ...editingEq, stock: Number(e.target.value) })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="最低库存预警" size="small" fullWidth type="number" value={editingEq.minStock}
                  onChange={e => setEditingEq({ ...editingEq, minStock: Number(e.target.value) })} />
              </Grid>
              <Grid item xs={6}>
                <FormControl size="small" fullWidth>
                  <InputLabel>装备状态</InputLabel>
                  <Select label="装备状态" value={editingEq.status}
                    onChange={e => {
                      const v = e.target.value as string;
                      if (v === '__custom__') return;
                      setEditingEq({ ...editingEq, status: v });
                      setCustomStatus('');
                    }}>
                    {STATUS_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                    <MenuItem value="__custom__">自定义...</MenuItem>
                  </Select>
                </FormControl>
                {editingEq.status === '__custom__' || customStatus !== '' ? (
                  <TextField size="small" fullWidth placeholder="输入自定义状态" value={customStatus}
                    onChange={e => { setCustomStatus(e.target.value); setEditingEq({ ...editingEq, status: e.target.value }); }}
                    sx={{ mt: 0.5 }} />
                ) : null}
              </Grid>
              <Grid item xs={6}>
                <TextField label="重量(KG)" size="small" fullWidth type="number" value={editingEq.weight}
                  onChange={e => setEditingEq({ ...editingEq, weight: Number(e.target.value) })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="体积(m²)" size="small" fullWidth type="number" value={editingEq.volume}
                  onChange={e => setEditingEq({ ...editingEq, volume: Number(e.target.value) })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="包装方式" size="small" fullWidth value={editingEq.packaging}
                  onChange={e => setEditingEq({ ...editingEq, packaging: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="入库日期" size="small" fullWidth type="date" value={editingEq.inDate}
                  InputLabelProps={{ shrink: true }}
                  onChange={e => setEditingEq({ ...editingEq, inDate: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="过期日期" size="small" fullWidth type="date" value={editingEq.expiryDate || ''}
                  InputLabelProps={{ shrink: true }}
                  onChange={e => setEditingEq({ ...editingEq, expiryDate: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="入库人" size="small" fullWidth value={editingEq.inOperator}
                  onChange={e => setEditingEq({ ...editingEq, inOperator: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <TextField label="备注" size="small" fullWidth multiline rows={2} value={editingEq.remark}
                  onChange={e => setEditingEq({ ...editingEq, remark: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <ImageUpload value={editingEq.imageUrl} onChange={v => setEditingEq({ ...editingEq, imageUrl: v })} />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button onClick={() => setEditingEq(null)}>取消</Button>
          <Button variant="contained" onClick={handleEditSave} sx={{ bgcolor: '#10218D' }}>保存</Button>
        </DialogActions>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>确认删除</DialogTitle>
        <DialogContent>
          <Typography>确定要删除这个装备吗？此操作不可撤销。</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>取消</Button>
          <Button color="error" variant="contained" onClick={handleDeleteConfirm}>删除</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={2000} onClose={() => setSnack('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="success" onClose={() => setSnack('')}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Inventory;

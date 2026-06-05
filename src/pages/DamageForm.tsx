import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import IconButton from '@mui/material/IconButton';
import { useAppStore } from '../App';
import ImageUpload from '../components/ImageUpload';

const REASON_OPTIONS = ['自然损耗', '使用损坏', '老化', '意外损坏', '其他'];

interface FormState {
  equipmentId: string;
  equipmentCode: string;
  equipmentName: string;
  currentStock: string;
  quantity: string;
  reason: string;
  customReason: string;
  description: string;
  operator: string;
  imageUrl: string;
}

const defaultForm: FormState = {
  equipmentId: '', equipmentCode: '', equipmentName: '', currentStock: '',
  quantity: '', reason: '', customReason: '', description: '', operator: '', imageUrl: '',
};

const DamageForm: React.FC = () => {
  const navigate = useNavigate();
  const { equipment, damage } = useAppStore();
  const [form, setForm] = useState<FormState>({ ...defaultForm });
  const [searchText, setSearchText] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [snack, setSnack] = useState('');

  const searchResults = equipment.filter(eq =>
    searchText.trim() &&
    (eq.name.toLowerCase().includes(searchText.toLowerCase()) ||
      eq.code.toLowerCase().includes(searchText.toLowerCase()))
  ).slice(0, 8);

  const handleSelectEquipment = (eq: typeof equipment[0]) => {
    setForm(prev => ({
      ...prev,
      equipmentId: eq.id,
      equipmentCode: eq.code,
      equipmentName: eq.name,
      currentStock: String(eq.stock),
    }));
    setSearchText(eq.name);
    setShowResults(false);
  };

  const handleSubmit = async () => {
    const reason = form.reason === '__custom__' ? form.customReason : form.reason;
    const eqId = form.equipmentId;
    // 如果没有选择，尝试按名称查找
    const targetId = eqId || equipment.find(e => e.name === form.equipmentName || e.code === form.equipmentCode)?.id || '';
    try {
      await damage(targetId || `manual_${Date.now()}`, Number(form.quantity) || 0, reason, form.description, form.operator, form.imageUrl);
      setForm({ ...defaultForm });
      setSearchText('');
      setSnack('报损登记成功！');
    } catch {
      setSnack('报损登记失败，请重试');
    }
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box sx={{ background: 'linear-gradient(135deg, #C62828 0%, #E53935 100%)', px: 1, pt: 2, pb: 2, color: 'white', display: 'flex', alignItems: 'center' }}>
        <IconButton onClick={() => navigate(-1)} sx={{ color: 'white' }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" fontWeight={700}>报损登记</Typography>
      </Box>

      <Box sx={{ px: 2, pt: 2, pb: 3 }}>
        {/* 搜索选择装备 */}
        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            搜索装备（可选）
          </Typography>
          <Box sx={{ position: 'relative' }}>
            <TextField fullWidth size="small" placeholder="输入装备名称或编号..."
              value={searchText}
              onChange={e => { setSearchText(e.target.value); setShowResults(true); }}
            />
            {showResults && searchResults.length > 0 && (
              <Paper sx={{ position: 'absolute', left: 0, right: 0, zIndex: 100, mt: 0.5, borderRadius: 2 }}>
                {searchResults.map(eq => (
                  <Box key={eq.id} onClick={() => handleSelectEquipment(eq)}
                    sx={{ px: 2, py: 1, cursor: 'pointer', '&:hover': { bgcolor: '#F5F7FA' }, borderBottom: '1px solid #F0F0F0' }}>
                    <Typography variant="body2" fontWeight={600}>{eq.name}</Typography>
                    <Typography variant="caption" color="text.secondary">编号: {eq.code || '—'} | 库存: {eq.stock}</Typography>
                  </Box>
                ))}
              </Paper>
            )}
          </Box>
        </Paper>

        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            报损信息
          </Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={6}>
              <TextField label="装备编号" size="small" fullWidth value={form.equipmentCode}
                onChange={e => setForm(prev => ({ ...prev, equipmentCode: e.target.value }))} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="装备名称" size="small" fullWidth value={form.equipmentName}
                onChange={e => setForm(prev => ({ ...prev, equipmentName: e.target.value }))} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="当前库存" size="small" fullWidth type="number" value={form.currentStock}
                onChange={e => setForm(prev => ({ ...prev, currentStock: e.target.value }))} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="报损数量" size="small" fullWidth type="number" value={form.quantity}
                onChange={e => setForm(prev => ({ ...prev, quantity: e.target.value }))} />
            </Grid>
            <Grid item xs={12}>
              <FormControl size="small" fullWidth>
                <InputLabel>报损原因</InputLabel>
                <Select label="报损原因" value={form.reason}
                  onChange={e => setForm(prev => ({ ...prev, reason: e.target.value as string, customReason: '' }))}>
                  {REASON_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                  <MenuItem value="__custom__">自定义...</MenuItem>
                </Select>
              </FormControl>
              {form.reason === '__custom__' && (
                <TextField size="small" fullWidth placeholder="输入自定义原因" value={form.customReason}
                  onChange={e => setForm(prev => ({ ...prev, customReason: e.target.value }))}
                  sx={{ mt: 0.5 }} />
              )}
            </Grid>
            <Grid item xs={12}>
              <TextField label="损坏情况说明" size="small" fullWidth multiline rows={3} value={form.description}
                onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="报损人" size="small" fullWidth value={form.operator}
                onChange={e => setForm(prev => ({ ...prev, operator: e.target.value }))} />
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            报损装备照片
          </Typography>
          <ImageUpload value={form.imageUrl} onChange={v => setForm(prev => ({ ...prev, imageUrl: v }))} label="上传报损照片" />
        </Paper>

        <Button variant="contained" fullWidth size="large" onClick={handleSubmit}
          sx={{ bgcolor: '#C62828', borderRadius: 2, height: 48 }}>
          提交报损
        </Button>
      </Box>

      <Snackbar open={!!snack} autoHideDuration={2000} onClose={() => setSnack('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="success" onClose={() => setSnack('')}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
};

export default DamageForm;

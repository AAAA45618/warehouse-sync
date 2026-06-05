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
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import Collapse from '@mui/material/Collapse';
import { useAppStore } from '../App';
import ImageUpload from '../components/ImageUpload';
import { Equipment } from '../types';

const REASON_OPTIONS = ['日常使用', '训练', '救援任务', '外借', '其他'];

interface FormState {
  equipmentId: string;
  equipmentCode: string;
  equipmentName: string;
  location: string;
  quantity: string;
  reason: string;
  customReason: string;
  recipient: string;
  operator: string;
  remark: string;
  imageUrl: string;
}

const defaultForm: FormState = {
  equipmentId: '', equipmentCode: '', equipmentName: '', location: '',
  quantity: '', reason: '', customReason: '', recipient: '', operator: '', remark: '', imageUrl: '',
};

const OutboundForm: React.FC = () => {
  const navigate = useNavigate();
  const { equipment, outbound } = useAppStore();
  const [form, setForm] = useState<FormState>({ ...defaultForm });
  const [searchText, setSearchText] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [snack, setSnack] = useState('');

  const searchResults: Equipment[] = equipment.filter(eq =>
    searchText.trim() &&
    (eq.name.toLowerCase().includes(searchText.toLowerCase()) ||
      eq.code.toLowerCase().includes(searchText.toLowerCase()))
  ).slice(0, 8);

  const handleSelectEquipment = (eq: Equipment) => {
    setForm(prev => ({
      ...prev,
      equipmentId: eq.id,
      equipmentCode: eq.code,
      equipmentName: eq.name,
      location: eq.location,
    }));
    setSearchText(eq.name);
    setShowResults(false);
  };

  const handleSubmit = async () => {
    if (!form.equipmentId) {
      setSnack('请先搜索并选择装备');
      return;
    }
    const reason = form.reason === '__custom__' ? form.customReason : form.reason;
    try {
      await outbound(form.equipmentId, Number(form.quantity) || 0, form.operator, reason, form.remark, form.imageUrl);
      setForm({ ...defaultForm });
      setSearchText('');
      setSnack('出库登记成功！');
    } catch {
      setSnack('出库登记失败，请重试');
    }
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box sx={{ background: 'linear-gradient(135deg, #10218D 0%, #1976D2 100%)', px: 1, pt: 2, pb: 2, color: 'white', display: 'flex', alignItems: 'center' }}>
        <IconButton onClick={() => navigate(-1)} sx={{ color: 'white' }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" fontWeight={700}>出库登记</Typography>
      </Box>

      <Box sx={{ px: 2, pt: 2, pb: 3 }}>
        {/* 搜索装备 */}
        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            搜索装备
          </Typography>
          <Box sx={{ position: 'relative' }}>
            <TextField
              fullWidth
              size="small"
              placeholder="输入装备名称或编号搜索..."
              value={searchText}
              onChange={e => { setSearchText(e.target.value); setShowResults(true); setForm(prev => ({ ...prev, equipmentId: '', equipmentCode: '', equipmentName: '', location: '' })); }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
              }}
            />
            <Collapse in={showResults && searchResults.length > 0}>
              <Paper sx={{ position: 'absolute', left: 0, right: 0, zIndex: 100, mt: 0.5, borderRadius: 2 }}>
                <List dense disablePadding>
                  {searchResults.map(eq => (
                    <ListItem
                      key={eq.id}
                      button
                      onClick={() => handleSelectEquipment(eq)}
                      sx={{ py: 1 }}
                    >
                      <ListItemText
                        primary={eq.name}
                        secondary={`编号: ${eq.code || '—'} | 库存: ${eq.stock} | ${eq.location || '—'}`}
                        primaryTypographyProps={{ fontSize: '0.875rem' }}
                        secondaryTypographyProps={{ fontSize: '0.75rem' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Collapse>
          </Box>
          {form.equipmentId && (
            <Box sx={{ mt: 1.5, p: 1.5, bgcolor: '#EEF2FF', borderRadius: 1 }}>
              <Typography variant="caption" color="primary">
                ✓ 已选择：{form.equipmentName}（{form.equipmentCode || '无编号'}）| 存放：{form.location || '—'}
              </Typography>
            </Box>
          )}
        </Paper>

        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            出库信息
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
              <TextField label="出库数量" size="small" fullWidth type="number" value={form.quantity}
                onChange={e => setForm(prev => ({ ...prev, quantity: e.target.value }))} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="存放位置" size="small" fullWidth value={form.location} disabled />
            </Grid>
            <Grid item xs={12}>
              <FormControl size="small" fullWidth>
                <InputLabel>出库原因</InputLabel>
                <Select label="出库原因" value={form.reason}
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
            <Grid item xs={6}>
              <TextField label="领用人" size="small" fullWidth value={form.recipient}
                onChange={e => setForm(prev => ({ ...prev, recipient: e.target.value }))} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="出库人" size="small" fullWidth value={form.operator}
                onChange={e => setForm(prev => ({ ...prev, operator: e.target.value }))} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="出库备注" size="small" fullWidth multiline rows={2} value={form.remark}
                onChange={e => setForm(prev => ({ ...prev, remark: e.target.value }))} />
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            装备照片
          </Typography>
          <ImageUpload value={form.imageUrl} onChange={v => setForm(prev => ({ ...prev, imageUrl: v }))} />
        </Paper>

        <Button variant="contained" fullWidth size="large" onClick={handleSubmit}
          sx={{ bgcolor: '#1976D2', borderRadius: 2, height: 48 }}>
          提交出库
        </Button>
      </Box>

      <Snackbar open={!!snack} autoHideDuration={2000} onClose={() => setSnack('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snack.includes('成功') ? 'success' : 'warning'} onClose={() => setSnack('')}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
};

export default OutboundForm;

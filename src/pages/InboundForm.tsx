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
import { format } from 'date-fns';

const CATEGORY_OPTIONS = ['水域救援', '绳索技术', '医疗急救', '通讯设备', '照明设备', '防护装备', '其他装备'];
const STATUS_OPTIONS = ['正常', '维修中', '已借出', '报损'];

interface FormState {
  code: string;
  name: string;
  brand: string;
  category: string;
  customCategory: string;
  location: string;
  stock: string;
  minStock: string;
  status: string;
  customStatus: string;
  weight: string;
  volume: string;
  packaging: string;
  inDate: string;
  inOperator: string;
  remark: string;
  imageUrl: string;
  expiryDate: string;
}

const defaultForm: FormState = {
  code: '', name: '', brand: '', category: '', customCategory: '',
  location: '', stock: '', minStock: '', status: '正常', customStatus: '',
  weight: '', volume: '', packaging: '',
  inDate: format(new Date(), 'yyyy-MM-dd'),
  inOperator: '', remark: '', imageUrl: '', expiryDate: '',
};

const InboundForm: React.FC = () => {
  const navigate = useNavigate();
  const { addEquipment, settings } = useAppStore();
  const [form, setForm] = useState<FormState>({ ...defaultForm });
  const [snack, setSnack] = useState('');

  // 额外类别
  const extraCategories = settings.categories
    ? settings.categories.split(',').map(s => s.trim()).filter(Boolean).filter(c => !CATEGORY_OPTIONS.includes(c))
    : [];
  const allCategories = [...CATEGORY_OPTIONS, ...extraCategories];

  const handleSubmit = async () => {
    const category = form.category === '__custom__' ? form.customCategory : form.category;
    const status = form.status === '__custom__' ? form.customStatus : form.status;
    try {
      await addEquipment({
        code: form.code,
        name: form.name,
        brand: form.brand,
        category,
        location: form.location,
        stock: Number(form.stock) || 0,
        minStock: Number(form.minStock) || 0,
        status: status || '正常',
        weight: Number(form.weight) || 0,
        volume: Number(form.volume) || 0,
        packaging: form.packaging,
        inDate: form.inDate,
        inOperator: form.inOperator,
        remark: form.remark,
        imageUrl: form.imageUrl,
        expiryDate: form.expiryDate,
      });
      setForm({ ...defaultForm });
      setSnack('入库登记成功！');
    } catch {
      setSnack('入库登记失败，请重试');
    }
  };

  const Field = ({ label, field, type = 'text', rows = 1 }: { label: string; field: keyof FormState; type?: string; rows?: number }) => (
    <TextField
      label={label}
      size="small"
      fullWidth
      type={type}
      multiline={rows > 1}
      rows={rows > 1 ? rows : undefined}
      value={form[field]}
      InputLabelProps={type === 'date' ? { shrink: true } : undefined}
      onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
    />
  );

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ background: 'linear-gradient(135deg, #10218D 0%, #1976D2 100%)', px: 1, pt: 2, pb: 2, color: 'white', display: 'flex', alignItems: 'center' }}>
        <IconButton onClick={() => navigate(-1)} sx={{ color: 'white' }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" fontWeight={700}>入库登记</Typography>
      </Box>

      <Box sx={{ px: 2, pt: 2, pb: 3 }}>
        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            基本信息
          </Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={6}><Field label="装备编号" field="code" /></Grid>
            <Grid item xs={6}><Field label="装备名称" field="name" /></Grid>
            <Grid item xs={12}><Field label="品牌型号" field="brand" /></Grid>
            <Grid item xs={12}>
              <FormControl size="small" fullWidth>
                <InputLabel>装备类别</InputLabel>
                <Select
                  label="装备类别"
                  value={form.category}
                  onChange={e => setForm(prev => ({ ...prev, category: e.target.value as string, customCategory: '' }))}
                >
                  {allCategories.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                  <MenuItem value="__custom__">自定义...</MenuItem>
                </Select>
              </FormControl>
              {form.category === '__custom__' && (
                <TextField size="small" fullWidth placeholder="输入自定义类别" value={form.customCategory}
                  onChange={e => setForm(prev => ({ ...prev, customCategory: e.target.value }))}
                  sx={{ mt: 0.5 }} />
              )}
            </Grid>
            <Grid item xs={12}><Field label="存放位置" field="location" /></Grid>
          </Grid>
        </Paper>

        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            库存信息
          </Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={6}><Field label="当前库存" field="stock" type="number" /></Grid>
            <Grid item xs={6}><Field label="最低库存预警" field="minStock" type="number" /></Grid>
            <Grid item xs={12}>
              <FormControl size="small" fullWidth>
                <InputLabel>装备状态</InputLabel>
                <Select
                  label="装备状态"
                  value={form.status}
                  onChange={e => setForm(prev => ({ ...prev, status: e.target.value as string, customStatus: '' }))}
                >
                  {STATUS_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                  <MenuItem value="__custom__">自定义...</MenuItem>
                </Select>
              </FormControl>
              {form.status === '__custom__' && (
                <TextField size="small" fullWidth placeholder="输入自定义状态" value={form.customStatus}
                  onChange={e => setForm(prev => ({ ...prev, customStatus: e.target.value }))}
                  sx={{ mt: 0.5 }} />
              )}
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            物理属性
          </Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={6}><Field label="重量(KG)" field="weight" type="number" /></Grid>
            <Grid item xs={6}><Field label="体积(m²)" field="volume" type="number" /></Grid>
            <Grid item xs={12}><Field label="包装方式" field="packaging" /></Grid>
          </Grid>
        </Paper>

        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            入库信息
          </Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={6}><Field label="入库日期" field="inDate" type="date" /></Grid>
            <Grid item xs={6}><Field label="过期日期" field="expiryDate" type="date" /></Grid>
            <Grid item xs={12}><Field label="入库人" field="inOperator" /></Grid>
            <Grid item xs={12}><Field label="备注" field="remark" rows={3} /></Grid>
          </Grid>
        </Paper>

        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            装备图片
          </Typography>
          <ImageUpload value={form.imageUrl} onChange={v => setForm(prev => ({ ...prev, imageUrl: v }))} />
        </Paper>

        <Button
          variant="contained"
          fullWidth
          size="large"
          onClick={handleSubmit}
          sx={{ bgcolor: '#10218D', borderRadius: 2, height: 48 }}
        >
          提交入库
        </Button>
      </Box>

      <Snackbar open={!!snack} autoHideDuration={2000} onClose={() => setSnack('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snack.includes('成功') ? 'success' : 'error'} onClose={() => setSnack('')}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
};

export default InboundForm;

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
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useAppStore } from '../App';

const CATEGORY_OPTIONS = ['水域救援', '绳索技术', '医疗急救', '通讯设备', '照明设备', '防护装备', '其他装备'];

interface BatchRow {
  id: string;
  code: string;
  name: string;
  brand: string;
  category: string;
  customCategory: string;
  quantity: string;
  location: string;
  operator: string;
}

function newRow(): BatchRow {
  return {
    id: `row_${Date.now()}_${Math.random()}`,
    code: '', name: '', brand: '', category: '', customCategory: '',
    quantity: '', location: '', operator: '',
  };
}

const BatchInbound: React.FC = () => {
  const navigate = useNavigate();
  const { batchInbound } = useAppStore();
  const [rows, setRows] = useState<BatchRow[]>([newRow()]);
  const [globalOperator, setGlobalOperator] = useState('');
  const [snack, setSnack] = useState('');

  const updateRow = (id: string, field: keyof BatchRow, value: string) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const addRow = () => setRows(prev => [...prev, newRow()]);

  const removeRow = (id: string) => {
    if (rows.length === 1) return;
    setRows(prev => prev.filter(r => r.id !== id));
  };

  const handleSubmit = () => {
    const validRows = rows.filter(r => r.name.trim() || r.code.trim());
    if (validRows.length === 0) {
      setSnack('请至少填写一行装备信息');
      return;
    }
    batchInbound(validRows.map(r => ({
      name: r.name,
      code: r.code,
      brand: r.brand,
      category: r.category === '__custom__' ? r.customCategory : r.category,
      quantity: Number(r.quantity) || 0,
      location: r.location,
      operator: r.operator || globalOperator,
    })));
    setRows([newRow()]);
    setGlobalOperator('');
    setSnack(`批量入库成功，共 ${validRows.length} 条记录`);
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box sx={{ background: 'linear-gradient(135deg, #10218D 0%, #1976D2 100%)', px: 1, pt: 2, pb: 2, color: 'white', display: 'flex', alignItems: 'center' }}>
        <IconButton onClick={() => navigate(-1)} sx={{ color: 'white' }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" fontWeight={700}>批量入库</Typography>
      </Box>

      <Box sx={{ px: 2, pt: 2, pb: 3 }}>
        {/* 全局操作人 */}
        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <TextField label="统一操作人（可被各行覆盖）" size="small" fullWidth value={globalOperator}
            onChange={e => setGlobalOperator(e.target.value)} />
        </Paper>

        {/* 每行装备 */}
        {rows.map((row, idx) => (
          <Paper key={row.id} sx={{ borderRadius: 2, p: 2, mb: 1.5 }} elevation={0}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="subtitle2" fontWeight={700} color="primary">
                第 {idx + 1} 条
              </Typography>
              <IconButton size="small" onClick={() => removeRow(row.id)} disabled={rows.length === 1}>
                <DeleteIcon fontSize="small" color={rows.length === 1 ? 'disabled' : 'error'} />
              </IconButton>
            </Box>
            <Grid container spacing={1.2}>
              <Grid item xs={6}>
                <TextField label="装备编号" size="small" fullWidth value={row.code}
                  onChange={e => updateRow(row.id, 'code', e.target.value)} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="装备名称" size="small" fullWidth value={row.name}
                  onChange={e => updateRow(row.id, 'name', e.target.value)} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="品牌型号" size="small" fullWidth value={row.brand}
                  onChange={e => updateRow(row.id, 'brand', e.target.value)} />
              </Grid>
              <Grid item xs={6}>
                <FormControl size="small" fullWidth>
                  <InputLabel>装备类别</InputLabel>
                  <Select label="装备类别" value={row.category}
                    onChange={e => updateRow(row.id, 'category', e.target.value as string)}>
                    {CATEGORY_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                    <MenuItem value="__custom__">自定义...</MenuItem>
                  </Select>
                </FormControl>
                {row.category === '__custom__' && (
                  <TextField size="small" fullWidth placeholder="自定义类别" value={row.customCategory}
                    onChange={e => updateRow(row.id, 'customCategory', e.target.value)}
                    sx={{ mt: 0.5 }} />
                )}
              </Grid>
              <Grid item xs={6}>
                <TextField label="数量" size="small" fullWidth type="number" value={row.quantity}
                  onChange={e => updateRow(row.id, 'quantity', e.target.value)} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="存放位置" size="small" fullWidth value={row.location}
                  onChange={e => updateRow(row.id, 'location', e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <TextField label="操作人（空则用全局）" size="small" fullWidth value={row.operator}
                  onChange={e => updateRow(row.id, 'operator', e.target.value)} />
              </Grid>
            </Grid>
          </Paper>
        ))}

        {/* 添加行 */}
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          fullWidth
          onClick={addRow}
          sx={{ mb: 2, borderStyle: 'dashed' }}
        >
          添加一行
        </Button>

        <Button variant="contained" fullWidth size="large" onClick={handleSubmit}
          sx={{ bgcolor: '#10218D', borderRadius: 2, height: 48 }}>
          批量提交入库（{rows.filter(r => r.name.trim() || r.code.trim()).length} 条有效）
        </Button>
      </Box>

      <Snackbar open={!!snack} autoHideDuration={2500} onClose={() => setSnack('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snack.includes('成功') ? 'success' : 'warning'} onClose={() => setSnack('')}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
};

export default BatchInbound;

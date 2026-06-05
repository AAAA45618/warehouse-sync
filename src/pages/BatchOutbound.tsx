import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import IconButton from '@mui/material/IconButton';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import { useAppStore } from '../App';
import { Equipment } from '../types';

interface SelectedEquipment {
  equipment: Equipment;
  quantity: string;
  operator: string;
  reason: string;
}

const BatchOutbound: React.FC = () => {
  const navigate = useNavigate();
  const { equipment, batchOutbound } = useAppStore();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Record<string, SelectedEquipment>>({});
  const [globalOperator, setGlobalOperator] = useState('');
  const [globalReason, setGlobalReason] = useState('日常使用');
  const [snack, setSnack] = useState('');

  const filtered = equipment.filter(eq =>
    !search ||
    eq.name.toLowerCase().includes(search.toLowerCase()) ||
    eq.code.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (eq: Equipment) => {
    setSelected(prev => {
      if (prev[eq.id]) {
        const next = { ...prev };
        delete next[eq.id];
        return next;
      }
      return {
        ...prev,
        [eq.id]: { equipment: eq, quantity: '1', operator: globalOperator, reason: globalReason },
      };
    });
  };

  const updateSelected = (id: string, field: keyof SelectedEquipment, value: string) => {
    setSelected(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  const handleSubmit = () => {
    const rows = Object.values(selected);
    if (rows.length === 0) {
      setSnack('请至少选择一个装备');
      return;
    }
    batchOutbound(rows.map(r => ({
      equipmentId: r.equipment.id,
      quantity: Number(r.quantity) || 1,
      operator: r.operator || globalOperator,
      reason: r.reason || globalReason,
    })));
    setSelected({});
    setSnack(`批量出库成功，共 ${rows.length} 种装备`);
  };

  const selectedCount = Object.keys(selected).length;

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Box sx={{ background: 'linear-gradient(135deg, #10218D 0%, #1976D2 100%)', px: 1, pt: 2, pb: 2, color: 'white', display: 'flex', alignItems: 'center' }}>
        <IconButton onClick={() => navigate(-1)} sx={{ color: 'white' }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" fontWeight={700}>批量出库</Typography>
        {selectedCount > 0 && (
          <Box sx={{ ml: 'auto', bgcolor: 'rgba(255,255,255,0.2)', px: 1.5, py: 0.3, borderRadius: 10 }}>
            <Typography variant="caption">已选 {selectedCount}</Typography>
          </Box>
        )}
      </Box>

      <Box sx={{ px: 2, pt: 2, pb: 3 }}>
        {/* 全局设置 */}
        <Paper sx={{ borderRadius: 2, p: 2, mb: 2 }} elevation={0}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5 }}>
            全局设置
          </Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={6}>
              <TextField label="统一操作人" size="small" fullWidth value={globalOperator}
                onChange={e => setGlobalOperator(e.target.value)} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="统一出库原因" size="small" fullWidth value={globalReason}
                onChange={e => setGlobalReason(e.target.value)} />
            </Grid>
          </Grid>
        </Paper>

        {/* 搜索 */}
        <TextField
          fullWidth
          size="small"
          placeholder="搜索装备..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          sx={{ mb: 1.5, bgcolor: 'white', borderRadius: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        />

        {/* 装备列表 */}
        <Paper sx={{ borderRadius: 2 }} elevation={0}>
          {filtered.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body2" color="text.secondary">暂无装备</Typography>
            </Box>
          ) : (
            filtered.map((eq, idx) => {
              const isSelected = !!selected[eq.id];
              const sel = selected[eq.id];
              return (
                <Box key={eq.id}>
                  <Box sx={{ px: 2, py: 1.5, bgcolor: isSelected ? '#EEF2FF' : 'transparent' }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={isSelected}
                          onChange={() => toggleSelect(eq)}
                          sx={{ '&.Mui-checked': { color: '#10218D' } }}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2" fontWeight={600}>{eq.name || '未命名'}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {eq.code ? `编号: ${eq.code} | ` : ''}库存: {eq.stock} | {eq.location || '—'}
                          </Typography>
                        </Box>
                      }
                      sx={{ alignItems: 'flex-start', m: 0 }}
                    />
                    {isSelected && (
                      <Grid container spacing={1} sx={{ mt: 0.5, pl: 4 }}>
                        <Grid item xs={4}>
                          <TextField label="出库数量" size="small" fullWidth type="number"
                            value={sel.quantity}
                            onChange={e => updateSelected(eq.id, 'quantity', e.target.value)} />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField label="操作人" size="small" fullWidth
                            value={sel.operator}
                            onChange={e => updateSelected(eq.id, 'operator', e.target.value)}
                            placeholder={globalOperator || '操作人'} />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField label="原因" size="small" fullWidth
                            value={sel.reason}
                            onChange={e => updateSelected(eq.id, 'reason', e.target.value)}
                            placeholder={globalReason || '原因'} />
                        </Grid>
                      </Grid>
                    )}
                  </Box>
                  {idx < filtered.length - 1 && <Divider />}
                </Box>
              );
            })
          )}
        </Paper>

        <Button
          variant="contained"
          fullWidth
          size="large"
          onClick={handleSubmit}
          disabled={selectedCount === 0}
          sx={{ bgcolor: '#1976D2', borderRadius: 2, height: 48, mt: 2 }}
        >
          {selectedCount > 0 ? `批量出库（${selectedCount} 种装备）` : '请先选择装备'}
        </Button>
      </Box>

      <Snackbar open={!!snack} autoHideDuration={2500} onClose={() => setSnack('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snack.includes('成功') ? 'success' : 'warning'} onClose={() => setSnack('')}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
};

export default BatchOutbound;

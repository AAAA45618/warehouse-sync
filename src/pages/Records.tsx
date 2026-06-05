import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { format } from 'date-fns';
import { useAppStore } from '../App';

const TYPE_LABELS: Record<string, string> = {
  in: '入库',
  out: '出库',
  damage: '报损',
  batch_in: '批量入库',
  batch_out: '批量出库',
};

const TYPE_COLORS: Record<string, 'success' | 'error' | 'warning' | 'info' | 'default'> = {
  in: 'success',
  out: 'error',
  damage: 'warning',
  batch_in: 'success',
  batch_out: 'info',
};

const Records: React.FC = () => {
  const { records, clearRecords } = useAppStore();
  const [search, setSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [snack, setSnack] = useState('');

  const filtered = records.filter(r =>
    !search ||
    r.equipmentName.toLowerCase().includes(search.toLowerCase()) ||
    r.operator.toLowerCase().includes(search.toLowerCase()) ||
    TYPE_LABELS[r.type]?.includes(search)
  );

  const handleClear = () => {
    clearRecords();
    setConfirmClear(false);
    setSnack('操作记录已清空');
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ background: 'linear-gradient(135deg, #10218D 0%, #1976D2 100%)', px: 2, pt: 3, pb: 2, color: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" fontWeight={700}>操作记录</Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>共 {records.length} 条记录</Typography>
          </Box>
          <Button
            size="small"
            startIcon={<DeleteSweepIcon />}
            onClick={() => setConfirmClear(true)}
            sx={{ color: 'rgba(255,255,255,0.85)', borderColor: 'rgba(255,255,255,0.5)', border: '1px solid' }}
          >
            清空
          </Button>
        </Box>
      </Box>

      {/* 搜索 */}
      <Box sx={{ px: 2, pt: 1.5 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="搜索装备名称、操作人、类型..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" color="action" /></InputAdornment>,
          }}
          sx={{ bgcolor: 'white', borderRadius: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        />
      </Box>

      {/* 记录列表 */}
      <Box sx={{ px: 2, pt: 1.5 }}>
        {filtered.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <Typography variant="body2">暂无操作记录</Typography>
          </Box>
        ) : (
          filtered.map((rec) => (
            <Paper key={rec.id} sx={{ mb: 1.5, borderRadius: 2, overflow: 'hidden' }} elevation={0}>
              <Box sx={{ px: 2, py: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={TYPE_LABELS[rec.type] || rec.type}
                      size="small"
                      color={TYPE_COLORS[rec.type] || 'default'}
                      sx={{ height: 20, fontSize: '0.68rem' }}
                    />
                    <Typography variant="subtitle2" fontWeight={600}>
                      {rec.equipmentName || '未知装备'}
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

                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  {rec.operator && (
                    <Typography variant="caption" color="text.secondary">
                      操作人：{rec.operator}
                    </Typography>
                  )}
                  {rec.reason && (
                    <Typography variant="caption" color="text.secondary">
                      原因：{rec.reason}
                    </Typography>
                  )}
                </Box>

                {rec.remark && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    备注：{rec.remark}
                  </Typography>
                )}

                <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 0.3 }}>
                  {rec.timestamp ? format(new Date(rec.timestamp), 'yyyy-MM-dd HH:mm:ss') : ''}
                </Typography>
              </Box>

              {rec.imageUrl && (
                <img
                  src={rec.imageUrl}
                  alt="记录图片"
                  style={{ width: '100%', maxHeight: 120, objectFit: 'cover', display: 'block' }}
                />
              )}
            </Paper>
          ))
        )}
      </Box>

      {/* 清空确认对话框 */}
      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)}>
        <DialogTitle>确认清空记录</DialogTitle>
        <DialogContent>
          <Typography>确定要清空所有操作记录吗？此操作不可撤销。</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmClear(false)}>取消</Button>
          <Button color="error" variant="contained" onClick={handleClear}>清空</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={2000} onClose={() => setSnack('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="success" onClose={() => setSnack('')}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Records;

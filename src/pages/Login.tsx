import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuthContext } from '../App';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuthContext();
  const [tab, setTab] = useState(0);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [snack, setSnack] = useState('');
  const [snackSeverity, setSnackSeverity] = useState<'error' | 'success' | 'info'>('error');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone.trim()) {
      setSnack('请输入手机号');
      setSnackSeverity('error');
      return;
    }
    if (!password.trim()) {
      setSnack('请输入密码');
      setSnackSeverity('error');
      return;
    }
    setLoading(true);
    try {
      await auth.login(phone, password);
      navigate('/home', { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '登录失败';
      setSnack(message);
      setSnackSeverity('error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!phone.trim()) {
      setSnack('请输入手机号');
      setSnackSeverity('error');
      return;
    }
    if (!name.trim()) {
      setSnack('请输入姓名');
      setSnackSeverity('error');
      return;
    }
    if (!password.trim()) {
      setSnack('请输入密码');
      setSnackSeverity('error');
      return;
    }
    if (password !== confirmPassword) {
      setSnack('两次密码不一致');
      setSnackSeverity('error');
      return;
    }
    setLoading(true);
    try {
      await auth.register(phone, password, name);
      navigate('/home', { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '注册失败';
      setSnack(message);
      setSnackSeverity('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#F5F7FA',
        px: 2,
      }}
    >
      {/* Logo区域 */}
      <Box sx={{ mb: 3, textAlign: 'center' }}>
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            bgcolor: '#10218D',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 1.5,
          }}
        >
          <Typography variant="h4" sx={{ color: 'white', fontWeight: 800 }}>
            蓝
          </Typography>
        </Box>
        <Typography variant="h6" fontWeight={800} color="#10218D">
          蓟州蓝天救援队
        </Typography>
        <Typography variant="caption" color="text.secondary">
          仓库管理系统
        </Typography>
      </Box>

      {/* 登录/注册卡片 */}
      <Card sx={{ width: '100%', maxWidth: 400, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 0 }}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="fullWidth"
            sx={{
              '& .MuiTab-root': { fontWeight: 700, py: 2 },
              '& .MuiTabs-indicator': { bgcolor: '#10218D', height: 3 },
              '& .Mui-selected': { color: '#10218D' },
            }}
          >
            <Tab label="登录" />
            <Tab label="注册" />
          </Tabs>

          <Box sx={{ px: 3, pt: 3, pb: 3 }}>
            {tab === 0 ? (
              /* 登录表单 */
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="手机号"
                  size="small"
                  fullWidth
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="请输入手机号"
                />
                <TextField
                  label="密码"
                  size="small"
                  fullWidth
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  onKeyDown={e => { if (e.key === 'Enter') handleLogin(); }}
                />
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={handleLogin}
                  disabled={loading}
                  sx={{
                    bgcolor: '#10218D',
                    borderRadius: 2,
                    height: 48,
                    fontWeight: 700,
                    '&:hover': { bgcolor: '#0D1A73' },
                  }}
                >
                  {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : '登录'}
                </Button>
              </Box>
            ) : (
              /* 注册表单 */
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="手机号"
                  size="small"
                  fullWidth
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="请输入手机号"
                />
                <TextField
                  label="姓名"
                  size="small"
                  fullWidth
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="请输入真实姓名"
                />
                <TextField
                  label="密码"
                  size="small"
                  fullWidth
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="请设置密码（至少6位）"
                />
                <TextField
                  label="确认密码"
                  size="small"
                  fullWidth
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="请再次输入密码"
                  onKeyDown={e => { if (e.key === 'Enter') handleRegister(); }}
                />
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={handleRegister}
                  disabled={loading}
                  sx={{
                    bgcolor: '#10218D',
                    borderRadius: 2,
                    height: 48,
                    fontWeight: 700,
                    '&:hover': { bgcolor: '#0D1A73' },
                  }}
                >
                  {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : '注册'}
                </Button>
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* 底部信息 */}
      <Typography variant="caption" color="text.disabled" sx={{ mt: 3 }}>
        蓟州蓝天救援队仓库管理系统 v2.0.0
      </Typography>

      <Snackbar open={!!snack} autoHideDuration={3000} onClose={() => setSnack('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snackSeverity} onClose={() => setSnack('')}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Login;

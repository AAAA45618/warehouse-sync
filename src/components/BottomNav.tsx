import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper from '@mui/material/Paper';
import HomeIcon from '@mui/icons-material/Home';
import InventoryIcon from '@mui/icons-material/Inventory2';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PersonIcon from '@mui/icons-material/Person';

const NAV_ITEMS = [
  { label: '首页', value: '/home', icon: <HomeIcon /> },
  { label: '库存', value: '/inventory', icon: <InventoryIcon /> },
  { label: '记录', value: '/records', icon: <ListAltIcon /> },
  { label: '我的', value: '/mine', icon: <PersonIcon /> },
];

const MAIN_ROUTES = ['/home', '/inventory', '/records', '/mine'];

const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // 只在主页路由显示底部导航
  const currentPath = location.pathname;
  const activeValue = MAIN_ROUTES.find(r => currentPath.startsWith(r)) || '/home';

  if (!MAIN_ROUTES.some(r => currentPath.startsWith(r))) {
    return null;
  }

  return (
    <Paper
      sx={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: 480,
        zIndex: 1100,
        borderRadius: 0,
      }}
      elevation={3}
    >
      <BottomNavigation
        value={activeValue}
        onChange={(_, newValue: string) => navigate(newValue)}
        showLabels
        sx={{ height: 64 }}
      >
        {NAV_ITEMS.map(item => (
          <BottomNavigationAction
            key={item.value}
            label={item.label}
            value={item.value}
            icon={item.icon}
            sx={{
              '&.Mui-selected': {
                color: '#10218D',
              },
              minWidth: 0,
              fontSize: '0.7rem',
            }}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
};

export default BottomNav;

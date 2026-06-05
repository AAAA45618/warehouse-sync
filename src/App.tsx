import React, { createContext, useContext, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import { useAuth } from './hooks/useAuth';
import { useStore } from './hooks/useStore';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Inventory from './pages/Inventory';
import Records from './pages/Records';
import Mine from './pages/Mine';
import InboundForm from './pages/InboundForm';
import OutboundForm from './pages/OutboundForm';
import DamageForm from './pages/DamageForm';
import BatchInbound from './pages/BatchInbound';
import BatchOutbound from './pages/BatchOutbound';
import AlertList from './pages/AlertList';
import { User } from './types';

// Auth context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  register: () => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuthContext(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}

// Global store context
export type StoreContextType = ReturnType<typeof useStore>;
export const StoreContext = createContext<StoreContextType | null>(null);

export function useAppStore(): StoreContextType {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useAppStore must be used within StoreProvider');
  return ctx;
}

/** 已认证的应用主体 */
const AuthenticatedApp: React.FC<{ user: User | null }> = ({ user }) => {
  const store = useStore(true, user);

  return (
    <StoreContext.Provider value={store}>
      <HashRouter>
        <Box
          sx={{
            maxWidth: 480,
            mx: 'auto',
            minHeight: '100vh',
            bgcolor: 'background.default',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Main content area */}
          <Box sx={{ pb: 8 }}>
            <Routes>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<Home />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/records" element={<Records />} />
              <Route path="/mine" element={<Mine />} />
              <Route path="/inbound" element={<InboundForm />} />
              <Route path="/outbound" element={<OutboundForm />} />
              <Route path="/damage" element={<DamageForm />} />
              <Route path="/batch-inbound" element={<BatchInbound />} />
              <Route path="/batch-outbound" element={<BatchOutbound />} />
              <Route path="/alert-list" element={<AlertList />} />
            </Routes>
          </Box>
          {/* Fixed bottom navigation */}
          <BottomNav />
        </Box>
      </HashRouter>
    </StoreContext.Provider>
  );
};

const App: React.FC = () => {
  const auth = useAuth();

  const authContextValue = useMemo(() => ({
    user: auth.user,
    loading: auth.loading,
    login: auth.login,
    register: auth.register,
    logout: auth.logout,
    isAuthenticated: auth.isAuthenticated,
  }), [auth.user, auth.loading, auth.login, auth.register, auth.logout, auth.isAuthenticated]);

  if (auth.loading) {
    return (
      <Box sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#F5F7FA',
      }}>
        加载中...
      </Box>
    );
  }

  // 免登录模式：直接进入主界面
  return (
    <AuthContext.Provider value={authContextValue}>
      <AuthenticatedApp user={auth.user} />
    </AuthContext.Provider>
  );
};

export default App;

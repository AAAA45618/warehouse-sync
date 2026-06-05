import { CapacitorConfig } from '@capacitor/cli';

/**
 * Capacitor 配置文件
 * 
 * 局域网模式：APK 连接同一 WiFi 下的后端服务器
 * 修改 SERVER_IP 为后端机器的局域网 IP（如 192.168.1.100）
 * 
 * 查看后端机器 IP 命令：
 *   Windows: ipconfig | findstr IPv4
 *   Mac/Linux: ifconfig | grep "inet "
 */

// ⚙️ 修改这里：后端服务器的局域网 IP 地址
const SERVER_IP = process.env.VITE_SERVER_IP || '192.168.1.100';
const SERVER_PORT = process.env.VITE_SERVER_PORT || '3000';

const config: CapacitorConfig = {
  appId: 'com.jizhourescue.warehouse',
  appName: '蓟州蓝天仓库',
  webDir: 'dist',
  // 局域网模式：APK 访问局域网后端
  server: {
    // 开发时取消注释下面这行，指向开发服务器（热更新）：
    // url: `http://${SERVER_IP}:5173`,
    // cleartext: true,
  },
  android: {
    // 允许明文 HTTP 请求（局域网 IP 非 HTTPS）
    allowMixedContent: true,
    // 允许 HTTP 明文流量（Android 9+ 默认只允许 HTTPS）
    useLegacyBridge: false,
  },
  plugins: {
    // 可在此添加 Capacitor 插件配置
  },
};

export default config;

// 导出服务器地址供前端使用
export const API_BASE_URL = `http://${SERVER_IP}:${SERVER_PORT}`;

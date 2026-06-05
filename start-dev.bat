@echo off
chcp 65001 >nul
title 蓟州蓝天救援队仓库管理系统 - 开发模式

echo ================================================
echo   蓟州蓝天救援队仓库管理系统 开发启动
echo ================================================
echo.

:: 检查 MongoDB 服务
sc query MongoDB >nul 2>&1
if %errorlevel%==0 (
    echo [1/3] MongoDB 服务运行中...
) else (
    echo [1/3] 正在启动 MongoDB 服务...
    net start MongoDB
    if %errorlevel% neq 0 (
        echo [ERROR] MongoDB 启动失败！请手动启动服务。
        pause
        exit /b 1
    )
)

echo [2/3] 启动后端服务（端口3000）...
start "后端服务" cmd /k "cd /d %~dp0server && set MONGODB_URI=mongodb://127.0.0.1:27017/warehouse && node --import tsx/esm src/app.ts"

:: 等待后端启动
timeout /t 3 /nobreak >nul

echo [3/3] 启动前端开发服务（端口5173）...
start "前端服务" cmd /k "cd /d %~dp0 && node node_modules/vite/bin/vite.js --host"

:: 等待前端启动
timeout /t 3 /nobreak >nul

echo.
echo ================================================
echo   启动完成！
echo   本机访问:  http://localhost:5173
echo   手机访问:  http://192.168.1.98:5173
echo ================================================
echo.
echo 关闭此窗口不会停止服务，请分别关闭"后端服务"和"前端服务"窗口。
pause

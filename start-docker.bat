@echo off
chcp 65001 >nul
title 蓟州蓝天救援队仓库管理系统 - Docker 部署

echo ================================================
echo   蓟州蓝天救援队仓库管理系统 Docker 部署
echo ================================================
echo.

set COMPOSE_PATH="C:\Program Files\Docker\Docker\resources\bin\docker-compose.exe"
set COMPOSE_FILE=docker\docker-compose.yml

:: 检查 Docker Desktop 是否运行
docker ps >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker Desktop 未运行！
    echo.
    echo 请先双击桌面上的 Docker Desktop 图标启动它，
    echo 等待系统托盘的 Docker 图标变为绿色后，再运行此脚本。
    echo.
    pause
    exit /b 1
)
echo [OK] Docker Desktop 运行中

:: 检查 docker-compose 文件
if not exist %COMPOSE_FILE% (
    echo [ERROR] 找不到 %COMPOSE_FILE%
    pause
    exit /b 1
)

echo.
echo 选择操作：
echo   1. 构建并启动（首次部署）
echo   2. 仅启动（已构建过）
echo   3. 查看服务状态
echo   4. 停止所有服务
echo   5. 查看后端日志
echo.
set /p choice="请输入选项 (1-5): "

if "%choice%"=="1" goto BUILD_START
if "%choice%"=="2" goto START
if "%choice%"=="3" goto STATUS
if "%choice%"=="4" goto STOP
if "%choice%"=="5" goto LOGS
goto END

:BUILD_START
echo.
echo [构建] 正在构建 Docker 镜像（首次构建较慢，请耐心等待）...
%COMPOSE_PATH% -f %COMPOSE_FILE% build
if %errorlevel% neq 0 (
    echo [ERROR] 构建失败！
    pause
    exit /b 1
)

:START
echo.
echo [启动] 正在启动所有服务...
%COMPOSE_PATH% -f %COMPOSE_FILE% up -d
if %errorlevel% neq 0 (
    echo [ERROR] 启动失败！
    pause
    exit /b 1
)
echo.
echo ================================================
echo   部署完成！访问: http://localhost
echo ================================================
goto STATUS

:STATUS
echo.
%COMPOSE_PATH% -f %COMPOSE_FILE% ps
goto END

:STOP
echo.
echo [停止] 正在停止所有服务...
%COMPOSE_PATH% -f %COMPOSE_FILE% down
echo 所有服务已停止。
goto END

:LOGS
echo.
%COMPOSE_PATH% -f %COMPOSE_FILE% logs -f server

:END
pause

@echo off
chcp 65001 >nul
title 蓟州蓝天仓库 - APK构建

echo.
echo ╔══════════════════════════════════════╗
echo ║   蓟州蓝天仓库 APK 打包工具          ║
echo ║   使用 Capacitor + Gradle 构建       ║
echo ╚══════════════════════════════════════╝
echo.

:: ────────────────────────────────────────
:: 检查 JAVA_HOME
:: ────────────────────────────────────────
if not defined JAVA_HOME (
    echo [错误] 未找到 JAVA_HOME 环境变量！
    echo.
    echo  请先安装 JDK 17 并设置 JAVA_HOME：
    echo  1. 下载: https://adoptium.net/zh-CN/temurin/releases/?version=17
    echo  2. 安装后设置 JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot
    echo  3. 在 PATH 中添加 %%JAVA_HOME%%\bin
    echo.
    pause
    exit /b 1
)
echo [√] JDK: %JAVA_HOME%

:: ────────────────────────────────────────
:: 检查 ANDROID_HOME
:: ────────────────────────────────────────
if not defined ANDROID_HOME (
    if exist "%LOCALAPPDATA%\Android\Sdk" (
        set ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk
        echo [√] Android SDK: %ANDROID_HOME% (自动检测)
    ) else (
        echo [错误] 未找到 ANDROID_HOME 环境变量！
        echo.
        echo  请先安装 Android Studio 并配置 SDK：
        echo  1. 下载: https://developer.android.google.cn/studio
        echo  2. 安装后打开 Android Studio → SDK Manager
        echo  3. 安装 Android API 34 (Android 14)
        echo  4. 设置 ANDROID_HOME=%%LOCALAPPDATA%%\Android\Sdk
        echo.
        pause
        exit /b 1
    )
)
echo [√] Android SDK: %ANDROID_HOME%

:: ────────────────────────────────────────
:: 让用户确认后端 IP
:: ────────────────────────────────────────
echo.
echo ────────────────────────────────────────
echo  配置后端 IP 地址
echo ────────────────────────────────────────
echo  APK 将连接局域网内的后端服务器
echo  请在 .env.android 中修改 VITE_API_BASE_URL
echo.
type .env.android 2>nul | findstr VITE_API_BASE_URL
echo.
set /p CONFIRM=确认 IP 已正确配置? (y/n): 
if /i not "%CONFIRM%"=="y" (
    echo 请先修改 .env.android 文件中的 IP 地址，然后重新运行。
    pause
    exit /b 0
)

:: ────────────────────────────────────────
:: 第一步：前端构建
:: ────────────────────────────────────────
echo.
echo [1/3] 构建前端（Android 模式）...
call npm run build -- --mode android
if errorlevel 1 (
    echo [错误] 前端构建失败！
    pause
    exit /b 1
)
echo [√] 前端构建完成

:: ────────────────────────────────────────
:: 第二步：同步到 Android 工程
:: ────────────────────────────────────────
echo.
echo [2/3] 同步 Web 资产到 Android 工程...
call npx cap sync android
if errorlevel 1 (
    echo [错误] Capacitor sync 失败！
    pause
    exit /b 1
)
echo [√] 同步完成

:: ────────────────────────────────────────
:: 第三步：Gradle 打包 APK
:: ────────────────────────────────────────
echo.
echo [3/3] Gradle 打包 APK（首次可能需要下载 Gradle，请等待）...
cd android
set PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%PATH%

call gradlew.bat assembleDebug
if errorlevel 1 (
    echo.
    echo [错误] APK 构建失败！
    echo 常见原因：
    echo   1. Java 版本不兼容（需要 JDK 17）
    echo   2. Android SDK Build Tools 未安装
    echo      解决：打开 Android Studio → SDK Manager → SDK Tools → 安装 Build Tools
    echo   3. 网络问题（Gradle 下载失败）
    echo      解决：见下方 Gradle 代理配置说明
    cd ..
    pause
    exit /b 1
)
cd ..

:: ────────────────────────────────────────
:: 完成！显示 APK 路径
:: ────────────────────────────────────────
echo.
echo ════════════════════════════════════════
echo   ✓ APK 打包完成！
echo ════════════════════════════════════════
echo.
echo  APK 文件位置：
echo  android\app\build\outputs\apk\debug\app-debug.apk
echo.
echo  安装方式：
echo  1. 用数据线连接手机（开启开发者模式 + USB 调试）
echo     执行：adb install android\app\build\outputs\apk\debug\app-debug.apk
echo.
echo  2. 或者直接把 APK 文件发到手机上安装
echo     （手机需要开启"允许未知来源"安装）
echo.

if exist "android\app\build\outputs\apk\debug\app-debug.apk" (
    echo  文件大小：
    dir "android\app\build\outputs\apk\debug\app-debug.apk" | findstr "app-debug"
)
echo.
pause

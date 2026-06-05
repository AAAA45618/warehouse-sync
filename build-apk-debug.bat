@echo off
set JAVA_HOME=C:\Program Files\Microsoft\jdk-17.0.19.10-hotspot
set ANDROID_HOME=C:\Users\29597\AppData\Local\Android\Sdk
set PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%PATH%

echo JAVA_HOME=%JAVA_HOME%
echo ANDROID_HOME=%ANDROID_HOME%
java -version

cd /d C:\Users\29597\WorkBuddy\2026-05-26-09-43-37\warehouse-sync\android
echo.
echo ===========================
echo  Starting assembleDebug...
echo ===========================
call gradlew.bat assembleDebug

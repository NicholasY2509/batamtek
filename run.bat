@echo off
title Menjalankan Web Batam Teknik

echo ====================================================
echo   Menjalankan Web Batam Teknik (Local Server)
echo ====================================================

:: 1. Cek & Jalankan MySQL dari XAMPP jika belum berjalan
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] MySQL sudah aktif di port 3307.
) else (
    echo [..] Memulai MySQL XAMPP...
    start "" /B "D:\xampp\mysql\bin\mysqld.exe" --defaults-file="D:\xampp\mysql\bin\my.ini" --standalone
    timeout /t 2 /nobreak >nul
)

:: 2. Set PATH agar menggunakan PHP 8.2 WinGet
set "PHP82_PATH=C:\Users\Hp\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.2_Microsoft.Winget.Source_8wekyb3d8bbwe"
set "PATH=%PHP82_PATH%;%PATH%"

:: 3. Jalankan Vite (Frontend Dev Server) di jendela baru
echo [..] Memulai Vite (npm.cmd run dev)...
start "Vite Dev Server" cmd /k "npm.cmd run dev"

:: 4. Buka browser otomatis
timeout /t 2 /nobreak >nul
start http://127.0.0.1:8000

:: 5. Jalankan Laravel PHP Artisan Serve
echo [..] Memulai Laravel Backend Server di http://127.0.0.1:8000
echo ====================================================
echo Tekan CTRL + C di jendela ini untuk mematikan artisan serve.
echo ====================================================
"%PHP82_PATH%\php.exe" artisan serve --port=8000

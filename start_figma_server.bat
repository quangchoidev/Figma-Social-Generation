@echo off
title Figma MCP Intermediate Server
echo ========================================================
echo   KHOI DONG SERVER TRUNG GIAN (FIGMA MCP)
echo ========================================================
echo.
echo 1. Hay dam bao ban da cai dat figma-mcp-server
echo 2. Hay dam bao ban da bat Plugin trong Figma Desktop
echo.

:: Cấu hình đường dẫn tới thư mục repo figma-mcp-server
:: Mặc định bộ cài này đặt nó trong figma-mcp-server\mcp
set SERVER_DIR=%~dp0figma-mcp-server\mcp

if exist "%SERVER_DIR%\dist\index.js" (
    cd /d "%SERVER_DIR%"
    echo Dang khoi dong server tai: %CD%
    echo Server dang cho ket noi tu Figma Plugin...
    echo.
    node dist\index.js
) else (
    echo [LOI] Khong tim thay file dist\index.js tai %SERVER_DIR%
    echo Vui long truy cap vao thu muc 'figma-mcp-server\mcp' va chay:
    echo 1. npm install
    echo 2. npm run build
    echo.
    echo Bam phim bat ky de thoat...
    pause > nul
)

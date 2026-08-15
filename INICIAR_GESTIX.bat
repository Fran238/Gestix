@echo off
title GESTIX - Sistema de Gestion de Talleres
echo ===================================================
echo             INICIANDO SISTEMA GESTIX
echo ===================================================
echo.
echo 1. Iniciando Servidor Backend .NET 8 (API REST)...
start "GESTIX Backend (.NET)" cmd /k "cd backend\Gestix.Api && "C:\Program Files\dotnet\dotnet.exe" run --urls http://localhost:5000"

echo.
echo 2. Iniciando Aplicacion Frontend Movil (Ionic)...
start "GESTIX Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo 3. Abriendo la aplicacion en el navegador...
timeout /t 3 >nul
start http://localhost:5173

echo.
echo ===================================================
echo   GESTIX esta listo!
echo   Usuario: admin
echo   Contrasena: 1234
echo ===================================================
timeout /t 5 >nul

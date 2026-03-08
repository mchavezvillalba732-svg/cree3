@echo off
setlocal EnableDelayedExpansion

cd /d "%~dp0"

echo ==========================================
echo   Instalador automatico - Portal CREE
echo ==========================================

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Node.js no esta instalado.
  echo Instale Node.js desde: https://nodejs.org
  pause
  exit /b 1
)

where npm >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] npm no esta disponible.
  pause
  exit /b 1
)

echo [OK] Node.js y npm detectados.

if not exist "frontend" mkdir "frontend"
if not exist "backend" mkdir "backend"
if not exist "admin" mkdir "admin"
if not exist "database" mkdir "database"
if not exist "assets\images" mkdir "assets\images"
if not exist "assets\icons" mkdir "assets\icons"

echo [OK] Estructura de carpetas verificada.

if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env" >nul
  echo [OK] Archivo backend\.env creado.
) else (
  echo [OK] Archivo backend\.env ya existe.
)

echo [INFO] Instalando dependencias del backend...
cd /d "%~dp0backend"
call npm.cmd install
if %errorlevel% neq 0 (
  echo [ERROR] Fallo npm install en backend.
  pause
  exit /b 1
)
echo [OK] Dependencias instaladas.

cd /d "%~dp0"

set "DB_HOST=localhost"
set "DB_PORT=3306"
set "DB_USER=root"
set "DB_PASS="
set "DB_NAME=cree_db"

for /f "usebackq tokens=1,* delims==" %%A in ("backend\.env") do (
  if /I "%%A"=="DB_HOST" set "DB_HOST=%%B"
  if /I "%%A"=="DB_PORT" set "DB_PORT=%%B"
  if /I "%%A"=="DB_USER" set "DB_USER=%%B"
  if /I "%%A"=="DB_PASSWORD" set "DB_PASS=%%B"
  if /I "%%A"=="DB_NAME" set "DB_NAME=%%B"
)

echo.
echo [INFO] Intentando importar base de datos automaticamente...
where mysql >nul 2>nul
if %errorlevel% neq 0 (
  echo [WARN] No se encontro cliente mysql en PATH.
  echo [WARN] Instale MySQL/MariaDB o agregue mysql.exe al PATH para import automatico.
) else (
  if "%DB_PASS%"=="" (
    mysql -h "%DB_HOST%" -P %DB_PORT% -u "%DB_USER%" < "%~dp0database\cree_db.sql"
  ) else (
    mysql -h "%DB_HOST%" -P %DB_PORT% -u "%DB_USER%" -p"%DB_PASS%" < "%~dp0database\cree_db.sql"
  )

  if %errorlevel% neq 0 (
    echo [WARN] No se pudo importar la base automaticamente.
    echo [WARN] Revise credenciales en backend\.env o el servicio MySQL.
  ) else (
    echo [OK] Base de datos importada correctamente.
  )
)

echo.
echo [INFO] Iniciando backend...
set "APP_PORT=3000"
for %%P in (3000 3001 3002 3003 3004 3005 3006 3007 3008 3009 3010) do (
  netstat -ano | findstr /r /c:":%%P .*LISTENING" >nul 2>nul
  if errorlevel 1 (
    set "APP_PORT=%%P"
    goto port_ok
  )
)
:port_ok
echo [INFO] Puerto seleccionado: !APP_PORT!
start "CREE Backend" /min cmd /c "cd /d %~dp0backend && set PORT=!APP_PORT! && npm.cmd start"

echo [INFO] Esperando backend en http://127.0.0.1:!APP_PORT! ...
set /a RETRIES=0
:wait_backend
set /a RETRIES+=1
powershell -NoProfile -Command "try{if((Invoke-WebRequest -Uri 'http://127.0.0.1:!APP_PORT!/blog-cree/index.html' -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200){exit 0}else{exit 1}}catch{exit 1}" >nul 2>nul
if %errorlevel% equ 0 goto backend_up
if %RETRIES% geq 20 goto backend_timeout
timeout /t 1 >nul
goto wait_backend

:backend_up
echo [OK] Backend activo.
goto open_pages

:backend_timeout
echo [WARN] No se pudo confirmar backend a tiempo. Se abriran las paginas igual.

:open_pages

echo [INFO] Abriendo portal en el navegador...
start "" "http://127.0.0.1:!APP_PORT!/blog-cree"
timeout /t 1 >nul
start "" "http://127.0.0.1:!APP_PORT!/blog-cree/admin/dashboard.html"

echo.
echo ==========================================
echo Listo.
echo Portal: http://127.0.0.1:!APP_PORT!/blog-cree
echo Admin : http://127.0.0.1:!APP_PORT!/blog-cree/admin/dashboard.html
echo Usuario admin: admin
echo Password     : admin123
echo ==========================================

echo.
echo Si no carga contenido, revise MySQL y backend\.env.
pause
exit /b 0

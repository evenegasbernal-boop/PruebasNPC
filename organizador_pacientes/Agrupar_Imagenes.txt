@echo off
chcp 65001 >nul
setlocal EnableExtensions DisableDelayedExpansion
title Agrupar imagenes de Descargas para depurar

rem =====================================================================
rem  CONFIGURACION
rem =====================================================================
set "NOMBRE_CARPETA=Imagenes_para_depurar"
set "EXTS=*.jpg *.jpeg *.png *.gif *.bmp *.heic *.heif *.webp *.tif *.tiff *.jfif *.dng *.cr2 *.nef *.arw"
rem =====================================================================

for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('MyDocuments')"`) do set "DOCS=%%D"
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "(New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path"`) do set "DESCARGAS=%%D"
if not defined DOCS set "DOCS=%USERPROFILE%\Documents"
if not defined DESCARGAS set "DESCARGAS=%USERPROFILE%\Downloads"

set "BASE=%DOCS%\%NOMBRE_CARPETA%"
set "LOG=%BASE%\registro_movidos.txt"
set "LISTA=%TEMP%\agrupar_img_%RANDOM%.txt"

:menu
cls
echo ============================================================
echo   AGRUPAR IMAGENES DE DESCARGAS PARA DEPURAR
echo ============================================================
echo   Origen:  %DESCARGAS%
echo   Destino: %BASE%
echo.
echo   1. Agrupar todas las imagenes de Descargas
echo   2. Abrir la carpeta para depurar (borra lo que no quieras)
echo   3. Devolver a Descargas las imagenes que quedaron
echo   4. Salir
echo.
set "OP="
set /p "OP=Elige una opcion (1-4): "
if "%OP%"=="1" goto agrupar
if "%OP%"=="2" (if not exist "%BASE%" mkdir "%BASE%") & start "" explorer "%BASE%" & goto menu
if "%OP%"=="3" goto devolver
if "%OP%"=="4" goto salir
goto menu

rem =====================================================================
:agrupar
echo.
echo Buscando imagenes en Descargas (incluye subcarpetas)...
type nul > "%LISTA%"
if exist "%DESCARGAS%" (
  pushd "%DESCARGAS%"
  dir /s /b /a-d %EXTS% 2>nul >> "%LISTA%"
  popd
)
set "TOTAL=0"
for /f %%N in ('type "%LISTA%" ^| find /c /v ""') do set "TOTAL=%%N"
if "%TOTAL%"=="0" (
  echo No se encontraron imagenes en Descargas.
  del "%LISTA%" >nul 2>&1
  pause
  goto menu
)
echo.
echo Imagenes encontradas en Descargas: %TOTAL%
echo Se MOVERAN a: %BASE%
echo Se guarda un registro para poder devolverlas con la opcion 3.
set "OK="
set /p "OK=Continuar? (S/N): "
if /i not "%OK%"=="S" (
  del "%LISTA%" >nul 2>&1
  goto menu
)

if not exist "%BASE%" mkdir "%BASE%"
set "MOVIDAS=0"
set "ERRORES=0"
for /f "usebackq delims=" %%F in ("%LISTA%") do call :mover_una "%%F"
del "%LISTA%" >nul 2>&1
echo.
echo ------------------------------------------------------------
echo  Imagenes movidas: %MOVIDAS%    Con error: %ERRORES%
echo ------------------------------------------------------------
echo Ahora se abrira la carpeta. Cambia la vista a "Iconos grandes"
echo para revisarlas y borra las que no necesites.
pause
start "" explorer "%BASE%"
goto menu

rem =====================================================================
:devolver
if not exist "%LOG%" (
  echo.
  echo No hay registro de imagenes movidas. Nada que devolver.
  pause
  goto menu
)
echo.
echo Las imagenes que sigan en %BASE%
echo volveran a Descargas, a la subcarpeta de donde salieron. Las que borraste no.
set "OK="
set /p "OK=Continuar? (S/N): "
if /i not "%OK%"=="S" goto menu
set "DEVUELTAS=0"
set "OMITIDAS=0"
for /f "usebackq tokens=1,2 delims=|" %%A in ("%LOG%") do call :devolver_una "%%A" "%%B"
ren "%LOG%" "registro_devueltas_%RANDOM%.txt"
echo.
echo Devueltas: %DEVUELTAS%    Omitidas (ya existian en Descargas): %OMITIDAS%
pause
goto menu

rem =====================================================================
rem  SUBRUTINAS
rem =====================================================================
:mover_una
rem %1 = archivo
if not exist "%~1" exit /b 0
set "ORIG=%~1"
set "NOMBRE=%~n1"
set "EXTN=%~x1"
set "OBJ=%BASE%\%NOMBRE%%EXTN%"
set "I=1"
:mu_unico
if not exist "%OBJ%" goto mu_mover
set /a I+=1
set "OBJ=%BASE%\%NOMBRE% (%I%)%EXTN%"
goto mu_unico
:mu_mover
move "%ORIG%" "%OBJ%" >nul 2>&1
if errorlevel 1 (
  set /a ERRORES+=1
  echo   [ERROR] "%NOMBRE%%EXTN%"
  exit /b 0
)
set /a MOVIDAS+=1
setlocal EnableDelayedExpansion
>>"!LOG!" echo !ORIG!^|!OBJ!
endlocal
set /a R=MOVIDAS %% 50
if "%R%"=="0" echo   ... %MOVIDAS% movidas
exit /b 0

:devolver_una
rem %1 = ruta original   %2 = ruta actual
if not exist "%~2" exit /b 0
if exist "%~1" (
  set /a OMITIDAS+=1
  exit /b 0
)
if not exist "%~dp1" mkdir "%~dp1"
move "%~2" "%~1" >nul 2>&1 && set /a DEVUELTAS+=1
exit /b 0

:salir
if exist "%LISTA%" del "%LISTA%" >nul 2>&1
endlocal
exit /b 0

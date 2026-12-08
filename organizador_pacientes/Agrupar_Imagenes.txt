@echo off
chcp 65001 >nul
setlocal EnableExtensions DisableDelayedExpansion
title Agrupar imagenes para depurar

rem =====================================================================
rem  CONFIGURACION
rem =====================================================================
rem  Carpeta que se crea dentro de Documentos
set "NOMBRE_CARPETA=Imagenes_para_depurar"
rem  Extensiones que se consideran imagen
set "EXTS=*.jpg *.jpeg *.png *.gif *.bmp *.heic *.heif *.webp *.tif *.tiff *.jfif *.dng *.cr2 *.nef *.arw"
rem  Carpetas que NO se tocan (se ignoran si la ruta contiene este texto)
set "EXCLUIR1=\Pacientes\"
rem =====================================================================

for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('MyDocuments')"`) do set "DOCS=%%D"
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('Desktop')"`) do set "ESCRITORIO=%%D"
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('MyPictures')"`) do set "IMAGENES=%%D"
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "(New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path"`) do set "DESCARGAS=%%D"
if not defined DOCS set "DOCS=%USERPROFILE%\Documents"
if not defined ESCRITORIO set "ESCRITORIO=%USERPROFILE%\Desktop"
if not defined IMAGENES set "IMAGENES=%USERPROFILE%\Pictures"
if not defined DESCARGAS set "DESCARGAS=%USERPROFILE%\Downloads"

set "BASE=%DOCS%\%NOMBRE_CARPETA%"
set "LOG=%BASE%\registro_movidos.txt"
set "TMPL=%TEMP%\agrupar_img_%RANDOM%"

:menu
cls
echo ============================================================
echo   AGRUPAR IMAGENES PARA DEPURAR
echo ============================================================
echo   Junta en una sola carpeta las imagenes de:
echo     Descargas, Escritorio, Documentos e Imagenes
echo   Destino: %BASE%
echo.
echo   1. Agrupar todas las imagenes
echo   2. Abrir la carpeta para depurar (borra lo que no quieras)
echo   3. Devolver las imagenes que quedaron a su lugar original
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
echo Buscando imagenes... (puede tardar un poco)
call :buscar Descargas "%DESCARGAS%"
call :buscar Escritorio "%ESCRITORIO%"
call :buscar Documentos "%DOCS%"
call :buscar Imagenes "%IMAGENES%"

set "TOTAL=0"
for %%L in (Descargas Escritorio Documentos Imagenes) do call :contar %%L
if "%TOTAL%"=="0" (
  echo No se encontraron imagenes.
  call :limpiar_tmp
  pause
  goto menu
)
echo.
echo Imagenes encontradas:
for %%L in (Descargas Escritorio Documentos Imagenes) do call :mostrar_conteo %%L
echo   TOTAL ............ %TOTAL%
echo.
echo Se MOVERAN a: %BASE%
echo (cada una en una subcarpeta segun de donde venga)
echo Se guarda un registro para poder devolverlas con la opcion 3.
set "OK="
set /p "OK=Continuar? (S/N): "
if /i not "%OK%"=="S" (
  call :limpiar_tmp
  goto menu
)

if not exist "%BASE%" mkdir "%BASE%"
set "MOVIDAS=0"
set "ERRORES=0"
for %%L in (Descargas Escritorio Documentos Imagenes) do call :mover_lista %%L
call :limpiar_tmp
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
echo volveran a la carpeta de donde salieron. Las que borraste no.
set "OK="
set /p "OK=Continuar? (S/N): "
if /i not "%OK%"=="S" goto menu
set "DEVUELTAS=0"
set "OMITIDAS=0"
for /f "usebackq tokens=1,2 delims=|" %%A in ("%LOG%") do call :devolver_una "%%A" "%%B"
ren "%LOG%" "registro_devueltas_%RANDOM%.txt"
echo.
echo Devueltas: %DEVUELTAS%    Omitidas (ya existian en el origen): %OMITIDAS%
pause
goto menu

rem =====================================================================
rem  SUBRUTINAS
rem =====================================================================
:buscar
rem %1 = etiqueta   %2 = carpeta
type nul > "%TMPL%_%~1.txt"
if not exist "%~2" exit /b 0
pushd "%~2"
dir /s /b /a-d %EXTS% 2>nul | find /v /i "\%NOMBRE_CARPETA%\" | find /v /i "%EXCLUIR1%" >> "%TMPL%_%~1.txt"
popd
exit /b 0

:contar
set "N=0"
for /f %%N in ('type "%TMPL%_%~1.txt" ^| find /c /v ""') do set "N=%%N"
set /a TOTAL+=N
set "CNT_%~1=%N%"
exit /b 0

:mostrar_conteo
call echo   %~1 ............ %%CNT_%~1%%
exit /b 0

:mover_lista
for /f "usebackq delims=" %%F in ("%TMPL%_%~1.txt") do call :mover_una "%%F" "%~1"
exit /b 0

:mover_una
rem %1 = archivo   %2 = etiqueta de origen
if not exist "%~1" exit /b 0
set "ORIG=%~1"
set "NOMBRE=%~n1"
set "EXTN=%~x1"
set "DESTDIR=%BASE%\%~2"
if not exist "%DESTDIR%" mkdir "%DESTDIR%"
set "OBJ=%DESTDIR%\%NOMBRE%%EXTN%"
set "I=1"
:mu_unico
if not exist "%OBJ%" goto mu_mover
set /a I+=1
set "OBJ=%DESTDIR%\%NOMBRE% (%I%)%EXTN%"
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

:limpiar_tmp
for %%L in (Descargas Escritorio Documentos Imagenes) do if exist "%TMPL%_%%L.txt" del "%TMPL%_%%L.txt" >nul 2>&1
exit /b 0

:salir
call :limpiar_tmp
endlocal
exit /b 0

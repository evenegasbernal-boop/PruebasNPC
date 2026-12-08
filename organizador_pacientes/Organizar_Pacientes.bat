@echo off
chcp 65001 >nul
setlocal EnableExtensions DisableDelayedExpansion
title Organizar archivos de pacientes y subir a Google Drive

rem =====================================================================
rem  CONFIGURACION (puedes cambiar estos valores)
rem =====================================================================
rem  Nombre de la carpeta que se crea dentro de Documentos
set "NOMBRE_CARPETA=Pacientes"

rem  Carpeta de Google Drive donde se copia todo. Dejala vacia para que el
rem  script la busque sola (Google Drive para escritorio: "X:\Mi unidad").
rem  Ejemplo manual:  set "CARPETA_DRIVE=G:\Mi unidad\Pacientes"
set "CARPETA_DRIVE="

rem  Alternativa si no usas Google Drive para escritorio: remoto de rclone
set "RCLONE_REMOTO=gdrive:Pacientes"
rem =====================================================================

rem --- Rutas reales del usuario (sirve aunque Documentos este en OneDrive)
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('MyDocuments')"`) do set "DOCS=%%D"
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('Desktop')"`) do set "ESCRITORIO=%%D"
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "(New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path"`) do set "DESCARGAS=%%D"
if not defined DOCS set "DOCS=%USERPROFILE%\Documents"
if not defined ESCRITORIO set "ESCRITORIO=%USERPROFILE%\Desktop"
if not defined DESCARGAS set "DESCARGAS=%USERPROFILE%\Downloads"

set "BASE=%DOCS%\%NOMBRE_CARPETA%"
set "LISTA=%TEMP%\pacientes_lista_%RANDOM%.txt"
set "REGISTRO=%BASE%\registro.txt"
if not exist "%BASE%" mkdir "%BASE%"

rem --- Modo arrastrar y soltar: se sueltan archivos sobre el .bat
if not "%~1"=="" goto modo_arrastrar

:menu
cls
echo ============================================================
echo   ORGANIZADOR DE ARCHIVOS DE PACIENTES
echo ============================================================
echo   Carpeta destino: %BASE%
echo.
echo   1. Ordenar los archivos de un paciente y subir a Drive
echo   2. Solo subir a Drive la carpeta %NOMBRE_CARPETA%
echo   3. Abrir la carpeta %NOMBRE_CARPETA%
echo   4. Salir
echo.
set "OP="
set /p "OP=Elige una opcion (1-4): "
if "%OP%"=="1" goto ordenar
if "%OP%"=="2" goto solo_subir
if "%OP%"=="3" start "" explorer "%BASE%" & goto menu
if "%OP%"=="4" goto salir
goto menu

rem =====================================================================
:ordenar
echo.
call :pedir_paciente || goto menu
type nul > "%LISTA%"
echo.
echo Buscando archivos con "%PAC%" en Descargas, Escritorio y Documentos...
call :buscar "%PAC%"
if not "%PAC: =%"=="%PAC%" (
  call :buscar "%PAC: =_%"
  call :buscar "%PAC: =-%"
  call :buscar "%PAC: =%"
)

set "CNT=0"
for /f %%N in ('type "%LISTA%" ^| find /c /v ""') do set "CNT=%%N"
if "%CNT%"=="0" (
  echo.
  echo No se encontraron archivos cuyo nombre contenga "%PAC%".
  echo Consejo: guarda los archivos con el nombre del paciente, p. ej. "Juan Perez - Informe.docx"
  del "%LISTA%" >nul 2>&1
  pause
  goto menu
)

echo.
echo Se encontraron %CNT% archivo(s):
echo ------------------------------------------------------------
type "%LISTA%"
echo ------------------------------------------------------------
echo Se moveran a: %PACDIR%
set "OK="
set /p "OK=Continuar? (S/N): "
if /i not "%OK%"=="S" (
  del "%LISTA%" >nul 2>&1
  goto menu
)

set "MOVIDOS=0"
if not exist "%PACDIR%" mkdir "%PACDIR%"
for /f "usebackq delims=" %%F in ("%LISTA%") do call :procesar "%%F"
del "%LISTA%" >nul 2>&1
echo.
echo Archivos movidos: %MOVIDOS%
>>"%REGISTRO%" echo [%DATE% %TIME%] %PAC%: %MOVIDOS% archivo(s) ordenados
call :subir_drive
pause
goto menu

rem =====================================================================
:modo_arrastrar
echo Archivos recibidos por arrastrar y soltar.
call :pedir_paciente || goto salir
if not exist "%PACDIR%" mkdir "%PACDIR%"
set "MOVIDOS=0"
:dd_loop
if "%~1"=="" goto dd_fin
if exist "%~1\*" (
  echo   [OMITIDO] "%~nx1" es una carpeta
) else (
  call :procesar "%~f1"
)
shift
goto dd_loop
:dd_fin
echo.
echo Archivos movidos: %MOVIDOS%
>>"%REGISTRO%" echo [%DATE% %TIME%] %PAC%: %MOVIDOS% archivo(s) ordenados (arrastrar)
call :subir_drive
pause
goto salir

rem =====================================================================
:solo_subir
call :subir_drive
pause
goto menu

rem =====================================================================
rem  SUBRUTINAS
rem =====================================================================

:pedir_paciente
set "PAC="
set /p "PAC=Nombre del paciente (ej. Juan Perez): "
rem quitar comillas y espacios al final
if defined PAC set "PAC=%PAC:"=%"
:pp_trim
if defined PAC if "%PAC:~-1%"==" " set "PAC=%PAC:~0,-1%" & goto pp_trim
if not defined PAC (
  echo Nombre vacio.
  pause
  exit /b 1
)
if "%PAC:~2,1%"=="" (
  echo Escribe al menos 3 letras para no mover archivos de otros pacientes.
  pause
  exit /b 1
)
echo %PAC%| findstr /r "[\\/:*?<>|]" >nul && (
  echo El nombre no puede llevar estos caracteres: \ / : * ? ^< ^> ^|
  pause
  exit /b 1
)
set "PACDIR=%BASE%\%PAC%"
exit /b 0

:buscar
rem %1 = texto a buscar en el nombre del archivo
for %%S in ("%DESCARGAS%" "%ESCRITORIO%" "%DOCS%") do (
  dir /s /b /a-d "%%~S\*%~1*" 2>nul | find /v /i "\%NOMBRE_CARPETA%\" | find /v /i "\desktop.ini" | find /v /i ".lnk" >> "%LISTA%"
)
exit /b 0

:procesar
rem %1 = ruta completa del archivo
if not exist "%~1" exit /b 0
set "NOMBRE=%~n1"
set "EXTN=%~x1"
call :categoria "%~x1"
set "DESTDIR=%PACDIR%\%CAT%"
if not exist "%DESTDIR%" mkdir "%DESTDIR%"
set "OBJ=%DESTDIR%\%NOMBRE%%EXTN%"
set "I=1"
:pr_unico
if not exist "%OBJ%" goto pr_mover
set /a I+=1
set "OBJ=%DESTDIR%\%NOMBRE% (%I%)%EXTN%"
goto pr_unico
:pr_mover
move "%~1" "%OBJ%" >nul 2>&1
if errorlevel 1 (
  echo   [ERROR] No se pudo mover "%NOMBRE%%EXTN%" ^(esta abierto?^)
  exit /b 0
)
set /a MOVIDOS+=1
echo   [OK] "%NOMBRE%%EXTN%" -^> %CAT%
exit /b 0

:categoria
set "CAT=Otros"
for %%E in (.pdf .doc .docx .odt .rtf .txt) do if /i "%~1"=="%%E" set "CAT=Informes"
for %%E in (.xls .xlsx .xlsm .csv .ods) do if /i "%~1"=="%%E" set "CAT=Puntuaciones"
for %%E in (.html .htm .json) do if /i "%~1"=="%%E" set "CAT=Calculadoras"
for %%E in (.jpg .jpeg .png .heic .gif .bmp .tif .tiff .webp) do if /i "%~1"=="%%E" set "CAT=Imagenes"
for %%E in (.mp3 .m4a .wav .ogg .opus .aac) do if /i "%~1"=="%%E" set "CAT=Audios"
for %%E in (.mp4 .mov .avi .mkv .wmv) do if /i "%~1"=="%%E" set "CAT=Videos"
for %%E in (.zip .rar .7z) do if /i "%~1"=="%%E" set "CAT=Comprimidos"
exit /b 0

:subir_drive
echo.
echo ------------------------------------------------------------
echo  Subiendo a Google Drive...
echo ------------------------------------------------------------
if not defined CARPETA_DRIVE call :detectar_drive
if defined CARPETA_DRIVE goto sd_robocopy

where rclone >nul 2>&1
if errorlevel 1 goto sd_nodrive
echo Usando rclone: %RCLONE_REMOTO%
rclone copy "%BASE%" "%RCLONE_REMOTO%" --update --progress
if errorlevel 1 (
  echo [ERROR] rclone no pudo subir los archivos.
) else (
  echo Listo: archivos subidos a %RCLONE_REMOTO%
  >>"%REGISTRO%" echo [%DATE% %TIME%] Subido con rclone a %RCLONE_REMOTO%
)
exit /b 0

:sd_robocopy
echo Copiando a: %CARPETA_DRIVE%
if not exist "%CARPETA_DRIVE%" mkdir "%CARPETA_DRIVE%"
rem /E subcarpetas, /XO no reemplaza archivos mas nuevos en Drive. Nunca borra nada en Drive.
robocopy "%BASE%" "%CARPETA_DRIVE%" /E /XO /R:2 /W:2 /NP /NJH /NJS /NDL /XF registro.txt
if errorlevel 8 (
  echo [ERROR] Hubo problemas al copiar a Google Drive.
) else (
  echo Listo: Google Drive sincronizara los archivos en unos momentos.
  >>"%REGISTRO%" echo [%DATE% %TIME%] Copiado a %CARPETA_DRIVE%
)
exit /b 0

:sd_nodrive
echo [AVISO] No se encontro Google Drive para escritorio ni rclone.
echo   - Instala Google Drive para escritorio: https://www.google.com/drive/download/
echo   - O edita este .bat y pon la ruta en CARPETA_DRIVE.
echo Los archivos quedaron ordenados en: %BASE%
exit /b 0

:detectar_drive
for %%L in (C D E F G H I J K L M N O P Q R S T U V W X Y Z) do (
  if exist "%%L:\Mi unidad\" set "CARPETA_DRIVE=%%L:\Mi unidad\%NOMBRE_CARPETA%"
  if exist "%%L:\My Drive\" set "CARPETA_DRIVE=%%L:\My Drive\%NOMBRE_CARPETA%"
)
if defined CARPETA_DRIVE exit /b 0
if exist "%USERPROFILE%\Google Drive\Mi unidad\" set "CARPETA_DRIVE=%USERPROFILE%\Google Drive\Mi unidad\%NOMBRE_CARPETA%" & exit /b 0
if exist "%USERPROFILE%\Google Drive\My Drive\" set "CARPETA_DRIVE=%USERPROFILE%\Google Drive\My Drive\%NOMBRE_CARPETA%" & exit /b 0
if exist "%USERPROFILE%\Google Drive\" set "CARPETA_DRIVE=%USERPROFILE%\Google Drive\%NOMBRE_CARPETA%"
exit /b 0

:salir
if exist "%LISTA%" del "%LISTA%" >nul 2>&1
endlocal
exit /b 0

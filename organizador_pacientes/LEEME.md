# Organizador de archivos de pacientes

`Organizar_Pacientes.bat` ordena los archivos de cada paciente en
`Documentos\Pacientes\<Nombre del paciente>\` y copia esa carpeta a Google Drive.

## Uso
1. Guarda el `.bat` en el Escritorio y haz doble clic.
2. Opción **1**: escribe el nombre del paciente (ej. `Juan Perez`). El script busca en
   **Descargas, Escritorio y Documentos** los archivos cuyo nombre contenga ese nombre
   (también `Juan_Perez`, `Juan-Perez` y `JuanPerez`), te muestra la lista y, si confirmas, los mueve.
3. Al terminar copia `Documentos\Pacientes` a Google Drive.

También puedes **arrastrar archivos sobre el .bat**: pide el nombre del paciente y los mueve a su carpeta.

## Subcarpetas por tipo
| Carpeta | Extensiones |
|---|---|
| Informes | pdf, doc, docx, odt, rtf, txt |
| Puntuaciones | xls, xlsx, xlsm, csv, ods |
| Calculadoras | html, htm, json |
| Imagenes | jpg, png, heic, ... |
| Audios / Videos / Comprimidos / Otros | resto |

Si ya existe un archivo con el mismo nombre, se guarda como `nombre (2).ext`; nunca se sobrescribe.
Cada movimiento queda anotado en `Documentos\Pacientes\registro.txt`.

## Subida a Google Drive
- **Google Drive para escritorio** (recomendado): el script detecta la unidad `X:\Mi unidad`
  y copia ahí la carpeta `Pacientes`. Drive la sube sola. Nunca borra nada en Drive.
- Si no la detecta, edita el `.bat` y pon la ruta en `CARPETA_DRIVE`, por ejemplo
  `set "CARPETA_DRIVE=G:\Mi unidad\Pacientes"`.
- Alternativa: si tienes **rclone** configurado con un remoto llamado `gdrive`, lo usa automáticamente.

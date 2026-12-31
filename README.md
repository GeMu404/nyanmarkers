# nyanmarkers

Pestaña nueva estilo **waynyan** para Chrome/Chromium y Firefox. No trae links propios: **lee los marcadores del navegador**.

- Cada carpeta dentro de la carpeta raíz es una pestaña del riel izquierdo; las subcarpetas aparecen como grupos.
- **Top**: los 6 más usados (se ordenan solos según uso, con decaimiento por tiempo).
- Nombres verticales; si no caben, corren como letrero LED.
- Íconos: favicon del navegador (Chrome) o de Google; sin favicon, iniciales en pixel.
- Clic derecho: abrir en pestaña nueva, editar, mover a otra carpeta, eliminar. Arrastrar una tarjeta sobre otra la reordena; sobre una pestaña la mueve a esa carpeta.

## Teclas
| Tecla | Acción |
|---|---|
| escribir / `/` | buscar |
| `↵` / `Ctrl+↵` | abrir seleccionado (o el primero) / en pestaña nueva |
| `⇧↵` | buscar en la web |
| `1`–`9` | abrir la tarjeta numerada |
| `Tab` / `⇧Tab` | carpeta siguiente / anterior |
| flechas | mover selección |
| `E` · `Supr` | editar · eliminar seleccionado |
| `,` | ajustes |
| `Esc` | cerrar / limpiar |

## Ajustes (`,`)
Acento (fijo, sacado del fondo o por sitio), fondo sin fondo (transparente, para Zen + waynyan) / color / imagen con velo y desenfoque, tarjetas altas/compactas/lista con tamaño, nombres verticales, íconos a color, frecuentes automáticos, abrir en pestaña nueva, reloj 24 h y segundos, buscador web, carpeta raíz de marcadores, exportar/importar ajustes.

Por defecto usa una carpeta llamada `nyanmarkers`, `Speed Dial` o `Inicio` si existe; si no, la barra de marcadores.

## Instalar
**Chrome/Edge/Brave**: `chrome://extensions` → Modo desarrollador → *Cargar descomprimida* → elegir esta carpeta.

**Firefox**: `about:debugging#/runtime/this-firefox` → *Cargar complemento temporal* → `manifest.json` (temporal hasta reiniciar; para dejarla fija hay que firmarla en AMO o usar Firefox Developer/Nightly con `xpinstall.signatures.required=false`).

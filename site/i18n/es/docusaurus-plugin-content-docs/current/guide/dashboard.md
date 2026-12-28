---
title: El panel
description: Columnas, agrupación, filtros, ordenación, selección, atajos de teclado y menú de fila del panel de RepoHangar.
---

# El panel

El panel muestra una fila por cada repositorio que abrió la extensión integrada de Git de VS Code. Ábrelo con
`Ctrl+Alt+H` (`Ctrl+Cmd+H` en macOS), **RepoHangar: Abrir panel**, el resumen de la barra de estado o **Abrir RepoHangar**
en la barra de título de Control de código fuente. Se restaura tras recargar la ventana.

![Haz clic en el icono de la barra de estado o pulsa Ctrl+Alt+H para abrir el panel; el filtro /, la etiqueta Behind, la ordenación por Sync y la ayuda de teclas](/media/d1-dashboard.gif)

## Columnas

| Columna | Qué muestra |
|---|---|
| Repository | Nombre y host (`GL` GitLab, `GH` GitHub, `?` desconocido); la información emergente muestra la ruta y la URL remota |
| Branch | Nombre de la rama y una insignia `no upstream`, o bien `detached a1b2c3d`, `REBASING 3/7`, `MERGING`, `CHERRY-PICKING`, `REVERTING` |
| Sync | `↑ahead ↓behind`, `⇡ publish` en ramas sin publicar, `—` cuando no hay nada que sincronizar |
| Changes | `⚠ n confl`, `●` sin preparar, `+` preparados, `?` sin seguimiento, `≡` stashes |
| Fetched | Tiempo desde el último fetch; `⚠` cuando supera [`repohangar.staleFetchHours`](../reference/settings.md#repohangar-stalefetchhours) |
| MR / PR | El merge request (`!142`) o pull request (`#311`) abierto de la rama, `Draft`, la pipeline o comprobaciones (`✓ passed`, `⟳ running`, `◷ pending`, `✗ failed`), aprobaciones (`1/2` en GitLab, `changes requested` en GitHub) y `auto ⇢`; `Sign in` si el host no tiene credenciales, `?` si el host es desconocido |

El ancho de cada columna se ajusta a su contenido: una columna con textos más largos ocupa más espacio del panel. Para fijar un ancho,
arrastra el borde derecho del encabezado de la columna, o enfoca el encabezado (`S`) y pulsa `Shift+←` o `Shift+→`. Haz doble clic en el
borde, o pulsa `Backspace` en el encabezado, para volver al ancho automático. Los anchos se recuerdan por área de trabajo.

Las filas se actualizan en cuanto la extensión de Git detecta un cambio; RepoHangar nunca hace sondeos a Git. La columna **MR / PR** se
actualiza tal como se detalla en [Estado e inicio de sesión](../merge-requests/status-and-sign-in.md).

## Grupos

Los repositorios se agrupan por la carpeta que los contiene. Puedes cambiarlo con
[`repohangar.groupBy`](../reference/settings.md#repohangar-groupby): `workspaceFolder`, `none` o `custom` con
globs con nombre en [`repohangar.groups`](../reference/settings.md#repohangar-groups):

```json5
"repohangar.groupBy": "custom",
"repohangar.groups": {
  "Payments": ["**/payments/**"],
  "Web": ["**/web-*"]
}
```

Gana el primer grupo que coincida; los repositorios que no coincidan con ninguno pasan a `Other`. `Enter` sobre la cabecera de un grupo lo contrae.

## Filtro y chips

Pulsa `/` para filtrar por nombre de repositorio, rama o grupo. Los chips sobre la tabla reducen aún más la lista: **All**,
**Dirty**, **Behind**, **Ahead**, **Has MR**, **Pipeline ✗** y **No upstream** (teclas `1` a `7`). `Esc` limpia primero el
filtro y después la selección.

## Ordenar

Haz clic en el encabezado de una columna para ordenar las filas dentro de cada grupo:

1. El primer clic coloca arriba lo que requiere atención: más atrasados, más cambios, fetch más antiguo, pipeline fallida (A→Z
   para nombres).
2. Un segundo clic invierte el orden.
3. Un tercer clic vuelve al orden alfabético A→Z por nombre de repositorio.

El orden se recuerda por área de trabajo. Con el teclado, pulsa `S` para enfocar los encabezados de columna, luego `←` `→` y
`Enter`; `↓` o `Esc` devuelve el foco a las filas.

## Seleccionar

La casilla de una cabecera de grupo selecciona todos los repositorios del grupo visibles con el filtro actual (`−` cuando solo hay algunos
seleccionados), y la casilla superior hace lo mismo con todos los repositorios visibles. Haz `Shift+clic` en la casilla de una fila
para seleccionar todas las filas desde la última marcada. `Space` alterna la fila o el grupo enfocado, y `Ctrl+A`
selecciona todas las filas visibles.

Los botones de la barra de herramientas y teclas como `F`, `b`, `n` y `m` actúan sobre las filas seleccionadas cuando hay alguna.

## Teclas {#keys}

Pulsa `?` en el panel para mostrar esta lista.

| Tecla | Acción |
|---|---|
| `↑` `↓` / `j` `k` | Moverse |
| `Space` | Alternar la selección de la fila enfocada o de todas las filas del grupo enfocado |
| `Ctrl+A` | Seleccionar todas las filas visibles |
| `/` | Filtrar por nombre, rama o grupo |
| `S` | Ordenar: enfoca los encabezados de columna, luego `←` `→` y `Enter`; `↓` o `Esc` vuelve a las filas |
| `Shift+← →` | Estrechar o ensanchar la columna del encabezado enfocado (`Backspace` la restablece) |
| `Enter` | Detalles de la fila o contraer un grupo |
| `1` – `7` | Chips All, Dirty, Behind, Ahead, Has MR, Pipeline ✗, No upstream |
| `Esc` | Limpiar el filtro y luego la selección |
| `?` | Ayuda de teclas |
| `f` | Hacer fetch de la fila enfocada o de las filas seleccionadas |
| `F` | Hacer fetch de todos (o de las filas seleccionadas) |
| `p` | Hacer pull de la fila enfocada o pull (solo fast-forward) de las filas seleccionadas |
| `P` | Hacer push de la fila enfocada o publicar una rama sin upstream |
| `b` | Cambiar de rama en la fila enfocada con el selector de VS Code, o en las filas seleccionadas |
| `n` | Crear una rama en la fila enfocada o en las filas seleccionadas |
| `t` | Abrir un terminal en el repositorio de la fila enfocada |
| `g` | Abrir la fila enfocada en Git Graph (o en el gráfico de Control de código fuente) |
| `e` | Mostrar la fila enfocada en el Explorador |
| `s` | Mostrar la fila enfocada en Control de código fuente |
| `m` | Crear el merge request o pull request de la fila enfocada con los valores de su perfil, o uno por fila seleccionada enlazados entre sí |
| `M` | Abrir el panel Crear MR para la fila enfocada |
| `o` | Abrir el merge request o pull request de la fila enfocada |
| `.` | Abrir el menú de la fila enfocada |

## Clics

| Dónde | Qué hace |
|---|---|
| Nombre del repositorio | Lo abre en Git Graph si está instalado; si no, lo muestra en el Explorador ([`repohangar.dashboard.nameClick`](../reference/settings.md#repohangar-dashboard-nameclick)) |
| Celda Branch | Cambiar de rama |
| Celda Sync | Pull, push, publicar o sincronizar, según lo que muestre |
| Celda Changes | Mostrar el repositorio en Control de código fuente |
| Celda Fetched | Hacer fetch |
| `!142` / `#311` | Abrir el merge request o pull request en el navegador |

Push y pull rechazan un HEAD desacoplado, un rebase o merge en curso, o un push que esté atrasado respecto a la rama remota, e
indican el motivo (ofreciendo **Pull** cuando estás atrasado). Mientras una acción se ejecuta, la celda Sync muestra `⟳ fetching`; al terminar,
`↷ <reason>` o `✗ fetch failed`, y un fallo muestra una notificación con **Show Git Output**.

## Menú de fila y botones flotantes

Al pasar el cursor sobre una fila aparecen **Fetch**, **Pull**, **Push** o **Publish**, **Switch Branch…**, `◈` (Git Graph), `▤`
(Explorador), `⤴` (Crear MR) y `⋯`. El botón `⋯` (o `.`) abre el menú de la fila:

- Open in Git Graph, Reveal in Explorer, Show in Source Control
- Open terminal
- Stash changes, Pop latest stash, Discard all changes… (con la confirmación de VS Code)
- Reveal in File Explorer, Copy path, Copy branch name
- Open compare page

Un clic derecho en cualquier parte de la fila abre el mismo menú junto al cursor. El menú se maneja con `↑` `↓` `Enter` `Esc`.

## Detalles de fila

`Enter` sobre una fila abre sus detalles: el último commit, el merge request con su pipeline o comprobaciones, **Copy link**
y **Compare with main**, además de acciones como **Open in Git Graph**, **Reveal in Explorer** y **Show in Source
Control**.

## Barra de estado

La barra de estado muestra un resumen como `⎇ 14 repos ↓3 ●2`: cuántos repositorios están atrasados y cuántos tienen
cambios sin confirmar. Su información emergente los enumera y un clic abre el panel. Puedes desactivarla con
[`repohangar.statusBar.enabled`](../reference/settings.md#repohangar-statusbar-enabled).

**RepoHangar: Actualizar** vuelve a leer cada repositorio y explora de nuevo el área de trabajo buscando carpetas de repositorio, por ejemplo
tras clonar uno nuevo.

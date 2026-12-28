---
title: Explorador y Control de código fuente
description: Muestra repositorios en el Explorador, usa el menú contextual de RepoHangar en el Explorador y muestra un repositorio en Control de código fuente.
---

# Explorador y Control de código fuente

## Mostrar en el Explorador

**Mostrar en el Explorador** resalta la carpeta del repositorio en el Explorador. Está disponible desde `e`, el botón `▤`, el
menú `⋯` y los detalles de fila en el panel, el menú Repositorios de Control de código fuente y **RepoHangar: Mostrar
repositorio en el Explorador**.

Para un repositorio que esté fuera de las carpetas del área de trabajo, RepoHangar pregunta si quieres añadirlo al área de trabajo, abrirlo en una nueva
ventana o mostrarlo en el gestor de archivos. **Always do this** recuerda la elección en
[`repohangar.explorer.outsideWorkspace`](../reference/settings.md#repohangar-explorer-outsideworkspace). Activa
[`repohangar.explorer.collapseBeforeReveal`](../reference/settings.md#repohangar-explorer-collapsebeforereveal) para
contraer primero el Explorador.

## El menú contextual del Explorador

Haz clic derecho sobre la carpeta de un repositorio en el Explorador para ver **Abrir en Git Graph** y el submenú **RepoHangar**:

- **Mostrar en RepoHangar**
- **Fetch**
- **Pull (ff)**
- **Crear MR**, **Crear MR…** y **Abrir MR** para repositorios de GitLab y GitHub

RepoHangar detecta carpetas de repositorio hasta
[`repohangar.repositoryScanDepth`](../reference/settings.md#repohangar-repositoryscandepth) niveles por debajo de cada
carpeta del área de trabajo (3 de forma predeterminada), incluidos repositorios que la extensión de Git no abrió. **RepoHangar: Actualizar** vuelve a explorar
tras clonar un repositorio.

Establece [`repohangar.explorer.contextMenu.showOn`](../reference/settings.md#repohangar-explorer-contextmenu-showon) en
`"allFolders"` para mostrar estas opciones en todas las carpetas (actuando sobre el repositorio que las contiene), o
[`repohangar.explorer.submenu`](../reference/settings.md#repohangar-explorer-submenu) en `false` para ocultar el submenú.

## Mostrar en Control de código fuente

**Mostrar en Control de código fuente** abre Control de código fuente con el repositorio seleccionado: con `s`, haciendo clic en la celda Changes, desde el
menú `⋯`, los detalles de la fila o **RepoHangar: Mostrar repositorio en Control de código fuente**.

Seleccionar un repositorio requiere que `scm.repositories.selectionMode` esté en `single`. VS Code no ofrece una API para ello, así que
RepoHangar usa comandos internos y registra cualquier fallo en el canal de salida **RepoHangar** en lugar de mostrar
un error.

El menú Repositorios de Control de código fuente (el botón `⋯` de un repositorio en la vista Control de código fuente) también incluye las acciones de RepoHangar:
**Abrir en Git Graph**, **Mostrar en el Explorador**, **Crear MR** y **Abrir MR**.

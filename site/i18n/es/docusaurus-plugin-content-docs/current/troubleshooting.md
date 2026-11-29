---
title: Solución de problemas
description: Respuestas a problemas habituales de RepoHangar, desde repositorios que no aparecen hasta la selección en Control de código fuente y versiones de GitLab.
---

# Solución de problemas

**¿Dónde puedo ver qué falló?** Los fallos que no requieren una notificación van al canal de salida **RepoHangar**:
ejecuta **Ver: Alternar salida** y elige **RepoHangar**. Los errores de Git muestran el botón **Show Git Output**.

## El panel está vacío o falta un repositorio

- RepoHangar lista los repositorios que abrió la extensión Git de VS Code. Comprueba que el área de trabajo sea de
  [confianza](privacy-and-security.md#workspace-trust) y que la extensión **Git** esté activada.
- VS Code solo abre repositorios anidados hasta su propia profundidad de búsqueda. Abre la carpeta del repositorio una vez en Control
  de código fuente o añádela al área de trabajo y luego ejecuta **RepoHangar: Actualizar**.
- Revisa el filtro (`/`) y los chips: `Esc` limpia el filtro y `1` muestra todas las filas.

## Una rama que esperaba no aparece en el selector de cambio

La lista procede de referencias locales. Ejecuta primero [Fetch all](guide/batch-operations.md) para ver ramas que solo existen en
el servidor.

## La columna MR / PR muestra `Sign in` o `?`

- `Sign in`: el host no tiene credenciales. Haz clic ahí o ejecuta **RepoHangar: Iniciar sesión en el host…**. Consulta
  [Iniciar sesión](merge-requests/status-and-sign-in.md#signing-in).
- `?`: RepoHangar no sabe si el host es GitLab o GitHub. Haz clic y elige uno, lo que guarda el valor en
  [`repohangar.hosts`](reference/settings.md#repohangar-hosts).

## A los merge requests les faltan revisores en GitLab

- GitLab Free admite solo un revisor; RepoHangar informa de los que no pudo añadir.
- Los merge requests creados [sin token](merge-requests/gitlab-without-token.md) no pueden incluir revisores. Haz clic en
  **Connect `<host>`** en el resultado e inicia sesión; RepoHangar los añadirá.
- Los revisores `team:<slug>` son equipos de GitHub y se omiten en GitLab.

RepoHangar avisa una vez cuando detecta una versión de GitLab anterior a la 17.10, la versión mínima compatible.

## Mostrar en Control de código fuente no selecciona el repositorio

Establece `scm.repositories.selectionMode` en `single`. VS Code no ofrece una API para seleccionar un repositorio, así que RepoHangar usa
comandos internos y registra cualquier fallo en el canal de salida **RepoHangar**.

## El gráfico de Control de código fuente muestra otro repositorio

El gráfico de Control de código fuente de VS Code muestra el repositorio de su propio selector **Repo**. Elige ahí el repositorio o instala
[Git Graph](integrations/git-graph.md).

## Desaparecieron los comentarios de mi configuración de perfiles

El [editor de perfiles](merge-requests/profiles.md#the-profile-editor) conserva el resto de `settings.json` y sus
comentarios, pero no los comentarios *dentro* del valor de `repohangar.mr.profiles`. Usa **Open settings.json** para editarlos
a mano.

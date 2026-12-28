---
title: Fetch y pull
description: Haz fetch y actualiza por fast-forward muchos repositorios Git a la vez con RepoHangar y resuelve los omitidos desde el panel de resultados por lotes.
---

# Fetch y pull

![Fetch all y luego Pull (ff) en los repositorios atrasados; Stash and pull resuelve el que quedó omitido](/media/d2-fetch-pull.gif)

## Hacer fetch de todos

**RepoHangar: Hacer fetch de todos** (`F` en el panel o **⟳ Fetch all** en la barra de herramientas) hace fetch de todos los repositorios, o solo de
las filas seleccionadas (entonces el botón muestra **⟳ Fetch (3)**). `f` hace fetch de la fila enfocada o de las filas seleccionadas.

Fetch all y Pull all (ff) consultan [`repohangar.concurrency`](../reference/settings.md#repohangar-concurrency)
repositorios a la vez (6 de forma predeterminada). Un fetch que tarde más de
[`repohangar.fetchTimeoutSeconds`](../reference/settings.md#repohangar-fetchtimeoutseconds) (60 s) se registra como
fallido.

## Pull de todos (solo fast-forward)

**RepoHangar: Pull de todos (solo fast-forward)** (**⇣ Pull all (ff)** en la barra de herramientas, o `p` con filas seleccionadas) solo
actualiza por fast-forward una rama limpia que esté atrasada y no adelantada. Cualquier otro repositorio se omite indicando el motivo:
`dirty (3 files)`, `diverged (↑1 ↓1)`, `detached HEAD`, etc. Nunca se fuerza, hace stash, merge ni rebase automáticamente.

**RepoHangar: Hacer fetch del repositorio** y **RepoHangar: Pull (solo fast-forward)** actúan sobre un único repositorio: el del
editor activo, el seleccionado en Control de código fuente o el que elijas.

## Progreso y resumen

Cada lote muestra una notificación de progreso con **Cancel** y al terminar un resumen como:

```text
Pull all (ff) — finished in 6.2 s: ✓ 9 updated · ↷ 4 skipped · ✗ 1 failed
```

## Resultados por lotes {#batch-results}

Cuando Fetch all, Pull all (ff), [Cambiar o Crear rama](branches.md) termina con algún repositorio omitido o fallido, un panel
sobre la tabla lista cada repositorio con su resultado, primero los fallos, y un botón para resolverlo:

| Lote | Resultado | Botones | Qué hace el primer botón |
|---|---|---|---|
| Pull (ff) | `skipped: dirty (3 files)` | **Stash and pull** | Hace stash con el mensaje `RepoHangar: before pulling` (incluidos los archivos sin seguimiento) y luego hace pull (ff) |
| Pull (ff) | `skipped: diverged (↑1 ↓1)` | **Pull with rebase**, **Open SCM** | Ejecuta *Pull (Rebase)* de VS Code en ese repositorio |
| Pull (ff) | `skipped: no upstream` | **Publish** | Publica la rama |
| Pull (ff), Switch o Create | `skipped: rebase in progress` (u otra operación) | **Open SCM** | Muestra el repositorio en Control de código fuente |
| Fetch o Pull (ff) | `failed: <message>` | **Show Git Output** | Abre la salida de Git |
| Switch | `skipped: dirty (3 files)` | **Stash and switch** | Hace stash y luego cambia de rama |
| Switch | `skipped: no branch feature/ABC-12-notes` | **Create branch here** | Crea y cambia a la rama en ese repositorio |

Cada botón actúa únicamente sobre ese repositorio y actualiza su línea con el nuevo resultado.

**Retry failed** vuelve a ejecutar el mismo lote solo sobre los repositorios fallidos. Un lote lanzado desde la Paleta de comandos
ofrece abrir este panel con **Show Details** en su notificación de resumen.

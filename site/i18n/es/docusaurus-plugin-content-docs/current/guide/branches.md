---
title: Ramas en varios repositorios
description: Cambia a la misma rama Git o créala en varios repositorios a la vez con RepoHangar.
---

# Ramas en varios repositorios

![n crea una rama en tres repositorios seleccionados; b los devuelve a main haciendo stash en el que tiene cambios](/media/d3-branches.gif)

Una funcionalidad suele afectar a varios repositorios. RepoHangar cambia o crea su rama en todos ellos a la vez.
Sin una selección, los comandos y botones de la barra de herramientas actúan sobre todos los repositorios; `n` actúa sobre la fila enfocada.

## Cambiar de rama

Selecciona los repositorios de una funcionalidad y pulsa `b`, haz clic en **⎇ Switch…** en la barra de herramientas o ejecuta **RepoHangar: Cambiar de rama en repositorios…**. Un único selector muestra las ramas que tienen esos repositorios, primero las más comunes, indicando dónde existe cada una:

```text
feature/ABC-123-add-billing-notes    local in 2 · remote in 1 (tracking branch will be created)
```

Una rama que solo existe en el remoto se crea como rama de seguimiento; un repositorio que no tenga esa rama se omite. La lista
proviene de las referencias locales, así que ejecuta [Fetch all](batch-operations.md) primero para ver ramas que solo existen en
el servidor.

### Cambios sin confirmar

Cuando algunos repositorios tienen cambios sin confirmar, RepoHangar pregunta una sola vez:

| Opción | Qué ocurre |
|---|---|
| **Skip** (predeterminada) | Esos repositorios se quedan en su rama actual |
| **Stash and switch** | Ejecuta `git stash push --include-untracked` con el mensaje `RepoHangar: before switching to <branch>` y luego cambia de rama. El stash se conserva para que lo apliques después |
| **Switch anyway** | Cambia donde Git lo permita; Git rechaza un checkout que sobrescribiría tus cambios |

`Esc` cancela toda la operación.

## Crear una rama

Para empezar una funcionalidad, pulsa `n`, haz clic en **＋ Branch…** o ejecuta **RepoHangar: Crear rama en repositorios…**, y escribe
el nombre una sola vez. Se valida con `git check-ref-format --branch` y se crea y activa desde el `HEAD` actual
de cada repositorio.

Escribir un nombre nuevo en el selector de cambio de rama también ofrece `＋ Create "<name>" from current HEAD in all <n>`.

Los repositorios omitidos o fallidos aparecen en el [panel de resultados por lotes](batch-operations.md#batch-results), con
**Stash and switch** o **Create branch here** para resolverlos.

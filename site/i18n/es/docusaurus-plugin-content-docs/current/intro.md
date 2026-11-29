---
slug: /
title: Introducción
description: RepoHangar es una extensión de VS Code que muestra todos los repositorios Git de tu área de trabajo en un solo panel y crea merge requests de GitLab y pull requests de GitHub con los valores predeterminados de tu equipo.
sidebar_label: Introducción
---

# RepoHangar

**RepoHangar - Panel Git multirrepositorio** es una extensión de VS Code pensada para quienes trabajan con varios repositorios Git a la vez.
Muestra todos los repositorios de tu área de trabajo de un vistazo, actúa sobre todos a la vez y abre merge requests de GitLab
o pull requests de GitHub con los valores predeterminados de tu equipo con una sola tecla.

![Haz clic en el icono de la barra de estado o pulsa Ctrl+Alt+H para abrir el panel; el filtro /, la etiqueta Behind, la ordenación por Sync y la ayuda de teclas](/media/d1-dashboard.gif)

## Qué hace

- **Una fila por repositorio.** Rama, commits adelantados y atrasados, cambios sin confirmar, stashes, antigüedad del último fetch
  y el merge request o pull request de la rama, con su pipeline y aprobaciones. Las filas se actualizan en cuanto Git
  cambia; RepoHangar nunca hace sondeos periódicos. Consulta [El panel](guide/dashboard.md).
- **Actúa sobre muchos repositorios a la vez.** Haz fetch de todos, pull de todos (solo fast-forward), cambia o crea una rama en todos
  los repositorios seleccionados, con un panel de resultados que resuelve los omitidos. Consulta [Fetch y pull](guide/batch-operations.md)
  y [Ramas en varios repositorios](guide/branches.md).
- **Merge requests con una sola tecla.** `m` crea el merge request o pull request de una fila precargado desde un
  [perfil de MR](merge-requests/profiles.md): destino, título, revisores, etiquetas y squash. Selecciona varios repositorios y
  `m` crea uno por repositorio, enlazándolos entre sí. Consulta
  [Crear merge requests](merge-requests/creating.md).
- **GitLab y GitHub,** incluidos GitLab autoalojado y GitHub Enterprise, mediante tu cuenta de VS Code, un token en
  el almacenamiento de secretos de VS Code o tu sesión de `glab` / `gh`. Consulta [Estado e inicio de sesión](merge-requests/status-and-sign-in.md).
- **Git Graph, Explorador y Control de código fuente** a una tecla de distancia para cualquier fila. Consulta [Git Graph](integrations/git-graph.md).

:::info[Vista previa]

RepoHangar está en vista previa. Hoy ya están disponibles las operaciones del panel, el cambio y la creación de ramas en varios repositorios, los perfiles de MR y la creación individual o enlazada por lotes de merge/pull requests; el auto-merge llegará a continuación. Consulta [Primeros pasos](getting-started.mdx) para ver las opciones de instalación.

:::

## Requisitos

- VS Code 1.93 o superior, con la extensión integrada **Git** activada.
- Git en tu `PATH`.
- Un [área de trabajo de confianza](privacy-and-security.md#workspace-trust). RepoHangar no se ejecuta en Modo restringido.
- Para merge requests: una cuenta en GitLab 17.10 o superior (`gitlab.com` o autoalojado), o en GitHub o GitHub
  Enterprise.

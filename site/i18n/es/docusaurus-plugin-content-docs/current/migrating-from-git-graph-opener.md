---
title: Migrar desde Git Graph Opener
description: RepoHangar incluye Git Graph Opener y copia su configuración en el primer inicio.
sidebar_label: Desde Git Graph Opener
---

# Migrar desde Git Graph Opener

RepoHangar incluye Git Graph Opener. En su primer inicio copia los ajustes `gitGraphOpener.*` a sus claves
`repohangar.*` equivalentes en cada ámbito donde los hayas definido y mantiene intactas las claves antiguas.

| Git Graph Opener | RepoHangar |
|---|---|
| `gitGraphOpener.contextMenu.showOn` | [`repohangar.explorer.contextMenu.showOn`](reference/settings.md#repohangar-explorer-contextmenu-showon) |
| `gitGraphOpener.repositoryScanDepth` | [`repohangar.repositoryScanDepth`](reference/settings.md#repohangar-repositoryscandepth) |
| `gitGraphOpener.sourceControl.reveal` | [`repohangar.gitGraph.revealSourceControl`](reference/settings.md#repohangar-gitgraph-revealsourcecontrol) |
| `gitGraphOpener.sourceControl.syncSelection` | [`repohangar.gitGraph.syncSourceControlSelection`](reference/settings.md#repohangar-gitgraph-syncsourcecontrolselection) |

Mientras Git Graph Opener esté instalado, RepoHangar oculta su propia entrada del Explorador para que no aparezca duplicada en el menú y ofrece una vez desinstalar Git Graph Opener.

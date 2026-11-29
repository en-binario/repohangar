---
title: Git Graph
description: Abre cualquier repositorio desde RepoHangar en la extensión Git Graph, o en el gráfico de Control de código fuente de VS Code cuando Git Graph no está instalado.
---

# Git Graph

![g abre Git Graph con Control de código fuente al lado, e muestra un repositorio en el Explorador y s muestra sus cambios](/media/d6-graph-explorer.gif)

**Abrir en Git Graph** abre la extensión [Git Graph](https://marketplace.visualstudio.com/items?itemName=mhutchie.git-graph)
posicionada directamente en ese repositorio. Está disponible desde:

- `g` o el botón `◈` en una fila del panel, el menú `⋯` de la fila y sus detalles;
- el menú Repositorios de Control de código fuente y el menú contextual del Explorador;
- **RepoHangar: Abrir en Git Graph** (`Ctrl+Alt+J`, `Ctrl+Cmd+J` en macOS) para el repositorio del editor activo.

Control de código fuente se muestra junto al gráfico con el mismo repositorio seleccionado, y el foco del teclado permanece en Git Graph.
Desactiva esto con [`repohangar.gitGraph.revealSourceControl`](../reference/settings.md#repohangar-gitgraph-revealsourcecontrol)
y [`repohangar.gitGraph.syncSourceControlSelection`](../reference/settings.md#repohangar-gitgraph-syncsourcecontrolselection).

## El panel junto a Git Graph

Con el panel a un lado y Git Graph al otro, cada clic en el nombre de un repositorio muestra el gráfico de ese repositorio
([`repohangar.dashboard.nameClick`](../reference/settings.md#repohangar-dashboard-nameclick) vale `auto` por
defecto):

![El panel a la izquierda y Git Graph a la derecha, cambiando de repositorio con cada clic en un nombre](/media/d7-split-graph.gif)

## Sin Git Graph

Git Graph es opcional. Sin él, las mismas entradas muestran **Abrir en el gráfico de Control de código fuente** y abren el gráfico integrado de VS Code.
[`repohangar.gitGraph.whenMissing`](../reference/settings.md#repohangar-gitgraph-whenmissing) cambia este comportamiento:

| Valor | Sin Git Graph |
|---|---|
| `"sourceControlGraph"` (predeterminado) | Las opciones abren el gráfico de Control de código fuente de VS Code |
| `"offerInstall"` | Las opciones mantienen **Abrir en Git Graph** y ofrecen instalarlo |
| `"hide"` | Las opciones se ocultan |

RepoHangar no instala nada a menos que hagas clic en **Install Git Graph**. Git Graph (`mhutchie.git-graph`) es una extensión independiente
de terceros no afiliada a RepoHangar y está sujeta a su propia licencia y condiciones.

:::note

El gráfico de Control de código fuente de VS Code muestra el repositorio de su propio selector **Repo**, así que selecciona ahí el repositorio si
muestra otro diferente.

:::

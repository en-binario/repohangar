---
title: Perfiles de MR
description: Valores predeterminados con nombre para nuevos merge requests y pull requests, reglas que eligen un perfil por repositorio y rama, y marcadores de título y descripción.
---

# Perfiles de MR

Un perfil es un conjunto de valores predeterminados con nombre para nuevos merge requests y pull requests, definido en
[`repohangar.mr.profiles`](../reference/settings.md#repohangar-mr-profiles). Los perfiles pueden vivir a nivel de usuario (tuyos, en
todas las áreas de trabajo) o de área de trabajo (compartidos con el equipo); un perfil de área de trabajo sobrescribe clave por clave al perfil
de usuario con el mismo nombre. Las [reglas](#rules) eligen un perfil por repositorio y rama.

Rara vez necesitarás escribirlos a mano: usa el [editor de perfiles](#the-profile-editor) o
[Guardar como predeterminados](#save-as-defaults).

## Ejemplo

```json5
"repohangar.mr.profiles": {
  "default": {
    "target": "{defaultBranch}",
    "reviewers": ["ana.perez", "luis.gomez"],
    "assignees": ["@me"],
    "labels": ["needs-review"],
    "squash": true,
    "deleteSourceBranch": true,
    "draft": false,
    "title": "{type}: {ticket} {branchTitle}",
    "description": "template:default",   // la plantilla del repositorio o la lista de commits
    "pushIfNeeded": true,
    "openAfterCreate": "notify"           // "notify" | "browser" | "none"
  },
  "hotfix": {
    "extends": "default",
    "target": "release/{latestRelease}",
    "reviewers": ["team:sre", "ana.perez"],
    "labels": ["hotfix"]
  }
},
// Se evalúa frente a "<host>/<ruta del proyecto>" y la rama; gana la primera coincidencia.
"repohangar.mr.rules": [
  { "branch": "hotfix/**", "profile": "hotfix" },
  { "repo": "git.acme.com/payments/**", "profile": "default", "set": { "reviewers": ["carla.ruiz"] } },
  { "repo": "github.com/acme/web-*", "profile": "default", "set": { "labels": ["frontend"] } }
]
```

Cada clave de un perfil se describe en la [referencia de configuración](../reference/settings.md#repohangar-mr-profiles).
Un perfil sin `extends` toma las claves que omite de `default` y después de los valores predeterminados integrados.

## Revisores y asignados

Los revisores y asignados son nombres de usuario en el host:

- `@me` eres tú en ese host. Nunca te asignas como tu propio revisor.
- `team:<slug>` es un equipo de GitHub; se omite en GitLab con un aviso.
- Si un proyecto de GitLab desactiva o exige squash, prevalece sobre el perfil y el formulario lo indica.
- GitLab Free conserva un solo revisor; RepoHangar informa de los que no pudo añadir.

## Reglas {#rules}

[`repohangar.mr.rules`](../reference/settings.md#repohangar-mr-rules) elige un perfil por repositorio y rama.
Cada regla evalúa `repo` (un glob sobre `<host>/<ruta del proyecto>`) y `branch` (un glob sobre el nombre de la rama); gana la primera regla
cuyos globs coincidan, y su campo `set` sobrescribe valores de ese perfil para esos repositorios. Un repositorio que no coincida con ninguna regla
usa `default`.

## Marcadores {#placeholders}

Los títulos, descripciones y ramas de destino aceptan estos marcadores, mostrados para la rama `feature/ABC-123-add-billing-notes`:

| Marcador | Valor |
|---|---|
| `{branch}` | `feature/ABC-123-add-billing-notes` |
| `{type}` | `feat`, obtenido del prefijo de rama mediante [`repohangar.mr.typeMap`](../reference/settings.md#repohangar-mr-typemap) |
| `{ticket}` | `ABC-123`, la primera coincidencia de [`repohangar.mr.ticketPattern`](../reference/settings.md#repohangar-mr-ticketpattern); vacío si no hay coincidencia |
| `{branchTitle}` | `Add billing notes` |
| `{firstCommit}` | Asunto del primer commit adelantado respecto al destino |
| `{commits}` | Asuntos de los commits adelantados respecto al destino, una viñeta por commit (máximo 30) |
| `{repo}` | `billing-api` |
| `{defaultBranch}` | `main` |
| `{latestRelease}` | La rama `release/*` más alta del remoto, por versión |
| `{me}` | Tu nombre de usuario en el host |
| `{related}` | Los enlaces a los demás merge requests creados a la vez (consulta [varios repositorios](several-repositories.md)); vacío para un solo repositorio |

Cuando hay exactamente un commit adelantado y se usa el título predeterminado, el asunto del commit pasa a ser el título.

## Plantillas de descripción

`"description": "template:default"` usa la plantilla propia del repositorio, leída del árbol de trabajo:
`.gitlab/merge_request_templates/Default.md` en GitLab y `.github/pull_request_template.md` en GitHub. Si no existe ninguna, la
descripción es la lista de commits. `template:<name>` usa otra plantilla de `.gitlab/merge_request_templates/` o
`.github/PULL_REQUEST_TEMPLATE/`.

## El editor de perfiles {#the-profile-editor}

**RepoHangar: Editar perfiles de MR**, el botón `⚙` de la barra de herramientas del panel o **Set up a default profile** en la
vista de primer uso abren un formulario con un selector **User** / **Workspace**:

- Lista los perfiles de ese ámbito (`★ default` primero), las reglas en orden (**New rule**, mover, eliminar) y todos los
  campos del perfil seleccionado, con una vista previa en vivo del título para la fila enfocada del panel.
- Un campo que el perfil no define muestra el valor heredado, atenuado, con *Inherited from …* en su información emergente.
- **Reviewers** y **Assignees** buscan usuarios igual que el formulario de creación, en el repositorio elegido en **Search users in** (el
  repositorio de la fila enfocada del panel si está en GitLab o GitHub; si no, el primero por orden alfabético).
- **Save** escribe solo en ese ámbito a través de la edición nativa de configuración de VS Code, por lo que el resto de `settings.json` y sus
  comentarios quedan intactos. Los comentarios *dentro* del valor de `repohangar.mr.profiles` no se conservan; usa **Open
  settings.json** para editarlos.
- Si la configuración cambia en otro sitio mientras tienes cambios sin guardar, el editor pregunta antes de recargar.

## Guardar como predeterminados {#save-as-defaults}

**Save as defaults ▾** en el [panel Crear MR](creating.md#the-create-mr-drawer) guarda los revisores, asignados,
etiquetas, squash, eliminar rama de origen y borrador que difieren del perfil, sin incluir título, descripción
ni rama de destino:

| Opción | Dónde se guarda |
|---|---|
| **For me (all workspaces)** | En el perfil a nivel de usuario |
| **For this workspace (shared)** | En el perfil a nivel de área de trabajo (`.vscode/settings.json` o el archivo `.code-workspace`) |
| **For this repo only** | Solo para este repositorio, en este equipo y en esta área de trabajo |

Lo que un repositorio recuerda se aplica después del `set` de la regla y antes de tus ediciones en el formulario. El editor de perfiles
lo muestra (`billing-api → reviewers +carla.ruiz`) junto al botón **Forget**.

---
title: Crear merge requests
description: Crea un merge request de GitLab o un pull request de GitHub desde RepoHangar con los valores predeterminados de tu perfil, en el panel Crear MR o sin cuadro de diálogo.
---

# Crear merge requests

![m abre el formulario de creación de MR precargado desde el perfil; Ctrl+Enter sube 2 commits y crea !142](/media/d4-create-mr.gif)

## Cómo iniciarlo

Cualquiera de estas acciones abre el **panel Crear MR** de un repositorio, con todos los campos precargados desde su
[perfil de MR](profiles.md):

- `m` sobre una fila del panel;
- **[Create MR]** (**[Create PR]** en GitHub) en la celda MR / PR de la fila, o `⤴` en sus botones flotantes;
- **RepoHangar: Crear merge request (valores predeterminados)** (`Ctrl+Alt+M`, `Ctrl+Cmd+M` en macOS) para el repositorio del
  editor activo;
- **Crear MR** en el menú Repositorios de Control de código fuente o en el submenú **RepoHangar** del Explorador para un repositorio de GitLab o
  GitHub.

Revisa los campos y pulsa `Ctrl+Enter`.

[`repohangar.mr.quickCreate`](../reference/settings.md#repohangar-mr-quickcreate) cambia qué hacen esos accesos:

| Valor | Qué ocurre |
|---|---|
| `"drawer"` (predeterminado) | Se abre el panel Crear MR precargado |
| `"confirm"` | Aparece un campo rápido con el título: `Enter` crea con el título escrito; también ofrece **Edit all fields…**, los demás perfiles y **Create as draft** |
| `"direct"` | Se crea directamente con los valores del perfil, sin cuadro de diálogo |

`M` y **RepoHangar: Crear merge request…** (`Ctrl+Alt+Shift+M`, `Ctrl+Cmd+Shift+M` en macOS) siempre abren el
formulario lateral, abriendo antes el panel si estaba cerrado.

## Qué hace al crear

1. Pregunta una vez al host si la rama ya tiene un merge request y lo abre en lugar de crear un
   duplicado.
2. Se detiene, con un botón para resolverlo, cuando la rama no está lista: una operación en curso, un HEAD desacoplado, la
   propia rama de destino, nada que fusionar o una rama remota con commits que no tienes en local. Los archivos sin confirmar solo muestran
   una advertencia.
3. Hace push de la rama cuando no tiene upstream o está adelantada (`"pushIfNeeded": false` en el perfil detiene el proceso en
   su lugar).
4. Envía todos los valores en la solicitud de creación e informa de lo que se aplicó:

   ```text
   Created !142 in billing-api (pushed 2 commits): reviewers ana.perez, luis.gomez · squash · delete branch
   ```

   con **Open MR**, **Copy link** y **Undo**. Undo cierra el merge request durante los primeros 30 s y conserva la rama.

La celda Sync muestra `⟳ creating MR` mientras se ejecuta; pulsar `m` de nuevo no hace nada.

## El panel Crear MR {#the-create-mr-drawer}

El formulario se abre junto a la tabla con: perfil, destino, título, descripción, revisores, asignados, etiquetas, squash,
eliminar rama de origen y borrador.

- **Valores recientes.** Debajo de **Reviewers** y **Labels**, `recent: luis.gomez · team:backend` ofrece los últimos 10 que
  enviaste en ese host, a un clic cada uno.
- **Búsqueda de usuarios.** En **Reviewers** y **Assignees**, escribe parte de un nombre o usuario y elige entre los usuarios del proyecto
  (`Jhon Tapia @jtapia`): `↑` `↓` para moverte, `Enter` o clic para añadir el usuario, `Esc` para cerrar la
  lista. `Enter` sin coincidencia añade lo que escribiste (se quita una `@` inicial), así que `team:<slug>` sigue funcionando en GitHub.
  En GitHub la búsqueda coincide tanto con nombres reales como con usuarios.
- **Save as defaults ▾** guarda los valores que difieren del perfil para ti, para el área de trabajo o solo para este repositorio.
  Consulta [Perfiles de MR](profiles.md#save-as-defaults).
- `Ctrl+Enter` crea el MR y `Esc` cierra el panel lateral.

Si un proyecto de GitLab desactiva o exige squash, prevalece sobre el perfil y el formulario lo indica. GitLab Free conserva
un solo revisor; RepoHangar informa de los que no pudo añadir.

## Abrir y copiar

**RepoHangar: Abrir merge request de la rama actual** abre el merge request del repositorio del editor activo, y
**Abrir MR** en los menús de Control de código fuente y del Explorador hace lo mismo para ese repositorio.

Para crear merge requests en varios repositorios a la vez, consulta
[Merge requests en varios repositorios](several-repositories.md).

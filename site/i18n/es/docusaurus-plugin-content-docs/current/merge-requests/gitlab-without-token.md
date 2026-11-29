---
title: GitLab sin token
description: Cómo crea RepoHangar merge requests en GitLab mediante opciones de push cuando un host no tiene token, y qué no puede configurar ese método.
---

# GitLab sin token

Cuando un host de GitLab no tiene token, RepoHangar crea el merge request durante el push usando las opciones de push de GitLab
(`git push -o merge_request.create …`) en lugar de la API.
[`repohangar.gitlab.usePushOptions`](../reference/settings.md#repohangar-gitlab-usepushoptions) controla este comportamiento:

| Valor | Cómo se crean los merge requests en GitLab |
|---|---|
| `"whenNoToken"` (predeterminado) | Con opciones de push cuando el host no tiene token; en caso contrario, con la API |
| `"always"` | Con opciones de push incluso cuando el host tiene token |
| `"never"` | Solo con la API, por lo que el host necesita un token |

El push ejecuta `git push` con tu asistente de credenciales o clave SSH y configura destino, título, una descripción de una sola línea,
borrador, etiquetas, el primer asignado, squash y eliminar la rama de origen.

## Qué no pueden hacer las opciones de push

- asignar revisores;
- establecer una descripción con saltos de línea;
- asignar más de una persona;
- crear el merge request de una rama que ya estaba subida al remoto.

El resultado indica qué quedó fuera y ofrece **Connect `<host>`**: inicia sesión y RepoHangar añadirá los revisores a
ese merge request. Los merge requests creados por esta vía no se enlazan en la
[sección Related](several-repositories.md#related-links) de los demás.

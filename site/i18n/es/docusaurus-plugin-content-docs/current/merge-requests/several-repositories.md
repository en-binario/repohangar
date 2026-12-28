---
title: Merge requests en varios repositorios
description: Crea un merge request o pull request por repositorio para una funcionalidad que abarca varios repositorios, enlazándolos entre sí.
---

# Merge requests en varios repositorios

![Tres repositorios de ABC-123 seleccionados; m crea !142, !143 y #311, con cada descripción enlazando a los demás](/media/d5-linked-mrs.gif)

Selecciona los repositorios de una funcionalidad (filtra por su ticket con `/` y pulsa `Ctrl+A`) y luego pulsa `m`, haz clic en
**⤴ Create MRs (3)** en la barra de herramientas o ejecuta **RepoHangar: Crear merge request (valores predeterminados)** mientras el panel tenga
filas seleccionadas.

RepoHangar crea un merge request o pull request por repositorio en paralelo, cada uno con el perfil que elijan sus propias
[reglas](profiles.md#rules) y sus propias comprobaciones. Si un repositorio no está listo, se omite indicando el motivo y
los demás continúan. Un selector rápido los lista primero; con
[`repohangar.mr.quickCreate`](../reference/settings.md#repohangar-mr-quickcreate) establecido en `"direct"`, se
crean sin cuadro de diálogo.

## Enlaces relacionados {#related-links}

Al crearse, cada descripción recibe una sección **Related:** que enlaza a los demás, tanto en GitLab como en GitHub:

```text
Related:
- ledger !143 https://git.acme.com/payments/ledger/-/merge_requests/143
- web-shop #311 https://github.com/acme/web-shop/pull/311
```

Se inserta donde la descripción tenga el [marcador](profiles.md#placeholders) `{related}` o, en su defecto, al final, entre
delimitadores ocultos, de modo que volver a crear el conjunto la reemplaza en lugar de duplicarla. Si un MR ya existía
también se enlaza; los creados en GitLab [sin token](gitlab-without-token.md) no se enlazan.

## El panel de resultados

El panel de resultados lista cada repositorio:

```text
✓ billing-api  !142  git.acme.com/payments/billing-api  (pushed 2)
```

con **Open ↗**, **Copy all links**, **Retry failed** para los que fallaron (que vuelve a enlazar todos) y
**Close**.

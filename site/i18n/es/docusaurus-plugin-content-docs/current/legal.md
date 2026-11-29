---
title: Aviso legal y marcas
description: Condiciones de licencia, atribuciones de terceros, avisos de marcas y no afiliación, exención de garantía y licencia de contribuciones de RepoHangar.
---

# Aviso legal y marcas

## Licencia

RepoHangar (código fuente y documentación) es software libre y de código abierto bajo la
[licencia MIT](https://github.com/en-binario/repohangar/blob/main/LICENSE), © 2026 Jhon Tapia - enbinario.com.

## Software de terceros y atribuciones

El paquete VSIX de RepoHangar incluye los siguientes componentes de terceros, documentados con sus avisos completos en
[THIRD_PARTY_NOTICES.md](https://github.com/en-binario/repohangar/blob/main/THIRD_PARTY_NOTICES.md) (incluido en cada
VSIX):

| Componente | Licencia | Atribución y estado de modificación |
|---|---|---|
| [Preact](https://github.com/preactjs/preact) | MIT | Copyright (c) 2015-present Jason Miller. Empaquetado sin modificaciones en los scripts de la vista web. |
| [@vscode/codicons](https://github.com/microsoft/vscode-codicons) | MIT (código/CSS) y [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode) (iconos) | Copyright (c) Microsoft Corporation. `codicon.css` y `codicon.ttf` se distribuyen sin modificaciones; los iconos se ofrecen «tal cual» bajo CC-BY-4.0 (cláusula 5 de exención de garantías). |

Los archivos de terceros usados solo en el código fuente del repositorio en GitHub (como `src/git/git.d.ts` procedente de
[microsoft/vscode](https://github.com/microsoft/vscode) bajo licencia MIT) quedan excluidos del VSIX y están documentados en
[THIRD_PARTY_NOTICES.md](https://github.com/en-binario/repohangar/blob/main/THIRD_PARTY_NOTICES.md).

## Marcas comerciales y no afiliación

Todos los nombres de productos, logotipos y marcas de terceros mencionados en RepoHangar, sus fichas del Marketplace y esta
documentación son marcas comerciales o marcas registradas de sus respectivos propietarios:

- **Git** es una marca comercial de Software Freedom Conservancy. «Git» aparece en las descripciones de RepoHangar estrictamente para
  indicar compatibilidad con repositorios Git y no forma parte del nombre del producto.
- **GitLab** es una marca registrada de GitLab Inc.
- **GitHub** y **GitHub Enterprise** son marcas registradas de GitHub, Inc.
- **Visual Studio Code**, **VS Code** y **Microsoft** son marcas comerciales o registradas de Microsoft
  Corporation.
- **Git Graph** (`mhutchie.git-graph`) es una extensión independiente de terceros para VS Code de su respectivo autor.
- **Open VSX** es un proyecto de la Eclipse Foundation. **VSCodium**, **Cursor**, **Windsurf**, **Windows**,
  **macOS** y **Linux** pertenecen a sus respectivos propietarios.

RepoHangar es un proyecto independiente de código abierto de **EnBinario** (Jhon Tapia) y **no está afiliado, avalado
ni patrocinado por** ninguna de las organizaciones o autores anteriores.

## Exención de garantía y responsabilidades del usuario

Según lo dispuesto en la [licencia MIT](https://github.com/en-binario/repohangar/blob/main/LICENSE), RepoHangar se proporciona
**«TAL CUAL» («AS IS»)**, sin garantía de ningún tipo, expresa o implícita, incluidas entre otras las garantías de
comerciabilidad, idoneidad para un fin particular y ausencia de infracción.

Al usar RepoHangar, reconoces que:

- **Acciones de Git y alojamiento:** Eres el único responsable de revisar las operaciones locales de Git, los envíos de ramas, los merge
  requests, los pull requests (incluido cuando `repohangar.mr.quickCreate` está en `"direct"`) y los cambios de configuración del repositorio.
  RepoHangar incluye salvaguardas integradas (nunca fusiona merge requests, nunca hace push forzado, limita los pulls por lotes
  a `--ff-only` y pide confirmación antes de acciones destructivas), pero no puede garantizar la ausencia de pérdida de datos o
  errores de configuración.
- **Condiciones del proveedor de alojamiento:** Eres responsable de asegurar que tu uso de tokens de acceso personal, credenciales de CLI y
  consultas a la API cumple las políticas de tu organización y las condiciones de servicio aplicables de GitLab o GitHub.
- **Integraciones de terceros:** Las integraciones con GitLab, GitHub, Git Graph (`mhutchie.git-graph`) y la selección de mejor esfuerzo en
  Control de código fuente de VS Code (que utiliza comandos internos de VS Code) dependen de software y APIs de terceros que pueden
  cambiar o dejar de estar disponibles sin previo aviso.

## Contribuciones

Las contribuciones enviadas a `en-binario/repohangar` se aceptan bajo un modelo **Inbound = Outbound** con la licencia MIT
del repositorio. Consulta
[CONTRIBUTING.md](https://github.com/en-binario/repohangar/blob/main/CONTRIBUTING.md#licensing-of-contributions) para
más detalles.

## Contacto y avisos

- **Informes de errores y solicitudes de funciones:** [GitHub Issues](https://github.com/en-binario/repohangar/issues)
- **Divulgación de vulnerabilidades:** [GitHub Private Vulnerability Reporting](https://github.com/en-binario/repohangar/security)
  o `admin@enbinario.com`
- **Avisos legales, de licencias o marcas:** `admin@enbinario.com`

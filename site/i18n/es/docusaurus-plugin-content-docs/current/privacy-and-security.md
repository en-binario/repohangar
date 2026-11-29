---
title: Privacidad y seguridad
description: Sin telemetría, qué envía RepoHangar a GitLab y GitHub, qué guarda en local, cómo aísla los tokens y privacidad del sitio web.
---

# Privacidad y seguridad

## Sin telemetría

RepoHangar **no recopila telemetría, analíticas, métricas de uso ni informes de fallos**, y no opera servidores
backend de EnBinario. Cada solicitud sale directamente de tu equipo hacia los hosts Git de los repositorios de tu área de trabajo.

Las plataformas de terceros siguen regidas por sus propias políticas de privacidad y condiciones:

- Tus hosts Git (por ejemplo, GitLab.com, GitHub.com o los servidores autoalojados de tu organización) procesan las solicitudes de API y Git
  según sus propias políticas.
- Instalar o ejecutar la extensión dentro de VS Code, VSCodium, Cursor u otro editor está sujeto a las condiciones de telemetría y privacidad
  de ese editor y de su registro (VS Code Marketplace u Open VSX).

## Con qué se comunica RepoHangar

RepoHangar solo se comunica con los hosts Git de los repositorios de tu área de trabajo, y únicamente para las funciones de merge requests:

- una solicitud GraphQL por host para la [columna MR / PR](merge-requests/status-and-sign-in.md#when-repohangar-asks-the-host),
  solo cuando algo ha cambiado y nunca mientras la ventana no tiene foco;
- las solicitudes para crear, consultar, enlazar (la sección **Related:**) o deshacer un merge request o pull request, y
  la búsqueda de usuarios del formulario de creación y del editor de perfiles;
- una vez por host autoalojado, una solicitud sin credenciales (`/api/v4/version` y luego `/api/v3/meta`) para detectar si
  se trata de GitLab o GitHub Enterprise.

Las solicitudes a la API incluyen una cabecera identificativa `User-Agent` (`RepoHangar/<version> (+https://repohangar.enbinario.com)`),
no siguen redirecciones HTTP y caducan a los 15 segundos.

**Skip — git only** en la vista de primer uso excluye a un host de todo lo anterior. Las operaciones de fetch, pull, push y ramas
se ejecutan mediante la extensión integrada de Git de VS Code y tus propias credenciales, igual que desde la línea de comandos.

## Credenciales y tokens

- En `github.com` y GitHub Enterprise (`github-enterprise.uri`), RepoHangar prefiere tu sesión de autenticación de VS Code,
  así que normalmente no hace falta guardar ningún token aparte.
- Los tokens de acceso personal que pegues se guardan solo en `SecretStorage` de VS Code, separados por host, y se envían únicamente en la
  cabecera `Authorization` a ese host exacto (nunca a través de redirecciones ni a otro host).
- Cuando RepoHangar aprovecha una sesión de CLI de `glab` o `gh`, ejecuta la CLI con las comprobaciones de actualización, la telemetría y los
  avisos interactivos desactivados, valida el token frente a ese host y guarda una copia en caché en `SecretStorage` de VS Code bajo ese host.
- Los tokens nunca llegan a `settings.json`, a los registros de salida ni a los mensajes de la vista web.
- Un token rechazado por el host (`401`) se elimina automáticamente y RepoHangar te pide volver a iniciar sesión.
- **RepoHangar: Cerrar sesión en el host…** elimina el token guardado de un host y borra sus metadatos en caché de merge requests
  para el área de trabajo actual.

## Datos locales guardados en tu equipo

Todo lo que RepoHangar recuerda permanece en local dentro de VS Code en tu equipo y nunca se transmite a EnBinario:

| Almacenamiento | Qué se guarda | Cómo eliminarlo |
|---|---|---|
| `SecretStorage` de VS Code | Tokens de acceso personal por host (`repohangar.token.<host>`), incluidos los importados de `glab`/`gh` | Ejecuta **RepoHangar: Cerrar sesión en el host…** |
| `globalState` de VS Code | Hosts omitidos, tipos de proveedor autoalojado detectados, avisos de versión de GitLab, selecciones de compatibilidad del esquema GraphQL, caché de nombre de usuario a ID de GitLab, revisores y etiquetas recientes (hasta 10 por host), marcas de primer uso y migración | Borra el estado global de extensiones de VS Code o desinstala RepoHangar |
| `workspaceState` de VS Code | Caché de metadatos de MR/PR abiertos para el área de trabajo (se borra al cerrar sesión), ajustes de MR por repositorio (*For this repo only*), agrupación del panel, grupos contraídos y orden | Cierra sesión (borra la caché de MR), haz clic en **Forget** en el editor de perfiles de MR (borra los ajustes por repositorio) o borra el estado del área de trabajo |
| `settings.json` (usuario o área de trabajo) | Ajustes explícitos `repohangar.*`, perfiles, reglas y entradas de hosts autoalojados `repohangar.hosts` que guardes | Edita o elimina las entradas `repohangar.*` en Configuración de VS Code |
| Canal de salida **RepoHangar** | Diagnósticos locales y, con nivel `Trace`, método HTTP, URL, estado y duración (nunca tokens, cabeceras `Authorization` ni cuerpos de solicitud) | Limpia el canal de salida o cierra la ventana |

## Aislamiento de vistas web y Confianza del área de trabajo

### Seguridad de las vistas web

Las vistas web del panel y del editor de perfiles de MR se ejecutan con una política estricta de seguridad de contenido (`default-src 'none'`, solo scripts con nonce, solo recursos locales empaquetados, sin scripts ni fuentes remotas). Cada mensaje procedente de una vista web se valida frente al protocolo del host antes de ejecutar cualquier comando.

### Confianza del área de trabajo {#workspace-trust}

RepoHangar depende de la extensión integrada de Git de VS Code, que no se ejecuta en Modo restringido, por lo que RepoHangar solo se inicia cuando el área de trabajo es de confianza.

## Sitio web de documentación (`repohangar.enbinario.com`)

- Este sitio web no instala cookies, no ejecuta scripts de analítica ni seguimiento y no carga fuentes ni rastreadores de terceros.
- El `localStorage` del navegador se usa únicamente para preferencias de interfaz (tema claro/oscuro y cierre de la barra de anuncios),
  que nunca salen de tu dispositivo.
- El sitio se aloja en **GitHub Pages**, que procesa las direcciones IP de los visitantes por motivos de seguridad y entrega conforme a la
  [Declaración de privacidad general de GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Informar de una vulnerabilidad

Notifica las vulnerabilidades de seguridad de forma privada mediante **Report a vulnerability** en la pestaña *Security* del
[repositorio en GitHub](https://github.com/en-binario/repohangar/security), o escribe a `admin@enbinario.com`, en lugar de
abrir una incidencia pública. Consulta [SECURITY.md](https://github.com/en-binario/repohangar/blob/main/SECURITY.md) y
[`/.well-known/security.txt`](https://repohangar.enbinario.com/.well-known/security.txt) para ver las versiones compatibles, el alcance
y las pautas de divulgación coordinada.

---
title: Estado e inicio de sesión
description: Cómo muestra RepoHangar el merge request o pull request de cada rama, qué hosts admite y cómo inicia sesión en GitLab y GitHub.
---

# Estado e inicio de sesión

## La columna MR / PR

La columna **MR / PR** del [panel](../guide/dashboard.md) muestra el merge request (GitLab) o pull request
(GitHub) abierto de la rama de cada repositorio:

| Muestra | Significado |
|---|---|
| `!142` / `#311` | Número del merge request o pull request; un clic lo abre en el navegador |
| `Draft` | Está en borrador |
| `✓ passed`, `⟳ running`, `◷ pending`, `✗ failed` | La pipeline (GitLab) o las comprobaciones (GitHub) |
| `1/2` | Aprobaciones en GitLab |
| `changes requested` | Un revisor ha solicitado cambios en GitHub |
| `auto ⇢` | Configurado para fusionarse automáticamente |
| `Sign in` | El host no tiene credenciales; un clic inicia sesión |
| `?` | RepoHangar no conoce el proveedor del host; un clic te permite elegirlo |

`o` sobre una fila, o **RepoHangar: Abrir merge request de la rama actual**, lo abre en el navegador; **RepoHangar: Copiar
enlace del merge request** copia la URL. Los detalles de la fila añaden el merge request, su pipeline o comprobaciones, **Copy link** y **Compare
with main**; el menú de la fila incluye **Open compare page**.

## Cuándo consulta RepoHangar al host {#when-repohangar-asks-the-host}

Esta columna cuesta una sola solicitud GraphQL por host para todos los repositorios alojados en él. RepoHangar vuelve a consultar solo cuando
algo ha cambiado:

- un commit o un cambio de rama;
- un push desde RepoHangar;
- la ventana recupera el foco pasados 60 s;
- cada [`repohangar.providers.refreshMinutes`](../reference/settings.md#repohangar-providers-refreshminutes) (3) mientras
  hay una pipeline en ejecución;
- **RepoHangar: Actualizar**.

No se envía nada mientras la ventana no tiene foco. Se conservan los últimos valores para que el panel los muestre al abrirse, atenuados
hasta que se actualicen.

## Hosts

`github.com` y `gitlab.com` se reconocen automáticamente. A un host autoalojado se le consulta una vez, sin credenciales (`/api/v4/version` y
luego `/api/v3/meta`), o puedes elegirlo desde la celda `?`, lo que guarda el valor en
[`repohangar.hosts`](../reference/settings.md#repohangar-hosts):

```json
"repohangar.hosts": { "git.acme.com": "gitlab" }
```

Las entradas de la configuración de usuario y del área de trabajo se combinan. RepoHangar avisa una vez si detecta un GitLab anterior a la 17.10.

## Iniciar sesión {#signing-in}

| Host | Cómo obtiene RepoHangar una credencial |
|---|---|
| `github.com` | Tu cuenta de GitHub en VS Code (alcance `repo`); haz clic en `Sign in` si no has iniciado sesión |
| GitHub Enterprise | La cuenta de VS Code de `github-enterprise.uri`, un token guardado o tu sesión de `gh` |
| GitLab (`gitlab.com` o autoalojado) | Un token guardado o, en su defecto, tu sesión de `glab`; `Sign in` abre la página de tokens con el nombre `RepoHangar` y el alcance `api` rellenados, y luego te pide pegar el token |

La primera vez que se abre el panel, una vista lista tus hosts y cómo está conectado cada uno, con **Skip — git only** para los
hosts con los que no quieras que RepoHangar se comunique. **RepoHangar: Iniciar sesión en el host…** y **RepoHangar: Cerrar sesión en el host…** hacen
lo mismo más adelante.

Los tokens se guardan únicamente en el almacenamiento de secretos de VS Code, por host, y solo se envían a su propio host. Nunca llegan a
la configuración, a los registros ni al panel. Si el host rechaza un token, se elimina y RepoHangar te pide iniciar sesión de nuevo. Consulta
[Privacidad y seguridad](../privacy-and-security.md).

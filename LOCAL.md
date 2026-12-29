# Local Site Registry

Stand up Site Registry on your laptop with one anonymized site. CATS, in the digital-services repo, calls this API on port 4007.

OpenShift and GitHub setup stay in [SETUP.md](./SETUP.md). This page is the laptop path.

## Happy path

1. Install Docker Desktop. Podman works if `host.docker.internal` resolves to the host.
2. Copy the example env files and fill the secret from a teammate:

   ```bash
   cp backend/sample.env backend/.env
   cp frontend/.env.sample frontend/.env
   ```

   Required secret: `KEYCLOAK_SECRET`. The UI client secret stays blank unless the `site-web` client is confidential. Ask a teammate if login reports an invalid client.
3. Install dependencies for the editor. The containers keep their own copies and do not fill these folders.

   ```bash
   npm ci --prefix backend
   npm ci --prefix frontend
   ```

4. From this repo:

   ```bash
   docker compose up
   ```

   Postgres comes up on port 5434, the API on 4007, and the UI on 4000. Each container installs its own npm dependencies into a Docker volume on first start. The UI container runs the app and GraphQL codegen. The API then waits for Postgres, runs migrations, and loads the fixture when `sites.sites` is empty. A later `up` does not install or load the fixture again.
5. Open http://localhost:4000 and log in with your existing dev Keycloak user. That user needs `site-internal-user` or `site-registrar`.
6. Open http://localhost:4000/site/details/182. The site is **Example Industrial Site**, 100 Local Road, Maple Ridge.
7. Start CATS and save application 122's site link. That save is the call from CATS into this API.

`docker compose up site-database` starts only Postgres. `docker compose up site-database sites` leaves the UI out.

## Signing in through BC Registries

The API and the UI read tokens from today's realm and from BC Registries' (`bcregistry`), and configuration alone decides which one signs people in. To use BC Registries' dev realm, change these settings and run `docker compose up` again (`docker compose restart` keeps the old ones):

| File | Setting | Value |
|---|---|---|
| `backend/.env` | `KEYCLOAK_AUTH_URL` | `https://dev.loginproxy.gov.bc.ca/auth` |
| `backend/.env` | `KEYCLOAK_REALM` | `bcregistry` |
| `backend/.env` | `KEYCLOAK_SECRET` | the secret of that realm's `site-service` client, from a teammate |
| `frontend/.env` | `REACT_APP_AUTH_AUTHORITY` | `https://dev.loginproxy.gov.bc.ca/auth/realms/bcregistry/` |
| `frontend/.env` | `REACT_APP_AUTH_SCOPE` | `openid` |
| `frontend/.env` | `REACT_APP_AUTH_LOGOUT_REDIRECT_URI` | `https://logontest7.gov.bc.ca/clp-cgi/logoff.cgi?retnow=1&returl=https://dev.loginproxy.gov.bc.ca/auth/realms/bcregistry/protocol/openid-connect/logout?client_id=site-web%26post_logout_redirect_uri=http://localhost:4000` |

Keycloak refuses a sign-in that asks for a scope the client does not have, so add `profile` to the scope only if that realm's `site-web` client has it. The `%26` keeps the second half of the sign-out address, which the BC sign-out page would otherwise drop.

The access token must carry:

- `sub`. Without it every request is answered 401.
- `site_roles`, one or more of `site-internal-user`, `site-external-user`, `site-registrar` and `site-service-caller`. Roles anywhere else in the token are ignored, so a user whose token leaves this claim out has none.
- `loginSource`: `IDIR`, `BCEID` or `BCSC`.
- `email`, and `firstname` and `lastname` where the sign-in has them. The username, or else `sub`, stands in for a missing name.
- `site-service` in `aud`. Recent Keycloak versions confirm a token to the API only when it is meant for the API.

## Existing database

The fixture loads only when `sites.sites` is empty. To keep the Postgres volume you already use, set its Docker volume name in the repo `.env` before the first `up`:

```bash
SITE_PGDATA_VOLUME=<volume name>
```

While the old container still exists, the name is:

```bash
docker inspect site-database --format '{{range .Mounts}}{{if eq .Destination "/var/lib/postgresql/data"}}{{.Name}}{{end}}{{end}}'
```

Without that setting, Compose creates a new empty volume and loads the fixture. `docker compose down -v` deletes whichever volume Compose is using, so do not run it against the volume that holds your real data.

## Reset

`docker compose down -v` deletes the database volume and the dependency volumes. The next `up` installs dependencies, migrates, and loads the fixture again.

Stop any older `site-database` container before the first `up` if port 5434 is already taken.

## Full data dump

The fixture is one site. For a prod-like copy, a teammate can hand you the SQL used by `backend/scripts/initialize_database.sh`: `data_migration.sql`, `disable_constraints.sql`, `enable_constraints.sql`, and `rwmFlagLogic.sql`. Those files are produced from Oracle and are not in git.

1. Set `SEED_FIXTURE=false` in `backend/.env`.
2. `docker compose down -v && docker compose up site-database sites` and wait until migrations finish.
3. Load the teammate SQL into the database on `localhost:5434` (database `default`, user `postgres`, password `postgres`).

## Fixture

`backend/fixtures/local.sql` is site 182. The common name and street are placeholders. The city, region code `SLMAIN`, status `NA`, risk `UNC`, and class `UNR` are kept so the record still looks like a registered site. CATS uses the same id.

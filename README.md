# Site Registry

Local laptop setup, including the database fixture, is in [LOCAL.md](./LOCAL.md). Run `docker compose up` from this repo before starting CATS. [SETUP.md](./SETUP.md) is the OpenShift and GitHub setup, and it is not the local path.

## Documentation

- [Operational metrics overview](docs/operational-metrics-dashboard.md) — goals, metric families, **Sysdig dashboard panels**
- [Application metrics & Sysdig setup](docs/application-metrics-sysdig.md) — backend instrumentation, pod verification, PromQL

## Monitoring (test)

**Sysdig dashboard:** `SiteRegistry-Test-Graphql`  
**Scope:** namespace `c6a6e5-test`, workload `nr-site-registry-test-backend`

For incidents, open **GRAPHQL HEALTH → Enquiry failures (server/unknown)**.  
Raw failure charts include expected `client` noise on site-detail tabs — see the dashboard Overview panel.

**Next (go-live):** add `user_audience` label (`internal` / `external` / `anonymous`) to split public BCeID traffic from IDIR.

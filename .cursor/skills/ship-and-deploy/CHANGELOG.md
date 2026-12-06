# ship-and-deploy changelog

Track skill updates separately from application commits so drift is auditable.

| Date | Version | Commit audited | Change |
| --- | --- | --- | --- |
| 2026-12-06 | 1.5.7 | 4408ecf | Document `NEXT_PUBLIC_GTM_ID` frontend build-arg (Google Tag Manager; prod builds only, empty elsewhere) |
| 2026-11-04 | 1.5.6 | 695761b | Document PD Copilot backend env (Compose `PDCARE_COPILOT_*`, ConfigMap `COPILOT_*`, optional `OPENAI_API_KEY` secret) |
| 2026-08-21 | 1.5.5 | c5bae3a | Document `NEXT_PUBLIC_SITE_URL` frontend build-arg for canonical/OG URLs |
| 2026-07-18 | 1.5.4 | aedde78 | Prod backend replicas 3 / dev backend 1 for live-prescreen concurrency; PRESCREEN_MAX_CONCURRENT 4 |
| 2026-07-17 | 1.5.3 | 95616b8 | Align prod migrate docs to `kubectl apply -k` (image rewrite); note full-overlay scope vs Job-only; prefer Argo CD |
| 2026-07-04 | 1.5.2 | d20d28a | Ingress bridge docs: host `:80` + `:443` for cert-manager HTTP-01; K8s TLS notes in reference |
| 2026-07-02 | 1.5.1 | cea9e69 | Add Argo CD bootstrap/verify scripts and document CI-gated promotion follow-ups |
| 2026-07-02 | 1.5.0 | 113c8df | Document Argo CD hardening updates: CI-gated dev CD, GHCR pull-secret requirement, and promotion tag validation |
| 2026-07-02 | 1.4.0 | 00a6ff5 | Add Argo CD GitOps CD references (dev auto-sync, prod promotion workflow, GHCR image-tag strategy) and refresh manifest sources |
| 2026-07-02 | 1.3.1 | c444385 | Remove `docker-compose.gpu.yml` and `docker:up:gpu` references from skill and docs |
| 2026-07-02 | 1.3.0 | c444385 | Document prod FE/BE zero-downtime rolling (replicas 2, migrate Job, PDB, continuous curl verify); add k8s-zero-downtime-rollout runbook and prod overlay sources to manifest |
| 2026-07-02 | 1.2.2 | a63b445 | Add prod backend migrate-Job deploy sequence for zero-downtime rolling and refresh audit metadata |
| 2026-07-01 | 1.2.1 | a63b445 | Document backend model-bake command, remove model-cache volume references, and refresh manifest source paths |
| 2026-07-01 | 1.2.0 | bd941dc | Add ask-first deploy disambiguation (Compose vs K8s dev/prod); document K8s redeploy paths, ingress health checks, PVC safety |
| 2026-06-28 | 1.1.0 | bd941dc | Add production data safety rules and scoped redeploy as default (no full-stack down by default) |
| 2026-06-28 | 1.0.0 | bd941dc | Initial skill: git ship workflow, docker redeploy modes, manifest + audit script |

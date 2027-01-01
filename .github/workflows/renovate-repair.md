---
name: renovate-repair
description: Repair red Renovate pull requests
on:
  bots: ["renovate[bot]", "renovate-repair[bot]"]
  workflow_run:
    workflows: ["build"]
    types: [completed]
    branches: ["renovate/**"]
if: ${{ github.event.workflow_run.conclusion == 'failure' }}
concurrency:
  group: "gh-aw-${{ github.workflow }}-${{ github.event.workflow_run.head_branch || github.run_id }}-${{ github.event.workflow_run.conclusion }}"
  cancel-in-progress: true
permissions:
  contents: read
  issues: read
  pull-requests: read
  actions: read
timeout-minutes: 15
network:
  allowed:
    - java
    - node
tools:
  bash:
    - "mvn:*"
    - "npm:*"
    - "node:*"
skills:
  - jonashackt/renovate-repair/skills/dependency-upgrade-repair@v0.3
imports:
  - uses: jonashackt/renovate-repair/shared/renovate-repair.md@v0.3
    with:
      stack: maven,npm
      migrations: majors
      build_cmd: mvn -B install --no-transfer-progress && mvn -B verify --no-transfer-progress
      app_description: a Spring Boot Maven multi-module application with a Vue.js frontend built by frontend-maven-plugin
      protected_excludes: ["/pom.xml", "/frontend/pom.xml", "/backend/pom.xml", "/frontend/package.json", "/frontend/package-lock.json"]
---

# Renovate repair

Repair the failing Renovate pull request as described in the imported instructions.
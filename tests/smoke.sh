#!/bin/bash
name: CI
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    env:
      ADMIN_PASSWORD: ci-only-test-password
    steps:
      - uses: actions/checkout@v6

      - name: Test ucun .env yarat
        run: |
          cat > backend/.env <<EOF
          NODE_ENV=production
          SESSION_SECRET=$(openssl rand -hex 32)
          SESSION_SECURE=true
          ADMIN_USERNAME=admin
          ADMIN_PASSWORD=$ADMIN_PASSWORD
          EOF

      - name: Build ve ise sal
        run: docker compose up -d --build api web

      - name: Testler
        run: bash tests/smoke.sh

      - name: Xeta olsa loglar
        if: failure()
        run: docker compose logs

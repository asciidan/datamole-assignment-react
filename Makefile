.PHONY: help check test contracts audit build storybook e2e up down docker-verify
.DEFAULT_GOAL := help

help:
	@echo "Available targets:"
	@echo "  make check          Run lint, OpenAPI lint, format, typecheck, unit tests, audits, and Bruno contracts"
	@echo "  make test           Run Vitest suites in client and server"
	@echo "  make contracts      Validate OpenAPI 3.1 spec and run headless Bruno collection"
	@echo "  make audit          Run pnpm high/critical CVE audit and production license audit"
	@echo "  make build          Build production server and client artifacts"
	@echo "  make storybook      Build static Storybook site"
	@echo "  make e2e            Run Playwright E2E and axe-core accessibility suite"
	@echo "  make up             Build and start hardened Docker Compose stack on 127.0.0.1"
	@echo "  make down           Stop and remove Docker Compose stack"
	@echo "  make docker-verify  Build images, audit layers and ports, smoke test Compose, and tear down"

check:
	pnpm check
	pnpm test:contracts

test:
	pnpm test

contracts:
	pnpm test:contracts

audit:
	pnpm audit:deps
	pnpm audit:licenses

build:
	pnpm build

storybook:
	pnpm build:storybook

e2e:
	pnpm test:e2e

up:
	docker compose up -d --build --wait

down:
	docker compose down --remove-orphans

docker-verify:
	node scripts/verify-docker.mjs

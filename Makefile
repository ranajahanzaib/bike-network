.PHONY: setup quickstart download ingest test lint build dev-api dev-web docker-up docker-down

PYTHON ?= .venv/bin/python
UVICORN ?= .venv/bin/uvicorn
PYTEST ?= .venv/bin/pytest
RUFF ?= .venv/bin/ruff
PNPM ?= pnpm

setup:
	uv venv --python 3.12 .venv
	uv pip install -e ".[dev]"
	$(PNPM) install

quickstart:
	$(PYTHON) -m bike_network.cli.main quickstart --num-days 14 --trips-per-day 2500

download:
	$(PYTHON) -m bike_network.cli.main download --period $(or $(START),2024-01)

ingest:
	$(PYTHON) -m bike_network.cli.main quickstart

test:
	$(PYTEST) tests -v

lint:
	$(RUFF) check python apps tests
	$(PNPM) --filter web lint

build:
	$(PNPM) --filter web build

dev-api:
	$(UVICORN) apps.api.main:app --host 0.0.0.0 --port 8000 --reload

dev-web:
	$(PNPM) --filter web dev

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down

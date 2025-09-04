.PHONY: help build up down restart logs clean test install migrate

# Detect docker compose command
DOCKER_COMPOSE := $(shell command -v docker-compose 2> /dev/null)
ifeq ($(DOCKER_COMPOSE),)
	DOCKER_COMPOSE := docker compose
endif

# Default target
help:
	@echo "SocialSync Backend - Available Commands:"
	@echo "================================================"
	@echo "  make build      - Build Docker images"
	@echo "  make up         - Start all services"
	@echo "  make down       - Stop all services"
	@echo "  make restart    - Restart all services"
	@echo "  make logs       - View service logs"
	@echo "  make clean      - Stop services and remove volumes"
	@echo "  make test       - Run tests"
	@echo "  make install    - Install dependencies locally"
	@echo "  make migrate    - Run database migrations"
	@echo "  make health     - Check service health"
	@echo "  make shell-auth - Open shell in auth service"
	@echo "  make shell-db   - Open MySQL shell"
	@echo "================================================"

# Docker commands
build:
	$(DOCKER_COMPOSE) build

up:
	$(DOCKER_COMPOSE) up -d
	@echo "Services starting..."
	@sleep 5
	@make health

down:
	$(DOCKER_COMPOSE) down

restart:
	@make down
	@make up

logs:
	$(DOCKER_COMPOSE) logs -f

clean:
	$(DOCKER_COMPOSE) down -v
	@echo "Cleaned all containers and volumes"

# Service specific logs
logs-auth:
	$(DOCKER_COMPOSE) logs -f auth-service

logs-patient:
	$(DOCKER_COMPOSE) logs -f patient-service

logs-practitioner:
	$(DOCKER_COMPOSE) logs -f practitioner-service

logs-session:
	$(DOCKER_COMPOSE) logs -f session-service

logs-gateway:
	$(DOCKER_COMPOSE) logs -f gateway-service

# Development
install:
	pip install -r requirements.txt

test:
	pytest tests/ -v

test-coverage:
	pytest tests/ --cov=services --cov-report=html

# Database
migrate:
	$(DOCKER_COMPOSE) exec postgres psql -U $${POSTGRES_USER} -d $${POSTGRES_DATABASE} -f /docker-entrypoint-initdb.d/init.sql

shell-db:
	$(DOCKER_COMPOSE) exec postgres psql -U $${POSTGRES_USER} -d $${POSTGRES_DATABASE}

# Health check
health:
	@echo "Checking service health..."
	@curl -s http://localhost:8000/health | python3 -m json.tool || echo "Gateway not ready yet"

# Shell access
shell-auth:
	$(DOCKER_COMPOSE) exec auth-service /bin/bash

shell-patient:
	$(DOCKER_COMPOSE) exec patient-service /bin/bash

shell-gateway:
	$(DOCKER_COMPOSE) exec gateway-service /bin/bash

# Quick development setup
dev: build up
	@echo "Development environment ready!"
	@echo "API Gateway: http://localhost:8000"
	@echo "API Docs: http://localhost:8000/docs"

# Production build (no hot reload)
prod-build:
	$(DOCKER_COMPOSE) -f docker-compose.yml -f docker-compose.prod.yml build

prod-up:
	$(DOCKER_COMPOSE) -f docker-compose.yml -f docker-compose.prod.yml up -d
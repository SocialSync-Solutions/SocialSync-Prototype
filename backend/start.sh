#!/bin/bash

# SocialSync Backend Startup Script
echo "🚀 Starting SocialSync Backend Microservices..."

# Detect docker compose command
if command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="docker-compose"
elif command -v docker &> /dev/null && docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    echo "❌ Error: Docker Compose is not installed or not in PATH"
    echo "Please install Docker Desktop or Docker Compose"
    exit 1
fi

echo "✅ Using command: $DOCKER_COMPOSE"

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Copying from .env.example..."
    cp .env.example .env
    echo "✅ Created .env file. Please update it with your credentials."
fi

# Build and start services
echo "🔨 Building Docker images..."
$DOCKER_COMPOSE build

echo "🎯 Starting services..."
$DOCKER_COMPOSE up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check health status
echo "🏥 Checking service health..."
curl -s http://localhost:8000/health | python3 -m json.tool || echo "⚠️  Gateway not ready yet. Give it a moment..."

echo ""
echo "✅ SocialSync Backend is running!"
echo ""
echo "📍 Service URLs:"
echo "   - API Gateway:    http://localhost:8000"
echo "   - Auth Service:   http://localhost:8001"
echo "   - Patient Service: http://localhost:8002"
echo "   - Practitioner:   http://localhost:8003"
echo "   - Session Service: http://localhost:8004"
echo "   - PostgreSQL DB:   localhost:5432"
echo ""
echo "📚 API Documentation:"
echo "   - Swagger UI: http://localhost:8000/docs"
echo ""
echo "🛑 To stop services: $DOCKER_COMPOSE down"
echo "🧹 To clean everything: $DOCKER_COMPOSE down -v"
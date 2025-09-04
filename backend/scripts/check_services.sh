#!/bin/bash

# Quick service health check script
echo "🔍 Checking SocialSync Services..."
echo "=================================="

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check Docker
echo -e "\n📦 Docker Status:"
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓ Docker is installed${NC}"
    docker --version
else
    echo -e "${RED}✗ Docker not found${NC}"
fi

# Check Docker Compose
if command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="docker-compose"
elif command -v docker &> /dev/null && docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    echo -e "${RED}✗ Docker Compose not found${NC}"
    exit 1
fi

echo -e "\n🐳 Running Containers:"
$DOCKER_COMPOSE ps

echo -e "\n🌐 Port Availability:"
for port in 5432 8000 8001 8002 8003 8004; do
    if nc -z localhost $port 2>/dev/null; then
        case $port in
            5432) service="PostgreSQL" ;;
            8000) service="API Gateway" ;;
            8001) service="Auth Service" ;;
            8002) service="Patient Service" ;;
            8003) service="Practitioner Service" ;;
            8004) service="Session Service" ;;
        esac
        echo -e "${GREEN}✓ Port $port ($service) is open${NC}"
    else
        echo -e "${RED}✗ Port $port is not accessible${NC}"
    fi
done

echo -e "\n🏥 Service Health Checks:"

# Check each service endpoint
check_endpoint() {
    local url=$1
    local service=$2
    
    response=$(curl -s -w "\nHTTP_CODE:%{http_code}" --connect-timeout 2 "$url" 2>/dev/null)
    http_code=$(echo "$response" | grep "HTTP_CODE:" | cut -d: -f2)
    
    if [ "$http_code" == "200" ]; then
        echo -e "${GREEN}✓ $service: Healthy${NC}"
    elif [ "$http_code" == "000" ]; then
        echo -e "${RED}✗ $service: Connection refused${NC}"
    else
        echo -e "${YELLOW}⚠ $service: Responded with HTTP $http_code${NC}"
    fi
}

check_endpoint "http://localhost:8000/health" "API Gateway"
check_endpoint "http://localhost:8001/health" "Auth Service"
check_endpoint "http://localhost:8002/health" "Patient Service"
check_endpoint "http://localhost:8003/health" "Practitioner Service"
check_endpoint "http://localhost:8004/health" "Session Service"

# Database check
echo -e "\n🗄️  Database Connection:"
PGPASSWORD=password psql -h localhost -U socialsync -d socialsyncdb -c "SELECT 'Database connected' as status;" 2>/dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ PostgreSQL connection successful${NC}"
else
    echo -e "${YELLOW}⚠ Could not connect to PostgreSQL${NC}"
    echo "  Make sure PostgreSQL is running and credentials are correct"
fi

echo -e "\n📊 Summary:"
echo "If services are not accessible, try:"
echo "  1. Wait 30 seconds for services to fully start"
echo "  2. Check logs: make logs"
echo "  3. Restart: make restart"
echo "  4. Clean restart: make clean && make up"
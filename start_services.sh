#!/bin/bash

# Script para iniciar todos los servicios de SaaS Platform
# Ejecutar con: bash start_services.sh

set -e

echo "========================================="
echo "  Iniciando SaaS Platform"
echo "========================================="
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Verificar que Docker está corriendo
if ! docker info &> /dev/null; then
    echo -e "${RED}✗ Docker no está corriendo${NC}"
    echo "Por favor, abre Docker Desktop primero"
    exit 1
fi

echo -e "${GREEN}✓ Docker está corriendo${NC}"
echo ""

cd /Users/gustavo/Desktop/Sas

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creando archivo .env...${NC}"
    cp .env.example .env
fi

# Iniciar servicios con docker-compose
echo -e "${YELLOW}Iniciando servicios...${NC}"
docker-compose up -d

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}  Todos los servicios iniciados${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo "Servicios disponibles:"
echo "  • Frontend:      http://localhost:3000"
echo "  • Backend:       http://localhost:8000"
echo "  • API Docs:      http://localhost:8000/api/docs/"
echo "  • Prometheus:    http://localhost:9090"
echo "  • Grafana:       http://localhost:3001"
echo ""
echo "Para ver logs: docker-compose logs -f"
echo "Para parar:    docker-compose down"
echo ""

# Verificar estado de servicios
echo -e "${YELLOW}Verificando servicios...${NC}"
sleep 5

echo ""
echo "Estado de los puertos:"
for port in 3000 8000 5432 6379 9090 3001; do
    if lsof -i :$port -sTCP:LISTEN > /dev/null 2>&1; then
        echo -e "  Puerto $port: ${GREEN}✓ Activo${NC}"
    else
        echo -e "  Puerto $port: ${RED}✗ No activo${NC}"
    fi
done

echo ""
echo -e "${GREEN}¡Listo! Puedes acceder a la plataforma en http://localhost:3000${NC}"

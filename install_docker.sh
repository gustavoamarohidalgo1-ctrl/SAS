#!/bin/bash

# Script de instalación de Docker para SaaS Platform
# Ejecutar con: bash install_docker.sh

set -e

echo "========================================="
echo "  Instalación de Docker para SaaS Platform"
echo "========================================="
echo ""

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Verificar si Docker ya está instalado
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓ Docker ya está instalado${NC}"
    docker --version
    echo ""
    echo "¿Docker Desktop está corriendo?"
    echo "Si no, ábrelo desde Applications"
    exit 0
fi

echo -e "${YELLOW}Docker no está instalado. Instalando...${NC}"
echo ""

# Verificar Homebrew
if ! command -v brew &> /dev/null; then
    echo -e "${YELLOW}Instalando Homebrew...${NC}"
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
fi

# Instalar Docker Desktop usando Homebrew Cask
echo -e "${YELLOW}Instalando Docker Desktop...${NC}"
brew install --cask docker

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}  Docker Desktop instalado correctamente${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo "Pasos siguientes:"
echo "1. Abre Docker Desktop desde Applications"
echo "2. Espera a que Docker esté listo (el ícono del docker se pondrá verde)"
echo "3. Ejecuta: docker-compose up -d"
echo ""
echo "Una vez que Docker esté corriendo, ejecuta:"
echo -e "${YELLOW}cd /Users/gustavo/Desktop/Sas && docker-compose up -d${NC}"

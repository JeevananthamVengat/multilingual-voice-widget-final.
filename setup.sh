#!/usr/bin/env bash
set -e
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; CYAN='\033[0;36m'; NC='\033[0m'

echo -e "${CYAN}"
echo "╔══════════════════════════════════════════╗"
echo "║   Multilingual Voice Widget — Setup      ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

NODE_VERSION=$(node --version 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1)
if [ -z "$NODE_VERSION" ] || [ "$NODE_VERSION" -lt 18 ]; then
  echo -e "${RED}❌ Node.js v18+ required. Install from https://nodejs.org${NC}"; exit 1
fi
echo -e "${GREEN}✅ Node.js $(node --version)${NC}"

echo -e "${YELLOW}📦 Installing root dependencies…${NC}"
npm install

echo -e "${YELLOW}📦 Installing backend dependencies…${NC}"
npm install --prefix backend

echo -e "${YELLOW}📦 Installing frontend dependencies…${NC}"
npm install --prefix frontend

[ ! -f backend/.env ] && cp backend/.env.example backend/.env && echo -e "${GREEN}✅ Created backend/.env${NC}" || echo -e "${CYAN}ℹ️  backend/.env exists${NC}"
[ ! -f frontend/.env ] && cp frontend/.env.example frontend/.env && echo -e "${GREEN}✅ Created frontend/.env${NC}" || echo -e "${CYAN}ℹ️  frontend/.env exists${NC}"

GROQ_KEY=$(grep "^GROQ_API_KEY" backend/.env 2>/dev/null | cut -d'=' -f2 | tr -d ' ')
if [ "$GROQ_KEY" = "gsk_your_groq_api_key_here" ] || [ -z "$GROQ_KEY" ]; then
  echo -e "\n${RED}⚠️  Add your GROQ_API_KEY to backend/.env${NC}"
  echo -e "${CYAN}   Get it free at: https://console.groq.com/keys${NC}"
fi

echo -e "\n${GREEN}✅ Setup complete!${NC}"
echo -e "  Start:  ${CYAN}npm run dev${NC}"
echo -e "  Open:   ${CYAN}http://localhost:5173${NC}\n"

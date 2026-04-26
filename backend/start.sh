#!/bin/bash
echo "🐛 BugAudit Backend Startup"
echo "─────────────────────────────"
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "✅ Created .env from template — please fill in your credentials"
fi
if [ ! -d "venv" ]; then
  python3 -m venv venv
  echo "✅ Created virtual environment"
fi
source venv/bin/activate
pip install -r requirements.txt -q
echo "🚀 Starting server on http://localhost:8000"
uvicorn app.main:app --reload --port 8000

#!/bin/bash

cd /var/www/html/frontend

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."

  if [ -f package-lock.json ]; then
    npm ci
  else
    npm install
  fi
fi

if [ "$NODE_ENV" = "production" ]; then
  echo "Starting production server..."
  npm run build
  npx serve -s public -l 3000
else
  echo "Starting development server..."
  exec npm run dev -- --host 0.0.0.0 --port 3000
fi

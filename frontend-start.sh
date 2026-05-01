# frontend-start.sh
#!/bin/bash
set -e

# ⭐ 等待挂载完成（等脚本自己出现）
until [ -f /var/www/html/frontend-start.sh ]; do
  echo "Waiting for mount..."
  sleep 2
done

until [ -f package.json ]; do
  echo $PWD
  echo "wait for package.json"
  sleep 1;
done

if [ -f package-lock.json ]; then
  npm ci --include=dev
else
  npm install --include=dev
fi

if [ "$NODE_ENV" = "production" ]; then
  echo "Starting production server..."
  npm run build
  npx -y serve -s public -l 3000
else
  echo "Starting development server..."
  npm run dev -- --host 0.0.0.0 --port 3000
fi

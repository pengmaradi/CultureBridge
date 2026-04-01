#!/bin/bash
echo "Installing pgvector package..."
docker exec -u root ddev-${DDEV_SITENAME}-db apt-get update -qq
docker exec -u root ddev-${DDEV_SITENAME}-db apt-get install -y -qq postgresql-17-pgvector

echo "Creating vector extension..."
docker exec ddev-${DDEV_SITENAME}-db psql -U db -d db -c 'CREATE EXTENSION IF NOT EXISTS vector;'

echo "pgvector ready!"

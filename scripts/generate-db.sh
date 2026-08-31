#!/bin/bash
SERVICE_NAME=$1

if [ -z "$SERVICE_NAME" ]; then
  echo "Error: Please provide a service name (e.g., ./generate-db.sh payment)"
  exit 1
fi

TARGET_DIR="apps/${SERVICE_NAME}-service"

# 1. Create directory structure
mkdir -p "${TARGET_DIR}/prisma"
mkdir -p "${TARGET_DIR}/src/db"

# 2. Generate customized schema.prisma
cat <<EOT > "${TARGET_DIR}/prisma/schema.prisma"
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
  output   = "../../../node_modules/@prisma/client-${SERVICE_NAME}"
}
EOT

# 3. Generate standardized prisma.service.ts pointing to the new client
cat <<EOT > "${TARGET_DIR}/src/db/prisma.service.ts"
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client-${SERVICE_NAME}';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.\$connect();
  }

  async onModuleDestroy() {
    await this.\$disconnect();
  }
}
EOT

# 4. Generate standardized prisma.module.ts
cat <<EOT > "${TARGET_DIR}/src/db/prisma.module.ts"
import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
EOT

echo "✨ Database module for ${SERVICE_NAME}-service generated successfully!"

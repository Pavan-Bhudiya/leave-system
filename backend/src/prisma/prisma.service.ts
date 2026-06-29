import 'dotenv/config';

import { Injectable, OnModuleInit, OnApplicationShutdown } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnApplicationShutdown {
  constructor() {
    // 1. Create a native connection pool using your injected environment variable
    const pool = new Pool({ 
      connectionString: process.env.DATABASE_URL 
    });

    // 2. Wrap it with Prisma 7's mandatory database adapter
    const adapter = new PrismaPg(pool);

    // 3. Hand the adapter configuration directly to the super constructor
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onApplicationShutdown() {
    await this.$disconnect();
  }
}

import { defineConfig } from 'prisma/config'

// .env лежит в корне репозитория; prisma запускают и из server/, и из корня
for (const f of ['.env', '../.env']) {
  try {
    process.loadEnvFile(f)
    break
  } catch {}
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
})

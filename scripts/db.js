const { execSync } = require('child_process');

const commandType = process.argv[2]; // generate, migrate, or studio
const serviceName = process.argv[3]; // e.g., ticket, payment

if (!commandType || !serviceName) {
  console.error('❌ Usage: node scripts/db.js [generate|migrate|studio] [service-name]');
  process.exit(1);
}

const schemaPath = `apps/${serviceName}-service/prisma/schema.prisma`;

let prismaCommand = '';
if (commandType === 'generate') {
  prismaCommand = `pnpm exec prisma generate --schema=${schemaPath}`;
} else if (commandType === 'migrate') {
  prismaCommand = `pnpm exec prisma migrate dev --schema=${schemaPath}`;
} else if (commandType === 'studio') {
  prismaCommand = `pnpm exec prisma studio --schema=${schemaPath}`;
} else {
  console.error(`❌ Unknown command: ${commandType}`);
  process.exit(1);
}

try {
  console.log(`🚀 Running Prisma ${commandType} for ${serviceName}-service...`);
  execSync(prismaCommand, { stdio: 'inherit' });
} catch (error) {
  process.exit(1);
}

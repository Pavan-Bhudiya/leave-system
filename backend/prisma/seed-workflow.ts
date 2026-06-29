import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.workflow.findFirst({
    where: { name: 'Default Leave Workflow' },
  });

  if (!existing) {
    const workflow = await prisma.workflow.create({
      data: {
        name: 'Default Leave Workflow',
        description: 'Standard leave approval workflow',
        steps: {
          create: [
            {
              order: 1,
              role: Role.MANAGER,
              timeoutDuration: 24,
            },
            {
              order: 2,
              role: Role.HR,
              condition: { leaveType: 'VACATION' },
              timeoutDuration: 48,
            },
          ],
        },
      },
    });
    console.log('Default workflow created:', workflow);
  } else {
    console.log('Default workflow already exists');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
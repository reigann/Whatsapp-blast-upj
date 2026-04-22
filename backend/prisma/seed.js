import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  try {
    // Delete existing data (in reverse order of dependencies)
    await prisma.messageLog.deleteMany({});
    await prisma.campaignContact.deleteMany({});
    await prisma.contact.deleteMany({});
    await prisma.contactGroup.deleteMany({});
    await prisma.campaign.deleteMany({});
    await prisma.template.deleteMany({});
    await prisma.user.deleteMany({});

    // Create default admin user
    // Password: Admin@12345 (meets complexity requirements)
    const hashedPassword = await bcrypt.hash('Admin@12345', 10);
    const adminUser = await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@upj.com',
        password: hashedPassword,
        fullName: 'Administrator',
        role: 'admin',
      },
    });

    console.log('Seed completed successfully!');
    console.log('Default admin user created:');
    console.log(`Username: admin`);
    console.log(`Password: Admin@12345`);
  } catch (error) {
    console.error('Seeding error:', error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

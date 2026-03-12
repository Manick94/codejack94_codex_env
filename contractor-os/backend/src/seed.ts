import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "./lib/prisma.js";

async function main() {
  const adminRole = await prisma.role.upsert({ where: { name: "ADMIN" }, update: {}, create: { name: "ADMIN" } });
  const engineerRole = await prisma.role.upsert({ where: { name: "ENGINEER" }, update: {}, create: { name: "ENGINEER" } });

  await prisma.user.upsert({
    where: { email: "admin@contractoros.local" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@contractoros.local",
      passwordHash: await bcrypt.hash("admin123", 10),
      roleId: adminRole.id
    }
  });

  const engineer = await prisma.user.upsert({
    where: { email: "engineer@contractoros.local" },
    update: {},
    create: {
      name: "Field Engineer",
      email: "engineer@contractoros.local",
      passwordHash: await bcrypt.hash("engineer123", 10),
      roleId: engineerRole.id
    }
  });

  const client = await prisma.client.create({
    data: {
      companyName: "Acme Infra",
      contactPerson: "Ravi Kumar",
      phone: "+919900001111",
      email: "ravi@acmeinfra.in",
      gst: "29ABCDE1234F2Z5",
      address: "Bengaluru"
    }
  });

  await prisma.lead.create({
    data: {
      name: "Asha Singh",
      company: "Skyline Towers",
      phone: "+919811112222",
      projectType: "Fire Alarm",
      location: "Pune",
      estimatedValue: 1250000
    }
  });

  await prisma.inventoryItem.createMany({
    data: [
      { name: "Smoke Detector", sku: "SD-001", unit: "Nos", quantity: 80, minQuantity: 20 },
      { name: "CCTV Camera", sku: "CCTV-004", unit: "Nos", quantity: 12, minQuantity: 15 }
    ],
    skipDuplicates: true
  });

  await prisma.project.create({
    data: {
      name: "Acme Fire Safety Upgrade",
      clientId: client.id,
      stage: "INSTALLATION",
      engineerId: engineer.id
    }
  });

  console.log("Seeded sample data.");
}

main().finally(async () => prisma.$disconnect());

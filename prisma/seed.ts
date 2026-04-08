import { PrismaClient, DeviceStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("ChangeMe!123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@technrescue.local" },
    update: {},
    create: {
      email: "admin@technrescue.local",
      name: "Alex Admin",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const volunteer = await prisma.user.upsert({
    where: { email: "volunteer@technrescue.local" },
    update: {},
    create: {
      email: "volunteer@technrescue.local",
      name: "Jamie Volunteer",
      passwordHash,
      role: Role.VOLUNTEER,
    },
  });

  const intake = await prisma.user.upsert({
    where: { email: "intake@technrescue.local" },
    update: {},
    create: {
      email: "intake@technrescue.local",
      name: "Sam Intake",
      passwordHash,
      role: Role.INTAKE_STAFF,
    },
  });

  await prisma.device.deleteMany({});

  const daysAgo = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  };

  await prisma.device.createMany({
    data: [
      {
        deviceType: "Laptop",
        brand: "Dell",
        model: "Latitude 5420",
        serialNumber: "DL5420-1001",
        condition: "Fair — battery worn",
        donorName: "City Library",
        donorContact: "donations@citylibrary.example",
        intakeNotes: "Donated during spring drive.",
        status: DeviceStatus.RECEIVED,
        intakeDate: daysAgo(2),
        createdById: intake.id,
        assignedToId: null,
      },
      {
        deviceType: "Desktop",
        brand: "HP",
        model: "EliteDesk 800",
        serialNumber: "HPED-2044",
        condition: "Good",
        donorName: "Local Bank",
        donorContact: "community@localbank.example",
        intakeNotes: "Refurb candidate.",
        status: DeviceStatus.DIAGNOSING,
        intakeDate: daysAgo(5),
        createdById: intake.id,
        assignedToId: volunteer.id,
      },
      {
        deviceType: "Laptop",
        brand: "Lenovo",
        model: "ThinkPad T480",
        serialNumber: "LNV-T480-778",
        condition: "Screen scratch, keyboard OK",
        donorName: "Anonymous",
        donorContact: null,
        intakeNotes: "Dropped off at intake desk.",
        status: DeviceStatus.REPAIRING,
        intakeDate: daysAgo(7),
        createdById: intake.id,
        assignedToId: volunteer.id,
      },
      {
        deviceType: "Laptop",
        brand: "Apple",
        model: "MacBook Air 2019",
        serialNumber: "MBA-2019-009",
        condition: "Good",
        donorName: "Jane Doe",
        donorContact: "jane@example.com",
        intakeNotes: "Needs SSD upgrade — parts ordered.",
        status: DeviceStatus.WAITING_ON_PARTS,
        intakeDate: daysAgo(10),
        createdById: admin.id,
        assignedToId: volunteer.id,
      },
      {
        deviceType: "Laptop",
        brand: "Acer",
        model: "Aspire 5",
        serialNumber: "ACR-ASP-221",
        condition: "Excellent",
        donorName: "Regional School District",
        donorContact: "it@schools.example",
        intakeNotes: "Ready for imaging and wipe.",
        status: DeviceStatus.READY,
        intakeDate: daysAgo(14),
        createdById: intake.id,
        assignedToId: volunteer.id,
      },
      {
        deviceType: "Tablet",
        brand: "Samsung",
        model: "Galaxy Tab A",
        serialNumber: "SGA-TABA-441",
        condition: "Good",
        donorName: "Neighbor",
        donorContact: null,
        intakeNotes: "Distributed at community event.",
        status: DeviceStatus.DISTRIBUTED,
        intakeDate: daysAgo(30),
        createdById: intake.id,
        assignedToId: volunteer.id,
      },
      {
        deviceType: "Desktop",
        brand: "Custom",
        model: "Tower (mixed)",
        serialNumber: null,
        condition: "For parts / recycle",
        donorName: "Small business",
        donorContact: "owner@biz.example",
        intakeNotes: "End-of-life, harvested RAM and SSD.",
        status: DeviceStatus.RECYCLED,
        intakeDate: daysAgo(45),
        createdById: intake.id,
        assignedToId: null,
      },
    ],
  });

  const ready = await prisma.device.findFirst({
    where: { serialNumber: "ACR-ASP-221" },
  });
  if (ready) {
    await prisma.repairNote.create({
      data: {
        deviceId: ready.id,
        userId: volunteer.id,
        note: "Replaced battery, ran memtest — all clear.",
      },
    });
    await prisma.partsUsed.create({
      data: {
        deviceId: ready.id,
        partName: "SSD 256GB",
        quantity: 1,
        cost: 34.99,
        addedById: volunteer.id,
      },
    });
  }

  const distributed = await prisma.device.findFirst({
    where: { serialNumber: "SGA-TABA-441" },
  });
  if (distributed) {
    await prisma.distribution.create({
      data: {
        deviceId: distributed.id,
        recipientType: "Individual",
        recipientName: "Community member",
        distributionDate: daysAgo(3),
        notes: "Handed off at weekend clinic.",
        recordedById: admin.id,
      },
    });
  }

  console.log("Seed complete. Sample logins (password for all): ChangeMe!123");
  console.log("  Admin:", admin.email);
  console.log("  Volunteer:", volunteer.email);
  console.log("  Intake:", intake.email);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

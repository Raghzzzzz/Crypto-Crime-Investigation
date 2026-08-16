import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('[Seed] Starting database seeding for SentinelTrace AI...');

  // 1. Seed Users
  const passwordHash = await bcrypt.hash('Password@123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@sentineltrace.ai' },
    update: {},
    create: {
      employeeId: 'ADM-001',
      badgeNumber: 'INT-0001',
      name: 'Sarah Connor',
      email: 'admin@sentineltrace.ai',
      passwordHash,
      department: 'Federal Cyber Command',
      agency: 'INTERPOL',
      country: 'United States',
      role: 'ADMIN',
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
    }
  });

  const senior = await prisma.user.upsert({
    where: { email: 'senior@sentineltrace.ai' },
    update: {},
    create: {
      employeeId: 'SEN-001',
      badgeNumber: 'INT-0002',
      name: 'Michael Ross',
      email: 'senior@sentineltrace.ai',
      passwordHash,
      department: 'Financial Intelligence Unit (FIU-04)',
      agency: 'EU-FIU',
      country: 'France',
      role: 'SENIOR_INVESTIGATOR',
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
    }
  });

  const junior = await prisma.user.upsert({
    where: { email: 'junior@sentineltrace.ai' },
    update: {},
    create: {
      employeeId: 'JUN-001',
      badgeNumber: 'INT-0003',
      name: 'John Miller',
      email: 'junior@sentineltrace.ai',
      passwordHash,
      department: 'Cyber Forensics Unit',
      agency: 'FBI Cyber',
      country: 'United States',
      role: 'JUNIOR_INVESTIGATOR',
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    }
  });

  const analyst = await prisma.user.upsert({
    where: { email: 'analyst@sentineltrace.ai' },
    update: {},
    create: {
      employeeId: 'ANA-001',
      badgeNumber: 'INT-0004',
      name: 'Emily Watson',
      email: 'analyst@sentineltrace.ai',
      passwordHash,
      department: 'AI Threat Intelligence Lab',
      agency: 'BKA Cyber',
      country: 'Germany',
      role: 'ANALYST',
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80'
    }
  });

  // 2. Seed Initial Forensic Cases
  const case1 = await prisma.case.upsert({
    where: { caseNumber: 'CASE-2026-8491' },
    update: {},
    create: {
      caseNumber: 'CASE-2026-8491',
      title: 'Lazarus Group Multi-Chain Mixer Laundering Operation',
      description: 'Sophisticated cross-chain peel chain laundering over 450 ETH into Tornado Cash and decentralized anonymity pools.',
      targetAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      riskLevel: 'CRITICAL',
      status: 'UNDER_INVESTIGATION',
      assignedAgentId: senior.id,
      illicitVolumeUSD: 12450000.00
    }
  });

  // 3. Seed Initial Evidence Item
  await prisma.evidence.upsert({
    where: { exhibitNumber: 'EX-2026-001' },
    update: {},
    create: {
      exhibitNumber: 'EX-2026-001',
      caseId: case1.id,
      fileName: 'TornadoCash_Deposit_Trace.csv',
      fileSize: '2.4 MB',
      sha256Hash: '9a8f4c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef31c2',
      digitalSignature: 'SIG-HMAC-SHA256-789a4b2c',
      status: 'VERIFIED',
      uploadedBy: senior.name
    }
  });

  console.log('[Seed] Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('[Seed Error]', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

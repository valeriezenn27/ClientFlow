import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const password = await bcrypt.hash('Admin123!', 12);

  // ── Users ──────────────────────────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: 'admin@clientflow.dev' },
    update: {},
    create: { name: 'Alex Admin', email: 'admin@clientflow.dev', password, role: 'ADMIN' },
  });

  const pm = await prisma.user.upsert({
    where: { email: 'pm@clientflow.dev' },
    update: {},
    create: { name: 'Parker Manager', email: 'pm@clientflow.dev', password, role: 'PROJECT_MANAGER' },
  });

  const dev = await prisma.user.upsert({
    where: { email: 'dev@clientflow.dev' },
    update: {},
    create: { name: 'Dana Developer', email: 'dev@clientflow.dev', password, role: 'DEVELOPER' },
  });

  const clientUser = await prisma.user.upsert({
    where: { email: 'client@clientflow.dev' },
    update: {},
    create: { name: 'Casey Client', email: 'client@clientflow.dev', password, role: 'CLIENT' },
  });

  console.log(`✅ Created users: ${admin.email}, ${pm.email}, ${dev.email}, ${clientUser.email}`);

  // ── Clients ────────────────────────────────────────────────────────────────
  const techCorp = await prisma.client.upsert({
    where: { email: 'contact@techcorp.io' },
    update: {},
    create: {
      name: 'TechCorp Solutions',
      contactPerson: 'James Wilson',
      email: 'contact@techcorp.io',
      company: 'TechCorp Solutions Ltd.',
      status: 'ACTIVE',
    },
  });

  const greenLeaf = await prisma.client.upsert({
    where: { email: 'hello@greenleaf.co' },
    update: {},
    create: {
      name: 'GreenLeaf Agency',
      contactPerson: 'Sarah Chen',
      email: 'hello@greenleaf.co',
      company: 'GreenLeaf Creative Agency',
      status: 'ACTIVE',
    },
  });

  const financeHub = await prisma.client.upsert({
    where: { email: 'projects@financehub.com' },
    update: {},
    create: {
      name: 'FinanceHub Inc.',
      contactPerson: 'Michael Torres',
      email: 'projects@financehub.com',
      company: 'FinanceHub Incorporated',
      status: 'ACTIVE',
    },
  });

  console.log(`✅ Created clients: ${techCorp.name}, ${greenLeaf.name}, ${financeHub.name}`);

  // ── Projects ───────────────────────────────────────────────────────────────
  const ecomProject = await prisma.project.create({
    data: {
      name: 'E-Commerce Platform Rebuild',
      description: 'Full redesign and rebuild of the TechCorp e-commerce platform using React and Node.js.',
      clientId: techCorp.id,
      status: 'ACTIVE',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-07-31'),
      budget: 45000,
      hourlyRate: 120,
    },
  });

  const brandProject = await prisma.project.create({
    data: {
      name: 'Brand Identity Redesign',
      description: 'Complete brand overhaul including logo, guidelines, and digital assets.',
      clientId: greenLeaf.id,
      status: 'COMPLETED',
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-04-30'),
      budget: 12000,
      hourlyRate: 95,
    },
  });

  const dashboardProject = await prisma.project.create({
    data: {
      name: 'Financial Analytics Dashboard',
      description: 'Real-time financial analytics dashboard with custom charts and reporting.',
      clientId: financeHub.id,
      status: 'PLANNING',
      startDate: new Date('2024-06-01'),
      endDate: new Date('2024-12-31'),
      budget: 60000,
      hourlyRate: 135,
    },
  });

  console.log(`✅ Created projects: ${ecomProject.name}, ${brandProject.name}, ${dashboardProject.name}`);

  // ── Tasks ──────────────────────────────────────────────────────────────────
  const tasks = await prisma.task.createMany({
    data: [
      {
        title: 'Set up project repository and CI/CD pipeline',
        description: 'Initialize monorepo, configure GitHub Actions, and set up staging environment.',
        projectId: ecomProject.id,
        assigneeId: dev.id,
        status: 'DONE',
        priority: 'HIGH',
        dueDate: new Date('2024-01-25'),
      },
      {
        title: 'Design system and component library',
        description: 'Create a reusable component library using Tailwind CSS and Storybook.',
        projectId: ecomProject.id,
        assigneeId: dev.id,
        status: 'DONE',
        priority: 'HIGH',
        dueDate: new Date('2024-02-10'),
      },
      {
        title: 'User authentication module',
        description: 'Implement JWT authentication, registration, login, and password reset.',
        projectId: ecomProject.id,
        assigneeId: dev.id,
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: new Date('2024-03-15'),
      },
      {
        title: 'Product catalog API',
        description: 'Build REST API for product listing, filtering, and search.',
        projectId: ecomProject.id,
        assigneeId: dev.id,
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        dueDate: new Date('2024-03-30'),
      },
      {
        title: 'Shopping cart and checkout flow',
        description: 'Implement cart management and multi-step checkout with order confirmation.',
        projectId: ecomProject.id,
        assigneeId: pm.id,
        status: 'TODO',
        priority: 'HIGH',
        dueDate: new Date('2024-04-20'),
      },
      {
        title: 'Payment gateway integration',
        description: 'Integrate Stripe payment processing with webhook support.',
        projectId: ecomProject.id,
        assigneeId: dev.id,
        status: 'TODO',
        priority: 'HIGH',
        dueDate: new Date('2024-05-10'),
      },
      {
        title: 'Performance optimisation and testing',
        description: 'Lighthouse audits, lazy loading, and end-to-end test suite.',
        projectId: ecomProject.id,
        assigneeId: dev.id,
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: new Date('2024-06-30'),
      },
      {
        title: 'Logo concepts and mood board',
        description: 'Produce 3 logo concepts and present mood board to stakeholders.',
        projectId: brandProject.id,
        assigneeId: pm.id,
        status: 'DONE',
        priority: 'HIGH',
        dueDate: new Date('2024-02-15'),
      },
      {
        title: 'Brand guidelines document',
        description: 'Finalise color palette, typography, and usage guidelines.',
        projectId: brandProject.id,
        assigneeId: pm.id,
        status: 'DONE',
        priority: 'MEDIUM',
        dueDate: new Date('2024-03-20'),
      },
      {
        title: 'Digital asset pack delivery',
        description: 'Export all assets in required formats and deliver to client.',
        projectId: brandProject.id,
        assigneeId: pm.id,
        status: 'DONE',
        priority: 'LOW',
        dueDate: new Date('2024-04-25'),
      },
      {
        title: 'Requirements gathering and architecture',
        description: 'Stakeholder interviews, data modelling, and system design documentation.',
        projectId: dashboardProject.id,
        assigneeId: pm.id,
        status: 'REVIEW',
        priority: 'HIGH',
        dueDate: new Date('2024-06-20'),
      },
      {
        title: 'Database schema design',
        description: 'Design PostgreSQL schema for financial transactions and reporting.',
        projectId: dashboardProject.id,
        assigneeId: dev.id,
        status: 'TODO',
        priority: 'HIGH',
        dueDate: new Date('2024-07-15'),
      },
    ],
  });

  console.log(`✅ Created ${tasks.count} tasks`);

  // ── Time Logs ──────────────────────────────────────────────────────────────
  const timeLogs = await prisma.timeLog.createMany({
    data: [
      { projectId: ecomProject.id, userId: dev.id, hours: 6.5, workDate: new Date('2024-01-16'), notes: 'Repository setup and initial CI/CD configuration', billable: true },
      { projectId: ecomProject.id, userId: dev.id, hours: 8.0, workDate: new Date('2024-01-17'), notes: 'GitHub Actions workflows and Docker setup', billable: true },
      { projectId: ecomProject.id, userId: dev.id, hours: 7.5, workDate: new Date('2024-01-22'), notes: 'Component library foundation — Button, Input, Modal', billable: true },
      { projectId: ecomProject.id, userId: dev.id, hours: 8.0, workDate: new Date('2024-01-23'), notes: 'Table, Badge, Card components and Storybook docs', billable: true },
      { projectId: ecomProject.id, userId: dev.id, hours: 5.0, workDate: new Date('2024-02-05'), notes: 'JWT authentication middleware', billable: true },
      { projectId: ecomProject.id, userId: dev.id, hours: 6.0, workDate: new Date('2024-02-06'), notes: 'User registration and login endpoints', billable: true },
      { projectId: ecomProject.id, userId: dev.id, hours: 7.0, workDate: new Date('2024-02-12'), notes: 'Product catalog API — list, filter, search', billable: true },
      { projectId: ecomProject.id, userId: pm.id, hours: 2.0, workDate: new Date('2024-01-18'), notes: 'Project kickoff and stakeholder meeting', billable: false },
      { projectId: ecomProject.id, userId: pm.id, hours: 1.5, workDate: new Date('2024-02-01'), notes: 'Sprint planning', billable: false },
      { projectId: brandProject.id, userId: pm.id, hours: 4.5, workDate: new Date('2024-02-05'), notes: 'Logo concepts — initial sketches and digital drafts', billable: true },
      { projectId: brandProject.id, userId: pm.id, hours: 6.0, workDate: new Date('2024-02-08'), notes: 'Client presentation and feedback session', billable: true },
      { projectId: brandProject.id, userId: pm.id, hours: 5.5, workDate: new Date('2024-03-05'), notes: 'Brand guidelines — typography and color system', billable: true },
      { projectId: brandProject.id, userId: pm.id, hours: 4.0, workDate: new Date('2024-03-12'), notes: 'Brand guidelines — layout and usage rules', billable: true },
      { projectId: brandProject.id, userId: pm.id, hours: 3.0, workDate: new Date('2024-04-10'), notes: 'Final asset export and delivery', billable: true },
      { projectId: dashboardProject.id, userId: pm.id, hours: 5.0, workDate: new Date('2024-06-03'), notes: 'Stakeholder interviews — requirements gathering', billable: true },
      { projectId: dashboardProject.id, userId: dev.id, hours: 4.0, workDate: new Date('2024-06-10'), notes: 'Architecture review and tech stack decisions', billable: true },
    ],
  });

  console.log(`✅ Created ${timeLogs.count} time logs`);

  // ── Invoices ───────────────────────────────────────────────────────────────
  const invoice1 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2024-001',
      clientId: techCorp.id,
      projectId: ecomProject.id,
      status: 'PAID',
      totalAmount: 3720,
      issueDate: new Date('2024-02-01'),
      dueDate: new Date('2024-02-28'),
      notes: 'January 2024 — Phase 1: Repository setup and component library',
      items: {
        create: [
          { description: 'Repository setup and CI/CD pipeline', hours: 14.5, rate: 120, amount: 1740 },
          { description: 'Design system and component library', hours: 16.5, rate: 120, amount: 1980 },
        ],
      },
    },
  });

  const invoice2 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2024-002',
      clientId: greenLeaf.id,
      projectId: brandProject.id,
      status: 'PAID',
      totalAmount: 1900,
      issueDate: new Date('2024-03-01'),
      dueDate: new Date('2024-03-31'),
      notes: 'February 2024 — Brand identity phase 1: Logo concepts',
      items: {
        create: [
          { description: 'Logo concepts and client presentation', hours: 10.5, rate: 95, amount: 997.5 },
          { description: 'Initial brand direction and mood board', hours: 9.5, rate: 95, amount: 902.5 },
        ],
      },
    },
  });

  const invoice3 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2024-003',
      clientId: techCorp.id,
      projectId: ecomProject.id,
      status: 'SENT',
      totalAmount: 1560,
      issueDate: new Date('2024-03-01'),
      dueDate: new Date('2024-03-31'),
      notes: 'February 2024 — Authentication module development',
      items: {
        create: [
          { description: 'JWT authentication middleware', hours: 5.0, rate: 120, amount: 600 },
          { description: 'User registration and login endpoints', hours: 6.0, rate: 120, amount: 720 },
          { description: 'Internal meetings (non-billable adjustment)', hours: 0, rate: 0, amount: 240 },
        ],
      },
    },
  });

  const invoice4 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2024-004',
      clientId: greenLeaf.id,
      projectId: brandProject.id,
      status: 'DRAFT',
      totalAmount: 893,
      issueDate: new Date('2024-04-15'),
      dueDate: new Date('2024-05-15'),
      notes: 'March 2024 — Brand guidelines and final asset delivery',
      items: {
        create: [
          { description: 'Brand guidelines document', hours: 9.5, rate: 95, amount: 902.5 },
          { description: 'Final asset pack delivery', hours: 3.0, rate: 95, amount: 285 },
          { description: 'Revision discount', hours: 0, rate: 0, amount: -294.5 },
        ],
      },
    },
  });

  console.log(`✅ Created invoices: ${invoice1.invoiceNumber}, ${invoice2.invoiceNumber}, ${invoice3.invoiceNumber}, ${invoice4.invoiceNumber}`);

  // ── Audit Logs ─────────────────────────────────────────────────────────────
  await prisma.auditLog.createMany({
    data: [
      { userId: admin.id, action: 'REGISTER', entity: 'USER', entityId: admin.id, details: { role: 'ADMIN' } },
      { userId: pm.id, action: 'CREATE', entity: 'PROJECT', entityId: ecomProject.id, details: { name: ecomProject.name } },
      { userId: pm.id, action: 'CREATE', entity: 'PROJECT', entityId: brandProject.id, details: { name: brandProject.name } },
      { userId: admin.id, action: 'CREATE', entity: 'INVOICE', entityId: invoice1.id, details: { invoiceNumber: invoice1.invoiceNumber, totalAmount: 3720 } },
      { userId: admin.id, action: 'UPDATE_STATUS', entity: 'INVOICE', entityId: invoice1.id, details: { newStatus: 'PAID' } },
      { userId: admin.id, action: 'CREATE', entity: 'INVOICE', entityId: invoice2.id, details: { invoiceNumber: invoice2.invoiceNumber, totalAmount: 1900 } },
      { userId: admin.id, action: 'UPDATE_STATUS', entity: 'INVOICE', entityId: invoice2.id, details: { newStatus: 'PAID' } },
    ],
  });

  console.log('✅ Created audit logs');
  console.log('\n✨ Database seeded successfully!\n');
  console.log('Demo accounts (password: Admin123!):');
  console.log('  Admin:           admin@clientflow.dev');
  console.log('  Project Manager: pm@clientflow.dev');
  console.log('  Developer:       dev@clientflow.dev');
  console.log('  Client:          client@clientflow.dev');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

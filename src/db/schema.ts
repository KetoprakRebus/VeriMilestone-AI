import { pgTable, uuid, text, numeric, integer, boolean, timestamp, jsonb, pgEnum } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const userRoleEnum = pgEnum('user_role', ['client', 'freelancer']);
export const projectStatusEnum = pgEnum('project_status', ['draft', 'active', 'completed', 'disputed']);
export const milestoneStatusEnum = pgEnum('milestone_status', [
  'pending_deposit',
  'escrow_funded',
  'submitted',
  'revision_requested',
  'verified_released',
  'disputed',
]);
export const disputeStatusEnum = pgEnum('dispute_status', ['open', 'ai_mediated', 'resolved']);
export const escrowEntryTypeEnum = pgEnum('escrow_entry_type', [
  'deposit_in',
  'escrow_lock',
  'milestone_release',
  'addon_deposit',
  'auto_release_72h',
  'dispute_split_freelancer',
  'dispute_refund_client',
]);
export const senderRoleEnum = pgEnum('sender_role', ['client', 'freelancer', 'ai_guardian']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: userRoleEnum('role').notNull(),
  companyOrTitle: text('company_or_title').notNull(),
  avatarColor: text('avatar_color').notNull().default('emerald'),
  isDemoAccount: boolean('is_demo_account').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  clientName: text('client_name').notNull(),
  freelancerName: text('freelancer_name').notNull(),
  clientUserId: uuid('client_user_id').references(() => users.id, { onDelete: 'set null' }),
  freelancerUserId: uuid('freelancer_user_id').references(() => users.id, { onDelete: 'set null' }),
  rawBrief: text('raw_brief').notNull(),
  totalBudget: numeric('total_budget', { precision: 15, scale: 2 }).notNull(),
  escrowBalance: numeric('escrow_balance', { precision: 15, scale: 2 }).notNull().default('0'),
  releasedAmount: numeric('released_amount', { precision: 15, scale: 2 }).notNull().default('0'),
  currency: text('currency').notNull().default('IDR'),
  status: projectStatusEnum('status').notNull().default('active'),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const milestones = pgTable('milestones', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  orderIndex: integer('order_index').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  amount: numeric('amount', { precision: 15, scale: 2 }).notNull(),
  dueDate: timestamp('due_date').notNull(),
  isAddOn: boolean('is_add_on').notNull().default(false),
  acceptanceCriteria: jsonb('acceptance_criteria').notNull(),
  status: milestoneStatusEnum('status').notNull().default('pending_deposit'),
  autoReleaseDeadline: timestamp('auto_release_deadline'),
  githubRepoUrl: text('github_repo_url'),
  githubAuditReport: jsonb('github_audit_report'),
  deliverableUrl: text('deliverable_url'),
  deliverableNotes: text('deliverable_notes'),
  aiAuditReport: jsonb('ai_audit_report'),
  submittedAt: timestamp('submitted_at'),
  releasedAt: timestamp('released_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const disputes = pgTable('disputes', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  milestoneId: uuid('milestone_id').references(() => milestones.id, { onDelete: 'cascade' }).notNull(),
  openedByRole: text('opened_by_role').notNull(),
  clientStatement: text('client_statement').notNull().default(''),
  freelancerStatement: text('freelancer_statement').notNull().default(''),
  aiVerdictSummary: text('ai_verdict_summary'),
  aiReasoning: text('ai_reasoning'),
  freelancerSharePct: integer('freelancer_share_pct'),
  clientRefundPct: integer('client_refund_pct'),
  status: disputeStatusEnum('status').notNull().default('open'),
  resolvedAt: timestamp('resolved_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const verificationCertificates = pgTable('verification_certificates', {
  id: uuid('id').primaryKey().defaultRandom(),
  certificateCode: text('certificate_code').notNull().unique(),
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  freelancerName: text('freelancer_name').notNull(),
  freelancerStudio: text('freelancer_studio').notNull(),
  clientName: text('client_name').notNull(),
  projectTitle: text('project_title').notNull(),
  totalContractValue: numeric('total_contract_value', { precision: 15, scale: 2 }).notNull(),
  aiQualityScore: integer('ai_quality_score').notNull(),
  disputeCount: integer('dispute_count').notNull().default(0),
  sha256Fingerprint: text('sha256_fingerprint').notNull(),
  issuedAt: timestamp('issued_at').defaultNow().notNull(),
});

export const escrowLedger = pgTable('escrow_ledger', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id),
  milestoneId: uuid('milestone_id').references(() => milestones.id),
  entryType: escrowEntryTypeEnum('entry_type').notNull(),
  paymentChannel: text('payment_channel').notNull(),
  idempotencyKey: text('idempotency_key').notNull().unique(),
  amount: numeric('amount', { precision: 15, scale: 2 }).notNull(),
  escrowBalanceBefore: numeric('escrow_balance_before', { precision: 15, scale: 2 }).notNull(),
  escrowBalanceAfter: numeric('escrow_balance_after', { precision: 15, scale: 2 }).notNull(),
  actorRole: text('actor_role').notNull(),
  notes: text('notes').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projectMessages = pgTable('project_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  senderRole: senderRoleEnum('sender_role').notNull(),
  senderName: text('sender_name').notNull(),
  content: text('content').notNull(),
  isScopeCreep: boolean('is_scope_creep').notNull().default(false),
  scopeCreepData: jsonb('scope_creep_data'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

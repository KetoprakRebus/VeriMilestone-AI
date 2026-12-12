import fs from 'fs';
import path from 'path';
import { hashPassword } from '@/lib/auth';

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'client' | 'freelancer';
  companyOrTitle: string;
  avatarColor: string;
  isDemoAccount: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  clientName: string;
  freelancerName: string;
  clientUserId?: string | null;
  freelancerUserId?: string | null;
  rawBrief: string;
  totalBudget: number;
  escrowBalance: number;
  releasedAmount: number;
  currency: string;
  status: 'draft' | 'active' | 'completed' | 'disputed';
  isDemo: boolean;
  createdAt: string;
}

export interface AcceptanceCriterion {
  id: string;
  label: string;
  passed: boolean;
}

export interface AiAuditReport {
  overallScore: number;
  summary: string;
  criteriaResults: Array<{ id: string; passed: boolean; evidence: string }>;
  checkedAt: string;
  processingMs: number;
}

export interface Milestone {
  id: string;
  projectId: string;
  orderIndex: number;
  title: string;
  description: string;
  amount: number;
  dueDate: string;
  isAddOn: boolean;
  acceptanceCriteria: AcceptanceCriterion[];
  status: 'pending_deposit' | 'escrow_funded' | 'submitted' | 'revision_requested' | 'verified_released' | 'disputed';
  autoReleaseDeadline?: string | null;
  deliverableUrl?: string | null;
  deliverableNotes?: string | null;
  aiAuditReport?: AiAuditReport | null;
  githubRepoUrl?: string | null;
  githubAuditReport?: any | null;
  submittedAt?: string | null;
  releasedAt?: string | null;
  createdAt: string;
}

export interface EscrowLedgerEntry {
  id: string;
  projectId: string;
  milestoneId?: string | null;
  entryType: 'deposit_in' | 'escrow_lock' | 'milestone_release' | 'addon_deposit' | 'auto_release_72h' | 'dispute_split_freelancer' | 'dispute_refund_client';
  paymentChannel: string;
  idempotencyKey: string;
  amount: number;
  escrowBalanceBefore: number;
  escrowBalanceAfter: number;
  actorRole: string;
  notes: string;
  createdAt: string;
}

export interface ScopeCreepData {
  confidence: number;
  reason: string;
  suggestedAddOnTitle: string;
  suggestedAddOnDescription: string;
  estimatedCostIdr: number;
  addOnCreated: boolean;
}

export interface ProjectMessage {
  id: string;
  projectId: string;
  senderRole: 'client' | 'freelancer' | 'ai_guardian';
  senderName: string;
  content: string;
  isScopeCreep: boolean;
  scopeCreepData?: ScopeCreepData | null;
  createdAt: string;
}

export interface VerificationCertificate {
  id: string;
  certificateCode: string;
  projectId: string;
  freelancerName: string;
  freelancerStudio: string;
  clientName: string;
  projectTitle: string;
  totalContractValue: number;
  aiQualityScore: number;
  disputeCount: number;
  sha256Fingerprint: string;
  issuedAt: string;
}

interface DatabaseSchema {
  users: User[];
  projects: Project[];
  milestones: Milestone[];
  escrowLedger: EscrowLedgerEntry[];
  projectMessages: ProjectMessage[];
  verificationCertificates: VerificationCertificate[];
}

const DB_FILE = path.join(process.cwd(), 'verimilestone_data.json');

function loadDb(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      return {
        users: parsed.users || [],
        projects: parsed.projects || [],
        milestones: parsed.milestones || [],
        escrowLedger: parsed.escrowLedger || [],
        projectMessages: parsed.projectMessages || [],
        verificationCertificates: parsed.verificationCertificates || [],
      };
    }
  } catch (e) {
    console.error('Error loading DB file:', e);
  }
  return {
    users: [],
    projects: [],
    milestones: [],
    escrowLedger: [],
    projectMessages: [],
    verificationCertificates: [],
  };
}

function saveDb(data: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving DB file:', e);
  }
}

function seedDemoData() {
  const db = loadDb();
  const now = new Date().toISOString();

  let demoClient = db.users.find(u => u.email === 'budi@kopinusantara.id');
  if (!demoClient) {
    demoClient = {
      id: 'user-client-budi',
      fullName: 'Budi Santoso',
      email: 'budi@kopinusantara.id',
      passwordHash: hashPassword('password123'),
      role: 'client',
      companyOrTitle: 'PT Kopi Nusantara Sejahtera',
      avatarColor: 'emerald',
      isDemoAccount: true,
      createdAt: now,
    };
    db.users.push(demoClient);
  }

  let demoFreelancer = db.users.find(u => u.email === 'andi@studiokarya.id');
  if (!demoFreelancer) {
    demoFreelancer = {
      id: 'user-freelancer-andi',
      fullName: 'Andi Pratama',
      email: 'andi@studiokarya.id',
      passwordHash: hashPassword('password123'),
      role: 'freelancer',
      companyOrTitle: 'Studio Digital Karya',
      avatarColor: 'indigo',
      isDemoAccount: true,
      createdAt: now,
    };
    db.users.push(demoFreelancer);
  }

  if (db.projects.length === 0) {
    const demoProjectId = 'proj-demo-12345';
    const demoProject: Project = {
      id: demoProjectId,
      title: 'Pengembangan Website E-Commerce & POS Kopi Nusantara',
      clientName: demoClient.companyOrTitle,
      freelancerName: demoFreelancer.companyOrTitle,
      clientUserId: demoClient.id,
      freelancerUserId: demoFreelancer.id,
      rawBrief: 'Membutuhkan platform e-commerce lengkap dengan sistem POS kasir offline-to-online...',
      totalBudget: 15000000,
      escrowBalance: 6000000,
      releasedAmount: 4500000,
      currency: 'IDR',
      status: 'active',
      isDemo: true,
      createdAt: now,
    };

    const demoMilestones: Milestone[] = [
      {
        id: 'ms-1',
        projectId: demoProjectId,
        orderIndex: 1,
        title: 'Riset UX & Desain UI',
        description: '...',
        amount: 4500000,
        dueDate: new Date(Date.now() - 86400000 * 5).toISOString(),
        isAddOn: false,
        acceptanceCriteria: [],
        status: 'verified_released',
        createdAt: now,
      },
      {
        id: 'ms-2',
        projectId: demoProjectId,
        orderIndex: 2,
        title: 'Frontend E-Commerce',
        description: '...',
        amount: 6000000,
        dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
        isAddOn: false,
        acceptanceCriteria: [
          { id: 'ac-21', label: 'Halaman katalog dan detail produk responsif', passed: true },
          { id: 'ac-22', label: 'Integrasi keranjang belanja dan checkout QRIS/VA', passed: true }
        ],
        status: 'submitted',
        autoReleaseDeadline: new Date(Date.now() + 72 * 3600000).toISOString(),
        githubRepoUrl: 'https://github.com/studiokarya/kopi-nusantara-store',
        githubAuditReport: {
          repoFullName: 'studiokarya/kopi-nusantara-store',
          latestCommitMessage: 'feat: add checkout flow',
          recentCommitsCount: 18,
          codeQualitySummary: 'High quality codebase',
        },
        createdAt: now,
      },
      {
        id: 'ms-3',
        projectId: demoProjectId,
        orderIndex: 3,
        title: 'Integrasi Inventaris & Deployment',
        description: '...',
        amount: 4500000,
        dueDate: new Date(Date.now() + 86400000 * 12).toISOString(),
        isAddOn: false,
        acceptanceCriteria: [
          { id: 'ac-31', label: 'Dashboard stok multi-cabang real-time', passed: false },
          { id: 'ac-32', label: 'Deployment production & SSL aktif', passed: false }
        ],
        status: 'pending_deposit',
        createdAt: now,
      }
    ];

    db.projects.push(demoProject);
    db.milestones.push(...demoMilestones);
  }

  if (db.verificationCertificates.length === 0) {
    db.verificationCertificates.push({
        id: 'cert-1',
        certificateCode: 'VM-2026-KOPI94',
        projectId: 'proj-demo-12345',
        freelancerName: 'Andi Pratama',
        freelancerStudio: 'Studio Digital Karya',
        clientName: 'PT Kopi Nusantara Sejahtera',
        projectTitle: 'Pengembangan Website E-Commerce & POS Kopi Nusantara',
        totalContractValue: 15000000,
        aiQualityScore: 94,
        disputeCount: 0,
        sha256Fingerprint: 'af34bc88a1b2d3c4e5f6',
        issuedAt: now
    });
  }

  saveDb(db);
}

seedDemoData();

export const dbStore = {
  getUsers: () => loadDb().users,
  getUserById: (id: string) => loadDb().users.find(u => u.id === id),
  getUserByEmail: (email: string) => loadDb().users.find(u => u.email.toLowerCase() === email.toLowerCase()),
  saveUser: (user: User) => {
    const db = loadDb();
    const idx = db.users.findIndex(u => u.id === user.id);
    if (idx >= 0) db.users[idx] = user;
    else db.users.push(user);
    saveDb(db);
  },

  getProjects: (userId?: string, isDemoAccount?: boolean, userRole?: 'client' | 'freelancer', userEmail?: string, companyOrTitle?: string) => {
    const db = loadDb();
    if (!userId) {
      if (isDemoAccount === false) return [];
      return db.projects.filter(p => p.isDemo);
    }
    
    // Strict isolation: Demo accounts see demo projects or their own projects
    if (isDemoAccount) {
      return db.projects.filter(p => p.isDemo || p.clientUserId === userId || p.freelancerUserId === userId);
    }

    // Real registered accounts (isDemoAccount === false): NEVER show demo projects
    return db.projects.filter(p => {
      if (p.isDemo) return false;
      const matchClient = p.clientUserId === userId || (userRole === 'client' && Boolean(userEmail && p.clientName?.toLowerCase() === userEmail.toLowerCase()));
      const matchFreelancer = p.freelancerUserId === userId || (userRole === 'freelancer' && Boolean(userEmail && p.freelancerName?.toLowerCase() === userEmail.toLowerCase()));
      return matchClient || matchFreelancer;
    });
  },
  getProjectById: (id: string, userId?: string, isDemoAccount?: boolean) => {
    const db = loadDb();
    const p = db.projects.find(proj => proj.id === id);
    if (!p) return undefined;
    if (p.isDemo && isDemoAccount === false) return undefined;
    return p;
  },
  saveProject: (project: Project) => {
    const db = loadDb();
    const idx = db.projects.findIndex(p => p.id === project.id);
    if (idx >= 0) db.projects[idx] = project;
    else db.projects.push(project);
    saveDb(db);
  },

  getMilestones: (projectId: string) => loadDb().milestones.filter(m => m.projectId === projectId).sort((a, b) => a.orderIndex - b.orderIndex),
  getMilestoneById: (id: string) => loadDb().milestones.find(m => m.id === id),
  saveMilestone: (milestone: Milestone) => {
    const db = loadDb();
    const idx = db.milestones.findIndex(m => m.id === milestone.id);
    if (idx >= 0) db.milestones[idx] = milestone;
    else db.milestones.push(milestone);
    saveDb(db);
  },

  getLedger: (projectId?: string, allowedProjectIds?: string[]) => {
    const db = loadDb();
    let entries = db.escrowLedger;
    if (projectId) {
      entries = entries.filter(l => l.projectId === projectId);
    } else if (allowedProjectIds !== undefined) {
      entries = entries.filter(l => allowedProjectIds.includes(l.projectId));
    }
    return entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  addLedgerEntry: (entry: EscrowLedgerEntry) => {
    const db = loadDb();
    db.escrowLedger.push(entry);
    saveDb(db);
  },
  checkIdempotency: (key: string) => {
    const db = loadDb();
    return db.escrowLedger.find(l => l.idempotencyKey === key);
  },

  getMessages: (projectId: string) => loadDb().projectMessages.filter(m => m.projectId === projectId).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
  addMessage: (message: ProjectMessage) => {
    const db = loadDb();
    db.projectMessages.push(message);
    saveDb(db);
  },
  
  getCertificateByCode: (code: string) => loadDb().verificationCertificates.find(c => c.certificateCode === code),
  
  createProjectWithMilestones: (project: Project, milestones: Milestone[]) => {
    const db = loadDb();
    db.projects.push(project);
    db.milestones.push(...milestones);
    saveDb(db);
  },
};

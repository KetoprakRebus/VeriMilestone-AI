'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/ToastContainer';
import { ClientDashboardView } from '@/components/dashboard/ClientDashboardView';
import { FreelancerStudioView } from '@/components/dashboard/FreelancerStudioView';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [milestonesMap, setMilestonesMap] = useState<Record<string, any[]>>({});
  const [ledger, setLedger] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const userRes = await fetch('/api/auth/me');
        const userData = await userRes.json();
        if (userData.user) {
          setUser(userData.user);
        } else {
          // Default fallback demo client if not logged in
          setUser({
            id: 'user-client-budi',
            fullName: 'Budi Santoso',
            email: 'budi@kopinusantara.id',
            role: 'client',
            companyOrTitle: 'PT Kopi Nusantara Sejahtera',
          });
        }

        const projRes = await fetch('/api/projects');
        const projData = await projRes.json();
        const loadedProjects = projData.success ? projData.projects : [];
        setProjects(loadedProjects);

        const mDataMap: Record<string, any[]> = {};
        for (const p of loadedProjects) {
          const mRes = await fetch(`/api/projects/${p.id}`);
          const mJson = await mRes.json();
          if (mJson.success) {
            mDataMap[p.id] = mJson.milestones;
          }
        }
        setMilestonesMap(mDataMap);

        const ledgerRes = await fetch('/api/ledger');
        const ledgerJson = await ledgerRes.json();
        if (ledgerJson.success) {
          setLedger(ledgerJson.ledger);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
        </div>
      </div>
    );
  }

  const isClient = user?.role === 'client';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-slate-900 relative">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {isClient ? (
          <ClientDashboardView user={user} projects={projects} milestonesMap={milestonesMap} ledger={ledger} />
        ) : (
          <FreelancerStudioView user={user} projects={projects} milestonesMap={milestonesMap} ledger={ledger} />
        )}
      </main>

      <ToastContainer />
    </div>
  );
}

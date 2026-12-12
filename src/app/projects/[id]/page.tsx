import { Suspense } from "react";
import { ProjectWorkspaceClient } from "@/components/ProjectWorkspaceClient";

export async function generateStaticParams() {
  return [{ id: 'proj-demo-12345' }, { id: 'demo' }];
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7FB] p-8">
          <div className="mx-auto max-w-6xl animate-pulse space-y-6">
            <div className="h-36 rounded-2xl bg-white border border-slate-200" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-96 rounded-2xl bg-white border border-slate-200" />
              <div className="lg:col-span-5 h-96 rounded-2xl bg-white border border-slate-200" />
            </div>
          </div>
        </div>
      }
    >
      <ProjectWorkspaceInner params={params} />
    </Suspense>
  );
}

async function ProjectWorkspaceInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const decodedId = id && id !== "undefined" && id !== "null" ? decodeURIComponent(id) : "";
  return <ProjectWorkspaceClient projectId={decodedId} />;
}

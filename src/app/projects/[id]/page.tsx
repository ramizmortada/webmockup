import { Suspense } from "react";
import { MockupStudio } from "@/components/mockup-studio";

async function ProjectStudioLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MockupStudio projectId={id} />;
}

export default function ProjectPage({
  params,
}: PageProps<"/projects/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-full flex items-center justify-center text-sm text-muted-foreground">
          Loading project...
        </div>
      }
    >
      <ProjectStudioLoader params={params} />
    </Suspense>
  );
}

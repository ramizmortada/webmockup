import { Suspense } from "react";
import { MockupStudio } from "@/components/mockup-studio";

async function ProjectStudioLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <MockupStudio projectSlug={decodeURIComponent(slug)} />;
}

export default function ProjectPage({
  params,
}: PageProps<"/[slug]">) {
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

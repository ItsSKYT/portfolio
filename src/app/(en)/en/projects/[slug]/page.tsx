import { notFound } from "next/navigation";
import { ProjectPage, projectMetadata } from "@/components/pages/ProjectPage";
import { getProject, projectPages } from "@/content/projects";

export const revalidate = 3600;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => projectPages.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props) {
  const project = getProject((await params).slug);
  return project ? projectMetadata("en", project) : {};
}

export default async function Page({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return <ProjectPage locale="en" project={project} />;
}

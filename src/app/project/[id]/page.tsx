import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PORTFOLIO_CONFIG } from '../../../data/portfolioData';
import ProjectDetailView from '../../../components/portfolio/ProjectDetailView';
import { buildProjectSchemaGraph } from '../../../lib/seoSchema';

export function generateStaticParams() {
  return PORTFOLIO_CONFIG.projects.map(project => ({
    id: project.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = PORTFOLIO_CONFIG.projects.find(item => item.id === id);
  if (!project) {
    return {
      title: 'Project Not Found',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const fullTitle = `${project.name} — ${project.subtitle}`;
  const ogWidth = project.id === 'bpi-blood-finder' ? 1024 : 1200;
  const ogHeight = project.id === 'bpi-blood-finder' ? 500 : 720;

  return {
    title: fullTitle,
    description: project.purpose,
    keywords: [
      project.name,
      project.categoryLabel,
      ...project.capabilities,
      'Rejuyanul Haque Rifat',
    ],
    authors: [{ name: 'Rejuyanul Haque Rifat', url: '/' }],
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    alternates: {
      canonical: `/project/${project.id}`,
    },
    openGraph: {
      type: 'article',
      locale: 'bn_BD',
      url: `/project/${project.id}`,
      siteName: 'Rejuyanul Haque Rifat Portfolio',
      title: fullTitle,
      description: project.purpose,
      images: [
        {
          url: project.img,
          width: ogWidth,
          height: ogHeight,
          type: 'image/png',
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: project.purpose,
      images: [project.img],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const projects = PORTFOLIO_CONFIG.projects;
  const currentIndex = projects.findIndex(item => item.id === id);

  if (currentIndex === -1) {
    notFound();
  }

  const project = projects[currentIndex];
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const schemaGraph = buildProjectSchemaGraph(project);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schemaGraph),
        }}
      />
      <ProjectDetailView
        project={project}
        prevProject={prevProject}
        nextProject={nextProject}
        projectIndex={currentIndex + 1}
        totalProjects={projects.length}
      />
    </>
  );
}

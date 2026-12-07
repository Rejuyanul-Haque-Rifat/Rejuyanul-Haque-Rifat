import type { MetadataRoute } from 'next';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.rejuyanul-haque-rifat.bro.bd';
  const lastModified = new Date('2026-12-07');

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
      images: [`${baseUrl}/og-cover.png`, `${baseUrl}/rifat.jpg`],
    },
    {
      url: `${baseUrl}/about`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/skills`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${baseUrl}/og-cover.png`],
    },
    {
      url: `${baseUrl}/achievements`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = PORTFOLIO_CONFIG.projects.map((project, index) => ({
    url: `${baseUrl}/project/${project.id}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: index < 5 ? 0.9 : 0.8,
    images: [`${baseUrl}${project.img}`],
  }));

  return [...staticRoutes, ...projectRoutes];
}

import { PORTFOLIO_CONFIG, PortfolioProject } from '../data/portfolioData';

export const SITE_BASE_URL = 'https://www.rejuyanul-haque-rifat.bro.bd';

const SITE_PERSON_ENTITY = {
  '@type': 'Person',
  '@id': `${SITE_BASE_URL}/#person`,
  name: 'Rejuyanul Haque Rifat',
  alternateName: ['RIFAT_', 'রেজওয়ানুল হক রিফাত'],
  url: `${SITE_BASE_URL}/`,
  image: `${SITE_BASE_URL}/og-cover.png`,
  email: 'mailto:mdrifat7464@gmail.com',
  jobTitle: 'Electrical Engineer, Electronics & Robotics Builder, Mechatronics & IoT Innovator',
  description:
    'Diploma in Electrical Engineering student at Bogura Government Polytechnic Institute, Founder of RoboForce Innovation Hub, and creator of real-world humanitarian, civic, automation, and modern tech platforms managing 10,000+ active users.',
  alumniOf: {
    '@type': 'EducationalOrganization',
    name: 'Bogura Polytechnic Institute',
  },
  homeLocation: {
    '@type': 'Place',
    name: 'Bogura, Bangladesh',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bogura',
      addressCountry: 'Bangladesh',
    },
  },
  founder: { '@id': `${SITE_BASE_URL}/#roboforce` },
  worksFor: { '@id': `${SITE_BASE_URL}/#roboforce` },
  knowsAbout: [
    'Electrical Engineering',
    'Power Systems & Load Audit',
    'Electronics & Power Control',
    'Robotics & Mechatronics',
    'IoT & Smart Automation',
    'Industrial Fabrication & Welding',
    'Innovation Engineering',
    'Web Tools, Apps & Websites',
    'MERN & Modern Tech Stack',
  ],
  sameAs: [
    'https://github.com/rejuyanul-haque-rifat',
    'https://facebook.com/rejuyanul.haque.rifat.r',
  ],
};

export const buildSiteSchemaGraph = () => {
  const personId = `${SITE_BASE_URL}/#person`;
  const websiteId = `${SITE_BASE_URL}/#website`;
  const profilePageId = `${SITE_BASE_URL}/#profilepage`;
  const orgId = `${SITE_BASE_URL}/#roboforce`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: `${SITE_BASE_URL}/`,
        name: 'Rejuyanul Haque Rifat Portfolio',
        description:
          'Official portfolio of Rejuyanul Haque Rifat — Electrical, Electronics, Robotics, Mechatronics, IoT, Civic Systems & Modern Tech Builder.',
        inLanguage: ['bn', 'en'],
        publisher: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': profilePageId,
        url: `${SITE_BASE_URL}/`,
        name: 'Rejuyanul Haque Rifat | Electrical, Robotics & Tech Innovator',
        isPartOf: { '@id': websiteId },
        mainEntity: { '@id': personId },
        about: { '@id': personId },
        inLanguage: ['bn', 'en'],
      },
      SITE_PERSON_ENTITY,
      {
        '@type': 'Organization',
        '@id': orgId,
        name: 'RoboForce Innovation Hub',
        url: 'https://roboforce-innovation-hub.web.app',
        founder: { '@id': personId },
        areaServed: ['Bogura', 'Joypurhat', 'Bangladesh'],
        description:
          'Student-driven electronics, robotics, and engineering R&D community across Bogura and Joypurhat with 120+ members, 45+ completed projects, 25+ workshops, and 15+ awards.',
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_BASE_URL}/#projects-list`,
        name: 'Featured Projects by Rejuyanul Haque Rifat',
        numberOfItems: PORTFOLIO_CONFIG.projects.length,
        itemListElement: PORTFOLIO_CONFIG.projects.map((project, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: project.name,
          url: `${SITE_BASE_URL}/project/${project.id}`,
          image: `${SITE_BASE_URL}${project.img}`,
          description: `${project.subtitle} — ${project.purpose}`,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_BASE_URL}/#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Who is Rejuyanul Haque Rifat?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Rejuyanul Haque Rifat is an Electrical Engineering student at Bogura Polytechnic Institute (Session 23-24), Founder & Executive Director of RoboForce Innovation Hub, and creator of civic, humanitarian, robotics, IoT, and digital platforms serving over 10,000+ active users.',
            },
          },
          {
            '@type': 'Question',
            name: 'What engineering and technical skills does Rejuyanul Haque Rifat specialize in?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'He specializes in Electrical Engineering (95%), Electronics & Power Control (92%), Robotics & Mechatronics (90%), IoT & Smart Automation (92%), Innovation & Real-Life Problem Solving (94%), Modern Tech, Web Tools, App & Website Development (93%), MERN & Modern Tech Stack (88%), and Graphics & Product Mockups (86%).',
            },
          },
          {
            '@type': 'Question',
            name: 'What is BPI RCY Blood Finder?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'BPI RCY Blood Finder is a free, ad-free digital blood donor search and humanitarian coordination platform for Bogura Polytechnic Institute and surrounding areas, inaugurated by the Principal of Bogura Government Polytechnic Institute and operated with BPI Red Crescent Youth (BFRT & FoT).',
            },
          },
          {
            '@type': 'Question',
            name: 'What is RoboForce Innovation Hub?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'RoboForce Innovation Hub is an engineering, electronics, and robotics R&D community founded by Rejuyanul Haque Rifat across Bogura and Joypurhat, uniting 120+ student members across 45+ projects, 25+ hands-on workshops, and 15+ awards.',
            },
          },
          {
            '@type': 'Question',
            name: 'How many active users do Rifat platforms serve?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Across humanitarian blood services, civic directories, campus utilities, sports platforms, and smart automation initiatives, Rejuyanul Haque Rifat manages and maintains platforms serving 10,000+ active users.',
            },
          },
        ],
      },
    ],
  };
};

export const buildProjectSchemaGraph = (project: PortfolioProject) => {
  const projectUrl = `${SITE_BASE_URL}/project/${project.id}`;
  const personRef = { '@id': `${SITE_BASE_URL}/#person` };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      SITE_PERSON_ENTITY,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${SITE_BASE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Projects',
            item: `${SITE_BASE_URL}/projects`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: project.name,
            item: projectUrl,
          },
        ],
      },
      {
        '@type': 'CreativeWork',
        '@id': `${projectUrl}#work`,
        mainEntityOfPage: projectUrl,
        url: projectUrl,
        name: project.name,
        headline: project.subtitle,
        alternativeHeadline: project.tagline,
        description: project.purpose,
        text: `${project.overview.join(' ')} ${project.visionParagraphs.join(' ')}`,
        image: `${SITE_BASE_URL}${project.img}`,
        keywords: [project.categoryLabel, ...project.capabilities].join(', '),
        inLanguage: ['bn', 'en'],
        author: personRef,
        creator: personRef,
        sameAs: project.link !== '#' ? [project.link] : undefined,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `What is ${project.name}?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${project.overview.join(' ')} মূল উদ্দেশ্য: ${project.purpose}`,
            },
          },
          {
            '@type': 'Question',
            name: `What are the key features of ${project.name}?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: project.features.map(f => `${f.title}: ${f.description}`).join(' '),
            },
          },
          {
            '@type': 'Question',
            name: `What was Rejuyanul Haque Rifat contribution to ${project.name}?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${project.contributions.join(', ')}. ${project.corePhilosophy.statement}`,
            },
          },
        ],
      },
    ],
  };
};

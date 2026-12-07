import type { Metadata } from 'next';
import PortfolioHomeView from '../../components/portfolio/PortfolioHomeView';
import { buildSiteSchemaGraph } from '../../lib/seoSchema';

const SECTION_META: Record<string, { title: string; description: string }> = {
  about: {
    title: 'About & Engineering Journey',
    description:
      'বগুড়া পলিটেকনিক ইনস্টিটিউটে ডিপ্লোমা ইন ইলেকট্রিক্যাল ইঞ্জিনিয়ারিং এবং ইলেকট্রনিক্স, রোবোটিক্স ও মানবিক ডিজিটাল সিস্টেম নির্মাণের সমন্বিত যাত্রা।',
  },
  skills: {
    title: 'Core Capabilities & Skill Proficiency',
    description:
      'Electrical (95%), Electronics (92%), Robotics & Mechatronics (90%), IoT (92%), Innovation (94%), Web Tools/App (93%) ও MERN Stack দক্ষতার বিস্তারিত পরিসংখ্যান।',
  },
  projects: {
    title: 'Featured Systems & Projects',
    description:
      'BPI RCY Blood Finder, Hello Khetlal, RoboForce Innovation Hub, BGPI Hub, Smart Energy Meter, Smart Fish Breeder সহ ১৪টি প্রজেক্ট ও বিস্তারিত কেস স্টাডি।',
  },
  achievements: {
    title: 'Impact & Achievements',
    description:
      '১০,০০০+ অ্যাক্টিভ ইউজার বেস পরিচালনা, BPI অধ্যক্ষ কর্তৃক উদ্বোধন ও গুগল প্লে প্যাকেজ, এবং RoboForce ইনোভেশন হাব নেতৃত্বের মাইলস্টোনসমূহ।',
  },
  contact: {
    title: 'Initiate Contact',
    description:
      'ইলেকট্রিক্যাল, অটোমেশন, রোবোটিক্স এবং আধুনিক ডিজিটাল সিস্টেম প্রজেক্ট নিয়ে Rejuyanul Haque Rifat-এর সাথে সরাসরি যোগাযোগ করুন।',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sectionKey = slug?.[0];

  if (!sectionKey || !SECTION_META[sectionKey]) {
    return {
      alternates: {
        canonical: '/',
      },
    };
  }

  const meta = SECTION_META[sectionKey];
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `/${sectionKey}`,
    },
    openGraph: {
      title: `${meta.title} | Rejuyanul Haque Rifat`,
      description: meta.description,
      url: `/${sectionKey}`,
      images: [
        {
          url: '/og-cover.png',
          width: 1200,
          height: 630,
          alt: `${meta.title} — Rejuyanul Haque Rifat`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${meta.title} | Rejuyanul Haque Rifat`,
      description: meta.description,
      images: ['/og-cover.png'],
    },
  };
}

export default function HomePage() {
  const schemaGraph = buildSiteSchemaGraph();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schemaGraph),
        }}
      />
      <PortfolioHomeView />
    </>
  );
}

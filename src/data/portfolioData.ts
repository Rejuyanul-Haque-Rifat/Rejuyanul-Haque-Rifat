export type ProjectCategory = 'all' | 'civic' | 'engineering' | 'community';

export interface PortfolioSkill {
  title: string;
  level: string;
  proficiency: number;
  summary: string;
  icon: string;
  color: string;
  barColor: string;
  items: string[];
}

export interface SkillProgressItem {
  name: string;
  category: string;
  percent: number;
  accentClass: string;
}

export interface ProjectFeature {
  title: string;
  description: string;
}

export interface ProjectOperationItem {
  label: string;
  value: string;
}

export interface PortfolioProject {
  id: string;
  name: string;
  subtitle: string;
  tagline: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  link: string;
  icon: string;
  img: string;
  overview: string[];
  purpose: string;
  features: ProjectFeature[];
  visionParagraphs: string[];
  vision: string;
  operations?: ProjectOperationItem[];
  milestones?: string[];
  contributions: string[];
  corePhilosophy: {
    quote: string;
    statement: string;
  };
  achievement?: string;
  capabilities: string[];
}

export interface PortfolioAchievement {
  title: string;
  badge: string;
  description: string;
  icon: string;
  accentClass: string;
  borderClass: string;
}

export const PORTFOLIO_CONFIG = {
  telegram: {
    botToken: '8863449813:AAEGCyv77o9_2erL_rnb3d6ddkdkJ_ZnDkA',
    chatId: '7380295803',
  },
  roles: [
    'Electrical Engineer',
    'Electronics & Robotics Builder',
    'Mechatronics & IoT Innovator',
    'Modern Tech, App & Web Architect',
    'MERN & Modern Tech Stack Developer',
    'Founder @ RoboForce',
  ],
  highlights: [
    { value: '10K+', label: 'সক্রিয় ইউজার বেস পরিচালনা', accent: 'text-neon' },
    { value: '14+', label: 'রিয়েল-ওয়ার্ল্ড সিস্টেম ও প্রজেক্ট', accent: 'text-electric' },
    { value: '120+', label: 'RoboForce মেম্বার ও মেন্টরিং', accent: 'text-energy' },
  ],
  socialLinks: [
    {
      icon: 'fa-github',
      url: 'https://github.com/rejuyanul-haque-rifat',
      color:
        'hover:text-slate-900 dark:hover:text-white hover:border-slate-900 dark:hover:border-white',
    },
    {
      icon: 'fa-facebook',
      url: 'https://facebook.com/rejuyanul.haque.rifat.r',
      color: 'hover:text-electric hover:border-electric',
    },
    {
      icon: 'fa-telegram',
      url: 'https://t.me/+8801522138626',
      color: 'hover:text-neon hover:border-neon',
    },
    {
      icon: 'fa-whatsapp',
      url: 'https://wa.me/+8801522138626',
      color: 'hover:text-circuit hover:border-circuit',
    },
  ],
  skills: [
    {
      title: 'ইলেকট্রিক্যাল ইঞ্জিনিয়ারিং',
      level: '৯৫% • ফিল্ড ও ইন্ডাস্ট্রিয়াল দক্ষতা',
      proficiency: 95,
      summary:
        'পাওয়ার সিস্টেম প্ল্যানিং, ওয়্যারিং, ইন্সটলেশন, লোড ক্যালকুলেশন, এনার্জি মিটারিং, টেস্টিং ও প্রোটেকশন সিস্টেমে হাতে-কলমে কাজের অভিজ্ঞতা।',
      icon: 'fa-bolt',
      color: 'text-energy',
      barColor: 'from-amber-400 to-yellow-500',
      items: [
        'Power System Planning',
        'Wiring & Installation',
        'Load & Energy Audit',
        'Testing & Maintenance',
        'Industrial Control',
        'Protection & Safety',
      ],
    },
    {
      title: 'ইলেকট্রনিক্স ও পাওয়ার কন্ট্রোল',
      level: '৯২% • সার্কিট ডিজাইন ও ট্রাবলশুটিং',
      proficiency: 92,
      summary:
        'পাওয়ার সুইচিং ডিভাইস, অ্যানালগ-ডিজিটাল সার্কিট, পিসিবি ডিজাইন, সেন্সর ইন্টারফেসিং ও অ্যামপ্লিফায়ার নিয়ে বাস্তব প্রজেক্ট নির্মাণ।',
      icon: 'fa-microchip',
      color: 'text-neon',
      barColor: 'from-cyan-400 to-sky-500',
      items: [
        'MOSFET & IGBT',
        'TRIAC & SCR Control',
        'PCB Design & Soldering',
        'Signal & Amplifier',
        'Sensor Interfacing',
        'Microprocessor Logic',
      ],
    },
    {
      title: 'রোবোটিক্স, মেকাট্রনিক্স ও আইওটি',
      level: '৯১% • হার্ডওয়্যার ও অটোমেশন',
      proficiency: 91,
      summary:
        'রোবট চ্যাসিস, মেকাট্রনিক অ্যাকচুয়েশন, রিয়েল-টাইম টেলিমেট্রি, স্মার্ট সেচ ও ট্রাফিক কন্ট্রোল এবং ইন্ডাস্ট্রিয়াল ফ্যাব্রিকেশন।',
      icon: 'fa-robot',
      color: 'text-electric',
      barColor: 'from-sky-400 to-blue-500',
      items: [
        'Robotics & Mechatronics',
        'IoT & Telemetry',
        'Smart Automation',
        'PLC Fundamentals',
        'Welding & Fabrication',
        'Motor & Relay Drive',
      ],
    },
    {
      title: 'ইনোভেশন ও মডার্ন টেক সিস্টেম',
      level: '৯৩% • স্কেলেবল প্রোডাক্ট ডিজাইন',
      proficiency: 93,
      summary:
        'বাস্তব সমস্যার জন্য মডার্ন টেক সল্যুশন, নাগরিক ও মানবিক প্ল্যাটফর্ম এবং ১০,০০০+ সক্রিয় ইউজার বেস পরিচালনার অভিজ্ঞতা।',
      icon: 'fa-lightbulb',
      color: 'text-circuit',
      barColor: 'from-emerald-400 to-teal-500',
      items: [
        'Innovation Engineering',
        '10K+ User Operations',
        'System Architecture',
        'Offline Reliability',
        'Hardware-Software Sync',
        'Problem Solving',
      ],
    },
    {
      title: 'ওয়েব টুলস, অ্যাপ ও ওয়েবসাইট',
      level: '৯২% • মডার্ন ওয়েব ও মোবাইল অভিজ্ঞতা',
      proficiency: 92,
      summary:
        'দ্রুতগতির ওয়েবসাইট, ইন্টারেক্টিভ ওয়েব টুলস, মোবাইল-ফার্স্ট অ্যাপ অভিজ্ঞতা, ড্যাশবোর্ড এবং ইউজার-সেন্ট্রিক ইন্টারফেস নির্মাণ।',
      icon: 'fa-globe',
      color: 'text-purple-500 dark:text-purple-400',
      barColor: 'from-indigo-400 to-purple-500',
      items: [
        'Web Tools & Portals',
        'App Experience',
        'Modern Websites',
        'Mobile-First UI/UX',
        'Live Dashboards',
        'Management Systems',
      ],
    },
    {
      title: 'MERN, মডার্ন টেক স্ট্যাক ও মিডিয়া',
      level: '৮৮% • ফুল-সাইকেল টেক ও ক্রিয়েটিভ',
      proficiency: 88,
      summary:
        'MERN ও মডার্ন টেক স্ট্যাকের মাধ্যমে স্কেলেবল অ্যাপ্লিকেশন তৈরি এবং ভিজ্যুয়াল মকআপ, গ্রাফিক্স ও ভিডিও এডিটিং।',
      icon: 'fa-layer-group',
      color: 'text-pink-500 dark:text-pink-400',
      barColor: 'from-pink-400 to-rose-500',
      items: [
        'MERN Stack',
        'Modern Tech Stack',
        'Product Mockups',
        'Motion & Video Editing',
        'Workshop Prototyping',
      ],
    },
  ] satisfies PortfolioSkill[],
  skillProgress: [
    {
      name: 'Electrical Engineering (Power Systems, Wiring & Industrial Works)',
      category: 'Core Engineering',
      percent: 95,
      accentClass: 'from-amber-400 to-yellow-500',
    },
    {
      name: 'Electronics & Power Control (Circuit Design, PCB & Troubleshooting)',
      category: 'Hardware & Circuit',
      percent: 92,
      accentClass: 'from-cyan-400 to-sky-500',
    },
    {
      name: 'Robotics & Mechatronics (Chassis, Actuation & Welding Fabrication)',
      category: 'Mechatronics',
      percent: 90,
      accentClass: 'from-sky-400 to-indigo-500',
    },
    {
      name: 'IoT & Smart Automation (Telemetry, Sensors & Real-Time Control)',
      category: 'Automation',
      percent: 92,
      accentClass: 'from-emerald-400 to-cyan-500',
    },
    {
      name: 'Innovation & Real-Life Problem Solving (10K+ User Scale Impact)',
      category: 'Innovation',
      percent: 94,
      accentClass: 'from-teal-400 to-emerald-500',
    },
    {
      name: 'Modern Tech, Web Tools, App & Website Development',
      category: 'Digital Products',
      percent: 93,
      accentClass: 'from-blue-400 to-violet-500',
    },
    {
      name: 'MERN & Modern Tech Stack',
      category: 'Tech Stack',
      percent: 88,
      accentClass: 'from-violet-400 to-fuchsia-500',
    },
    {
      name: 'Graphics, Product Mockups & Video Editing',
      category: 'Creative Media',
      percent: 86,
      accentClass: 'from-rose-400 to-orange-500',
    },
  ] satisfies SkillProgressItem[],
  projects: [
    {
      id: 'bpi-blood-finder',
      name: 'BPI RCY BLOOD FINDER',
      subtitle: 'জরুরি রক্তদাতা সন্ধান ও মানবিক সেবা প্ল্যাটফর্ম',
      tagline: 'A Digital Initiative to Connect Blood Donors with People in Need.',
      category: 'civic',
      categoryLabel: 'Civic & Humanitarian',
      link: 'https://bpi-blood-finder.web.app',
      icon: 'fa-heartbeat',
      img: '/mockups/bpi-blood-finder.png',
      overview: [
        'BPI RCY BLOOD FINDER একটি ডিজিটাল রক্তদাতা অনুসন্ধান ও ব্যবস্থাপনা প্ল্যাটফর্ম, যা বগুড়া সরকারি পলিটেকনিক ইন্সটিটিউট এবং আশপাশের এলাকার জরুরি রক্তের প্রয়োজন মেটাতে তৈরি করা হয়েছে।',
        'এই প্ল্যাটফর্মের মূল লক্ষ্য হলো জরুরি মুহূর্তে রক্তদাতা খুঁজতে প্রয়োজনীয় সময় ও ভোগান্তি কমিয়ে রোগীর পরিবারকে নির্ভরযোগ্য রক্তদাতার সঙ্গে সরাসরি যোগাযোগের সুযোগ করে দেওয়া।',
      ],
      purpose:
        'রক্তের প্রয়োজন হলে পরিচিত মানুষ, বিভিন্ন গ্রুপ কিংবা সামাজিক যোগাযোগমাধ্যমে দীর্ঘ সময় ধরে রক্তদাতা খোঁজার পরিবর্তে একটি কেন্দ্রীয় ডিজিটাল প্ল্যাটফর্ম থেকে সহজেই প্রয়োজনীয় রক্তদাতা খুঁজে পাওয়া।',
      features: [
        {
          title: 'Smart Donor Search',
          description: 'রক্তের গ্রুপ ও এলাকা অনুযায়ী দ্রুত রক্তদাতা অনুসন্ধান।',
        },
        {
          title: 'Donor Information',
          description: 'রক্তদাতার নাম, রক্তের গ্রুপ, যোগাযোগের নম্বর, ঠিকানা, রক্তদানের সর্বশেষ তারিখ ও প্রাপ্যতার তথ্য।',
        },
        {
          title: 'Direct Communication',
          description: 'সরাসরি কল ও WhatsApp-এর মাধ্যমে রক্তদাতার সঙ্গে তাৎক্ষণিক যোগাযোগ।',
        },
        {
          title: 'Donor Registration',
          description: 'নতুন রক্তদাতাদের জন্য সহজ ডিজিটাল নিবন্ধন ব্যবস্থা।',
        },
        {
          title: 'Verified Donor Badge',
          description: 'যাচাইকৃত রক্তদাতাদের আলাদাভাবে চিহ্নিত করার ব্যবস্থা।',
        },
        {
          title: 'Donor Availability',
          description: 'রক্তদাতার বর্তমান রক্তদানের প্রাপ্যতা ব্যবস্থাপনা।',
        },
        {
          title: 'Digital Donor Card',
          description: 'রক্তদাতাদের জন্য ডিজিটাল পরিচিতি কার্ড।',
        },
        {
          title: 'Report & Monitoring',
          description: 'রিপোর্টিং ব্যবস্থা এবং অ্যাডমিন মনিটরিং।',
        },
        {
          title: 'Data Export',
          description: 'প্রয়োজন অনুযায়ী রক্তদাতার তথ্য ও রিপোর্ট এক্সপোর্ট।',
        },
        {
          title: 'Offline Support',
          description: 'ইন্টারনেট সংযোগ না থাকলেও পূর্বে সংরক্ষিত তথ্য ব্যবহারের সুবিধা।',
        },
        {
          title: 'Free & Ad-Free',
          description: 'সম্পূর্ণ বিনামূল্যে এবং বিজ্ঞাপনমুক্ত ব্যবহার।',
        },
      ],
      visionParagraphs: [
        'একজন সংকটাপন্ন রোগীর জন্য প্রতিটি মুহূর্ত গুরুত্বপূর্ণ। অথচ জরুরি সময়ে রক্তদাতা খুঁজতে গিয়ে অনেক পরিবারকে বিভিন্ন গ্রুপ, পোস্ট ও পরিচিত মানুষের দ্বারে দ্বারে ঘুরতে হয়।',
        'এই বাস্তবতা থেকেই এমন একটি প্ল্যাটফর্ম তৈরির পরিকল্পনা করা হয়, যেখানে রক্তদাতার তথ্য থাকবে একটি নির্দিষ্ট ডিজিটাল ব্যবস্থার অধীনে এবং প্রয়োজনের মুহূর্তে সহজেই তাদের সঙ্গে যোগাযোগ করা যাবে।',
        'আমাদের বিশ্বাস, প্রযুক্তি শুধু দৈনন্দিন জীবন সহজ করার জন্য নয়, মানুষের জীবন বাঁচানোর কাজেও গুরুত্বপূর্ণ ভূমিকা রাখতে পারে।',
      ],
      vision:
        'সংকটাপন্ন রোগীর পরিবার যেন কোনো জটিল প্রক্রিয়া বা মধ্যস্থতাকারী ছাড়াই মুহূর্তের মধ্যে নির্ভরযোগ্য রক্তদাতার নাগাল পায়—মানবিক তাগিদ থেকেই এই উদ্যোগ।',
      operations: [
        { label: 'Founder & Developer', value: 'Rejuyanul Haque Rifat' },
        { label: 'Powered by', value: 'Bogura Government Polytechnic Institute - Red Crescent Youth, Bogura.' },
        { label: 'Operations', value: 'Blood Finder Response Team (BFRT)' },
        { label: 'Humanitarian Support', value: 'Field Operation Team (FoT)' },
        { label: 'Platform Management', value: 'Donor Information Management, Verification & Monitoring' },
      ],
      milestones: [
        'বগুড়া সরকারি পলিটেকনিক ইন্সটিটিউটের অধ্যক্ষ কর্তৃক আনুষ্ঠানিক উদ্বোধন।',
        'BPI যুব রেড ক্রিসেন্টের মানবিক সেবা কার্যক্রমের সঙ্গে ডিজিটাল প্রযুক্তির সমন্বয়।',
        'রক্তদাতা অনুসন্ধান ও যোগাযোগের জন্য একটি কেন্দ্রীয় প্ল্যাটফর্ম তৈরি।',
        'Google Play Store-এর জন্য Android অ্যাপ প্যাকেজিং ও প্রকাশ।',
        'রক্তদাতা ব্যবস্থাপনা, যাচাইকরণ এবং জরুরি সেবা কার্যক্রমকে আরও সংগঠিত করার উদ্যোগ।',
      ],
      contributions: [
        'Project Concept & Planning',
        'UI/UX Design & Development',
        'Full-Stack Application Development',
        'Donor Database Management System',
        'Donor Search & Communication System',
        'Android App Packaging & Deployment',
        'Humanitarian Workflow Design',
        'BFRT-এর কার্যক্রমের সঙ্গে ডিজিটাল প্ল্যাটফর্মের সমন্বয়।',
      ],
      corePhilosophy: {
        quote: 'A New Initiative. A Commitment to Save Lives.',
        statement:
          'প্রযুক্তির মাধ্যমে রক্তদাতা ও রক্তের প্রয়োজন এমন মানুষের মধ্যে দূরত্ব কমিয়ে আনা এবং একটি সংগঠিত, সহজলভ্য ও মানবিক রক্তদাতা নেটওয়ার্ক গড়ে তোলাই BPI RCY BLOOD FINDER-এর মূল লক্ষ্য।',
      },
      achievement:
        'বগুড়া সরকারি পলিটেকনিক ইনস্টিটিউটের অধ্যক্ষ কর্তৃক আনুষ্ঠানিকভাবে উদ্বোধিত, BPI যুব রেড ক্রিসেন্ট রেসপন্স টিম কর্তৃক পরিচালিত এবং Google Play রিলিজের জন্য প্যাকেজকৃত।',
      capabilities: ['মানবিক সেবা ডিজাইন', 'রেসপন্স টিম সমন্বয়', 'অফলাইন ও মোবাইল অভিজ্ঞতা'],
    },
    {
      id: 'hello-khetlal',
      name: 'HELLO KHETLAL',
      subtitle: 'ক্ষেতলাল উপজেলার সমন্বিত নাগরিক ও জরুরি সেবা ডিরেক্টরি',
      tagline: 'এক ক্লিকে জরুরি সেবা ও নাগরিক তথ্য—সবাই হাতের নাগালে।',
      category: 'civic',
      categoryLabel: 'Civic Directory',
      link: 'https://hello-khetlal.web.app',
      icon: 'fa-compass',
      img: '/mockups/hello-khetlal.png',
      overview: [
        'HELLO KHETLAL ক্ষেতলাল উপজেলার সাধারণ নাগরিকদের জন্য তৈরি একটি সমন্বিত ডিজিটাল নাগরিক তথ্য ও জরুরি সহায়তা প্ল্যাটফর্ম।',
        'জরুরি মুহূর্তে প্রয়োজনীয় হেল্পলাইন, স্বাস্থ্যসেবা, রক্তদাতা, পরিবহন ও স্থানীয় তথ্য যেন একজন সাধারণ মানুষ লগইন বা জটিল ধাপ ছাড়াই খুঁজে পায়—সেই লক্ষ্যেই এটি নির্মিত।',
      ],
      purpose:
        'ক্ষেতলাল উপজেলার রক্তদাতা, থানা পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স, পল্লী বিদ্যুৎ, হাসপাতাল, নিখোঁজ ব্যক্তি অ্যালার্ট (Mun Alert), যাতায়াত ও সরকারি সেবাকে এক ঠিকানায় সংযুক্ত করা।',
      features: [
        {
          title: 'Zero-Friction Access',
          description: 'লগইন বা অ্যাকাউন্ট খোলার ঝামেলা ছাড়াই সরাসরি প্রয়োজনীয় জরুরি নম্বর ও তথ্য দেখার সুবিধা।',
        },
        {
          title: 'Emergency Helpline Hub',
          description: 'থানা পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স, হাসপাতাল ও পল্লী বিদ্যুতের তাৎক্ষণিক কল সুবিধা।',
        },
        {
          title: 'Mun Alert (নিখোঁজ সতর্কতা)',
          description: 'জরুরি পরিস্থিতিতে হারিয়ে যাওয়া ব্যক্তি সংক্রান্ত সতর্কবার্তা দ্রুত সবার কাছে পৌঁছে দেওয়ার ব্যবস্থা।',
        },
        {
          title: 'Donor, Volunteer & Foundation Cards',
          description: 'উপজেলার রক্তদাতা, স্বেচ্ছাসেবক ও স্থানীয় সামাজিক ফাউন্ডেশনগুলোর তথ্যবদ্ধ ডিজিটাল কার্ড।',
        },
        {
          title: 'Local News & Transit Schedule',
          description: 'স্থানীয় সংবাদ, যাতায়াতের সময়সূচি এবং প্রয়োজনীয় নাগরিক দিকনির্দেশনা।',
        },
        {
          title: 'AI Support Assistant & Offline Cache',
          description: 'সহজ তথ্য অনুসন্ধানের জন্য অ্যাসিস্ট্যান্ট ও ইন্টারনেট না থাকলেও পূর্বের তথ্য দেখার সুবিধা।',
        },
      ],
      visionParagraphs: [
        'মফস্বল বা উপজেলা পর্যায়ে জরুরি সেবা সম্পর্কিত সঠিক নম্বর ও তথ্যগুলো বেশিরভাগ সময় ছড়িয়ে-ছিটিয়ে থাকে। বিপদের সময় মানুষ কাকে ফোন করবে তা বুঝে উঠতে অনেক সময় নষ্ট হয়।',
        'তাই এমন একটি সহজবোধ্য কাঠামো তৈরি করা হয়েছে যেখানে বয়স বা প্রযুক্তিগত দক্ষতা নির্বিশেষে সবাই কয়েক ট্যাপেই দরকারি সহায়তা পেতে পারে।',
      ],
      vision:
        'মানুষকে নতুন কোনো জটিল সিস্টেম শেখানো নয়, বরং বিপদের সময় মফস্বল এলাকার বিচ্ছিন্ন জরুরি তথ্যগুলোকে লগইন-ছাড়াই সবার হাতের নাগালে পৌঁছে দেওয়া।',
      operations: [
        { label: 'Founder & System Architect', value: 'Rejuyanul Haque Rifat' },
        { label: 'Coverage Area', value: 'ক্ষেতলাল উপজেলা ও পার্শ্ববর্তী এলাকা, জয়পুরহাট' },
        { label: 'Directory Verification', value: 'স্থানীয় স্বেচ্ছাসেবক ও কমিউনিটি তথ্য সমন্বয়' },
        { label: 'Control Center', value: 'নিউজ, সার্ভিস প্যাকেজ ও ভিজিটর মনিটরিং ব্যবস্থাপনা' },
      ],
      milestones: [
        'উপজেলার সকল জরুরি ও নাগরিক সেবা এক ডিজিটাল ডিরেক্টরিতে একত্রীকরণ।',
        'স্থানীয় স্বেচ্ছাসেবক, ডোনার ও সামাজিক সংগঠনগুলোর ডিজিটাল সংযোগ স্থাপন।',
        'হাজারো স্থানীয় নাগরিকের নিয়মিত ব্যবহার ও দ্রুত যোগাযোগ নিশ্চিতকরণ।',
      ],
      contributions: [
        'Civic Service Architecture & Research',
        'Mobile-First Directory UI/UX Design',
        'Zero-Login Citizen Experience Design',
        'Local Helpline & Foundation Data Organization',
        'Admin Monitoring & Content Management Flow',
        'Offline Readiness & Lightweight Experience',
      ],
      corePhilosophy: {
        quote: 'Technology Must Serve the Nearest Community First.',
        statement:
          'তথ্য সহজলভ্য হলে মানুষের বিপদ অনেকটা কমে—এই বিশ্বাস থেকেই ক্ষেতলালের প্রতিটি মানুষের হাতের নাগালে প্রয়োজনীয় নাগরিক সেবা পৌঁছে দেওয়ার নিরন্তর প্রচেষ্টা।',
      },
      capabilities: ['নাগরিক তথ্য কাঠামো', 'জরুরি হেল্পলাইন সমন্বয়', 'দ্রুত ও সহজ ব্যবহারযোগ্যতা'],
    },
    {
      id: 'roboforce-hub',
      name: 'ROBOFORCE INNOVATION HUB',
      subtitle: 'বগুড়া ও জয়পুরহাটে রোবোটিক্স, ইলেকট্রনিক্স ও আরঅ্যান্ডডি হাব',
      tagline: 'Building Builders Who Engineer Tomorrow.',
      category: 'community',
      categoryLabel: 'Robotics & R&D Hub',
      link: 'https://roboforce-innovation-hub.web.app',
      icon: 'fa-microchip',
      img: '/mockups/roboforce-hub.png',
      overview: [
        'ROBOFORCE INNOVATION HUB হলো বগুড়া ও জয়পুরহাটভিত্তিক একটি সক্রিয় রোবোটিক্স, ইলেকট্রনিক্স ও প্রকৌশল গবেষণা কমিউনিটি প্ল্যাটফর্ম।',
        'শিক্ষার্থীদের কেবল বইয়ের তত্ত্বে সীমাবদ্ধ না রেখে হাতে-কলমে সার্কিট ডিজাইন, রোবোটিক্স, মেকাট্রনিক্স এবং বাস্তব সমস্যা সমাধানের প্রজেক্ট নির্মাণে যুক্ত করাই এই হাবের কাজ।',
      ],
      purpose:
        'শিক্ষার্থীদের তাত্ত্বিক গণ্ডির বাইরে রোবোটিক্স, ইলেকট্রনিক্স, অটোমেশন ও বাস্তবমুখী প্রকৌশল প্রজেক্ট নিয়ে হাতে-কলমে গবেষণা, কর্মশালা এবং টিমভিত্তিক উদ্ভাবন পরিচালনার প্ল্যাটফর্ম।',
      features: [
        {
          title: 'Multi-Branch Hub Structure',
          description: 'বগুড়া ও জয়পুরহাট—দুটি সক্রিয় শাখার সদস্য, প্রকল্প ও গবেষণা কার্যক্রমের সমন্বিত ব্যবস্থাপনা।',
        },
        {
          title: 'Verified Member Profiles',
          description: 'প্রতিটি সদস্যের ডিজিটাল প্রোফাইল, দক্ষতার ক্ষেত্র, অর্জিত অভিজ্ঞতা ও অবদানের রেকর্ড।',
        },
        {
          title: 'R&D Project Showcase',
          description: 'সম্পন্ন হওয়া ৪৫+ হার্ডওয়্যার, অটোমেশন ও রোবোটিক্স প্রজেক্টের তথ্য ও প্রদর্শনী।',
        },
        {
          title: 'Workshops & Training Logs',
          description: '২৫+ হাতে-কলমে কর্মশালা ও প্রশিক্ষণ সেশনের সময়সূচি ও অংশগ্রহণ ব্যবস্থাপনা।',
        },
        {
          title: 'Competition & Team Coordination',
          description: 'জাতীয় ও আঞ্চলিক রোবোটিক্স প্রতিযোগিতার জন্য টিম গঠন, প্রস্তুতি ও মেন্টরিং।',
        },
      ],
      visionParagraphs: [
        'অনেক মেধাবী শিক্ষার্থীই পর্যাপ্ত নির্দেশনা ও ওয়ার্কশপ পরিবেশের অভাবে প্র্যাকটিক্যাল ইঞ্জিনিয়ারিং শুরু করতে পারে না। সেই শূন্যস্থান পূরণের লক্ষ্যেই RoboForce গড়ে তোলা।',
        'এখানে সিনিয়র-জুনিয়র একসঙ্গে কাজ করে সার্কিট বানায়, ফ্যাব্রিকেশন শেখে এবং দলীয়ভাবে বাস্তব প্রজেক্ট তৈরি করে।',
      ],
      vision:
        'প্রতিষ্ঠাতা ও নির্বাহী পরিচালক হিসেবে এমন একটি প্রকৌশল কমিউনিটি গড়ে তোলা যেখানে শিক্ষার্থীরা শিখবে, বাস্তব সিস্টেম তৈরি করবে এবং জাতীয় ও আন্তর্জাতিক প্রতিযোগিতায় নেতৃত্ব দেবে।',
      operations: [
        { label: 'Founder & Executive Director', value: 'Rejuyanul Haque Rifat' },
        { label: 'Active Chapters', value: 'Bogura & Joypurhat Innovation Hubs' },
        { label: 'Community Strength', value: '১২০+ সক্রিয় সদস্য ও শিক্ষার্থী গবেষক' },
        { label: 'Focus Domains', value: 'Electrical, Electronics, Robotics, Mechatronics & IoT' },
      ],
      milestones: [
        'বগুড়া ও জয়পুরহাটে ২টি স্বতন্ত্র ও সক্রিয় ইনোভেশন হাব প্রতিষ্ঠা।',
        '১২০+ শিক্ষার্থী ও নবীন প্রকৌশলীর সমন্বয়ে কার্যকর টিম গঠন।',
        '৪৫+ বাস্তব প্রজেক্ট সম্পন্ন এবং ২৫+ হাতে-কলমে কর্মশালা আয়োজন।',
        'বিভিন্ন বিজ্ঞান ও প্রযুক্তি প্রতিযোগিতায় ১৫+ পুরস্কার ও স্বীকৃতি অর্জন।',
      ],
      contributions: [
        'Founder & Organizational Leadership',
        'Technical Curriculum & Workshop Design',
        'Hardware Prototyping & Lab Mentoring',
        'Member Profile & Project Portal Creation',
        'Competition Team Coordination',
        'Cross-Campus Engineering Collaboration',
      ],
      corePhilosophy: {
        quote: 'Learn by Building, Lead by Solving.',
        statement:
          'হাতে-কলমে কাজের মধ্য দিয়েই প্রকৃত প্রকৌশলী গড়ে ওঠে—RoboForce সেই সম্মিলিত উদ্ভাবন ও শেখার মুক্ত ক্ষেত্র।',
      },
      achievement:
        'বগুড়া ও জয়পুরহাটে ২টি সক্রিয় হাব, ১২০+ সদস্য, ৪৫+ সম্পন্ন প্রজেক্ট, ২৫+ কর্মশালা এবং ১৫+ অর্জিত পুরস্কার।',
      capabilities: ['প্রতিষ্ঠাতা ও নির্বাহী নেতৃত্ব', 'টেকনিক্যাল মেন্টরিং', 'রোবোটিক্স আরঅ্যান্ডডি'],
    },
    {
      id: 'bgpi-hub',
      name: 'BGPI HUB',
      subtitle: 'পলিটেকনিক শিক্ষার্থীদের ক্লাস রুটিন, টপ শিট ও রেজাল্ট পোর্টাল',
      tagline: 'One-Click Academic Routine, Cover Sheets & Results for Students.',
      category: 'civic',
      categoryLabel: 'Academic Portal',
      link: 'https://bgpi-hub.web.app',
      icon: 'fa-graduation-cap',
      img: '/mockups/bgpi-hub.png',
      overview: [
        'BGPI HUB হলো বগুড়া পলিটেকনিক ইনস্টিটিউটের শিক্ষার্থীদের নিত্যদিনের একাডেমিক সহায়তার জন্য নির্মিত একটি অল-ইন-ওয়ান স্টুডেন্ট ইউটিলিটি ও পোর্টাল।',
        'ক্লাস রুটিন খোঁজা, প্র্যাকটিক্যাল বা অ্যাসাইনমেন্টের প্রিন্ট-রেডি টপ শিট তৈরি এবং দ্রুত পরীক্ষার ফলাফল ও সেমিস্টার তথ্য দেখার কাজটি এটি মুহূর্তেই সম্পন্ন করে।',
      ],
      purpose:
        'বগুড়া পলিটেকনিক ইনস্টিটিউটের ডিপার্টমেন্ট ও শিফটভিত্তিক ক্লাস রুটিন, অ্যাসাইনমেন্ট ও প্র্যাকটিক্যাল টপ শিট কাভার তৈরি এবং বোর্ড রেজাল্ট অনুসন্ধান।',
      features: [
        {
          title: 'Smart Class Routine Finder',
          description: 'ডিপার্টমেন্ট, সেমিস্টার, শিফট ও গ্রুপ অনুযায়ী প্রতিদিনের ক্লাস রুটিন ও পরবর্তী ক্লাসের তথ্য।',
        },
        {
          title: 'Auto Cover & Top Sheet Generator',
          description: 'অ্যাসাইনমেন্ট, জব শিট ও ল্যাব রিপোর্টের জন্য প্রিন্ট-রেডি প্রাতিষ্ঠানিক কাভার পেজ তৈরি।',
        },
        {
          title: 'Group & Board Result Search',
          description: 'শিক্ষার্থীদের বোর্ড পরীক্ষা ও গ্রুপ ফলাফল দ্রুত অনুসন্ধানের সুবিধা।',
        },
        {
          title: 'Captain & Vice-Captain Directory',
          description: 'সেমিস্টারভিত্তিক শ্রেণি প্রতিনিধি ও জরুরি যোগাযোগের তথ্য।',
        },
        {
          title: 'Offline Academic Ready',
          description: 'একবার লোড করা রুটিন ও টুলস ইন্টারনেট ছাড়াই ক্যাম্পাসে ব্যবহারের সুবিধা।',
        },
      ],
      visionParagraphs: [
        'পলিটেকনিক শিক্ষার্থীদের প্রতিদিন ল্যাব, থিওরি ও জব-শিটের কাভার পেজ তৈরি করতে অহেতুক কম্পিউটার দোকানে দৌড়াতে হয় কিংবা ছবির রুটিন খুঁজতে হয়।',
        'এই নিত্যদিনের সময় বাঁচাতেই একটি দ্রুত, পরিচ্ছন্ন ও সম্পূর্ণ মোবাইল-বান্ধব একাডেমিক সঙ্গী তৈরি করা হয়।',
      ],
      vision:
        'শিক্ষার্থীদের প্রতিদিনের একাডেমিক কাজের ঝামেলা কমিয়ে এক ক্লিকেই রুটিন, প্রিন্ট-রেডি কাভার পেজ ও ফলাফল পাওয়ার সুবিধা তৈরি।',
      operations: [
        { label: 'Founder & Developer', value: 'Rejuyanul Haque Rifat' },
        { label: 'Target Campus', value: 'বগুড়া পলিটেকনিক ইনস্টিটিউট (সকল টেকনোলজি)' },
      ],
      milestones: [
        'হাজারো পলিটেকনিক শিক্ষার্থীর দৈনন্দিন রুটিন ও টপ-শিট ব্যবহারের নির্ভরযোগ্য মাধ্যম।',
        'সেমিস্টারভিত্তিক আপডেট, ফলাফল পোর্টাল ও অফলাইন সাপোর্ট সফলভাবে পরিচালনা।',
      ],
      contributions: [
        'Academic Workflow UX Research',
        'Automated Top-Sheet Print Layout Engineering',
        'Multi-Shift Routine Parsing & Filtering',
        'Group Result & Captain Portal Design',
        'Admin Analytics & Update Management',
      ],
      corePhilosophy: {
        quote: 'Simplify Student Routines, Amplify Learning Focus.',
        statement:
          'দৈনন্দিন একাডেমিক আনুষঙ্গিক কাজের চাপ কমলে শিক্ষার্থীরা মূল প্রকৌশল শিক্ষায় আরও বেশি মনোযোগ দিতে পারে।',
      },
      capabilities: ['একাডেমিক ওয়ার্কফ্লো', 'অটোমেটেড ডকুমেন্ট ফরম্যাট', 'অফলাইন সহায়তা'],
    },
    {
      id: 'smart-energy-meter',
      name: 'SMART ENERGY METER',
      subtitle: 'রিয়েল-টাইম ভোল্টেজ, লোড অডিট ও প্রিপেইড মিটারিং',
      tagline: 'Real-Time Electrical Telemetry, Power Factor & Prepaid Protection.',
      category: 'engineering',
      categoryLabel: 'Electrical & Power',
      link: 'https://smart-energy-meter-electro-ix.vercel.app',
      icon: 'fa-tachometer-alt',
      img: '/mockups/smart-energy-meter.png',
      overview: [
        'SMART ENERGY METER হলো ইলেকট্রিক্যাল পাওয়ার মনিটরিং, লোড অডিট এবং প্রিপেইড এনার্জি ম্যানেজমেন্টের সমন্বিত হার্ডওয়্যার-সফটওয়্যার সিস্টেম।',
        'লাইনের ভোল্টেজ, কারেন্ট, অ্যাক্টিভ পাওয়ার, ফ্রিকোয়েন্সি, পাওয়ার ফ্যাক্টর এবং ইউনিট খরচ রিয়েল-টাইমে পর্যবেক্ষণের পাশাপাশি ওভারলোড বা ঝুঁকিপূর্ণ ভোল্টেজে সুরক্ষা প্রদান করে।',
      ],
      purpose:
        'ভোল্টেজ, কারেন্ট, পাওয়ার, ইউনিট (kWh), ফ্রিকোয়েন্সি ও পাওয়ার ফ্যাক্টর রিয়েল-টাইম পর্যবেক্ষণ, খরচ বিশ্লেষণ, প্রিপেইড ব্যালেন্স রিচার্জ ও ওভারলোড সতর্কতা সিস্টেম।',
      features: [
        {
          title: 'Live Electrical Telemetry',
          description: 'ভোল্টেজ (V), কারেন্ট (A), ওয়াট (W), এনার্জি (kWh), ফ্রিকোয়েন্সি (Hz) ও পাওয়ার ফ্যাক্টর পর্যবেক্ষণ।',
        },
        {
          title: 'Prepaid Balance & Recharge',
          description: 'অবশিষ্ট ইউনিট বা টাকা শেষ হওয়ার আগে সতর্কতা এবং দ্রুত ডিজিটাল রিচার্জ সিস্টেম।',
        },
        {
          title: 'Tariff & Safety Thresholds',
          description: 'ওভার-ভোল্টেজ, আন্ডার-ভোল্টেজ ও ওভারলোড সীমা নির্ধারণ এবং স্বয়ংক্রিয় প্রোটেকশন ট্রিপ।',
        },
        {
          title: 'Local AP Mode & Dual Connectivity',
          description: 'বাইরের ইন্টারনেট না থাকলেও সরাসরি মিটারের স্থানীয় কন্ট্রোল মোডে ডেটা দেখা ও নিয়ন্ত্রণ।',
        },
        {
          title: 'Offline Alert & Load Cut-Off',
          description: 'মিটার অফলাইন হলে বা লোড ঝুঁকিপূর্ণ হলে তাৎক্ষণিক অ্যালার্ট ও কন্ট্রোল।',
        },
      ],
      visionParagraphs: [
        'সাধারণ এনালগ বা সাধারণ ডিজিটাল মিটারে ব্যবহারকারীরা বুঝতে পারেন না কখন কোন যন্ত্রে কত ইউনিট খরচ হচ্ছে বা লাইনের পাওয়ার ফ্যাক্টর ও ভোল্টেজ কেমন আছে।',
        'ইলেকট্রিক্যাল ইঞ্জিনিয়ারিংয়ের জ্ঞান প্রয়োগ করে এমন একটি স্বচ্ছ সিস্টেম তৈরি করা হয়েছে যা বিদ্যুৎ অপচয় রোধ করে এবং বৈদ্যুতিক যন্ত্রপাতি নিরাপদ রাখে।',
      ],
      vision:
        'সাধারণ ব্যবহারকারী ও ইন্ডাস্ট্রিয়াল লাইনে বিদ্যুৎ ব্যবহারের স্বচ্ছ হিসাব এবং পাওয়ার ফ্যাক্টর পর্যবেক্ষণের মাধ্যমে অপচয় ও বৈদ্যুতিক ঝুঁকি কমানো।',
      operations: [
        { label: 'Electrical & System Design', value: 'Rejuyanul Haque Rifat' },
        { label: 'Hardware Scope', value: 'AC Parameter Sensing, Relay Cut-Off & Meter Calibration' },
      ],
      milestones: [
        'ইলেকট্রিক্যাল প্রজেক্ট হিসেবে সফল প্রোটোটাইপ প্রদর্শন ও লাইভ টেলিমেট্রি টেস্ট।',
        'প্রিপেইড রিচার্জ, ট্যারিফ সেটিংস ও ডুয়েল মোড অপারেশন সফলভাবে সমন্বয়।',
      ],
      contributions: [
        'AC Load & Power Factor Calculation Design',
        'Hardware Protection & Relay Cutoff Circuitry',
        'Prepaid Billing & Tariff Threshold System',
        'Live Telemetry Dashboard & Alert System',
        'Local Mode Configuration Workflow',
      ],
      corePhilosophy: {
        quote: 'Measure Every Watt, Protect Every Circuit.',
        statement:
          'সঠিক পরিমাপ ও তাৎক্ষণিক প্রোটেকশন বিদ্যুৎ ব্যবস্থাকে নিরাপদ, সাশ্রয়ী ও বুদ্ধিমত্তাসম্পন্ন করে তোলে।',
      },
      capabilities: ['ইলেকট্রিক্যাল মিটারিং', 'পাওয়ার কোয়ালিটি বিশ্লেষণ', 'প্রিপেইড ও প্রোটেকশন'],
    },
    {
      id: 'smart-fish-breeder',
      name: 'SMART FISH BREEDER (AFBM)',
      subtitle: 'হরমোন-মুক্ত স্বয়ংক্রিয় মৎস্য প্রজনন নিয়ন্ত্রণ ব্যবস্থা',
      tagline: 'Hormone-Free Natural Aquaculture Automation Driven by Sensors.',
      category: 'engineering',
      categoryLabel: 'Agri-Tech Automation',
      link: 'https://smart-fish-breeder-aqunar.vercel.app',
      icon: 'fa-fish',
      img: '/mockups/smart-fish-breeder.png',
      overview: [
        'SMART FISH BREEDER (AFBM) হলো প্রাকৃতিক পরিবেশ অনুকরণ করে হরমোন-মুক্ত মৎস্য প্রজননের একটি আধুনিক স্বয়ংক্রিয় অ্যাকুয়াকালচার কন্ট্রোল সিস্টেম।',
        'মাছের প্রজননের জন্য পানির তাপমাত্রা, অক্সিজেন, পানির স্রোত ও পরিবেশগত শর্তগুলো স্বয়ংক্রিয়ভাবে নিয়ন্ত্রণ করে কৃত্রিম ও ক্ষতিকর হরমোন ছাড়াই প্রজনন প্রক্রিয়াকে সহজ করা এর লক্ষ্য।',
      ],
      purpose:
        'পানির তাপমাত্রা, অক্সিজেন, পিএইচ এবং প্রাকৃতিক পানির স্রোত স্বয়ংক্রিয়ভাবে নিয়ন্ত্রণ ও পর্যবেক্ষণ করে কৃত্রিম হরমোনের ব্যবহার ছাড়াই মাছের প্রজনন উপযোগী পরিবেশ তৈরি।',
      features: [
        {
          title: 'Species-Specific Breeding Profiles',
          description: 'প্রতিটি মাছের প্রজাতির জন্য আলাদা তাপমাত্রা, অক্সিজেন ও প্রবাহ মানদণ্ড সংরক্ষণ ও স্বয়ংক্রিয় মোড।',
        },
        {
          title: 'Multi-Relay Actuator Control',
          description: 'হিটার, অক্সিজেন এয়ারেটর, সার্কুলেশন পাম্প ও ওয়েভ অ্যাকচুয়েটরের স্বয়ংক্রিয় বা ম্যানুয়াল গ্রিড নিয়ন্ত্রণ।',
        },
        {
          title: 'Real-Time Water Telemetry',
          description: 'পানির তাৎক্ষণিক অবস্থা পর্যবেক্ষণ ও পরিবেশগত ভারসাম্যহীনতায় সতর্কবার্তা।',
        },
        {
          title: 'AquaBot Smart Guidance',
          description: 'হ্যাচারি পরিচালনাকারীদের তাৎক্ষণিক পরামিতি সহায়তা ও নির্দেশনার জন্য ডিজিটাল অ্যাসিস্ট্যান্ট।',
        },
        {
          title: 'Local Mode Hardware Sync',
          description: 'ইন্টারনেট ছাড়াই হ্যাচারিতে স্থানীয় নেটওয়ার্কে নিরবচ্ছিন্ন পাম্প ও রিলে কন্ট্রোল।',
        },
      ],
      visionParagraphs: [
        'মৎস্য হ্যাচারিতে প্রজননের জন্য অতিরিক্ত কৃত্রিম হরমোনের ব্যবহার মাছের গুণগত মান এবং মানবস্বাস্থ্যের জন্য উদ্বেগের কারণ। অথচ সঠিক তাপমাত্রা ও বৃষ্টির প্রাকৃতিক প্রবাহ অনুকরণ করা গেলে প্রাকৃতিক প্রজনন সম্ভব।',
        'এই মেকাট্রনিক ও সেন্সর-ভিত্তিক সিস্টেমটি হ্যাচারিতে ঠিক সেই প্রাকৃতিক পরিবেশই অটোমেটেডভাবে তৈরি করে।',
      ],
      vision:
        'ক্ষতিকর হরমোন ছাড়াই প্রাকৃতিক পরিবেশ অনুকরণ করে নিরাপদ ও টেকসই মৎস্য উৎপাদন নিশ্চিত করা।',
      operations: [
        { label: 'Automation & Hardware Lead', value: 'Rejuyanul Haque Rifat' },
        { label: 'Control Mechanism', value: 'Multi-Parameter Environmental Sensing & Relay Automation' },
      ],
      milestones: [
        'হরমোন-মুক্ত কৃত্রিম প্রাকৃতিক প্রজনন মডেল (AFBM) নকশা ও সফল প্রদর্শনী।',
        'মাছের প্রজাতি অনুযায়ী কাস্টম প্রোফাইল ও রিলে গ্রিড সিস্টেম তৈরি।',
      ],
      contributions: [
        'Environmental Control Logic & Calibration',
        'Multi-Channel Relay & Pump Actuation Design',
        'Species Breeding Profile Data Modeling',
        'Live Control Interface & AquaBot Integration',
        'Dual-Mode Local Hardware Sync Flow',
      ],
      corePhilosophy: {
        quote: 'Natural Breeding Through Smart Environmental Precision.',
        statement:
          'প্রকৃতির নিয়মকে প্রযুক্তির মাধ্যমে নিখুঁতভাবে সহায়তা করলেই নিরাপদ খাদ্য ও টেকসই মৎস্যসম্পদ গড়ে তোলা সম্ভব।',
      },
      capabilities: ['এনভায়রনমেন্টাল সেন্সিং', 'স্বয়ংক্রিয় অ্যাকচুয়েশন', 'স্মার্ট অ্যাকুয়াকালচার'],
    },
    {
      id: 'smart-irrigation',
      name: 'SMART IRRIGATION SYSTEM',
      subtitle: 'মাটির আর্দ্রতাভিত্তিক স্বয়ংক্রিয় কৃষি সেচ ব্যবস্থা',
      tagline: 'Automated Watering & Electrical Pump Protection for Smart Farming.',
      category: 'engineering',
      categoryLabel: 'Electrical & Agri-Tech',
      link: '#',
      icon: 'fa-seedling',
      img: '/mockups/smart-irrigation.png',
      overview: [
        'SMART IRRIGATION SYSTEM হলো কৃষিজমির মাটির আর্দ্রতা ও জলাধারের পানির স্তর বিশ্লেষণ করে স্বয়ংক্রিয় সেচ পরিচালনার একটি ইলেকট্রিক্যাল ও অটোমেশন প্রজেক্ট।',
        'অতিরিক্ত পানি ও বিদ্যুৎ অপচয় বন্ধ করার পাশাপাশি পাম্পের ড্রাই-রান এবং ওভারফ্লো থেকে বৈদ্যুতিক মোটরকে সুরক্ষা দেওয়া এর অন্যতম বৈশিষ্ট্য।',
      ],
      purpose:
        'ফসলের জমির মাটির আর্দ্রতা ও জলাধারের পানির স্তর অনুযায়ী স্বয়ংক্রিয় বা রিমোট পাম্প নিয়ন্ত্রণ এবং ওভারফ্লো বা ড্রাই-রান সুরক্ষা ব্যবস্থা।',
      features: [
        {
          title: 'Soil Moisture Threshold Control',
          description: 'মাটি শুষ্ক হলে স্বয়ংক্রিয়ভাবে সেচ পাম্প চালু এবং পর্যাপ্ত আর্দ্রতায় পাম্প বন্ধ।',
        },
        {
          title: 'Auto & Manual Mode Switch',
          description: 'প্রয়োজন অনুযায়ী স্বয়ংক্রিয় সেন্সর মোড অথবা সরাসরি ম্যানুয়াল রিমোট পাম্প নিয়ন্ত্রণ।',
        },
        {
          title: 'Water Tank & Dry-Run Protection',
          description: 'পানির উৎস খালি থাকলে পাম্প বন্ধ রেখে মোটর পুড়ে যাওয়ার ঝুঁকি প্রতিরোধ।',
        },
        {
          title: 'Local Mode Agricultural Control',
          description: 'মাঠে বা দূরবর্তী অঞ্চলে সরাসরি স্থানীয় কন্ট্রোল মোডে নিরবচ্ছিন্ন পরিচালনা।',
        },
      ],
      visionParagraphs: [
        'অপরিকল্পিত সেচ ব্যবস্থায় যেমন বিপুল পরিমাণ ভূগর্ভস্থ পানি অপচয় হয়, তেমনি ভোল্টেজ ও পানি না থাকার কারণে পাম্প মোটর প্রায়ই নষ্ট হয়।',
        'তাই ইলেকট্রিক্যাল প্রোটেকশন এবং সেন্সর অটোমেশনকে একত্রিত করে কৃষকের শ্রম ও খরচ উভয়ই কমানোর উদ্যোগ নেওয়া হয়।',
      ],
      vision:
        'কৃষি খাতে পানির অপচয় ও অযথা বিদ্যুৎ খরচ কমিয়ে সঠিক সময়ে প্রয়োজনীয় সেচ নিশ্চিত করা।',
      operations: [
        { label: 'Lead Engineer', value: 'Rejuyanul Haque Rifat (Team Delta-8)' },
        { label: 'Focus', value: 'ইলেকট্রিক্যাল ইঞ্জিনিয়ারিং ফিল্ড ও এগ্রি-অটোমেশন প্রজেক্ট' },
      ],
      milestones: [
        'ইলেকট্রিক্যাল ইঞ্জিনিয়ারিং প্রজেক্ট হিসেবে সফল ফিল্ড-লেভেল ডেমোনস্ট্রেশন।',
        'অটো-ম্যানুয়াল হাইব্রিড কন্ট্রোল ও মোটর প্রোটেকশন সমন্বয়।',
      ],
      contributions: [
        'Pump Control & Motor Protection Wiring',
        'Moisture Sensor Threshold Logic',
        'Hardware-Interface Synchronization',
        'Dual Connectivity Field Operation Design',
      ],
      corePhilosophy: {
        quote: 'Every Drop & Every Watt Counts in Modern Agriculture.',
        statement:
          'সঠিক সময়ে সঠিক পরিমাণ সেচ নিশ্চিত করে কৃষি উৎপাদন বাড়ানো এবং প্রকৃতি ও বিদ্যুতের সাশ্রয় করাই আমাদের লক্ষ্য।',
      },
      capabilities: ['ময়েশ্চার সেন্সিং', 'স্বয়ংক্রিয় পাম্প ড্রাইভ', 'ইলেকট্রিক্যাল প্রোটেকশন'],
    },
    {
      id: 'smart-traffic-solving',
      name: 'SMART TRAFFIC SOLVING',
      subtitle: '৪-মুখী যানবাহনের ঘনত্বভিত্তিক ডাইনামিক সিগন্যাল মডেল',
      tagline: 'Adaptive Intersection Control & Priority Emergency Override.',
      category: 'engineering',
      categoryLabel: 'Smart City Control',
      link: 'https://smart-traffic-solving.vercel.app',
      icon: 'fa-traffic-light',
      img: '/mockups/smart-traffic.png',
      overview: [
        'SMART TRAFFIC SOLVING হলো শহরের ব্যস্ত চার রাস্তার মোড়ে প্রচলিত স্থির টাইমারের বদলে গাড়ির বাস্তব ঘনত্ব অনুযায়ী সিগন্যাল পরিচালনার একটি স্মার্ট ট্রাফিক কন্ট্রোল মডেল।',
        'East, West, North এবং South—চারটি লেনের রিয়েল-টাইম গাড়ির চাপ বিশ্লেষণ করে এটি স্বয়ংক্রিয়ভাবে সবুজ বাতির সময় নির্ধারণ করে এবং জরুরি মুহূর্তে পুলিশ বা অ্যাম্বুলেন্সের জন্য ম্যানুয়াল ওভাররাইড প্রদান করে।',
      ],
      purpose:
        'চারদিকের সড়কের (East, West, North, South) গাড়ির ঘনত্ব রিয়েল-টাইমে পরিমাপ করে স্বয়ংক্রিয়ভাবে গ্রিন-সিগন্যালের সময় নির্ধারণ এবং প্রয়োজনে ম্যানুয়াল ওভাররাইড সুবিধা।',
      features: [
        {
          title: '4-Way Real-Time Density Sensing',
          description: 'চারটি লেনের গাড়ির সারির ঘনত্ব তাৎক্ষণিক শনাক্ত করে সিগন্যাল প্রাধান্য নির্ধারণ।',
        },
        {
          title: 'Dynamic Green Time Allocation',
          description: 'যে রাস্তায় গাড়ি বেশি সেখানে বেশি সময় এবং ফাঁকা রাস্তা দ্রুত অতিক্রম করার বুদ্ধিমত্তা।',
        },
        {
          title: 'Emergency Priority Override',
          description: 'অ্যাম্বুলেন্স বা ফায়ার সার্ভিসের গাড়ি এলে তাৎক্ষণিকভাবে নির্দিষ্ট লেন মুক্ত করার ব্যবস্থা।',
        },
        {
          title: 'Police Manual Control & Offline Safety',
          description: 'বিশেষ পরিস্থিতিতে ট্রাফিক নিয়ন্ত্রকের ম্যানুয়াল কন্ট্রোল ও নিরাপদ ফলব্যাক মোড।',
        },
      ],
      visionParagraphs: [
        'একটি খালি রাস্তায় সবুজ বাতি জ্বলে থাকা আর অন্য পাশে শত শত গাড়ি আটকে থাকা—প্রচলিত ফিক্সড-টাইমার সিগন্যালের বড় সমস্যা। এতে মূল্যবান সময় ও জ্বালানি নষ্ট হয়।',
        'রাস্তার বাস্তব অবস্থাকে সেন্সরের মাধ্যমে বুঝে বুদ্ধিমান ট্রাফিক নিয়ন্ত্রণ মডেল তৈরি করাই ছিল এই প্রজেক্টের মূল চালিকাশক্তি।',
      ],
      vision:
        'নির্দিষ্ট টাইমারের পরিবর্তে রাস্তার বাস্তব গাড়ির চাপ অনুযায়ী সিগন্যাল পরিচালনা করে অযথা জ্যাম ও জ্বালানি অপচয় কমানো।',
      operations: [
        { label: 'Concept & Control Developer', value: 'Rejuyanul Haque Rifat' },
        { label: 'Architecture', value: 'Hardware Road-Density Model + Live Traffic Control Interface' },
      ],
      milestones: [
        '৪-মুখী ডাইনামিক ট্রাফিক মডেল নির্মাণ ও রিয়েল-টাইম ড্যাশবোর্ড প্রদর্শনী।',
        'ইমারজেন্সি ওভাররাইড ও পুলিশ ম্যানুয়াল কন্ট্রোল মোড সফলভাবে কার্যকর।',
      ],
      contributions: [
        '4-Lane Adaptive Timing Algorithm',
        'Intersection Model Hardware Fabrication',
        'Emergency Vehicle Priority Override Flow',
        'Live Control Console Design',
      ],
      corePhilosophy: {
        quote: 'Roads Should Flow With Reality, Not Rigid Clocks.',
        statement:
          'বাস্তব ডেটানির্ভর ট্রাফিক নিয়ন্ত্রণ শহরের মানুষের যাতায়াতকে আরও দ্রুত, শান্ত ও জ্বালানি-সাশ্রয়ী করে তুলতে পারে।',
      },
      capabilities: ['ডেনসিটি সেন্সিং', 'অ্যাডাপ্টিভ সিগন্যাল লজিক', 'লাইভ কন্ট্রোল ড্যাশবোর্ড'],
    },
    {
      id: 'smart-rail-passenger',
      name: 'SMART RAIL PASSENGER',
      subtitle: 'ডিজিটাল রেল টিকিটিং, স্মার্ট কার্ড ও স্টেশন গেট কন্ট্রোল',
      tagline: 'Unified Passenger, Counter & TTE Verification Ecosystem.',
      category: 'engineering',
      categoryLabel: 'Smart Transit System',
      link: '#',
      icon: 'fa-train',
      img: '/mockups/smart-rail.png',
      overview: [
        'SMART RAIL PASSENGER হলো রেলওয়ে যাত্রীসেবা, স্টেশন কাউন্টার এবং টিটিই (TTE) টিকিট যাচাইকরণ প্রক্রিয়াকে ডিজিটাল স্মার্ট কার্ড ও স্বয়ংক্রিয় গেট সিস্টেমের সাথে সমন্বয় করার একটি পূর্ণাঙ্গ প্রোটোটাইপ।',
        'যাত্রীদের লাইনে দাঁড়ানোর ভোগান্তি কমিয়ে স্মার্ট কার্ড ট্যাপের মাধ্যমে দ্রুত টিকিট সংগ্রহ, ট্রেন ভ্রমণ এবং গেট অ্যাক্সেস নিয়ন্ত্রণ করা এর মূল কাজ।',
      ],
      purpose:
        'যাত্রীদের ডিজিটাল টিকিট বুকিং, স্মার্ট কার্ড ট্যাপ, কাউন্টার ও টিটিই (TTE) যাচাইকরণ এবং কার্ড ভেরিফিকেশনের মাধ্যমে স্বয়ংক্রিয় স্টেশন গেট নিয়ন্ত্রণ ব্যবস্থা।',
      features: [
        {
          title: 'Passenger App & Smart Card Sync',
          description: 'যাত্রীর ডিজিটাল অ্যাকাউন্টে টিকিট বুকিং, কার্ড ব্যালেন্স দেখা এবং ডিজিটাল পাস ব্যবহার।',
        },
        {
          title: 'Counter Ticketing Module',
          description: 'স্টেশন কাউন্টার থেকে দ্রুত টিকিট ইস্যু, যাত্রী তালিকা ও বিক্রয়ের হিসাব ব্যবস্থাপনা।',
        },
        {
          title: 'TTE On-Train Verification',
          description: 'ভ্রাম্যমাণ টিকিট পরীক্ষকের (TTE) জন্য তাৎক্ষণিক বৈধ বা অবৈধ টিকিট যাচাই প্যানেল।',
        },
        {
          title: 'Automated Station Gate Control',
          description: 'বৈধ কার্ড বা টিকিট ট্যাপ করলেই স্টেশনের গেট খোলার হার্ডওয়্যার ইন্টিগ্রেশন।',
        },
        {
          title: 'Offline Data Resilience',
          description: 'নেটওয়ার্ক অস্থির থাকলেও কাউন্টার ও গেট ভেরিফিকেশন চালিয়ে যাওয়ার ক্ষমতা।',
        },
      ],
      visionParagraphs: [
        'রেলস্টেশনে টিকিট কাটা, লাইন পেরোনো এবং ট্রেনের ভেতরে টিকিট চেকিং—এই পুরো প্রক্রিয়াটি এখনো কাগজ ও সময়সাপেক্ষ ব্যবস্থার ওপর নির্ভরশীল।',
        'যাত্রী, কাউন্টার ও টিটিই-কে একই ইকোসিস্টেমে সংযুক্ত করে আধুনিক মেট্রো-সমতুল্য অভিজ্ঞতা তৈরির লক্ষ্যেই এই সিস্টেম।',
      ],
      vision:
        'রেলস্টেশনের টিকিট ও প্রবেশ ব্যবস্থাকে ক্যাশলেস, দ্রুত এবং জালিয়াতিমুক্ত স্মার্ট পরিবহন অভিজ্ঞতায় রূপান্তর করা।',
      operations: [
        { label: 'System Architect', value: 'Rejuyanul Haque Rifat' },
        { label: 'Modules', value: 'Passenger Portal, Station Counter, TTE Verifier & Hardware Gate' },
      ],
      milestones: [
        'একই সিস্টেমে প্যাসেঞ্জার, কাউন্টার, টিটিই এবং গেট হার্ডওয়্যারের সফল সমন্বয়।',
        'স্মার্ট কার্ড যাচাই ও স্বয়ংক্রিয় গেট অ্যাকচুয়েশন প্রোটোটাইপ সম্পন্ন।',
      ],
      contributions: [
        'Multi-Role Transit Architecture (Passenger, Counter, TTE)',
        'Smart Card Tap & Station Gate Hardware Control',
        'Ticketing & Validation Rules Design',
        'Offline Queue & Sync Handling',
      ],
      corePhilosophy: {
        quote: 'Seamless Journeys Begin With Smart Access.',
        statement:
          'ক্যাশলেস, স্বচ্ছ এবং ঝামেলামুক্ত রেল যোগাযোগ ব্যবস্থা গড়ে তুলতে সমন্বিত ডিজিটাল ইকোসিস্টেমই ভবিষ্যৎ।',
      },
      capabilities: ['অটোমেটেড গেট কন্ট্রোল', 'স্মার্ট কার্ড ভেরিফিকেশন', 'প্যাসেঞ্জার ও কাউন্টার সিস্টেম'],
    },
    {
      id: 'rescue-robot',
      name: 'RESCUE ROBOT',
      subtitle: 'দুর্যোগ ও ঝুঁকিপূর্ণ পরিবেশে উদ্ধার সহায়ক রোবোটিক সিস্টেম',
      tagline: 'Engineered Hardware Built to Enter Where Humans Cannot.',
      category: 'engineering',
      categoryLabel: 'Robotics & Hardware',
      link: '#',
      icon: 'fa-robot',
      img: '/mockups/rescue-robot.png',
      overview: [
        'RESCUE ROBOT হলো অগ্নিকাণ্ড, ধসে পড়া ভবন বা দুর্গম ও ঝুঁকিপূর্ণ পরিবেশে উদ্ধার অভিযানের পূর্বে পরিস্থিতি পর্যবেক্ষণ ও প্রাথমিক সহায়তা প্রদানের জন্য নির্মিত একটি হার্ডওয়্যার প্রোটোটাইপ।',
        'উচ্চ-টর্ক চ্যাসিস, দূরবর্তী নিয়ন্ত্রণ এবং শক্তিশালী মেকানিক্যাল ফ্যাব্রিকেশনের সমন্বয়ে এটি কঠিন রাস্তাতেও স্থিতিশীলভাবে চলাচল করতে সক্ষম।',
      ],
      purpose:
        'ঝুঁকিপূর্ণ বা দুর্গম স্থানে প্রবেশ করে দূরবর্তী নিয়ন্ত্রণের মাধ্যমে প্রাথমিক পর্যবেক্ষণ, বাধা শনাক্তকরণ ও উদ্ধার কাজে সহায়তাকারী রোবোটিক প্রোটোটাইপ।',
      features: [
        {
          title: 'High-Torque All-Terrain Drive',
          description: 'অমসৃণ, ভাঙাচোরা ও বাধাযুক্ত রাস্তায় চলাচলের উপযোগী শক্তিশালী মোটর ও গিয়ার ড্রাইভ।',
        },
        {
          title: 'Custom Welded Chassis Fabrication',
          description: 'ওয়েল্ডিং ও মেটাল ফ্যাব্রিকেশনে তৈরি মজবুত ও আঘাত-সহনশীল রোবট কাঠামো।',
        },
        {
          title: 'Remote Operation & Obstacle Sensing',
          description: 'নিরাপদ দূরত্ব থেকে রোবট পরিচালনা ও সামনের বাধা শনাক্তকরণের ব্যবস্থা।',
        },
        {
          title: 'Heavy Power Distribution Design',
          description: 'দীর্ঘ সময় পরিচালনার জন্য নির্ভরযোগ্য ব্যাটারি ও হাই-কারেন্ট পাওয়ার ডিস্ট্রিবিউশন।',
        },
      ],
      visionParagraphs: [
        'দুর্যোগের সময় উদ্ধারকর্মীরা অনেক সময় অজানা বিপদের মধ্যে সরাসরি প্রবেশ করতে বাধ্য হন, যা মারাত্মক প্রাণহানির ঝুঁকি তৈরি করে।',
        'প্রথমে একটি রোবট পাঠিয়ে ভেতরের অবস্থা যাচাই করা গেলে উদ্ধারকারীরা অনেক বেশি নিরাপদ ও প্রস্তুত থাকতে পারেন।',
      ],
      vision:
        'দুর্ঘটনা বা দুর্যোগের সময় মানুষের প্রাণহানির ঝুঁকি কমিয়ে হার্ডওয়্যার ও রোবোটিক্সের কার্যকর ব্যবহার নিশ্চিত করা।',
      operations: [
        { label: 'Builder & Fabricator', value: 'Rejuyanul Haque Rifat (RoboForce R&D)' },
        { label: 'Engineering Focus', value: 'Mechanical Chassis, Power Drive & Rescue Actuation' },
      ],
      milestones: [
        'নিজস্ব ওয়ার্কশপে সম্পূর্ণ কাস্টম ফ্যাব্রিকেটেড রেসকিউ রোবট নির্মাণ।',
        'প্রযুক্তি মেলা ও রোবোটিক্স প্রতিযোগিতায় প্রদর্শনী ও প্রশংসা অর্জন।',
      ],
      contributions: [
        'Chassis Design, Cutting & Welding Fabrication',
        'High-Current Motor Driver & Battery Engineering',
        'Remote Control Communication Integration',
        'Field Terrain Testing & Troubleshooting',
      ],
      corePhilosophy: {
        quote: 'Robots Must Stand in Danger So Humans Stay Safe.',
        statement:
          'মানুষের জীবন রক্ষায় প্রকৌশল ও রোবোটিক্সের সম্মিলিত ব্যবহারই সবচেয়ে অর্থবহ উদ্ভাবন।',
      },
      capabilities: ['উচ্চ-টর্ক মোটর ড্রাইভ', 'মেকানিক্যাল ফ্যাব্রিকেশন', 'রিমোট কন্ট্রোল ও সেন্সিং'],
    },
    {
      id: 'smart-home-security',
      name: 'SMART HOME SECURITY',
      subtitle: 'স্বয়ংক্রিয় নিরাপত্তা পর্যবেক্ষণ ও অনুপ্রবেশ সতর্কতা সিস্টেম',
      tagline: 'Reliable Electronic Access Control & Instant Perimeter Alerts.',
      category: 'engineering',
      categoryLabel: 'Security Automation',
      link: '#',
      icon: 'fa-shield-alt',
      img: '/mockups/smart-home-security.png',
      overview: [
        'SMART HOME SECURITY হলো বাসাবাড়ি, ল্যাব কিংবা কর্মশালার প্রবেশপথ সুরক্ষিত রাখা এবং অননুমোদিত অনুপ্রবেশ তাৎক্ষণিক শনাক্ত করার একটি সাশ্রয়ী ইলেকট্রনিক সিস্টেম।',
        'অ্যাক্সেস কন্ট্রোল, সেন্সর মনিটরিং এবং তাৎক্ষণিক অ্যালার্ম বা অ্যালার্ট ব্যবস্থা একসাথে কাজ করে নিরবচ্ছিন্ন নিরাপত্তা নিশ্চিত করে।',
      ],
      purpose:
        'বাসাবাড়ি ও কর্মশালার প্রবেশপথ সুরক্ষা, অনুপ্রবেশ শনাক্তকরণ, স্বয়ংক্রিয় লক নিয়ন্ত্রণ ও তাৎক্ষণিক জরুরি সতর্কতা প্রদানের সমন্বিত নিরাপত্তা ব্যবস্থা।',
      features: [
        {
          title: 'Perimeter Intrusion Detection',
          description: 'প্রবেশপথ বা সংরক্ষিত জোনে অননুমোদিত প্রবেশ তাৎক্ষণিকভাবে শনাক্ত করা।',
        },
        {
          title: 'Automated Access & Lock Control',
          description: 'বৈধ অনুমোদন যাচাইয়ের ভিত্তিতে দরজা বা গেটের লক স্বয়ংক্রিয়ভাবে খোলা ও বন্ধ।',
        },
        {
          title: 'Instant Siren & Digital Alert',
          description: 'সন্দেহজনক কার্যকলাপ ঘটলে তাৎক্ষণিক শব্দ সতর্কতা ও ব্যবহারকারীর কাছে নোটিফিকেশন।',
        },
        {
          title: 'Backup Fault Resilience',
          description: 'বিদ্যুৎ বা নেটওয়ার্ক সমস্যায় নিরাপত্তা লজিক অকার্যকর না হয়ে ব্যাকআপ ব্যবস্থায় কাজ করা।',
        },
      ],
      visionParagraphs: [
        'উন্নত নিরাপত্তা ব্যবস্থা সাধারণত বেশ ব্যয়বহুল হওয়ায় সাধারণ পরিবার ও ছোট কর্মশালার নাগালের বাইরে থাকে।',
        'তাই সহজলভ্য ইলেকট্রনিক কম্পোনেন্ট ও বুদ্ধিমান কন্ট্রোল ডিজাইনের মাধ্যমে কার্যকর নিরাপত্তা সবার জন্য সহজলভ্য করাই ছিল লক্ষ্য।',
      ],
      vision:
        'সাশ্রয়ী ও নির্ভরযোগ্য ইলেকট্রনিক প্রোটেকশনের মাধ্যমে দৈনন্দিন নিরাপত্তা ব্যবস্থাকে স্বয়ংক্রিয় ও সহজলভ্য করা।',
      operations: [
        { label: 'Designer & Builder', value: 'Rejuyanul Haque Rifat' },
        { label: 'Focus', value: 'Residential & Workshop Security Engineering' },
      ],
      milestones: [
        'ওয়ার্কশপ ও আবাসিক নিরাপত্তার জন্য কার্যকর ইলেকট্রনিক সিকিউরিটি প্রোটোটাইপ তৈরি।',
        'স্বল্প খরচে উচ্চ-নির্ভরযোগ্যতা ও তাৎক্ষণিক অ্যালার্ট রেসপন্স যাচাই।',
      ],
      contributions: [
        'Electronic Access & Locking Circuit Design',
        'Perimeter Sensor Calibration & Filtering',
        'Fault-Tolerant Alert & Power Design',
        'Compact Hardware Enclosure Prototyping',
      ],
      corePhilosophy: {
        quote: 'Everyday Peace of Mind Through Reliable Protection.',
        statement:
          'নিরাপত্তা কোনো বিলাসিতা নয়; সাশ্রয়ী ও নির্ভুল প্রযুক্তির মাধ্যমে প্রতিটি ঘর ও কর্মশালা সুরক্ষিত রাখা সম্ভব।',
      },
      capabilities: ['পেরিমিটার সেন্সিং', 'অটোমেটেড অ্যাক্সেস কন্ট্রোল', 'ফল্ট ও অ্যালার্ট সিস্টেম'],
    },
    {
      id: 'north-hostel',
      name: 'NORTH HOSTEL & UNITY FLOOR',
      subtitle: 'ছাত্রাবাসের মিল-বাজার ব্যবস্থাপনা ও আবাসিক কমিউনিটি',
      tagline: 'Paperless Meal Accounting & Connected Hostel Life.',
      category: 'community',
      categoryLabel: 'Campus & Hostel',
      link: 'https://north-hostel-m-m.web.app',
      icon: 'fa-building',
      img: '/mockups/north-hostel.png',
      overview: [
        'বগুড়া পলিটেকনিক ইনস্টিটিউটের উত্তর প্রান্তিক ছাত্রাবাসের প্রতিদিনের মিল হিসাব, বাজার খরচ এবং ৩য় তলা পূর্ব ব্লকের (Unity Floor) আবাসিক জীবনের ডিজিটাল ব্যবস্থাপনা সিস্টেম।',
        'হাতে লেখা খাতার ঝামেলা ও মাস শেষে মিল-খরচের ভুল এড়িয়ে প্রতিটি শিক্ষার্থীর জন্য স্বচ্ছ ও সহজ হিসাব নিশ্চিত করতেই এটি তৈরি করা হয়েছে।',
      ],
      purpose:
        'বগুড়া পলিটেকনিকের উত্তর প্রান্তিক ছাত্রাবাসের দৈনিক মিল, বাজার খরচ, মাসিক অডিট ও নোটিশ বোর্ড পরিচালনা এবং ৩য় তলা পূর্ব ব্লকের (Unity Floor) আবাসিক সদস্যদের স্মৃতি ও ইভেন্ট সংরক্ষণ।',
      features: [
        {
          title: 'Daily Meal & Bazar Tracking',
          description: 'প্রতিদিনের সকাল-দুপুর-রাতের মিল হিসাব এবং দৈনন্দিন বাজার খরচের নির্ভুল রেকর্ড।',
        },
        {
          title: 'Automated Monthly Audit',
          description: 'মাস শেষে মিল রেট, জমা টাকা এবং বকেয়া বা পাওনার স্বয়ংক্রিয় হিসাব।',
        },
        {
          title: 'Room & Border Directory',
          description: 'রুম নম্বর, আবাসিক শিক্ষার্থীদের প্রোফাইল ও ডিজিটাল হোস্টেল আইডি কার্ড।',
        },
        {
          title: 'Digital Notice & Announcements',
          description: 'ছাত্রাবাসের জরুরি নোটিশ, নিয়মাবলি ও সিদ্ধান্ত সবার কাছে দ্রুত পৌঁছে দেওয়া।',
        },
        {
          title: 'Unity Floor Community Archive',
          description: '৩য় তলা পূর্ব ব্লকের ইভেন্ট, ছবি, বন্ধুত্ব ও আবাসিক স্মৃতিগুলোর স্থায়ী সংগ্রহশালা।',
        },
      ],
      visionParagraphs: [
        'ছাত্রাবাসে মিল ও বাজারের হিসাব নিয়ে প্রতি মাসে ভুল বোঝাবুঝি ও অতিরিক্ত পরিশ্রম শিক্ষার্থীদের স্বাভাবিক পড়াশোনায় ব্যাঘাত ঘটায়।',
        'এই ডিজিটাল প্ল্যাটফর্মের মাধ্যমে যে কেউ যেকোনো সময় নিজের মিল ও জমার অবস্থা স্বচ্ছভাবে দেখতে পারে এবং ফ্লোরের সবাই এক বন্ধনে যুক্ত থাকে।',
      ],
      vision:
        'ছাত্রাবাস জীবনের প্রতিদিনের মিল ও আর্থিক হিসাবকে কাগজবিহীন, ভুলমুক্ত এবং প্রতিটি আবাসিকের জন্য সম্পূর্ণ স্বচ্ছ ও সহজলভ্য করা।',
      operations: [
        { label: 'Concept & Developer', value: 'Rejuyanul Haque Rifat' },
        { label: 'Location', value: 'উত্তর প্রান্তিক ছাত্রাবাস ও Unity Floor (৩য় তলা পূর্ব ব্লক), BPI' },
        { label: 'Management Modules', value: 'Admin, Room, Border & Submission Control' },
      ],
      milestones: [
        'পুরো ছাত্রাবাসের দৈনন্দিন মিল ও বাজার হিসাব কাগজবিহীন ব্যবস্থায় রূপান্তর।',
        'Unity Floor-এর আবাসিক শিক্ষার্থীদের ডিজিটাল প্রোফাইল ও স্মৃতি আর্কাইভ চালু।',
        'ছাত্রাবাসে শতভাগ স্বচ্ছ মাসিক হিসাব ও দ্রুত নোটিশ আদান-প্রদান নিশ্চিতকরণ।',
      ],
      contributions: [
        'Meal & Ledger Automation Logic Design',
        'Hostel Admin & Resident Role Management',
        'Digital ID Card & Border Profile Flow',
        'Mobile-Friendly Daily Entry Experience',
        'Community Gallery & Notice System Design',
      ],
      corePhilosophy: {
        quote: 'Transparency Builds Trust in Every Shared Roof.',
        statement:
          'স্বচ্ছ হিসাব ও সৌহার্দ্যপূর্ণ ডিজিটাল সংযোগ ছাত্রাবাস জীবনকে আরও সুন্দর, শান্ত ও সুশৃঙ্খল করে তোলে।',
      },
      capabilities: ['অর্থ ও মিল অটোমেশন', 'কমিউনিটি আর্কাইভ', 'স্বচ্ছ রিপোর্টিং'],
    },
    {
      id: 'khetlal-sports',
      name: 'KHETLAL SPORTS UNIVERSE',
      subtitle: 'উপজেলার ক্রীড়া প্রতিযোগিতা, অ্যাথলেট ও ফিটনেস প্ল্যাটফর্ম',
      tagline: 'Uniting Local Athletes, Events & Fitness Culture Under One Platform.',
      category: 'community',
      categoryLabel: 'Sports Ecosystem',
      link: 'https://khetlal-sports-universe.web.app',
      icon: 'fa-trophy',
      img: '/mockups/khetlal-sports.png',
      overview: [
        'KHETLAL SPORTS UNIVERSE ক্ষেতলাল উপজেলার বিভিন্ন ক্রীড়া ইভেন্ট, খেলোয়াড় এবং ফিটনেস কার্যক্রমকে একীভূত করার একটি পূর্ণাঙ্গ ডিজিটাল স্পোর্টস প্ল্যাটফর্ম।',
        'ক্রিকেট, ফুটসাল, ম্যারাথন, দাবা ও ই-স্পোর্টসসহ বহুমুখী টুর্নামেন্ট পরিচালনা এবং তরুণ খেলোয়াড়দের ডিজিটাল পরিচিতি গড়ে তুলতে এটি কাজ করে।',
      ],
      purpose:
        'ক্ষেতলাল উপজেলার ক্রিকেট, ফুটসাল, ম্যারাথন, দাবা, ই-স্পোর্টস এবং ফিটনেস উইংস কার্যক্রম একত্রিত করে খেলোয়াড় নিবন্ধন, ইভেন্ট ম্যানেজমেন্ট ও ডিজিটাল অ্যাথলেট প্রোফাইল প্রদান।',
      features: [
        {
          title: 'Multi-Sport Categories',
          description: 'ক্রিকেট, ফুটসাল, ম্যারাথন, দাবা, ই-স্পোর্টসসহ বিভিন্ন খেলার আলাদা বিভাগ ও সিজন নিয়ন্ত্রণ।',
        },
        {
          title: 'Digital Athlete Registration & Profile',
          description: 'খেলোয়াড়দের অনলাইন নিবন্ধন, ব্যক্তিগত রেকর্ড, পরিসংখ্যান ও অ্যাথলেট প্রোফাইল।',
        },
        {
          title: 'Fitness Wings & Community Engagement',
          description: 'নিয়মিত শরীরচর্চা ও ফিটনেস চ্যালেঞ্জে তরুণদের উদ্বুদ্ধ করার মডিউল।',
        },
        {
          title: 'Event Entry & Payment Verification',
          description: 'ইভেন্ট নিবন্ধন ফি সংগ্রহ, যাচাইকরণ ও স্বচ্ছ লেনদেন হাব।',
        },
        {
          title: 'Analytics & Organizer Dashboard',
          description: 'অংশগ্রহণকারীর সংখ্যা, ক্যাটাগরি পরিসংখ্যান ও ইভেন্ট নিয়ন্ত্রণের কেন্দ্রীয় ড্যাশবোর্ড।',
        },
      ],
      visionParagraphs: [
        'উপজেলা ও তৃণমূল পর্যায়ে বহু প্রতিভাবান খেলোয়াড় থাকলেও সুসংগঠিত ইভেন্ট এবং রেকর্ড সংরক্ষণের অভাবে তাদের পরিচিতি সীমাবদ্ধ থেকে যায়।',
        'তাই সব খেলাধুলা ও ফিটনেস উদ্যোগকে একটি আধুনিক ডিজিটাল কাঠামোয় নিয়ে আসার পরিকল্পনা বাস্তবায়ন করা হয়।',
      ],
      vision:
        'তৃণমূল পর্যায়ের তরুণ ক্রীড়াবিদদের প্রতিভা বিকাশ, নিয়মিত ফিটনেস চর্চা ও স্বচ্ছ ক্রীড়া আয়োজনের একটি স্থায়ী ডিজিটাল মঞ্চ তৈরি করা।',
      operations: [
        { label: 'Architect & Developer', value: 'Rejuyanul Haque Rifat' },
        { label: 'Scope', value: 'ক্ষেতলাল উপজেলা ক্রীড়া অঙ্গন ও ফিটনেস কমিউনিটি' },
        { label: 'Administration', value: 'Sports Category, Registration & Analytics Management' },
      ],
      milestones: [
        'উপজেলার বহুমুখী ক্রীড়া ও ফিটনেস ইভেন্টের জন্য প্রথম সমন্বিত ডিজিটাল মঞ্চ।',
        'অনুষ্ঠানিক উদ্বোধন ও শত শত স্থানীয় অ্যাথলেটের ডিজিটাল অন্তর্ভুক্তি।',
      ],
      contributions: [
        'Sports Ecosystem Planning & Architecture',
        'Multi-Category Tournament Portal Design',
        'Athlete Profile & Registration Workflow',
        'Payment Hub & Admin Analytics Setup',
        'Inauguration Event Branding & Digital Launch',
      ],
      corePhilosophy: {
        quote: 'Empowering Grassroots Talent Through Structured Sport.',
        statement:
          'সুসংগঠিত ডিজিটাল ব্যবস্থাপনা তৃণমূল ক্রীড়াঙ্গনকে আরও স্বচ্ছ, প্রতিযোগিতামূলক ও প্রাণবন্ত করে তোলে।',
      },
      capabilities: ['ইভেন্ট ও লিগ ব্যবস্থাপনা', 'ডিজিটাল অ্যাথলেট প্রোফাইল', 'ফিটনেস ও কমিউনিটি'],
    },
    {
      id: 'bpf-tournament',
      name: 'BPF TOURNAMENT ZONE',
      subtitle: 'ক্রিকেট টুর্নামেন্ট, টিম ড্র ও লাইভ স্কোরিং সিস্টেম',
      tagline: 'Pro-Grade Live Scoring & Management for Local Cricket.',
      category: 'community',
      categoryLabel: 'Live Sports Control',
      link: 'https://bpf-tournament-zone.web.app',
      icon: 'fa-baseball-ball',
      img: '/mockups/bpf-tournament.png',
      overview: [
        'BPF TOURNAMENT ZONE হলো স্থানীয় ক্রিকেট টুর্নামেন্টগুলোর নিবন্ধন, দল বণ্টন, ম্যাচ ফিক্সচার এবং রিয়েল-টাইম লাইভ স্কোরিং পরিচালনার জন্য তৈরি একটি ডেডিকেটেড স্পোর্টস সিস্টেম।',
        'মাঠের প্রতিটি বল, রান, উইকেট এবং পয়েন্ট টেবিল যেন দর্শক ও খেলোয়াড়রা তাৎক্ষণিক দেখতে পায়—তার সম্পূর্ণ ডিজিটাল ব্যবস্থা এতে রয়েছে।',
      ],
      purpose:
        'স্থানীয় ক্রিকেট টুর্নামেন্টের জন্য প্লেয়ার রেজিস্ট্রেশন, টিম গঠন, ফিক্সচার, পয়েন্ট টেবিল ও তাৎক্ষণিক লাইভ স্কোরবোর্ড পরিচালনার পূর্ণাঙ্গ ব্যবস্থাপনা।',
      features: [
        {
          title: 'Player Registration & Entry',
          description: 'খেলোয়াড়দের ভূমিকা (ব্যাটসম্যান, বোলার, অলরাউন্ডার) অনুযায়ী অনলাইন নিবন্ধন ও যাচাই।',
        },
        {
          title: 'Team Draw & Squad Builder',
          description: 'নিরপেক্ষ টিম ড্র, দল বিভাজন ও ক্যাপ্টেন/স্কোয়াড তালিকা প্রকাশ।',
        },
        {
          title: 'Real-Time Live Scoreboard',
          description: 'ম্যাচ চলাকালীন প্রতিটি বল, ওভার, রান রেট ও উইকেটের লাইভ আপডেট।',
        },
        {
          title: 'Automated Fixture & Point Table',
          description: 'ম্যাচের সময়সূচি, জয়-পরাজয়, রান রেট (NRR) ও পয়েন্ট টেবিল।',
        },
        {
          title: 'Fee Tracking & Admin Analytics',
          description: 'নিবন্ধন ফি যাচাইকরণ এবং টুর্নামেন্টের সামগ্রিক পরিসংখ্যান পর্যবেক্ষণ।',
        },
      ],
      visionParagraphs: [
        'স্থানীয় টুর্নামেন্টগুলোতে খাতা-কলমে স্কোর রাখা এবং পয়েন্ট টেবিল হিসাব করতে প্রায়ই জটিলতা ও বিতর্ক সৃষ্টি হয়। দর্শকরাও দূর থেকে ম্যাচের অবস্থা জানতে পারেন না।',
        'সেই সমস্যা দূর করতেই একটি সহজ মোবাইল স্কোর কন্ট্রোল ও পাবলিক লাইভ স্কোরবোর্ড তৈরি করা হয়েছে।',
      ],
      vision:
        'তৃণমূল ক্রিকেট টুর্নামেন্টগুলোকে পেশাদার কাঠামো, স্বচ্ছ পরিসংখ্যান ও দর্শকদের জন্য লাইভ ম্যাচ অভিজ্ঞতায় উন্নীত করা।',
      operations: [
        { label: 'Creator & System Developer', value: 'Rejuyanul Haque Rifat' },
        { label: 'Match Operations', value: 'Scorer Admin, Fixture Panel & Payment Verification' },
      ],
      milestones: [
        'স্থানীয় ক্রিকেট লিগে কাগজবিহীন লাইভ স্কোরিং ও ডিজিটাল ফিক্সচার চালু।',
        'খেলোয়াড়, দল ও দর্শকদের জন্য তাৎক্ষণিক ম্যাচ আপডেট নিশ্চিতকরণ।',
      ],
      contributions: [
        'Live Scoring Logic & State Flow',
        'Tournament Registration & Draw System',
        'Public Scoreboard & Fixture Interface',
        'Organizer Admin Dashboard & Analytics',
      ],
      corePhilosophy: {
        quote: 'Every Local Match Deserves Real-Time Precision.',
        statement:
          'নির্ভুল স্কোরিং ও স্বচ্ছ পরিসংখ্যান প্রতিটি আঞ্চলিক টুর্নামেন্টের মান ও আনন্দ বহুগুণ বাড়িয়ে দেয়।',
      },
      capabilities: ['লাইভ স্কোরিং লজিক', 'প্লেয়ার ও টিম ম্যানেজমেন্ট', 'টুর্নামেন্ট অপারেশনস'],
    },
  ] satisfies PortfolioProject[],
  achievements: [
    {
      title: '১০,০০০+ সক্রিয় ইউজার বেস পরিচালনা',
      badge: 'রিয়েল-ওয়ার্ল্ড স্কেল ও ইমপ্যাক্ট',
      description:
        'নাগরিক সেবা, রক্তদান, ক্যাম্পাস, ক্রীড়া ও স্মার্ট অটোমেশন প্ল্যাটফর্ম মিলিয়ে ১০,০০০+ সক্রিয় ব্যবহারকারীর নির্ভরযোগ্য সেবা ও সিস্টেম মেইনটেন্যান্স।',
      icon: 'fa-chart-line',
      accentClass: 'text-circuit',
      borderClass: 'border-circuit/30',
    },
    {
      title: 'BPI RCY Blood Finder উদ্বোধন ও প্লে-স্টোর রিলিজ',
      badge: 'প্রাতিষ্ঠানিক ও মানবিক স্বীকৃতি',
      description:
        'বগুড়া সরকারি পলিটেকনিক ইনস্টিটিউটের অধ্যক্ষ কর্তৃক আনুষ্ঠানিকভাবে উদ্বোধিত, BPI যুব রেড ক্রিসেন্ট রেসপন্স টিম কর্তৃক পরিচালিত ও Android প্যাকেজ হিসেবে প্রকাশিত।',
      icon: 'fa-heartbeat',
      accentClass: 'text-red-500',
      borderClass: 'border-red-500/30',
    },
    {
      title: 'RoboForce Innovation Hub নেতৃত্ব',
      badge: 'প্রতিষ্ঠাতা ও নির্বাহী পরিচালক',
      description:
        'বগুড়া ও জয়পুরহাটে ১২০+ সদস্যের রোবোটিক্স, মেকাট্রনিক্স ও প্রকৌশল কমিউনিটি পরিচালনা; ৪৫+ প্রজেক্ট, ২৫+ কর্মশালা ও ১৫+ পুরস্কার অর্জনে মেন্টরিং।',
      icon: 'fa-users',
      accentClass: 'text-neon',
      borderClass: 'border-neon/30',
    },
    {
      title: 'ইলেকট্রিক্যাল, ইলেকট্রনিক্স ও রোবোটিক্স অর্জন',
      badge: 'ইঞ্জিনিয়ারিং ও প্রতিযোগিতা',
      description:
        'স্মার্ট এনার্জি মিটারিং, পাওয়ার ইলেকট্রনিক্স কন্ট্রোল, উদ্ধার রোবট, ইন্ডাস্ট্রিয়াল ওয়্যারিং-ফ্যাব্রিকেশন এবং জাতীয় ও আন্তর্জাতিক টেক ইভেন্টে অংশগ্রহণ।',
      icon: 'fa-bolt',
      accentClass: 'text-energy',
      borderClass: 'border-energy/30',
    },
  ] satisfies PortfolioAchievement[],
};

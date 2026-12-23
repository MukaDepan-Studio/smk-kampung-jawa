import type { PortalLink } from '@/lib/types';

/**
 * Seed data for the redirect cards.
 * `url: '#'` renders as "Akan dikemas kini" — the admin replaces it from /admin/pautan.
 */
export const PORTAL_LINKS: PortalLink[] = [
  {
    id: 'kurikulum',
    title: 'Kurikulum',
    description: 'Perancangan, pentaksiran dan hal ehwal akademik.',
    url: 'https://sites.google.com/moe-dl.edu.my/site-kurikulum-smk-kg-jawa/home',
    imageKey: '/media/school-front.jpg',
    imagePosition: '50% 45%',
    category: 'kurikulum',
    sort: 1,
    visible: true,
  },
  {
    id: 'hem',
    title: 'Hal Ehwal Murid',
    description: 'Kebajikan, disiplin dan pembangunan murid.',
    url: 'https://sites.google.com/moe-dl.edu.my/sitehemsmkkampungjawa/home?authuser=0',
    imageKey: '/media/crop-flags.jpg',
    imagePosition: '50% 50%',
    category: 'hem',
    sort: 2,
    visible: true,
  },
  {
    id: 'kokurikulum',
    title: 'Kokurikulum',
    description: 'Badan beruniform, kelab, persatuan dan sukan.',
    url: 'https://sites.google.com/moe-dl.edu.my/site-kokurikulum-smk-kampung-j/home',
    imageKey: '/media/crop-wing.jpg',
    imagePosition: '50% 50%',
    category: 'kokurikulum',
    sort: 3,
    visible: true,
  },
  {
    id: 'sks',
    title: 'SK@S',
    description: 'Standard Kualiti Sekolah dan penilaian kendiri.',
    url: 'https://sites.google.com/moe-dl.edu.my/skpm-smkkj?usp=sharing',
    imageKey: '/media/crop-banner.jpg',
    imagePosition: '50% 50%',
    category: 'sks',
    sort: 4,
    visible: true,
  },
  {
    id: 'pibg',
    title: 'PIBG',
    description: 'Suara ibu bapa, guru dan komuniti.',
    url: '#',
    imageKey: '/media/crop-corridor.jpg',
    imagePosition: '50% 50%',
    category: 'pibg',
    sort: 5,
    visible: true,
  },
  {
    id: 'elearning',
    title: 'e-Pembelajaran',
    description: 'Kelas maya, bahan dan tugasan.',
    url: '#',
    imageKey: '/media/school-aerial.jpg',
    imagePosition: '28% 45%',
    category: 'elearning',
    sort: 6,
    visible: true,
  },
];

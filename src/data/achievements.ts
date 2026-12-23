import type { Achievement, TimelineEvent } from '@/lib/types';

/**
 * `approved: true` = verified against a public source (T4 Education, KPM, news).
 * `approved: false` = demo row. The UI must show a "Data demo" badge.
 */
export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'amanah-2016',
    category: 'sekolah',
    year: 2016,
    title: 'Sekolah Amanah',
    detail: 'Diiktiraf sebagai Sekolah Amanah di bawah program transformasi KPM.',
    level: 'kebangsaan',
    approved: true,
  },
  {
    id: 't4-2022',
    category: 'sekolah',
    year: 2022,
    title: "World's Best School Prize — Overcoming Adversity",
    detail: 'Finalis 10 terbaik dunia, kategori Overcoming Adversity (T4 Education).',
    level: 'antarabangsa',
    approved: true,
  },
  {
    id: 'kehadiran-2021',
    category: 'sekolah',
    year: 2021,
    title: 'Kehadiran dalam talian tertinggi',
    detail: 'Pengiktirafan kehadiran dalam talian tertinggi semasa pandemik.',
    level: 'kebangsaan',
    approved: true,
  },
  {
    id: 'akademik-2021',
    category: 'akademik',
    year: 2021,
    title: 'Peningkatan 20% keputusan akademik',
    detail: 'Daripada kedudukan dua terbawah daripada 38 sekolah daerah kepada peningkatan 20%.',
    level: 'daerah',
    approved: true,
  },
  {
    id: 'demo-akademik-2025',
    category: 'akademik',
    year: 2025,
    title: 'Kecemerlangan SPM',
    detail: 'Rekod contoh — kemas kini melalui admin sebelum terbit.',
    level: 'negeri',
    approved: false,
  },
  {
    id: 'demo-koku-2025',
    category: 'kokurikulum',
    year: 2025,
    title: 'Johan bola sepak daerah',
    detail: 'Rekod contoh — kemas kini melalui admin sebelum terbit.',
    level: 'daerah',
    approved: false,
  },
  {
    id: 'demo-anugerah-2024',
    category: 'anugerah',
    year: 2024,
    title: 'Anugerah Sekolah Cemerlang',
    detail: 'Rekod contoh — kemas kini melalui admin sebelum terbit.',
    level: 'negeri',
    approved: false,
  },
];

export const TIMELINE: TimelineEvent[] = [
  {
    id: '1997',
    year: 1997,
    title: 'Sekolah dibuka',
    detail: 'SMK Kampung Jawa mula beroperasi di Jalan Raja Nong, Klang.',
  },
  {
    id: '2016',
    year: 2016,
    title: 'Sekolah Amanah',
    detail: 'Diiktiraf sebagai Sekolah Amanah dan memulakan transformasi pengajaran.',
  },
  {
    id: '2021',
    year: 2021,
    title: 'Kehadiran dalam talian',
    detail: 'Pengiktirafan kehadiran dalam talian tertinggi semasa pandemik.',
  },
  {
    id: '2022',
    year: 2022,
    title: 'Pentas dunia',
    detail: "Finalis 10 terbaik World's Best School Prize, kategori Overcoming Adversity.",
  },
  {
    id: '2027',
    year: 2027,
    title: 'Satu pusat digital',
    detail: 'Pautan, data dan pendaftaran sekolah dalam satu platform.',
  },
];

export const ACHIEVEMENT_LABELS = {
  akademik: 'Akademik',
  kokurikulum: 'Kokurikulum',
  sekolah: 'Sekolah',
  anugerah: 'Anugerah',
} as const;

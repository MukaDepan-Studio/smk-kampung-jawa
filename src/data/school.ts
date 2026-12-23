import type { SchoolFact } from '@/lib/types';

export const SCHOOL = {
  name: 'Sekolah Menengah Kebangsaan Kampung Jawa',
  short: 'SMK Kampung Jawa',
  abbreviation: 'SMKKJ',
  code: 'BEA0106',
  district: 'PPD Klang',
  state: 'Selangor Darul Ehsan',
  address: 'Jalan Raja Nong, 41000 Klang, Selangor',
  phone: '03-3373 4348',
  email: 'smkkgjawa@hotmail.com',
  motto: 'Ilmu Tonggak Jaya',
  founded: 1997,
  year: '2027',
} as const;

export const FACTS: SchoolFact[] = [
  { label: 'Nama', value: SCHOOL.name, verified: true },
  { label: 'Kod sekolah', value: SCHOOL.code, verified: true },
  { label: 'Pejabat pendidikan', value: SCHOOL.district, verified: true },
  { label: 'Alamat', value: SCHOOL.address, verified: true },
  { label: 'Telefon', value: SCHOOL.phone, verified: true },
  { label: 'Moto', value: SCHOOL.motto, verified: true },
  { label: 'Ditubuhkan', value: String(SCHOOL.founded), verified: true },
];

export interface HeroSlide {
  id: string;
  index: string;
  display: string;
  emphasis?: string;
  support: string;
  media: string;
  /** Optional video source. Poster is always required. */
  video?: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'identiti',
    index: '01',
    display: 'ILMU TONGGAK JAYA',
    emphasis: 'tonggak',
    support: 'Sekolah Menengah Kebangsaan Kampung Jawa · Klang, Selangor',
    media: '/media/school-front.jpg',
  },
  {
    id: 'amanah',
    index: '02',
    display: 'SEKOLAH AMANAH',
    emphasis: 'amanah',
    support: 'Dipercayai sejak 2016 untuk memimpin perubahan',
    media: '/media/school-aerial.jpg',
  },
  {
    id: 'dunia',
    index: '03',
    display: 'TERBAIK DUNIA',
    emphasis: 'dunia',
    support: "Finalis World's Best School Prize 2022 · Overcoming Adversity",
    media: '/media/school-front.jpg',
  },
  {
    id: 'madani',
    index: '04',
    display: 'GENERASI MADANI',
    emphasis: 'madani',
    support: 'Akademik · Kokurikulum · Sahsiah',
    media: '/media/school-front.jpg',
  },
  {
    id: 'pusat',
    index: '05',
    display: 'SATU PUSAT',
    emphasis: 'pusat',
    support: 'Pautan, data dan pendaftaran dalam satu tempat',
    media: '/media/school-aerial.jpg',
  },
];

export const MARQUEE_WORDS = [
  'SMKKJ 2027',
  'SELAMAT DATANG',
  'ILMU TONGGAK JAYA',
  'KLANG, SELANGOR',
  'SEJAK 1997',
];

export interface NavItem {
  label: string;
  to: string;
  children?: { label: string; to: string; description?: string }[];
}

export const NAV_LEFT: NavItem[] = [
  { label: 'Tentang', to: '/#sekolah' },
  { label: 'Pencapaian', to: '/#pencapaian' },
  {
    label: 'Organisasi',
    to: '/organisasi',
    children: [
      { label: 'Carta organisasi', to: '/organisasi', description: 'Struktur pentadbiran sekolah' },
      { label: 'Pasukan', to: '/#pasukan', description: 'Pengetua, PK dan GKMP' },
      { label: 'Hubungi', to: '/hubungi', description: 'Alamat, telefon dan PIBG' },
    ],
  },
];

export const NAV_RIGHT: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'DataFilter', to: '/datafilter' },
  { label: 'SPDK', to: '/spdk' },
];

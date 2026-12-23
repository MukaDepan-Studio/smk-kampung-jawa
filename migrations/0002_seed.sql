-- Seed mirroring src/data/*.ts. Idempotent: every statement is INSERT OR IGNORE.
-- Privacy: staff rows carry roles only (consent_on_file = 0). No student rows.
-- Metrics stay approved = 0 until an administrator publishes them.

-- ---------------------------------------------------------------- portal links
INSERT OR IGNORE INTO portal_links (id, title, description, url, image_key, image_position, category, sort, visible) VALUES
  ('kurikulum',  'Kurikulum',        'Perancangan, pentaksiran dan hal ehwal akademik.',            'https://sites.google.com/moe-dl.edu.my/site-kurikulum-smk-kg-jawa/home',              '/media/school-front.jpg',  '50% 45%', 'kurikulum',   1, 1),
  ('hem',        'Hal Ehwal Murid',  'Kebajikan, disiplin dan pembangunan murid.',                  'https://sites.google.com/moe-dl.edu.my/sitehemsmkkampungjawa/home?authuser=0',        '/media/crop-flags.jpg',    '50% 50%', 'hem',         2, 1),
  ('kokurikulum','Kokurikulum',      'Badan beruniform, kelab, persatuan dan sukan.',               'https://sites.google.com/moe-dl.edu.my/site-kokurikulum-smk-kampung-j/home',          '/media/crop-wing.jpg',     '50% 50%', 'kokurikulum', 3, 1),
  ('sks',        'SK@S',             'Standard Kualiti Sekolah dan penilaian kendiri.',             'https://sites.google.com/moe-dl.edu.my/skpm-smkkj?usp=sharing',                       '/media/crop-banner.jpg',   '50% 50%', 'sks',         4, 1),
  ('pibg',       'PIBG',             'Suara ibu bapa, guru dan komuniti.',                          '#',                                                                                    '/media/crop-corridor.jpg', '50% 50%', 'pibg',        5, 1),
  ('elearning',  'e-Pembelajaran',   'Kelas maya, bahan dan tugasan.',                              '#',                                                                                    '/media/school-aerial.jpg', '28% 45%', 'elearning',   6, 1);

-- --------------------------------------------------------------- team members
-- Roles only. consent_on_file stays 0 so /api/public/team returns nothing until
-- written consent exists. Replace `name` only after consent is collected.
INSERT OR IGNORE INTO team_members (id, name, role, team, image_key, bio, tags_json, links_json, tone, consent_on_file, sort, visible) VALUES
  ('pengetua',            'Pengetua',        'Pentadbiran sekolah',          'SMKKJ - Pentadbiran', '/media/portrait-placeholder.svg', 'Memimpin hala tuju sekolah, akademik dan pembangunan sahsiah murid.',     '["Kepimpinan","Sejak 1997"]',   '[]', 1, 0, 1, 1),
  ('pk-pentadbiran',      'PK Pentadbiran',  'Penolong Kanan Pentadbiran',   'SMKKJ - Pentadbiran', '/media/portrait-placeholder.svg', 'Menyelaras jadual waktu, kewangan dan operasi harian sekolah.',          '["Operasi","Akademik"]',        '[]', 2, 0, 2, 1),
  ('pk-hem',              'PK HEM',          'Hal Ehwal Murid',              'SMKKJ - HEM',         '/media/portrait-placeholder.svg', 'Menjaga kebajikan, disiplin dan keselamatan murid.',                     '["Kebajikan","Disiplin"]',      '[]', 3, 0, 3, 1),
  ('pk-kokurikulum',      'PK Kokurikulum',  'Penolong Kanan Kokurikulum',   'SMKKJ - Kokurikulum', '/media/portrait-placeholder.svg', 'Menerajui badan beruniform, kelab, persatuan dan sukan.',                '["Sukan","Kepimpinan murid"]',  '[]', 4, 0, 4, 1),
  ('pk-petang',           'PK Petang',       'Penolong Kanan Petang',        'SMKKJ - Pentadbiran', '/media/portrait-placeholder.svg', 'Mengurus sesi petang dan penyelarasan kelas.',                            '["Sesi petang"]',               '[]', 5, 0, 5, 1),
  ('pk-pendidikan-khas',  'PK Pend. Khas',   'Pendidikan Khas',              'SMKKJ - PPKI',        '/media/portrait-placeholder.svg', 'Menyokong murid berkeperluan khas dan program inklusif.',                '["Inklusif","PPKI"]',           '[]', 1, 0, 6, 1),
  ('gkamp-bahasa',        'GKMP Bahasa',     'Ketua Panitia Bahasa',         'SMKKJ - Kurikulum',   '/media/portrait-placeholder.svg', 'Menyelaras panitia Bahasa Melayu, Bahasa Inggeris dan bahasa tambahan.', '["Bahasa"]',                    '[]', 2, 0, 7, 1),
  ('gkamp-sains',         'GKMP Sains',      'Sains & Matematik',            'SMKKJ - Kurikulum',   '/media/portrait-placeholder.svg', 'Memacu STEM, literasi numerasi dan inovasi murid.',                      '["STEM","Inovasi"]',            '[]', 4, 0, 8, 1);

-- --------------------------------------------------------------- achievements
INSERT OR IGNORE INTO achievements (id, category, year, title, detail, level, approved, sort) VALUES
  ('amanah-2016',        'sekolah',     2016, 'Sekolah Amanah', 'Diiktiraf sebagai Sekolah Amanah di bawah program transformasi KPM.',                              'kebangsaan',    1, 1),
  ('t4-2022',            'sekolah',     2022, 'World''s Best School Prize - Overcoming Adversity', 'Finalis 10 terbaik dunia, kategori Overcoming Adversity (T4 Education).',     'antarabangsa',  1, 2),
  ('kehadiran-2021',     'sekolah',     2021, 'Kehadiran dalam talian tertinggi', 'Pengiktirafan kehadiran dalam talian tertinggi semasa pandemik.',                     'kebangsaan',    1, 3),
  ('akademik-2021',      'akademik',    2021, 'Peningkatan 20% keputusan akademik', 'Daripada kedudukan dua terbawah daripada 38 sekolah daerah kepada peningkatan 20%.', 'daerah',        1, 4),
  ('demo-akademik-2025', 'akademik',    2025, 'Kecemerlangan SPM', 'Rekod contoh - kemas kini melalui admin sebelum terbit.',                                                 'negeri',        0, 5),
  ('demo-koku-2025',     'kokurikulum', 2025, 'Johan bola sepak daerah', 'Rekod contoh - kemas kini melalui admin sebelum terbit.',                                          'daerah',        0, 6),
  ('demo-anugerah-2024', 'anugerah',    2024, 'Anugerah Sekolah Cemerlang', 'Rekod contoh - kemas kini melalui admin sebelum terbit.',                                       'negeri',        0, 7);

-- -------------------------------------------------------------- timeline
INSERT OR IGNORE INTO timeline_events (id, year, title, detail, sort) VALUES
  ('1997', 1997, 'Sekolah dibuka',        'SMK Kampung Jawa mula beroperasi di Jalan Raja Nong, Klang.',                        1),
  ('2016', 2016, 'Sekolah Amanah',        'Diiktiraf sebagai Sekolah Amanah dan memulakan transformasi pengajaran.',             2),
  ('2021', 2021, 'Kehadiran dalam talian','Pengiktirafan kehadiran dalam talian tertinggi semasa pandemik.',                     3),
  ('2022', 2022, 'Pentas dunia',          'Finalis 10 terbaik World''s Best School Prize, kategori Overcoming Adversity.',      4),
  ('2027', 2027, 'Satu pusat digital',    'Pautan, data dan pendaftaran sekolah dalam satu platform.',                          5);

-- ------------------------------------------------------- metric snapshots
-- source/updated_at match src/data/metrics.ts. approved = 0 everywhere.
INSERT OR IGNORE INTO metric_snapshots (id, period, scope, key, value, unit, source, approved, updated_at) VALUES
  ('enrol-2022', '2022', 'school',   'Jumlah murid',    1980, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('enrol-2023', '2023', 'school',   'Jumlah murid',    1940, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('enrol-2024', '2024', 'school',   'Jumlah murid',    1912, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('enrol-2025', '2025', 'school',   'Jumlah murid',    1895, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('enrol-2026', '2026', 'school',   'Jumlah murid',    1876, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('gender-l',   '2026', 'gender',   'Lelaki',           952, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('gender-p',   '2026', 'gender',   'Perempuan',        924, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('race-melayu','2026', 'race',     'Melayu',          1210, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('race-cina',  '2026', 'race',     'Cina',             286, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('race-india', '2026', 'race',     'India',            312, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('race-lain',  '2026', 'race',     'Lain-lain',         68, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('religion-islam',   '2026', 'religion', 'Islam',      1290, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('religion-buddha',  '2026', 'religion', 'Buddha',      244, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('religion-hindu',   '2026', 'religion', 'Hindu',       268, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('religion-kristian','2026', 'religion', 'Kristian',     58, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('religion-lain',    '2026', 'religion', 'Lain-lain',    16, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('form-1',     '2026', 'form',     'Tingkatan 1',      402, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('form-2',     '2026', 'form',     'Tingkatan 2',      388, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('form-3',     '2026', 'form',     'Tingkatan 3',      374, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('form-4',     '2026', 'form',     'Tingkatan 4',      366, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('form-5',     '2026', 'form',     'Tingkatan 5',      346, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('teacher-total','2026','teacher',  'Jumlah guru',      118, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('teacher-l',  '2026', 'teacher',   'Guru lelaki',       42, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('teacher-p',  '2026', 'teacher',   'Guru perempuan',    76, 'count', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-jan', '2026-01', 'attendance', 'Jan',  94.2, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-feb', '2026-02', 'attendance', 'Feb',  93.6, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-mar', '2026-03', 'attendance', 'Mac',  94.8, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-apr', '2026-04', 'attendance', 'Apr',  95.1, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-may', '2026-05', 'attendance', 'Mei',  93.9, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-jun', '2026-06', 'attendance', 'Jun',  92.4, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-jul', '2026-07', 'attendance', 'Jul',  94.6, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-aug', '2026-08', 'attendance', 'Ogos', 95.3, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-sep', '2026-09', 'attendance', 'Sep',  94.9, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-oct', '2026-10', 'attendance', 'Okt',  93.8, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12'),
  ('att-nov', '2026-11', 'attendance', 'Nov',  92.9, 'percent', 'Data demo - belum disahkan sekolah', 0, '2026-11-12');

-- --------------------------------------------------------------- spdk units
-- `taken` is the committed count from the previous round (src/data/spdk.ts).
INSERT OR IGNORE INTO spdk_units (id, category, name, teacher, day, time, venue, quota, taken, gender, forms_json, ppki_ok, visible) VALUES
  ('kadet-polis',   'uniform', 'Kadet Polis',            'Unit Disiplin',      'Rabu',    '3.00 - 4.30 ptg', 'Padang utama',    40, 40, 'L',   '[1,2,3,4,5]', 0, 1),
  ('krs',           'uniform', 'Kadet Remaja Sekolah',   'Unit KRS',           'Rabu',    '3.00 - 4.30 ptg', 'Dewan terbuka',   40, 36, 'any', '[1,2,3,4,5]', 1, 1),
  ('pengakap',      'uniform', 'Pengakap',               'Unit Pengakap',      'Rabu',    '3.00 - 4.30 ptg', 'Bilik Pengakap',  40, 33, 'any', '[1,2,3,4,5]', 1, 1),
  ('pandu-puteri',  'uniform', 'Pandu Puteri',           'Unit Pandu Puteri',  'Rabu',    '3.00 - 4.30 ptg', 'Bilik Mesyuarat 2',40, 12, 'P',   '[1,2,3,4,5]', 0, 1),
  ('puteri-islam',  'uniform', 'Puteri Islam',           'Unit Puteri Islam',  'Rabu',    '3.00 - 4.30 ptg', 'Surau',           40, 18, 'P',   '[1,2,3,4,5]', 0, 1),
  ('kelab-stem',    'kelab',   'Kelab STEM',             'Panitia Sains',      'Khamis',  '3.00 - 4.30 ptg', 'Makmal Sains 2',  50, 41, 'any', '[1,2,3,4,5]', 1, 1),
  ('kelab-bahasa',  'kelab',   'Kelab Bahasa',           'Panitia Bahasa',     'Khamis',  '3.00 - 4.30 ptg', 'Bilik Bahasa',    50, 38, 'any', '[1,2,3,4,5]', 1, 1),
  ('kelab-seni',    'kelab',   'Kelab Seni & Budaya',    'Panitia Seni',       'Khamis',  '3.00 - 4.30 ptg', 'Bilik Seni',      40, 22, 'any', '[1,2,3,4,5]', 1, 1),
  ('bola-sepak',    'sukan',   'Bola Sepak',             'Unit Sukan',         'Selasa',  '4.00 - 5.30 ptg', 'Padang utama',    30, 30, 'L',   '[1,2,3,4,5]', 0, 1),
  ('bola-jaring',   'sukan',   'Bola Jaring',            'Unit Sukan',         'Selasa',  '4.00 - 5.30 ptg', 'Gelanggang',      30, 24, 'P',   '[1,2,3,4,5]', 0, 1),
  ('badminton',     'sukan',   'Badminton',              'Unit Sukan',         'Selasa',  '4.00 - 5.30 ptg', 'Dewan',           40, 35, 'any', '[1,2,3,4,5]', 1, 1),
  ('olahraga',      'sukan',   'Olahraga',               'Unit Sukan',         'Selasa',  '4.00 - 5.30 ptg', 'Trek sekolah',    40, 28, 'any', '[1,2,3,4,5]', 1, 1);

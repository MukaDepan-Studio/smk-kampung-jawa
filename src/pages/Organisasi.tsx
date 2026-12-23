import { PageShell } from '@/components/PageShell';
import { OrgChart } from '@/sections/about/OrgChart';

export default function Organisasi() {
  return (
    <PageShell
      eyebrow="Organisasi"
      title="Carta organisasi sekolah."
      intro="Pengetua, penolong kanan, ketua bidang dan unit sokongan — struktur yang menyalurkan keputusan kepada bilik darjah."
    >
      <OrgChart />
    </PageShell>
  );
}

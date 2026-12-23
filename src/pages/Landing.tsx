import { Hero } from '@/sections/hero/Hero';
import { Marquee } from '@/sections/hero/Marquee';
import { PortalGrid } from '@/sections/portal/PortalGrid';
import { About } from '@/sections/about/About';
import { Achievements } from '@/sections/achievements/Achievements';
import { StatsBand } from '@/sections/stats/StatsBand';
import { TeamSection } from '@/sections/team/TeamSection';

export default function Landing() {
  return (
    <>
      <Hero />
      <Marquee />
      <PortalGrid />
      <About />
      <Achievements />
      <StatsBand />
      <TeamSection />
    </>
  );
}

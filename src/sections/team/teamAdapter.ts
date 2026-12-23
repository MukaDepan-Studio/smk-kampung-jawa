import type { LanyardMember } from '@/components/ui/team-lanyard-rail';
import type { TeamMember } from '@/lib/types';

/**
 * Names and photos are gated behind `consentOnFile`, so every badge keeps the
 * neutral placeholder until written permission is collected.
 */
const PORTRAIT_PLACEHOLDER = '/media/portrait-placeholder.svg';

export function toLanyardMembers(members: TeamMember[]): LanyardMember[] {
  return members.map((member) => ({
    id: member.id,
    name: member.name,
    role: member.role,
    team: member.team,
    image: PORTRAIT_PLACEHOLDER,
    bio: member.bio,
    tags: member.tags,
    links: member.links,
    tone: member.tone,
  }));
}

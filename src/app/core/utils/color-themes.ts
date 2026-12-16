import { RouteDirectionId } from '../models/timetable.models';

export interface RouteColorTheme {
  accentHex: string;
  pillBgClass: string;
  pillTextClass: string;
  activeNavClass: string;
  topBarClass: string;
  badgeBgClass: string;
}

const ROUTE_THEMES: Record<RouteDirectionId, RouteColorTheme> = {
  towards_wandoor: {
    accentHex: '#0F766E',
    pillBgClass: 'bg-teal-50',
    pillTextClass: 'text-[#0F766E]',
    activeNavClass: 'bg-teal-50 text-[#0F766E] border-[#0F766E]',
    topBarClass: 'from-[#0B3B3C] to-[#0D9488]',
    badgeBgClass: 'bg-[#0F766E]',
  },
  towards_pookkottupadam: {
    accentHex: '#4338CA',
    pillBgClass: 'bg-indigo-50',
    pillTextClass: 'text-[#4338CA]',
    activeNavClass: 'bg-indigo-50 text-[#4338CA] border-[#4338CA]',
    topBarClass: 'from-[#312E81] to-[#4F46E5]',
    badgeBgClass: 'bg-[#4338CA]',
  },
  wandoor_to_palamadam: {
    accentHex: '#C2410C',
    pillBgClass: 'bg-orange-50',
    pillTextClass: 'text-[#C2410C]',
    activeNavClass: 'bg-orange-50 text-[#C2410C] border-[#C2410C]',
    topBarClass: 'from-[#9A3412] to-[#EA580C]',
    badgeBgClass: 'bg-[#C2410C]',
  },
  palamadam_to_wandoor: {
    accentHex: '#047857',
    pillBgClass: 'bg-emerald-50',
    pillTextClass: 'text-[#047857]',
    activeNavClass: 'bg-emerald-50 text-[#047857] border-[#047857]',
    topBarClass: 'from-[#065F46] to-[#10B981]',
    badgeBgClass: 'bg-[#047857]',
  },
};

const OPERATOR_RING_CLASSES = [
  'ring-[#0F766E]/40 bg-teal-50',
  'ring-[#EA580C]/40 bg-orange-50',
  'ring-[#4338CA]/40 bg-indigo-50',
  'ring-[#047857]/40 bg-emerald-50',
  'ring-[#B45309]/40 bg-amber-50',
  'ring-[#0369A1]/40 bg-sky-50',
];

export function getRouteTheme(directionId: RouteDirectionId): RouteColorTheme {
  return ROUTE_THEMES[directionId];
}

export function getTimeBadgeGradient(departureTime: string | null): string {
  if (!departureTime) {
    return 'from-[#475569] to-[#334155]';
  }
  const hour = Number(departureTime.split(':')[0]);
  if (Number.isNaN(hour)) {
    return 'from-[#0F766E] to-[#0B3B3C]';
  }
  if (hour >= 4 && hour < 12) {
    return 'from-[#0F766E] to-[#0D9488]'; // Morning: Ocean Teal
  }
  if (hour >= 12 && hour < 16) {
    return 'from-[#C2410C] to-[#EA580C]'; // Afternoon: Sunset Orange
  }
  if (hour >= 16 && hour < 20) {
    return 'from-[#4338CA] to-[#6366F1]'; // Evening: Royal Indigo
  }
  return 'from-[#1E293B] to-[#0F172A]'; // Night: Deep Slate
}

export function getOperatorRingClass(busName: string): string {
  let hash = 0;
  for (let i = 0; i < busName.length; i++) {
    hash = (hash * 31 + busName.charCodeAt(i)) >>> 0;
  }
  return OPERATOR_RING_CLASSES[hash % OPERATOR_RING_CLASSES.length];
}

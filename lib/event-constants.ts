// Single source of truth for all event-related constants
// Used by creation flow, edit modal, and logistics hub to ensure consistency

export const EVENT_TYPES = [
  { value: 'popup-class', label: 'Pop up Event' },
  { value: 'fdob', label: 'FDOB (First Day of Business)' },
  { value: 'challenge', label: 'Challenge' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'seminar', label: 'Google Event' },
] as const;

export const ANCHOR_EVENTS = [
  { value: 'grox', label: 'GROX (Spring / May)', shortLabel: 'GROX', color: '#EF4444' },
  { value: 'super-sprint-tri', label: 'Super Sprint TRI (Summer / Aug)', shortLabel: 'SST', color: '#3B82F6' },
  { value: 'global-5k', label: 'Global 5K (Autumn / Sep)', shortLabel: 'Global 5K', color: '#10B981' },
  { value: 'gfit-games', label: 'GFit Games (Fall / Nov)', shortLabel: 'GFit Games', color: '#8B5CF6' },
  { value: 'community-popup', label: 'General GFit Pop-Up', shortLabel: 'GFit Pop-Up', color: '#F59E0B' },
] as const;

export interface ChallengeKit {
  id: string;
  name: string;
  category: 'physical' | 'mental';
  anchorEvent: string;
  duration: string;
  summary: string;
  scoringMetric: string;
  equipment: string[];
  suggestedRoles: string[];
}

export const CHALLENGE_KITS: ChallengeKit[] = [
  {
    id: 'rower-15s-sprint',
    name: '15-Sec Rower Max Distance',
    category: 'physical',
    anchorEvent: 'grox',
    duration: '15 sec',
    summary: 'Googlers jump on Concept2 rowers for a 15-second max distance sprint.',
    scoringMetric: 'Max distance (meters)',
    equipment: ['2 Concept2 Rowers', 'Whiteboard + Dry Erase Markers', 'Timer / Phone'],
    suggestedRoles: ['Physical Station Coach', 'Leaderboard & Giveaways'],
  },
  {
    id: 'kb-farmers-hold',
    name: "Kettlebell Farmer's Hold",
    category: 'physical',
    anchorEvent: 'grox',
    duration: 'Max hold',
    summary: 'Hold heavy kettlebells in each hand for max standing grip time.',
    scoringMetric: 'Max hold time (seconds)',
    equipment: ['2x16kg KB', '2x20kg KB', '2x24kg KB', '4-5 Thick Black Gym Pads', 'Timer / Phone'],
    suggestedRoles: ['Physical Station Coach', 'Leaderboard & Giveaways'],
  },
  {
    id: 'bike-rpm-sprint',
    name: 'Stationary Bike RPM / Watts Sprint',
    category: 'physical',
    anchorEvent: 'super-sprint-tri',
    duration: '30 sec',
    summary: 'Work-attire friendly 30-second bike sprint for peak wattage or average RPM.',
    scoringMetric: 'Peak watts / avg RPM',
    equipment: ['3-4 Stationary Bikes', 'Whiteboard + Dry Erase Markers', 'Timer / Phone'],
    suggestedRoles: ['Physical Station Coach', 'Leaderboard & Giveaways'],
  },
  {
    id: 'core-crusher',
    name: 'Core Crusher (Plank + Deadhang)',
    category: 'physical',
    anchorEvent: 'gfit-games',
    duration: '30s + Max',
    summary: '30-second plank hold (with optional trivia) paired with max-time dead hang.',
    scoringMetric: 'Plank + deadhang time',
    equipment: ['Pull-up Bar / Deadhang Space', '4-5 Mats', 'Trivia Question Cards', 'Timer / Phone'],
    suggestedRoles: ['Physical Station Coach', 'Leaderboard & Giveaways'],
  },
  {
    id: 'agility-ladder-sprint',
    name: 'Agility Ladder Fast-Feet Sprint',
    category: 'physical',
    anchorEvent: 'global-5k',
    duration: '30 sec',
    summary: 'Fast-feet pattern (in-out-out or lateral quick steps) counting total squares in 30s.',
    scoringMetric: 'Squares completed in 30s',
    equipment: ['2-3 Agility Ladders / Marker Dots', 'Whiteboard + Dry Erase Markers', 'Timer / Phone'],
    suggestedRoles: ['Physical Station Coach', 'Leaderboard & Giveaways'],
  },
  {
    id: 'quick-tap-reaction-board',
    name: 'Quick-Tap Light Reaction Board',
    category: 'mental',
    anchorEvent: 'grox',
    duration: '30 sec',
    summary: 'Tap randomly flashing lights as fast as possible in 30 seconds.',
    scoringMetric: 'Total taps in 30s',
    equipment: ['2 Light Reaction Boards', '1 6ft Table', 'Timer / Phone'],
    suggestedRoles: ['Mental Station Coach', 'Leaderboard & Giveaways'],
  },
  {
    id: 'card-deck-callout',
    name: 'Card Deck Callout / Memory Game',
    category: 'mental',
    anchorEvent: 'community-popup',
    duration: '20 sec',
    summary: 'Flip cards rapidly and call out the matching theme by suit before the timer ends.',
    scoringMetric: 'Correct cards in 20s',
    equipment: ['2-3 Decks of Cards', '2 Suit-to-Theme Reference Signs', '1 6ft Table', 'Timer / Phone'],
    suggestedRoles: ['Mental Station Coach', 'Leaderboard & Giveaways'],
  },
  {
    id: 'category-sprint',
    name: 'Rapid-Fire Category Sprint',
    category: 'mental',
    anchorEvent: 'global-5k',
    duration: '30 sec',
    summary: 'Flip a category index card and name as many unique items as possible in 30s.',
    scoringMetric: 'Unique items named in 30s',
    equipment: ['8-10 Pre-made Category Index Cards', '1 6ft Table', 'Timer / Phone'],
    suggestedRoles: ['Mental Station Coach', 'Leaderboard & Giveaways'],
  },
  {
    id: 'cup-stacking-throwdown',
    name: 'Cup Stacking Throwdown',
    category: 'mental',
    anchorEvent: 'gfit-games',
    duration: '30 sec',
    summary: 'Rapidly up-stack a 3-6-3 or 1-10-1 cup pyramid against the clock.',
    scoringMetric: 'Fastest pyramid time / stacks in 30s',
    equipment: ['2-3 Sets of 12 Stacking Cups', '2 6ft Tables', 'Timer / Phone'],
    suggestedRoles: ['Mental Station Coach', 'Leaderboard & Giveaways'],
  },
];

export const BASE_POPUP_EQUIPMENT = [
  '1 Laptop + Badge Reader',
  'GFit / H+P Table Cloth',
  'Event Directional / Promo Signage',
  'QR Code & Go-Link Cards',
  'Whiteboard + Dry Erase Markers + Sticker Pack',
  'Giveaway Prizes / Hydration Samples',
] as const;

export const EVENT_SCOPES = [
  { value: 'team', label: 'Team Event' },
  { value: 'individual', label: 'Individual Event' },
] as const;

export const MARKETING_CHANNELS = [
  { id: 'media', label: 'Media' },
  { id: 'email', label: 'Email Marketing' },
  { id: 'flyers', label: 'Flyers & Posters' },
  { id: 'collaborations', label: 'Collaborations (WSM / Site Leads)' },
  { id: 'showy', label: 'Showy' },
] as const;

export const EVENT_COLORS = [
  { value: '#10B981', label: 'Green' },
  { value: '#3B82F6', label: 'Blue' },
  { value: '#8B5CF6', label: 'Purple' },
  { value: '#F59E0B', label: 'Orange' },
  { value: '#EF4444', label: 'Red' },
  { value: '#EC4899', label: 'Pink' },
] as const;

export const TICKETING_OPTIONS = [
  { value: 'yes', label: 'Yes - Need tables, chairs, supplies' },
  { value: 'no', label: 'No - Bringing own equipment' },
] as const;

// Timeline/Task specific constants
export const TASK_CATEGORIES = [
  { value: 'marketing', label: 'Marketing' },
  { value: 'logistics', label: 'Logistics' },
  { value: 'preparation', label: 'Preparation' },
  { value: 'execution', label: 'Execution' },
] as const;

export const TASK_PRIORITIES = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
] as const;

export const TASK_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
] as const;

export const TEAM_ROLES = [
  'Event Lead',
  'Check-In & Outreach',
  'Physical Station Coach',
  'Mental Station Coach',
  'Leaderboard & Giveaways',
  'Proactive / Floater',
  'Setup Coordinator',
  'Registration Lead',
  'Activities Coordinator',
  'Safety Monitor',
  'Cleanup Coordinator',
  'Tech Support',
  'Photography/Media',
  'Guest Relations',
  'Equipment Manager',
] as const;

export const CONTACT_CATEGORIES = [
  { value: 'team', label: 'Team' },
  { value: 'venue', label: 'Venue' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'other', label: 'Other' },
] as const;

// Arrival time options for team members
// Values are in minutes relative to event start time (negative = before, 0 = at start)
export const ARRIVAL_TIME_OPTIONS = [
  { value: -180, label: '3 hours before' },
  { value: -120, label: '2 hours before' },
  { value: -60, label: '1 hour before' },
  { value: -30, label: '30 minutes before' },
  { value: 0, label: 'At event start' },
  { value: 'custom', label: 'Custom time' },
] as const;

// Default GEMS details template
export const DEFAULT_GEMS_DETAILS = `# of Chairs:
# of Tables:
# of Table Cloths:`;
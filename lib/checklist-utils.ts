export type ChecklistStatus = 'not-started' | 'in-progress' | 'completed';

export interface PlanningChecklistItem {
  id: string;
  task: string;
  roleDefinition: string;
  personInCharge: string;
  status: ChecklistStatus;
  notes: string;
}

export interface EventQuickLink {
  id: string;
  label: string;
  urlOrRef: string;
}

export const MAJOR_EVENT_CHECKLIST_TEMPLATE: Omit<PlanningChecklistItem, 'id'>[] = [
  {
    task: 'GEMS Ticket',
    roleDefinition:
      'Create the Google Events Management System (GEMS) ticket and update threads to ensure space is secured, catering is ordered, janitorial is looped in, and GSOC is notified.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Catering',
    roleDefinition:
      'Order food and snacks for the event (protein bites, electrolytes, fruit, hydration stations, ice/water).',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Security / First Aid',
    roleDefinition:
      'Ensure a clear plan is in place for medical emergencies or first aid response on-site.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Map of Event Layout',
    roleDefinition: 'Create a visual layout map showing event flow, stations, and check-in.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Event Workout / Challenge Structure',
    roleDefinition: 'Program the workout or challenge format, scoring rules, and timing.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Waves Sheet & Assignment',
    roleDefinition: 'Place participants into wave groups based on registration sign-ups.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Group Chat Set Up',
    roleDefinition: 'Create ping/group chats for wave groups and assigned coaches.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Marcomm / Marketing Request',
    roleDefinition: 'Submit marcomm request (Asana / marketing form) and coordinate promo dates.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Set Up Weekly Coach Meeting',
    roleDefinition:
      'Schedule recurring planning committee syncs to share updates and unblock issues.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Coach Staffing Sheet / Roles',
    roleDefinition:
      'Define coach roles and day-of call sheet; present role definitions at dry-run meetings.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Swag & Giveaways',
    roleDefinition: 'Design and order giveaways/swag for participants.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Medal / Prize Design',
    roleDefinition: 'Create logo/design for finisher medals or leaderboard prizes.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Medal / Prize Order',
    roleDefinition: 'Place the order for medals/prizes with enough lead time before event day.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Equipment List & Sourcing',
    roleDefinition:
      'List all equipment needed, verify existing inventory/locations, and identify items to order.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'GUTS Equipment Moves',
    roleDefinition:
      'Submit GUTS pick-up and return tickets so equipment is delivered 2 days prior to the event.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Event Brief',
    roleDefinition: 'Formalize the Event Brief and share with stakeholders and coaches.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Registration Form',
    roleDefinition: 'Create the registration form for participants to sign up and select time slots.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Send Calendar Invites to Participants',
    roleDefinition: 'Decide invite send date and send calendar invites with event instructions.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Waitlist Management',
    roleDefinition: 'Manage waitlist communications and assign waitlisted participants into open spots.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Recovery Station Organization',
    roleDefinition:
      'Design finisher experience: photo opp, coach engagement, next-event promos, and recovery tools.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
];

export const POPUP_CHECKLIST_TEMPLATE: Omit<PlanningChecklistItem, 'id'>[] = [
  {
    task: 'Space & Court / Area Reservation',
    roleDefinition: 'Reserve primary outdoor/indoor space (and backup location if weather-dependent).',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'GEMS Ticket (Tables & Supplies)',
    roleDefinition: 'Submit GEMS ticket for 6ft tables, chairs, and table cloths.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Marketing & WSM Outreach',
    roleDefinition: 'Coordinate with WSM/site leads, prep QR code & go-link cards, and promo signage.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Physical & Mental Station Setup Plan',
    roleDefinition: 'Finalize quick-challenge rules, timer/scoring format, and equipment kit.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Coach Staffing & Shift Confirmations',
    roleDefinition: 'Assign 4-5 coaches across Check-In, Physical, Mental, and Leaderboard stations.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Coach Comms (Email + Slide Deck)',
    roleDefinition: 'Send staffing & logistics brief email and confirm day-of setup/execution windows.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Badge Reader & Laptop Check',
    roleDefinition: 'Verify laptop, badge reader, whiteboard, markers, stickers, and giveaways are packed.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Post-Event Recap & Leaderboard Photo',
    roleDefinition: 'Capture final leaderboard photo, total check-ins, and equipment re-order notes.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
];

export const FDOB_CHECKLIST_TEMPLATE: Omit<PlanningChecklistItem, 'id'>[] = [
  {
    task: 'Initial Site Walkthrough & Punchlist',
    roleDefinition:
      'Walk the space with Facilities (JLL) / WSM to document flooring, airflow/AC, shades, mirrors, locker numbers, and doorstops.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Facilities & GUTS Tickets',
    roleDefinition:
      'Submit and track tickets for hydration station/cups, trash bins, clock/tablet mounts, wipe dispensers, and towel bins.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Towel & Hydration Service Setup',
    roleDefinition:
      'Confirm towel delivery/pickup cadence (e.g., Bradford/Vestis) and water/cup supply with Bon Appetit / MK Manager.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Equipment List & Offsite Sourcing',
    roleDefinition:
      'Finalize gym floor inventory, source missing items (mats, rollers, whiteboards, mobile desks), and submit GUTS move tickets.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Signage, Community Boards & Emergency Procedures',
    roleDefinition:
      'Install community whiteboards, class schedule boards, locker signage, and post Exos@Google Emergency Procedures.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Space Testing Period & Pilot Class Schedule',
    roleDefinition:
      'Run pre-FDOB soft launch / space testing with pilot classes to catch flow, sound, or equipment issues early.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'FDOB Week Staffing Support Grid (Mon–Fri)',
    roleDefinition:
      'Schedule coaches for daily tabling shifts (lobby/patio), micro movement/recovery sessions, and group ex classes.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Tabling Swag & Giveaways',
    roleDefinition:
      'Order and pack FDOB week giveaways (water bottles, stickers, spin wheel, lanyards, pins, chapstick).',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Googler FAQ & Space Comms',
    roleDefinition:
      'Prepare coach FAQs (space purpose, equipment constraints, class schedule links) and align with WSM on announcements.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Appointy / Class Schedule & Coach Transition',
    roleDefinition:
      'Publish steady-state class schedule in Appointy/Showy and confirm ongoing coach coverage after FDOB week.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
  {
    task: 'Post-FDOB Feedback & Punchlist Follow-Up',
    roleDefinition:
      'Collect user feedback/wins/concerns from FDOB week and follow up on open Facilities or equipment tickets.',
    personInCharge: '',
    status: 'not-started',
    notes: '',
  },
];

export function createChecklistFromTemplate(
  type: 'major' | 'popup' | 'fdob'
): PlanningChecklistItem[] {
  const source =
    type === 'fdob'
      ? FDOB_CHECKLIST_TEMPLATE
      : type === 'major'
        ? MAJOR_EVENT_CHECKLIST_TEMPLATE
        : POPUP_CHECKLIST_TEMPLATE;
  return source.map((item, idx) => ({
    id: `chk-${type}-${idx + 1}`,
    ...item,
  }));
}

function normalizeStatus(raw: string): ChecklistStatus {
  const s = (raw || '').trim().toLowerCase();
  if (s === 'completed' || s === 'complete' || s === 'done') return 'completed';
  if (s === 'in progress' || s === 'in-progress' || s === 'active' || s === 'wip') {
    return 'in-progress';
  }
  return 'not-started';
}

// RFC-4180 aware CSV line parser supporting quoted commas and escaped quotes
function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.length > 0));
}

/**
 * Deterministically imports a Planning Committee CSV matching columns like:
 * TASK | Role Definition | Person In Charge | Status (or blank header) | Notes
 */
export function parsePlanningChecklistCsv(csvText: string): PlanningChecklistItem[] {
  const rows = parseCsvRows(csvText.replace(/^\uFEFF/, ''));
  if (rows.length === 0) return [];

  const firstRowLower = (rows[0] || []).map((c) => c.toLowerCase());
  const hasHeader =
    firstRowLower.some((c) => c.includes('task')) ||
    firstRowLower.some((c) => c.includes('role')) ||
    firstRowLower.some((c) => c.includes('person'));

  const dataRows = hasHeader ? rows.slice(1) : rows;

  return dataRows
    .map((row, idx): PlanningChecklistItem | null => {
      const task = (row[0] || '').trim();
      if (!task) return null;
      return {
        id: `csv-${Date.now()}-${idx + 1}`,
        task,
        roleDefinition: (row[1] || '').trim(),
        personInCharge: (row[2] || '').trim(),
        status: normalizeStatus(row[3] || ''),
        notes: (row[4] || '').trim(),
      };
    })
    .filter((item): item is PlanningChecklistItem => item !== null);
}

export function exportPlanningChecklistCsv(items: PlanningChecklistItem[]): string {
  const escape = (val: string) => {
    const str = val || '';
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const statusLabel = (s: ChecklistStatus) =>
    s === 'completed' ? 'Completed' : s === 'in-progress' ? 'In progress' : 'Not started';

  const header = ['TASK', 'Role Definition', 'Person In Charge', 'Status', 'Notes'];
  const lines = [
    header.join(','),
    ...items.map((item) =>
      [
        escape(item.task),
        escape(item.roleDefinition),
        escape(item.personInCharge),
        escape(statusLabel(item.status)),
        escape(item.notes),
      ].join(',')
    ),
  ];

  return lines.join('\n');
}

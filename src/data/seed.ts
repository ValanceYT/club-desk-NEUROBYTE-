/**
 * Realistic first-run demo data for Club Desk.
 *
 * Dates are generated relative to a reference date so a judge opening the app
 * months after the hackathon still sees upcoming events, due-soon work, and
 * genuinely overdue tasks. The fixed reference also makes the seed deterministic
 * in tests.
 */
import type {
  ActivityEntry,
  ClubDeskState,
  ClubEvent,
  Member,
  Priority,
  Task,
  TaskNote,
  TaskStatus,
} from '../types'
import { STATE_VERSION } from '../types'
import { addDaysISO, todayISO } from '../lib/date'

const members: Member[] = [
  {
    id: 'riya',
    name: 'Riya Sharma',
    initials: 'RS',
    role: 'admin',
    title: 'Secretary',
    email: 'riya@campuscircle.club',
    tint: 'blue',
  },
  {
    id: 'ananya',
    name: 'Ananya Rao',
    initials: 'AR',
    role: 'lead',
    title: 'Events lead',
    email: 'ananya@campuscircle.club',
    tint: 'green',
  },
  {
    id: 'aditi',
    name: 'Aditi Menon',
    initials: 'AM',
    role: 'member',
    title: 'Operations coordinator',
    email: 'aditi@campuscircle.club',
    tint: 'orange',
  },
  {
    id: 'rohan',
    name: 'Rohan Kapoor',
    initials: 'RK',
    role: 'member',
    title: 'Design & outreach',
    email: 'rohan@campuscircle.club',
    tint: 'pink',
  },
  {
    id: 'meera',
    name: 'Meera Iyer',
    initials: 'MI',
    role: 'member',
    title: 'Registration & volunteers',
    email: 'meera@campuscircle.club',
    tint: 'teal',
  },
  {
    id: 'dev',
    name: 'Dev Patel',
    initials: 'DP',
    role: 'member',
    title: 'Technical coordinator',
    email: 'dev@campuscircle.club',
    tint: 'graphite',
  },
]

interface SeedOptions {
  today: string
  /** Converts a relative day offset into an ISO timestamp for notes/activity. */
  stamp: (offset: number, hour?: number) => string
  /** Converts a relative day offset into a date-only ISO string. */
  day: (offset: number) => string
  reference: Date
}

interface SeedTaskArgs {
  id: string
  eventId: string
  title: string
  description?: string
  ownerId: string | null
  dueOffset: number
  status: TaskStatus
  priority: Priority
  createdOffset: number
  notes?: Array<{ authorId: string; body: string; offset: number }>
  blocker?: { reason: string; resolutionOwnerId: string; flaggedOffset: number }
}

/** Builds one task with realistic timestamps and an optional blocker. */
function buildTask(args: SeedTaskArgs, options: SeedOptions): Task {
  const notes: TaskNote[] = (args.notes ?? []).map((note, index) => ({
    id: `${args.id}-note-${index + 1}`,
    authorId: note.authorId,
    body: note.body,
    createdAt: options.stamp(note.offset, 11 + index),
  }))

  const timestamps = [
    options.stamp(args.createdOffset, 9),
    ...notes.map((note) => note.createdAt),
    ...(args.blocker ? [options.stamp(args.blocker.flaggedOffset, 15)] : []),
  ].sort()

  return {
    id: args.id,
    eventId: args.eventId,
    title: args.title,
    description: args.description ?? '',
    ownerId: args.ownerId,
    dueDate: options.day(args.dueOffset),
    status: args.status,
    priority: args.priority,
    blocker: args.blocker
      ? {
          reason: args.blocker.reason,
          resolutionOwnerId: args.blocker.resolutionOwnerId,
          flaggedAt: options.stamp(args.blocker.flaggedOffset, 15),
        }
      : null,
    notes,
    createdAt: options.stamp(args.createdOffset, 9),
    updatedAt: timestamps[timestamps.length - 1],
  }
}

/** Wraps an event with its schedule and organising lead. */
function buildEvent(
  args: Omit<ClubEvent, 'createdAt'>,
  createdOffset: number,
  options: SeedOptions,
): ClubEvent {
  return { ...args, createdAt: options.stamp(createdOffset, 8) }
}

/** Creates the full seeded workspace for a given reference date. */
export function createSeedState(reference = new Date()): ClubDeskState {
  const today = todayISO(reference)
  const options: SeedOptions = {
    today,
    reference,
    day: (offset) => addDaysISO(today, offset),
    stamp: (offset, hour = 10) => {
      const date = new Date(`${addDaysISO(today, offset)}T00:00:00.000Z`)
      date.setUTCHours(hour, 0, 0, 0)
      return date.toISOString()
    },
  }

  const events: ClubEvent[] = [
    buildEvent(
      {
        id: 'synapse-26',
        title: "Annual Tech Fest — Synapse '26",
        description:
          "The club's flagship technology festival: a 24-hour hackathon, project showcase, alumni talks, and the annual awards.",
        category: 'flagship',
        date: options.day(52),
        startTime: '09:00',
        endTime: '20:00',
        venue: 'Main Auditorium & Atrium',
        leadId: 'ananya',
      },
      32,
      options,
    ),
    buildEvent(
      {
        id: 'ai-robotics-workshop',
        title: 'AI & Robotics Hands-On Workshop',
        description:
          'A practical session on sensor calibration, motor control, and safe prototyping for first-time builders.',
        category: 'workshop',
        date: options.day(5),
        startTime: '10:00',
        endTime: '13:00',
        venue: 'Robotics Lab, Block C',
        leadId: 'dev',
      },
      18,
      options,
    ),
    buildEvent(
      {
        id: 'freshers-orientation',
        title: "Freshers' Orientation & Club Fair",
        description:
          "Welcome the incoming batch, introduce the club's verticals, and run the annual sign-up fair.",
        category: 'community',
        date: options.day(-89),
        startTime: '09:30',
        endTime: '14:00',
        venue: 'Central Quadrangle',
        leadId: 'meera',
      },
      120,
      options,
    ),
    buildEvent(
      {
        id: 'design-systems-101',
        title: 'Design Systems 101',
        description:
          'A hands-on introduction to type scales, spacing tokens, and reusable components in Figma.',
        category: 'workshop',
        date: options.day(-20),
        startTime: '15:00',
        endTime: '17:00',
        venue: 'Seminar Hall B',
        leadId: 'rohan',
      },
      46,
      options,
    ),
  ]

  const tasks: Task[] = [
    /* ------------------------------- Synapse '26 ------------------------------ */
    buildTask(
      {
        id: 'syn-01',
        eventId: 'synapse-26',
        title: 'Secure auditorium AV clearance',
        description: 'Confirm the LED wall, stage audio, and projector handover with the Dean’s Office.',
        ownerId: 'riya',
        dueOffset: -2,
        status: 'blocked',
        priority: 'high',
        createdOffset: -26,
        blocker: {
          reason:
            "Auditorium AV clearance is pending from the Dean's Office. We need written approval for the 9m LED wall before the stage layout can be confirmed.",
          resolutionOwnerId: 'riya',
          flaggedOffset: -6,
        },
        notes: [
          {
            authorId: 'riya',
            body: 'Called the Dean’s office on Monday. They asked for the final stage plan before signing the AV request.',
            offset: -5,
          },
          {
            authorId: 'ananya',
            body: 'Holding the sponsor backdrop order until the LED wall size is confirmed.',
            offset: -3,
          },
        ],
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-02',
        eventId: 'synapse-26',
        title: 'Confirm sponsor logo assets',
        description: 'Collect final vector logos and usage notes from the title sponsor.',
        ownerId: 'rohan',
        dueOffset: -1,
        status: 'blocked',
        priority: 'high',
        createdOffset: -24,
        blocker: {
          reason:
            'The title sponsor’s logo pack is delayed. The design team cannot lock the backdrop or certificates until the final vector files arrive.',
          resolutionOwnerId: 'ananya',
          flaggedOffset: -4,
        },
        notes: [
          {
            authorId: 'rohan',
            body: 'Requested the asset pack again. Sponsor contact says their brand team is reviewing the lockup.',
            offset: -2,
          },
        ],
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-03',
        eventId: 'synapse-26',
        title: 'Publish hackathon registration page',
        ownerId: 'meera',
        dueOffset: 3,
        status: 'in_progress',
        priority: 'high',
        createdOffset: -21,
        description: 'Publish the sign-up form, eligibility copy, and participant guidelines.',
        notes: [
          {
            authorId: 'meera',
            body: 'Form fields are final. Waiting for Ananya to approve the participant guidelines before publishing.',
            offset: -1,
          },
        ],
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-04',
        eventId: 'synapse-26',
        title: 'Finalize judging panels',
        ownerId: 'ananya',
        dueOffset: 10,
        status: 'todo',
        priority: 'high',
        createdOffset: -18,
        description: 'Confirm three judges per track and share the scoring rubric.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-05',
        eventId: 'synapse-26',
        title: 'Book alumni speaker travel',
        ownerId: 'riya',
        dueOffset: 14,
        status: 'todo',
        priority: 'medium',
        createdOffset: -17,
        description: 'Confirm train/flight details and submit the reimbursement request.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-06',
        eventId: 'synapse-26',
        title: 'Design stage backdrop',
        ownerId: 'rohan',
        dueOffset: 7,
        status: 'todo',
        priority: 'high',
        createdOffset: -16,
        description: 'Prepare a sponsor-safe backdrop and a print-ready file for the vendor.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-07',
        eventId: 'synapse-26',
        title: 'Print volunteer badges',
        ownerId: 'meera',
        dueOffset: 5,
        status: 'done',
        priority: 'low',
        createdOffset: -15,
        description: 'Print 40 badges with name, vertical, and emergency contact.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-08',
        eventId: 'synapse-26',
        title: 'Build event microsite',
        ownerId: 'dev',
        dueOffset: 12,
        status: 'in_progress',
        priority: 'high',
        createdOffset: -20,
        description: 'Ship a one-page site with schedule, FAQ, and sponsor credits.',
        notes: [
          {
            authorId: 'dev',
            body: 'Schedule and FAQ sections are live on preview. Sponsor credits are waiting on the asset pack.',
            offset: -1,
          },
        ],
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-09',
        eventId: 'synapse-26',
        title: 'Draft opening ceremony run sheet',
        ownerId: 'ananya',
        dueOffset: 20,
        status: 'in_progress',
        priority: 'medium',
        createdOffset: -12,
        description: 'Timebox the welcome, sponsor address, and awards handoff.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-10',
        eventId: 'synapse-26',
        title: 'Confirm food vendor',
        ownerId: 'aditi',
        dueOffset: 8,
        status: 'done',
        priority: 'medium',
        createdOffset: -14,
        description: 'Lock the menu, headcount deadline, and delivery window.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-11',
        eventId: 'synapse-26',
        title: 'Set Wi-Fi capacity for hackathon',
        ownerId: 'dev',
        dueOffset: -5,
        status: 'done',
        priority: 'high',
        createdOffset: -22,
        description: 'Request a temporary access point profile for 120 devices.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-12',
        eventId: 'synapse-26',
        title: 'Collect department nominations',
        ownerId: 'meera',
        dueOffset: 1,
        status: 'todo',
        priority: 'medium',
        createdOffset: -9,
        description: 'Ask each department for two project nominations by Friday.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-13',
        eventId: 'synapse-26',
        title: 'Reserve overflow parking',
        ownerId: 'aditi',
        dueOffset: 15,
        status: 'done',
        priority: 'low',
        createdOffset: -11,
        description: 'Request 30 visitor passes for the atrium entrance.',
      },
      options,
    ),
    buildTask(
      {
        id: 'syn-14',
        eventId: 'synapse-26',
        title: 'Approve emergency plan',
        ownerId: 'ananya',
        dueOffset: 18,
        status: 'todo',
        priority: 'medium',
        createdOffset: -8,
        description: 'Walk through evacuation routes with the venue safety officer.',
      },
      options,
    ),

    /* --------------------------- Robotics workshop --------------------------- */
    buildTask(
      {
        id: 'ws-01',
        eventId: 'ai-robotics-workshop',
        title: 'Confirm lab safety clearance',
        description: 'Get the signed robotics lab access form before kits can be staged.',
        ownerId: 'aditi',
        dueOffset: -2,
        status: 'blocked',
        priority: 'high',
        createdOffset: -14,
        blocker: {
          reason:
            'The robotics lab access form is still with the department office. We cannot pre-stage kits without the signed safety clearance from the lab in-charge.',
          resolutionOwnerId: 'dev',
          flaggedOffset: -3,
        },
        notes: [
          {
            authorId: 'aditi',
            body: 'Submitted the form with the Dean’s signature on Tuesday. Following up with the lab in-charge tomorrow morning.',
            offset: -2,
          },
        ],
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-02',
        eventId: 'ai-robotics-workshop',
        title: 'Charge and label 20 robot kits',
        ownerId: 'dev',
        dueOffset: 1,
        status: 'in_progress',
        priority: 'high',
        createdOffset: -10,
        description: 'Inventory sensors, label batteries, and flag missing cables.',
        notes: [
          {
            authorId: 'dev',
            body: '12 kits checked. Two ultrasonic sensors are missing; borrowing replacements from the maker lab.',
            offset: -1,
          },
        ],
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-03',
        eventId: 'ai-robotics-workshop',
        title: 'Publish participant prerequisites',
        ownerId: 'rohan',
        dueOffset: 0,
        status: 'todo',
        priority: 'medium',
        createdOffset: -9,
        description: 'Share the laptop setup guide and safety rules with registrants.',
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-04',
        eventId: 'ai-robotics-workshop',
        title: 'Print calibration guides',
        ownerId: 'meera',
        dueOffset: 2,
        status: 'todo',
        priority: 'low',
        createdOffset: -8,
        description: 'Print 25 double-sided guides and two large reference sheets.',
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-05',
        eventId: 'ai-robotics-workshop',
        title: 'Recruit two lab assistants',
        ownerId: 'meera',
        dueOffset: 3,
        status: 'done',
        priority: 'medium',
        createdOffset: -11,
        description: 'Confirm two senior students to help with kit setup.',
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-06',
        eventId: 'ai-robotics-workshop',
        title: 'Send reminder to registrants',
        ownerId: 'rohan',
        dueOffset: 4,
        status: 'todo',
        priority: 'medium',
        createdOffset: -7,
        description: 'Send timing, venue, and laptop instructions.',
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-07',
        eventId: 'ai-robotics-workshop',
        title: 'Prepare backup venue plan',
        ownerId: 'ananya',
        dueOffset: 4,
        status: 'todo',
        priority: 'medium',
        createdOffset: -6,
        description: 'Hold Seminar Hall A in case lab access is delayed.',
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-08',
        eventId: 'ai-robotics-workshop',
        title: 'Confirm mentor availability',
        ownerId: 'ananya',
        dueOffset: -4,
        status: 'done',
        priority: 'medium',
        createdOffset: -13,
        description: 'Two mentors confirmed for the full session.',
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-09',
        eventId: 'ai-robotics-workshop',
        title: 'Test projector and HDMI adapters',
        ownerId: 'aditi',
        dueOffset: -1,
        status: 'in_progress',
        priority: 'medium',
        createdOffset: -5,
        description: 'Check both adapters and the lab speaker before the session.',
      },
      options,
    ),
    buildTask(
      {
        id: 'ws-10',
        eventId: 'ai-robotics-workshop',
        title: 'Label spare parts bins',
        ownerId: 'dev',
        dueOffset: 2,
        status: 'done',
        priority: 'low',
        createdOffset: -8,
        description: 'Sort motors, wheels, and jumper cables into labelled bins.',
      },
      options,
    ),

    /* ----------------------- Past: Freshers' Orientation --------------------- */
    ...(
      [
        ['ori-01', 'Book the Central Quadrangle', 'aditi', -100, 'medium'],
        ['ori-02', 'Print club brochures', 'rohan', -96, 'medium'],
        ['ori-03', 'Confirm faculty welcome address', 'ananya', -94, 'high'],
        ['ori-04', 'Organize volunteer roster', 'meera', -93, 'medium'],
        ['ori-05', 'Design welcome banner', 'rohan', -95, 'low'],
        ['ori-06', 'Arrange PA system', 'aditi', -92, 'medium'],
        ['ori-07', 'Publish orientation schedule', 'meera', -91, 'high'],
        ['ori-08', 'Set up sign-up booths', 'dev', -89, 'medium'],
      ] as Array<[string, string, string, number, Priority]>
    ).map(([id, title, ownerId, dueOffset, priority]) =>
      buildTask(
        {
          id,
          eventId: 'freshers-orientation',
          title,
          ownerId,
          dueOffset,
          status: 'done',
          priority,
          createdOffset: -110,
        },
        options,
      ),
    ),

    /* ------------------------- Past: Design Systems 101 ---------------------- */
    ...(
      [
        ['ds-01', 'Outline the workshop curriculum', 'rohan', -30, 'high'],
        ['ds-02', 'Build the Figma starter file', 'dev', -27, 'high'],
        ['ds-03', 'Book Seminar Hall B', 'aditi', -26, 'medium'],
        ['ds-04', 'Share pre-read with registrants', 'meera', -24, 'medium'],
        ['ds-05', 'Print practice worksheets', 'meera', -22, 'low'],
        ['ds-06', 'Test projector and fonts', 'dev', -20, 'medium'],
      ] as Array<[string, string, string, number, Priority]>
    ).map(([id, title, ownerId, dueOffset, priority]) =>
      buildTask(
        {
          id,
          eventId: 'design-systems-101',
          title,
          ownerId,
          dueOffset,
          status: 'done',
          priority,
          createdOffset: -40,
        },
        options,
      ),
    ),
  ]

  const activity = buildSeedActivity(tasks)
  return {
    version: STATE_VERSION,
    currentMemberId: 'riya',
    members,
    events,
    tasks,
    activity,
    theme: 'light',
    seededAt: reference.toISOString(),
  }
}

/**
 * Derives the audit trail from seeded tasks.
 * This keeps blocker timelines and notes consistent with task state without a
 * hand-maintained list that can drift.
 */
function buildSeedActivity(tasks: Task[]): ActivityEntry[] {
  const entries: ActivityEntry[] = []

  for (const task of tasks) {
    const creator = task.ownerId ?? 'riya'
    entries.push({
      id: `${task.id}-created`,
      eventId: task.eventId,
      taskId: task.id,
      actorId: creator,
      kind: 'task_created',
      message: `created “${task.title}”`,
      createdAt: task.createdAt,
    })

    if (task.blocker) {
      entries.push({
        id: `${task.id}-blocked`,
        eventId: task.eventId,
        taskId: task.id,
        actorId: task.ownerId ?? 'riya',
        kind: 'blocker_flagged',
        message: `flagged a blocker on “${task.title}”`,
        createdAt: task.blocker.flaggedAt,
      })
    }

    for (const note of task.notes) {
      entries.push({
        id: `${note.id}-activity`,
        eventId: task.eventId,
        taskId: task.id,
        actorId: note.authorId,
        kind: 'note_added',
        message: `added a progress note on “${task.title}”`,
        createdAt: note.createdAt,
      })
    }

    if (task.status === 'done') {
      entries.push({
        id: `${task.id}-done`,
        eventId: task.eventId,
        taskId: task.id,
        actorId: creator,
        kind: 'status_changed',
        message: `marked “${task.title}” done`,
        createdAt: task.updatedAt,
      })
    }
  }

  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 250)
}

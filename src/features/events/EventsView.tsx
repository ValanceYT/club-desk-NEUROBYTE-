/**
 * Events hub.
 * The central switchboard for List, Grid, Calendar, and Timeline layouts, plus
 * upcoming/past filtering and the role-gated "New event" action.
 */
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  CalendarRange,
  LayoutGrid,
  List,
  LockKeyhole,
  Plus,
} from 'lucide-react'
import type { EventTimeFilter, EventsViewMode } from '../../types'
import { todayISO } from '../../lib/date'
import { summarizeEvents } from '../../lib/metrics'
import { useClubDesk } from '../../store/clubDeskContext'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { EventFormModal } from './EventFormModal'
import { EventSummaryCard, EventSummaryRow } from './EventSummaryCard'
import { EventsCalendar } from './EventsCalendar'
import { EventsTimeline } from './EventsTimeline'

const viewOptions = [
  { value: 'list' as const, label: 'List', icon: List },
  { value: 'grid' as const, label: 'Grid', icon: LayoutGrid },
  { value: 'calendar' as const, label: 'Calendar', icon: CalendarDays },
  { value: 'timeline' as const, label: 'Timeline', icon: CalendarRange },
]

export function EventsView() {
  const { state, permissions } = useClubDesk()
  const navigate = useNavigate()
  const [view, setView] = useState<EventsViewMode>('grid')
  const [timeFilter, setTimeFilter] = useState<EventTimeFilter>('upcoming')
  const [formOpen, setFormOpen] = useState(false)
  const today = todayISO()

  const summaries = useMemo(() => summarizeEvents(state.events, state.tasks, today), [state.events, state.tasks, today])
  const visible = useMemo(() => {
    if (timeFilter === 'upcoming') return summaries.filter((item) => item.event.date >= today)
    if (timeFilter === 'past') return summaries.filter((item) => item.event.date < today).reverse()
    return summaries
  }, [summaries, timeFilter, today])

  const visibleEvents = useMemo(
    () => [...visible].sort((a, b) => a.event.date.localeCompare(b.event.date)),
    [visible],
  )
  const memberById = useMemo(
    () => new Map(state.members.map((member) => [member.id, member])),
    [state.members],
  )

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Workspace"
        title="Events"
        description="Every club event, its lead, and how ready it really is. Switch between operational lists and a calendar view."
        actions={
          permissions.canCreateEvents ? (
            <Button variant="primary" onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New event
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-faint">
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
              Leads can create events
            </span>
          )
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          options={[
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'past', label: 'Past' },
            { value: 'all', label: 'All' },
          ]}
          value={timeFilter}
          onChange={setTimeFilter}
          ariaLabel="Filter events by time"
        />
        <SegmentedControl options={viewOptions} value={view} onChange={setView} ariaLabel="Event layout" />
      </div>

      <p className="mt-3 text-xs text-muted">
        {visible.length} {visible.length === 1 ? 'event' : 'events'} ·{' '}
        {timeFilter === 'past' ? 'Archive' : timeFilter === 'upcoming' ? 'Ahead of us' : 'Full calendar'}
      </p>

      <div className="mt-4">
        {visible.length === 0 ? (
          <Card>
            <EmptyState
              icon={CalendarDays}
              title={timeFilter === 'past' ? 'No past events yet' : 'No events here yet'}
              description={
                timeFilter === 'past'
                  ? 'Completed events will appear here as the club calendar grows.'
                  : 'Create the first event to give the team a shared plan, owners, and deadlines.'
              }
              action={
                permissions.canCreateEvents && timeFilter !== 'past' ? (
                  <Button variant="primary" size="sm" onClick={() => setFormOpen(true)}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    New event
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : view === 'list' ? (
          <Card className="overflow-hidden">
            {visible.map((summary) => (
              <EventSummaryRow
                key={summary.event.id}
                summary={summary}
                lead={memberById.get(summary.event.leadId)}
              />
            ))}
          </Card>
        ) : view === 'grid' ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((summary) => (
              <EventSummaryCard
                key={summary.event.id}
                summary={summary}
                lead={memberById.get(summary.event.leadId)}
              />
            ))}
          </div>
        ) : view === 'calendar' ? (
          <EventsCalendar events={visibleEvents.map((item) => item.event)} tasks={state.tasks} />
        ) : (
          <EventsTimeline
            events={visibleEvents.map((item) => item.event)}
            tasks={state.tasks}
            members={state.members}
          />
        )}
      </div>

      {formOpen ? (
        <EventFormModal
          open
          onClose={() => setFormOpen(false)}
          onSaved={(event) => navigate(`/events/${event.id}`)}
        />
      ) : null}
    </div>
  )
}

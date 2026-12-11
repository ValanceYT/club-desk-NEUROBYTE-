/**
 * Settings.
 *
 * A transparent demo control room: who you are, what your role can do, the
 * appearance preference, and the one destructive action (reset the demo). There
 * is no hidden configuration; everything the app persists is described here.
 */
import { useState } from 'react'
import {
  Check,
  CheckCircle2,
  Database,
  Minus,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react'
import type { Member, Role } from '../../types'
import { ROLE_META } from '../../types'
import { formatTimestamp } from '../../lib/date'
import { getPermissions } from '../../lib/permissions'
import { STORAGE_KEY } from '../../lib/storage'
import { useClubDesk } from '../../store/clubDeskContext'
import { useToast } from '../../components/ui/toastContext'
import { Avatar } from '../../components/ui/Avatar'
import { RoleBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PageHeader } from '../../components/ui/PageHeader'

const roleOrder: Role[] = ['admin', 'lead', 'member']

const permissionRows: Array<{
  label: string
  description: string
  allowed: Record<Role, boolean>
}> = [
  {
    label: 'Create and edit events',
    description: 'Set the date, venue, lead, and goal.',
    allowed: { admin: true, lead: true, member: false },
  },
  {
    label: 'Create and assign tasks',
    description: 'Add work, set owners, due dates, and priority.',
    allowed: { admin: true, lead: true, member: false },
  },
  {
    label: 'Delete tasks',
    description: 'Remove work that is no longer needed.',
    allowed: { admin: true, lead: true, member: false },
  },
  {
    label: 'Resolve blockers',
    description: 'Clear the dependency and return work to In Progress.',
    allowed: { admin: true, lead: true, member: false },
  },
  {
    label: 'Update assigned tasks',
    description: 'Move status, add notes, flag blockers on your own work.',
    allowed: { admin: true, lead: true, member: true },
  },
]

/** One role tile in the "view as" grid. */
function MemberTile({
  member,
  active,
  onSelect,
}: {
  member: Member
  active: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
        active
          ? 'border-accent/30 bg-accent-soft/60 shadow-card'
          : 'border-hairline bg-surface hover:bg-surface-secondary'
      }`}
    >
      <Avatar member={member} size="md" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[13px] font-semibold text-ink">{member.name}</span>
          {active ? <Check className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" /> : null}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5">
          <RoleBadge role={member.role} />
          <span className="truncate text-[10px] text-muted">{member.title}</span>
        </span>
      </span>
    </button>
  )
}

export function SettingsView() {
  const { state, currentMember, switchMember, setTheme, resetDemo } = useClubDesk()
  const { toast } = useToast()
  const [confirmReset, setConfirmReset] = useState(false)
  const permissions = getPermissions(currentMember)

  function choose(member: Member) {
    if (member.id === currentMember.id) return
    switchMember(member.id)
    toast({
      title: `Viewing as ${member.name}`,
      description: `${ROLE_META[member.role].label} · permissions updated`,
      tone: 'info',
    })
  }

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Demo identity, appearance, role permissions, and the local data behind Club Desk."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="grid gap-5">
          <Card className="p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.09em] text-faint">Signed in as</p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar member={currentMember} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-[16px] font-semibold tracking-[-0.02em]">{currentMember.name}</p>
                <p className="text-[12px] text-muted">{currentMember.title}</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <RoleBadge role={currentMember.role} />
                  <span className="truncate text-[10px] text-faint">{currentMember.email}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-surface-secondary px-3 py-2.5 text-[11px] leading-5 text-muted">
              {permissions.isManager
                ? 'Managers plan events, assign work, and resolve blockers.'
                : 'Members update their assigned tasks, add progress notes, and flag blockers.'}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Appearance</h2>
            <p className="mt-0.5 text-[11px] text-muted">The choice is saved with your workspace.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(
                [
                  { value: 'light' as const, label: 'Light', icon: Sun },
                  { value: 'dark' as const, label: 'Dark', icon: Moon },
                ]
              ).map((option) => {
                const active = state.theme === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? 'border-accent/30 bg-accent-soft/60 text-accent-strong'
                        : 'border-hairline bg-surface text-muted hover:bg-surface-secondary'
                    }`}
                  >
                    <option.icon className="h-4 w-4" aria-hidden="true" />
                    <span className="text-[12px] font-medium">{option.label}</span>
                    {active ? <Check className="ml-auto h-3.5 w-3.5" aria-hidden="true" /> : null}
                  </button>
                )
              })}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
              <Database className="h-4 w-4 text-faint" aria-hidden="true" />
              <h2 className="text-[14px] font-semibold">Local data</h2>
            </div>
            <div className="space-y-3 p-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">Storage key</p>
                <p className="mt-1 break-all rounded-lg bg-surface-secondary px-2.5 py-1.5 font-mono text-[10px] text-muted">
                  {STORAGE_KEY}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <span className="text-muted">Demo seeded</span>
                <span className="tnum text-ink">{formatTimestamp(state.seededAt)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <span className="text-muted">Members · events · tasks</span>
                <span className="tnum text-ink">
                  {state.members.length} · {state.events.length} · {state.tasks.length}
                </span>
              </div>
              <p className="text-[10px] leading-4 text-faint">
                Everything stays in this browser. No account, server, or API key is used. Resetting
                restores the realistic demo data and keeps your theme.
              </p>
              <Button variant="secondary" size="sm" onClick={() => setConfirmReset(true)}>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset demo data
              </Button>
            </div>
          </Card>
        </div>

        <div className="grid gap-5">
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-hairline px-4 py-3.5">
              <Users className="h-4 w-4 text-faint" aria-hidden="true" />
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Switch account</h2>
                <p className="text-[11px] text-muted">Try the same workspace as a different role.</p>
              </div>
            </div>
            <div className="grid gap-2 p-3 sm:grid-cols-2">
              {state.members.map((member) => (
                <MemberTile
                  key={member.id}
                  member={member}
                  active={member.id === currentMember.id}
                  onSelect={() => choose(member)}
                />
              ))}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-hairline px-4 py-3.5">
              <ShieldCheck className="h-4 w-4 text-faint" aria-hidden="true" />
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Role permissions</h2>
                <p className="text-[11px] text-muted">What each seat can do in this demo.</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-hairline bg-surface-secondary">
                    <th scope="col" className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.07em] text-faint">
                      Capability
                    </th>
                    {roleOrder.map((role) => (
                      <th
                        key={role}
                        scope="col"
                        className={`px-2 py-2 text-center text-[10px] font-semibold ${
                          role === currentMember.role ? 'text-accent-strong' : 'text-faint'
                        }`}
                      >
                        {ROLE_META[role].shortLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {permissionRows.map((row) => (
                    <tr key={row.label} className="border-b border-hairline last:border-b-0">
                      <td className="px-4 py-2.5">
                        <p className="text-[11px] font-medium text-ink">{row.label}</p>
                        <p className="text-[10px] text-faint">{row.description}</p>
                      </td>
                      {roleOrder.map((role) => (
                        <td key={role} className="px-2 py-2.5 text-center">
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${
                              row.allowed[role]
                                ? 'bg-success-soft text-success-strong'
                                : 'bg-surface-tertiary text-faint'
                            }`}
                            title={`${row.allowed[role] ? 'Allowed' : 'Not allowed'} for ${ROLE_META[role].label}`}
                          >
                            {row.allowed[role] ? (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            )}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-hairline px-4 py-2.5 text-[10px] leading-4 text-faint">
              Members can only update tasks assigned to them. Managers can work across every event.
            </p>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset demo data?"
        description="This restores the seeded events, tasks, blockers, and activity. Any changes you made in this browser will be replaced. Your theme preference is kept."
        confirmLabel="Reset data"
        onConfirm={() => {
          resetDemo()
          toast({ title: 'Demo data restored', description: 'The seeded workspace is back.', tone: 'success' })
        }}
      />
    </div>
  )
}

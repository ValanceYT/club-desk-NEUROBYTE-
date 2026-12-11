/**
 * 404 route.
 * Keeps unknown URLs inside the app shell with a clear route back, instead of a
 * dead end or a raw server 404.
 */
import { Compass } from 'lucide-react'
import { ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'

export function NotFoundView() {
  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Not found"
        title="That page is not on the desk"
        description="The link may be out of date, or the page may have moved. The workspace is still right here."
      />
      <Card>
        <EmptyState
          icon={Compass}
          title="Nothing at this address"
          description="Head back to the dashboard for the active blockers, upcoming events, and your own task list."
          action={
            <ButtonLink to="/" variant="primary" size="sm">
              Return to dashboard
            </ButtonLink>
          }
        />
      </Card>
    </div>
  )
}

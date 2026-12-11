import { Lock } from 'lucide-react'

import EmptyState from '@/app/_components/shared/EmptyState'

/** Operations not on the run (spec M6-04 AC-10, web M6-04b Error behavior, M6-09 AC-8). */
const NotAssigned = () => (
  <EmptyState
    icon={<Lock />}
    title="You are not assigned to this trip run"
    description="Operations see and add expenses only on the trip runs they work on. Ask the super admin or someone on this run to add you."
  />
)

export default NotAssigned

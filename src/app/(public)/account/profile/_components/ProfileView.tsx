'use client'

import AccountCard from '@/app/(public)/account/profile/_components/AccountCard'
import DetailsForm from '@/app/(public)/account/profile/_components/DetailsForm'
import PasswordCard from '@/app/(public)/account/profile/_components/PasswordCard'
import ProfileBand from '@/app/(public)/account/profile/_components/ProfileBand'
import type { components } from '@/lib/api/generated/schema'
import { useState } from 'react'

type Me = components['schemas']['MeResponseDto']

/**
 * The profile page (spec M2-07, mockup m2-12): the band over the details card, with the Account and Password cards
 * beside it from 1024 px. A save replaces the user here, so the band shows the new name and city at once (AC-4).
 */
const ProfileView = ({ user: initial }: { user: Me }) => {
  const [user, setUser] = useState(initial)
  return (
    <>
      <ProfileBand user={user} />
      <div className="relative mx-auto -mt-16 w-full max-w-page px-gutter pb-section">
        <div className="grid items-start gap-6 lg:grid-cols-feature">
          <DetailsForm user={user} onSaved={setUser} />
          <div className="grid gap-6">
            <AccountCard user={user} />
            <PasswordCard signInMethods={user.signInMethods} />
          </div>
        </div>
      </div>
    </>
  )
}

export default ProfileView

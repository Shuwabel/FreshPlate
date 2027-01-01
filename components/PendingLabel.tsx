'use client'

import { useLinkStatus } from 'next/link'
import { LoaderCircle } from 'lucide-react'

/** Put inside a button-styled Link: a ring takes the label's place until the next screen arrives. */
export default function PendingLabel({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus()
  return (
    <>
      <span className={pending ? 'opacity-0' : undefined}>{children}</span>
      {pending && <LoaderCircle className="absolute animate-spin" aria-hidden="true" />}
      <span className="sr-only" role="status">{pending ? 'Opening' : ''}</span>
    </>
  )
}

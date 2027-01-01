'use client'

import Link from 'next/link'
import { createContext, useContext, useState, type ComponentProps, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import PendingLabel from '@/components/PendingLabel'

const ServingsContext = createContext<[number, Dispatch<SetStateAction<number>>] | null>(null)

/** The servings picked on a recipe page, shared by every button that leads into cook mode. */
export function ServingsProvider({ initial, children }: { initial: number; children: ReactNode }) {
  const state = useState(initial)
  return <ServingsContext.Provider value={state}>{children}</ServingsContext.Provider>
}

export function useServings() {
  const state = useContext(ServingsContext)
  if (!state) throw new Error('useServings needs a ServingsProvider')
  return state
}

export function CookLink({ slug, children, ...props }: Omit<ComponentProps<typeof Link>, 'href'> & { slug: string }) {
  const [servings] = useServings()
  return (
    <Link {...props} href={`/recipe/${slug}/cook?servings=${servings}`}>
      <PendingLabel>{children}</PendingLabel>
    </Link>
  )
}

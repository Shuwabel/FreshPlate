import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <h1 className="display text-4xl md:text-6xl">Page not found</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild><Link href="/explore">Find a recipe</Link></Button>
        <Button asChild variant="outline"><Link href="/">Home</Link></Button>
      </div>
    </div>
  )
}

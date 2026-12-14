'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import Reveal from '@/components/common/Reveal'
import { useCms } from '@/lib/useCms'
import { getCategoryTiles } from '@/app/(store)/_services/home.api'
import { Skeleton } from '@/components/ui/skeleton'

export default function CategoryTiles() {
  useCms()
  const { tiles, isLoading, isError } = getCategoryTiles()

  return (
    <section className="mt-24">
      <Reveal className="mb-10 flex items-end justify-between">
        <h2 className="font-display text-2xl sm:text-4xl">Popular <span className="text-accent">Categories</span></h2>
      </Reveal>
    <div className="grid gap-4 lg:grid-cols-3">
      {isLoading && (
        <div role="status" aria-label="Loading categories" className="col-span-full grid gap-4 lg:grid-cols-3">
          <span className="sr-only">Loading categories…</span>
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="relative aspect-[16/10] overflow-hidden rounded-[3px] border border-border bg-card/60 p-6">
              <div className="flex h-full items-end justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-8 w-36 rounded-sm" />
                  <Skeleton className="h-3 w-24 rounded-sm" />
                </div>
                <Skeleton className="size-14 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}
      {isError && (
        <div className="col-span-full text-center text-sm text-destructive">Failed to load categories</div>
      )}
      {tiles.length === 0 && !isLoading && !isError && (
        <div className="col-span-full text-center text-sm text-muted-foreground">No categories available</div>
      )}
      {tiles.map((c, k) => (
        <Reveal key={c.cat} delay={k * 0.1}>
          <Link href={`/shop?cat=${encodeURIComponent(c.cat)}`} className="group relative block aspect-[16/10] overflow-hidden rounded-[3px] bg-foreground">
            <Image fill sizes="(max-width: 1024px) 100vw, 33vw" src={c.image!} alt={c.title} className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-[1200ms] group-hover:scale-110 group-hover:opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-background">
              <div>
                <h2 className="font-display text-[clamp(1.5rem,9vw,2.5rem)] transition-transform duration-500 group-hover:translate-x-3">{c.title}</h2>
                <p className="label-mono text-background/70">{c.note}</p>
              </div>
              <span className="grid h-14 w-14 place-items-center rounded-full bg-background text-foreground transition duration-500 group-hover:rotate-45 group-hover:bg-accent group-hover:text-accent-foreground"><ArrowUpRight /></span>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
    </section>
  )
}

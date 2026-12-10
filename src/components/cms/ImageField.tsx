'use client'

import { CmsButton } from "@/components/ui/button";
import Image from 'next/image'
import { useRef } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { Input } from '@/components/cms/ui';

const readImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

type Props = { value: string; onChange: (v: string) => void; placeholder?: string }

/** Image URL input with local-file upload (stored as data URL in memory). */
export default function ImageField({ value, onChange, placeholder = 'https://…' }: Props) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div className="flex items-center gap-2">
      <div className="size-10 shrink-0 overflow-hidden rounded border border-border bg-muted">
        {value && <Image width={40} height={40} src={value} alt="" className="size-full object-cover" />}
      </div>
      <Input value={value.startsWith('data:') ? 'Uploaded image' : value} readOnly={value.startsWith('data:')} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) onChange(await readImage(f)); e.target.value = '' }} />
      <CmsButton variant="outline" size="icon" aria-label="Upload image" onClick={() => ref.current?.click()}><ImagePlus className="size-4" /></CmsButton>
      {value && <CmsButton size="icon" variant="ghost" aria-label="Clear image" onClick={() => onChange('')}><X className="size-4" /></CmsButton>}
    </div>
  )
}

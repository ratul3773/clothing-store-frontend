'use client'

import Select from '@/components/ui/select'
import { SORT_OPTIONS } from '@/app/(store)/shop/_constants/shop.constants'

export default function ProductSort({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <Select label="Sort" value={value} onChange={onChange} className="w-52" options={SORT_OPTIONS} />
}

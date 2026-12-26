'use client'
import { cn } from '@/lib/utils'

export function UserAvatar({ avatar, customAvatar, size = 'md' }: { avatar: string; customAvatar?: string; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'lg' ? 'size-16 text-3xl' : size === 'sm' ? 'size-8 text-base' : 'size-12 text-2xl'
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-primary bg-popover shadow-sm', s)}>
      {customAvatar ? <img src={customAvatar} alt="" className="size-full object-cover" /> : avatar}
    </span>
  )
}

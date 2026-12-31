import { ChevronRightIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'

/** Opens the page of one row in a table. */
export function RowLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className={buttonVariants({ variant: 'ghost', className: 'h-auto min-h-8 shrink text-left whitespace-normal' })}
    >
      {children}
      <ChevronRightIcon className="size-3 text-muted-foreground" />
    </Link>
  )
}

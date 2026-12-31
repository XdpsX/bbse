import { BellIcon, BellOffIcon, SearchIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'

/** Only the look for now: nothing searches everything yet, and no service sends notifications. */
export function HeaderTools() {
  const { t } = useTranslation()
  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <div className="relative hidden md:block">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          className="w-56 pl-8 lg:w-72"
          aria-label={t('header.search')}
          placeholder={t('header.search')}
        />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon" aria-label={t('header.notifications')} />}
        >
          <BellIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{t('header.notifications')}</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <div className="flex flex-col items-center gap-3 py-10 text-sm text-muted-foreground">
            <BellOffIcon className="size-8" />
            {t('header.noNotifications')}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

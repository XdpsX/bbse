import { ChevronsUpDownIcon, LogOutIcon, MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'
import { LANGUAGES } from '@/i18n'
import { currentUser } from '@/lib/current-user'
import { setTheme, THEMES, useTheme } from '@/lib/theme'

const THEME_ICONS = { light: SunIcon, dark: MoonIcon, system: MonitorIcon }

export function NavUser() {
  const { t, i18n } = useTranslation()
  const { isMobile } = useSidebar()
  const theme = useTheme()
  const language = i18n.language as keyof typeof LANGUAGES

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" aria-label={t('user.menu')} />}>
            <UserIdentity />
            <ChevronsUpDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-auto min-w-60" side={isMobile ? 'top' : 'right'} align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-2 font-normal text-foreground">
                <UserIdentity />
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                {t('app.language')}
                <span className="text-muted-foreground">{LANGUAGES[language]}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-36">
                <DropdownMenuRadioGroup value={language} onValueChange={(code) => i18n.changeLanguage(code)}>
                  {Object.entries(LANGUAGES).map(([code, name]) => (
                    <DropdownMenuRadioItem key={code} value={code}>
                      {name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                {t('theme.title')}
                <span className="text-muted-foreground">{t(`theme.${theme}`)}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-36">
                <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
                  {THEMES.map((option) => {
                    const Icon = THEME_ICONS[option]
                    return (
                      <DropdownMenuRadioItem key={option} value={option}>
                        <Icon />
                        {t(`theme.${option}`)}
                      </DropdownMenuRadioItem>
                    )
                  })}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            {/* Works once there is a login. */}
            <DropdownMenuItem disabled>
              <LogOutIcon />
              {t('user.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function UserIdentity() {
  const { name, email } = currentUser
  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
  return (
    <>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-medium">
        {initials}
      </span>
      <span className="grid min-w-0 text-left leading-tight">
        <span className="truncate text-sm font-medium">{name}</span>
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      </span>
    </>
  )
}

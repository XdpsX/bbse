import { Collapsible } from '@base-ui/react/collapsible'
import { ChevronRightIcon, PackageIcon, StoreIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { NavUser } from './nav-user'

const SECTIONS = [
  {
    title: 'app.catalog',
    icon: PackageIcon,
    items: [
      { title: 'app.products', path: '/products' },
      { title: 'app.productVariants', path: '/product-variants' },
      { title: 'app.categories', path: '/categories' },
      { title: 'app.brands', path: '/brands' },
    ],
  },
] as const

export function AppSidebar() {
  const { t } = useTranslation()
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <StoreIcon className="size-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate font-semibold">BBSE</div>
            <div className="truncate text-xs text-muted-foreground">{t('app.backoffice')}</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {SECTIONS.map((section) => (
              <NavSection key={section.title} section={section} />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}

function NavSection({ section }: { section: (typeof SECTIONS)[number] }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { state, isMobile, setOpen, setOpenMobile } = useSidebar()
  const [isExpanded, setIsExpanded] = useState(true)
  const isIconOnly = state === 'collapsed' && !isMobile

  function toggle(expanded: boolean) {
    // The icon-only sidebar has no room for links, so the icon opens the sidebar instead.
    if (isIconOnly) {
      setOpen(true)
      setIsExpanded(true)
    } else {
      setIsExpanded(expanded)
    }
  }

  return (
    <Collapsible.Root open={isExpanded} onOpenChange={toggle} render={<SidebarMenuItem />}>
      <Collapsible.Trigger
        render={<SidebarMenuButton tooltip={t(section.title)} className="group/section" />}
      >
        <section.icon />
        <span>{t(section.title)}</span>
        <ChevronRightIcon className="ml-auto transition-transform group-data-panel-open/section:rotate-90" />
      </Collapsible.Trigger>
      <Collapsible.Panel>
        <SidebarMenuSub>
          {section.items.map((item) => (
            <SidebarMenuSubItem key={item.path}>
              <SidebarMenuSubButton
                render={<Link to={item.path} onClick={() => setOpenMobile(false)} />}
                isActive={pathname === item.path || pathname.startsWith(`${item.path}/`)}
              >
                <span>{t(item.title)}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

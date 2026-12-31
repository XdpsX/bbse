import { Fragment, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { HeaderTools } from './header-tools'

export type Crumb = { label: string; path: string }

type PageProps = {
  title: string
  /** The pages above this one. The title is added at the end. */
  parents?: Crumb[]
  actions?: ReactNode
  children: ReactNode
}

/** The bar with the breadcrumb, then the title with its buttons, then the content. */
export function Page({ title, parents = [], actions, children }: PageProps) {
  const { t } = useTranslation()
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" aria-label={t('app.toggleSidebar')} />
        <Separator orientation="vertical" className="mr-2 data-vertical:h-4 data-vertical:self-auto" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap">
            {parents.map((parent) => (
              <Fragment key={parent.path}>
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbLink className="truncate" render={<Link to={parent.path} />}>
                    {parent.label}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            ))}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <HeaderTools />
      </header>
      <main className="mx-auto grid w-full max-w-7xl gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">{title}</h1>
          <div className="flex items-center gap-4">{actions}</div>
        </div>
        {children}
      </main>
    </>
  )
}

/** Three quarters for the main work, one quarter for the rest. Stacked on small screens. */
export function PageColumns({ main, side }: { main: ReactNode; side?: ReactNode }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-4">
      <div className="grid min-w-0 gap-4 lg:col-span-3">{main}</div>
      {side && <div className="grid min-w-0 gap-4">{side}</div>}
    </div>
  )
}

type PageBlockProps = {
  title?: string
  description?: string
  action?: ReactNode
  children: ReactNode
}

export function PageBlock({ title, description, action, children }: PageBlockProps) {
  return (
    <Card>
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
          {action && <CardAction>{action}</CardAction>}
        </CardHeader>
      )}
      <CardContent>{children}</CardContent>
    </Card>
  )
}

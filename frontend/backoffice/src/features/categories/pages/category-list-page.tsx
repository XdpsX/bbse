import { ArrowDownUpIcon, FolderTreeIcon, PlusIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Page } from '@/components/layout/page'
import { ListCard } from '@/components/list-card'
import { RowLink } from '@/components/row-link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useListParams } from '@/hooks/use-list-params'
import { formatDateTime } from '@/lib/format'
import { paginate } from '@/lib/paginate'
import { cn } from '@/lib/utils'
import { CategoryVisibilityBadge } from '../components/category-visibility-badge'
import { ExpandButton } from '../components/expand-button'
import { useCategories } from '../hooks/use-categories'
import { useExpandedCategories } from '../hooks/use-expanded-categories'
import { flattenTree, expandedNodes, type CategoryNode } from '../utils/category-tree'

/** Shows the tree. Searching shows a flat list instead, because a parent may not match. */
export function CategoryListPage() {
  const { t } = useTranslation()
  const params = useListParams()
  const { data, error, refetch, isFetching } = useCategories()
  const expanded = useExpandedCategories()

  const nodes = data && flattenTree(data)
  const text = params.search.toLowerCase()
  const isTree = text === ''
  const shown = isTree
    ? nodes && expandedNodes(nodes, expanded.expandedIds)
    : nodes?.filter(({ path }) => path.toLowerCase().includes(text))
  const parentIds = nodes?.filter(({ hasChildren }) => hasChildren).map(({ category }) => category.id) ?? []
  const isAllExpanded = parentIds.every((id) => expanded.expandedIds.has(id))

  return (
    <Page
      title={t('app.categories')}
      actions={
        <div className="flex flex-wrap gap-2">
          {data && data.length > 1 && (
            <Link to="/categories/arrange" className={cn(buttonVariants({ variant: 'outline' }))}>
              <ArrowDownUpIcon />
              {t('categories.arrange')}
            </Link>
          )}
          <Link to="/categories/new" className={buttonVariants()}>
            <PlusIcon />
            {t('categories.new')}
          </Link>
        </div>
      }
    >
      <ListCard
        params={params}
        query={{ data: shown && paginate(shown, 0, shown.length || 1), error, refetch, isFetching }}
        hasPages={false}
        filters={
          isTree &&
          parentIds.length > 0 && (
            <Button
              variant="ghost"
              className="mr-auto"
              onClick={() => expanded.setExpandedIds(new Set(isAllExpanded ? [] : parentIds))}
            >
              {t(isAllExpanded ? 'categories.collapseAll' : 'categories.expandAll')}
            </Button>
          )
        }
        searchLabel={t('list.search')}
        emptyIcon={FolderTreeIcon}
        emptyText={t('categories.empty')}
      >
        {(rows) => (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">{t('fields.name')}</TableHead>
                <TableHead>{t('fields.slug')}</TableHead>
                <TableHead>{t('list.updated')}</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">{t('app.moreActions')}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((node) => (
                <CategoryRow
                  key={node.category.id}
                  node={node}
                  isTree={isTree}
                  isExpanded={expanded.expandedIds.has(node.category.id)}
                  onToggle={() => expanded.toggle(node.category.id)}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </ListCard>
    </Page>
  )
}

type RowProps = { node: CategoryNode; isTree: boolean; isExpanded: boolean; onToggle: () => void }

function CategoryRow({ node, isTree, isExpanded, onToggle }: RowProps) {
  const { t, i18n } = useTranslation()
  const { category, depth, path, hasChildren } = node
  const addLabel = t('categories.addBelowNamed', { name: category.name })
  return (
    // The table marks rows that have an open menu, which an open category is not.
    <TableRow className="has-aria-expanded:bg-transparent hover:has-aria-expanded:bg-muted/50">
      <TableCell className="whitespace-normal wrap-anywhere">
        <div className="flex items-center" style={{ paddingLeft: isTree ? `${depth * 1.5}rem` : undefined }}>
          {isTree && (
            <ExpandButton name={category.name} hasChildren={hasChildren} isExpanded={isExpanded} onToggle={onToggle} />
          )}
          <RowLink to={`/categories/${category.id}`}>{isTree ? category.name : path}</RowLink>
          <CategoryVisibilityBadge visibility={node.visibility} />
        </div>
      </TableCell>
      <TableCell className="max-w-60 truncate">{category.slug}</TableCell>
      <TableCell>{formatDateTime(category.updatedAt, i18n.language)}</TableCell>
      <TableCell>
        <Link
          to={`/categories/new?parent=${category.id}`}
          title={addLabel}
          aria-label={addLabel}
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        >
          <PlusIcon />
        </Link>
      </TableCell>
    </TableRow>
  )
}

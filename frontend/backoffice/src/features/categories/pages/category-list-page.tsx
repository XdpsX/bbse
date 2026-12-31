import { FolderTreeIcon, PlusIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Page } from '@/components/layout/page'
import { ListCard } from '@/components/list-card'
import { RowLink } from '@/components/row-link'
import { buttonVariants } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useListParams } from '@/hooks/use-list-params'
import { formatDateTime } from '@/lib/format'
import { paginate } from '@/lib/paginate'
import { useCategories } from '../hooks/use-categories'
import { flattenTree, type CategoryNode } from '../utils/category-tree'

export function CategoryListPage() {
  const { t } = useTranslation()
  const params = useListParams()
  const { data, error, refetch, isFetching } = useCategories()
  const text = params.search.toLowerCase()
  const found = data && flattenTree(data).filter(({ path }) => path.toLowerCase().includes(text))

  return (
    <Page
      title={t('app.categories')}
      actions={
        <Link to="/categories/new" className={buttonVariants()}>
          <PlusIcon />
          {t('categories.new')}
        </Link>
      }
    >
      <ListCard
        params={params}
        query={{ data: found && paginate(found, params.page - 1, params.size), error, refetch, isFetching }}
        searchLabel={t('list.search')}
        emptyIcon={FolderTreeIcon}
        emptyText={t('categories.empty')}
      >
        {(nodes) => <CategoryTable nodes={nodes} isTree={text === ''} />}
      </ListCard>
    </Page>
  )
}

/** As a tree, names are indented. Search results show the whole path, because the parent may not be there. */
function CategoryTable({ nodes, isTree }: { nodes: CategoryNode[]; isTree: boolean }) {
  const { t, i18n } = useTranslation()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">{t('fields.name')}</TableHead>
          <TableHead>{t('fields.slug')}</TableHead>
          <TableHead className="pr-4">{t('list.updated')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {nodes.map(({ category, depth, path }) => (
          <TableRow key={category.id}>
            <TableCell className="whitespace-normal wrap-anywhere">
              <div style={{ paddingLeft: isTree ? `${depth * 1.5}rem` : undefined }}>
                <RowLink to={`/categories/${category.id}`}>{isTree ? category.name : path}</RowLink>
              </div>
            </TableCell>
            <TableCell className="max-w-60 truncate">{category.slug}</TableCell>
            <TableCell className="pr-4">{formatDateTime(category.updatedAt, i18n.language)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

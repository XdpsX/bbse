import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/app-layout'
import { Page } from '@/components/layout/page'
import { ManageVariantsPage } from '@/features/products/pages/manage-variants-page'
import { ProductCreatePage } from '@/features/products/pages/product-create-page'
import { ProductDetailPage } from '@/features/products/pages/product-detail-page'
import { ProductListPage } from '@/features/products/pages/product-list-page'
import { VariantListPage } from '@/features/products/pages/variant-list-page'

export function App() {
  const { t } = useTranslation()
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/products" replace />} />
        <Route path="products" element={<ProductListPage />} />
        <Route path="products/new" element={<ProductCreatePage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="products/:id/variants" element={<ManageVariantsPage />} />
        <Route path="product-variants" element={<VariantListPage />} />
        <Route path="*" element={<Page title={t('app.notFound')}>{t('app.notFoundHint')}</Page>} />
      </Route>
    </Routes>
  )
}

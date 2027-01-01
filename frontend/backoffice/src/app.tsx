import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/app-layout'
import { Page } from '@/components/layout/page'
import { UnsavedChangesGuard } from '@/components/unsaved-changes-guard'
import { BrandCreatePage } from '@/features/brands/pages/brand-create-page'
import { BrandDetailPage } from '@/features/brands/pages/brand-detail-page'
import { BrandListPage } from '@/features/brands/pages/brand-list-page'
import { CategoryArrangePage } from '@/features/categories/pages/category-arrange-page'
import { CategoryCreatePage } from '@/features/categories/pages/category-create-page'
import { CategoryDetailPage } from '@/features/categories/pages/category-detail-page'
import { CategoryListPage } from '@/features/categories/pages/category-list-page'
import { ManageVariantsPage } from '@/features/products/pages/manage-variants-page'
import { ProductCreatePage } from '@/features/products/pages/product-create-page'
import { ProductDetailPage } from '@/features/products/pages/product-detail-page'
import { ProductListPage } from '@/features/products/pages/product-list-page'
import { VariantListPage } from '@/features/products/pages/variant-list-page'

export function App() {
  const { t } = useTranslation()
  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/products" replace />} />
          <Route path="products" element={<ProductListPage />} />
          <Route path="products/new" element={<ProductCreatePage />} />
          <Route path="products/:id" element={<ProductDetailPage />} />
          <Route path="products/:id/variants" element={<ManageVariantsPage />} />
          <Route path="product-variants" element={<VariantListPage />} />
          <Route path="categories" element={<CategoryListPage />} />
          <Route path="categories/arrange" element={<CategoryArrangePage />} />
          <Route path="categories/new" element={<CategoryCreatePage />} />
          <Route path="categories/:id" element={<CategoryDetailPage />} />
          <Route path="brands" element={<BrandListPage />} />
          <Route path="brands/new" element={<BrandCreatePage />} />
          <Route path="brands/:id" element={<BrandDetailPage />} />
          <Route path="*" element={<Page title={t('app.notFound')}>{t('app.notFoundHint')}</Page>} />
        </Route>
      </Routes>
      <UnsavedChangesGuard />
    </>
  )
}

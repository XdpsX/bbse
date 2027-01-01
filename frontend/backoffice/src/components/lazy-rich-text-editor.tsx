import { lazy, Suspense, type ComponentProps } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { loadRichTextEditor } from '@/lib/load-rich-text-editor'

const RichTextEditor = lazy(loadRichTextEditor)

/** Keeps the place of the editor with an empty frame until it has been downloaded. */
export function LazyRichTextEditor(props: ComponentProps<typeof RichTextEditor>) {
  return (
    <Suspense fallback={<EditorFrame />}>
      <RichTextEditor {...props} />
    </Suspense>
  )
}

function EditorFrame() {
  return (
    <div aria-hidden className="overflow-hidden rounded-lg border border-input dark:bg-input/30">
      <div className="flex h-10 items-center gap-2 border-b px-1.5">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-7 w-64" />
      </div>
      <div className="min-h-40" />
    </div>
  )
}

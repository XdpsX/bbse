import type { Editor } from '@tiptap/react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  BoldIcon,
  ChevronDownIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  QuoteIcon,
  Redo2Icon,
  StrikethroughIcon,
  UnderlineIcon,
  Undo2Icon,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FormField } from '@/components/form-field'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { toLinkAddress } from '@/lib/link-address'

type Props = {
  /** HTML, or an empty text when nothing is written. */
  value: string
  onChange: (html: string) => void
  onBlur?: () => void
  label: string
  id?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

const HEADINGS = [
  { level: 1, className: 'text-xl font-bold' },
  { level: 2, className: 'text-lg font-semibold' },
  { level: 3, className: 'text-base font-semibold' },
  { level: 4, className: 'text-sm font-semibold' },
  { level: 5, className: 'text-xs font-semibold' },
  { level: 6, className: 'text-xs font-semibold text-muted-foreground' },
] as const

// The API removes every tag that is not offered here, see RichText.java.
const extensions = [
  StarterKit.configure({
    code: false,
    codeBlock: false,
    link: { openOnClick: false, protocols: ['mailto'], HTMLAttributes: { target: null, rel: null } },
  }),
]

export default function RichTextEditor({ value, onChange, onBlur, label, id, ...aria }: Props) {
  const isInvalid = aria['aria-invalid']
  const describedBy = aria['aria-describedby']
  const editor = useEditor({
    extensions,
    content: value,
    onUpdate: ({ editor }) => onChange(toHtml(editor)),
    onBlur: () => onBlur?.(),
  })

  useEffect(() => {
    editor.setOptions({
      editorProps: {
        attributes: {
          class: 'rich-text min-h-40 px-3 py-2 outline-none',
          role: 'textbox',
          'aria-multiline': 'true',
          'aria-label': label,
          ...(id && { id }),
          ...(isInvalid && { 'aria-invalid': 'true' }),
          ...(describedBy && { 'aria-describedby': describedBy }),
        },
      },
    })
  }, [editor, label, id, isInvalid, describedBy])

  // The form can replace the text, for example after saving.
  useEffect(() => {
    if (value !== toHtml(editor)) {
      editor.commands.setContent(value, { emitUpdate: false })
    }
  }, [editor, value])

  function keepShortcutsHere(event: KeyboardEvent) {
    // Ctrl+B also closes the sidebar.
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
      event.stopPropagation()
    }
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-input text-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30',
        isInvalid && 'border-destructive',
      )}
      onKeyDown={keepShortcutsHere}
    >
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  )
}

function toHtml(editor: Editor): string {
  return editor.isEmpty ? '' : editor.getHTML()
}

/**
 * Lets the admin keep typing after a menu or dialog closes. Focusing the element itself is not enough:
 * the browser would forget where the cursor was. False tells the menu not to move the focus again.
 */
function returnToText(editor: Editor): false {
  editor.view.focus()
  return false
}

function Toolbar({ editor }: { editor: Editor }) {
  const { t } = useTranslation()
  const [isLinking, setIsLinking] = useState(false)
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      headingLevel: HEADINGS.find(({ level }) => editor.isActive('heading', { level }))?.level ?? 0,
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      underline: editor.isActive('underline'),
      strike: editor.isActive('strike'),
      bulletList: editor.isActive('bulletList'),
      orderedList: editor.isActive('orderedList'),
      blockquote: editor.isActive('blockquote'),
      link: editor.isActive('link'),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  })
  const run = () => editor.chain().focus()

  return (
    <div role="toolbar" aria-label={t('editor.toolbar')} className="flex flex-wrap items-center gap-1 border-b p-1.5">
      <StyleMenu editor={editor} level={state.headingLevel} />
      <Divider />
      <Tool icon={BoldIcon} label={t('editor.bold')} active={state.bold} onClick={() => run().toggleBold().run()} />
      <Tool
        icon={ItalicIcon}
        label={t('editor.italic')}
        active={state.italic}
        onClick={() => run().toggleItalic().run()}
      />
      <Tool
        icon={UnderlineIcon}
        label={t('editor.underline')}
        active={state.underline}
        onClick={() => run().toggleUnderline().run()}
      />
      <Tool
        icon={StrikethroughIcon}
        label={t('editor.strike')}
        active={state.strike}
        onClick={() => run().toggleStrike().run()}
      />
      <Divider />
      <Tool
        icon={ListIcon}
        label={t('editor.bulletList')}
        active={state.bulletList}
        onClick={() => run().toggleBulletList().run()}
      />
      <Tool
        icon={ListOrderedIcon}
        label={t('editor.orderedList')}
        active={state.orderedList}
        onClick={() => run().toggleOrderedList().run()}
      />
      <Tool
        icon={QuoteIcon}
        label={t('editor.quote')}
        active={state.blockquote}
        onClick={() => run().toggleBlockquote().run()}
      />
      <Tool icon={LinkIcon} label={t('editor.link')} active={state.link} onClick={() => setIsLinking(true)} />
      <Tool icon={MinusIcon} label={t('editor.line')} onClick={() => run().setHorizontalRule().run()} />
      <Divider />
      <Tool
        icon={Undo2Icon}
        label={t('editor.undo')}
        disabled={!state.canUndo}
        onClick={() => run().undo().run()}
      />
      <Tool
        icon={Redo2Icon}
        label={t('editor.redo')}
        disabled={!state.canRedo}
        onClick={() => run().redo().run()}
      />
      <Dialog open={isLinking} onOpenChange={setIsLinking}>
        <DialogContent finalFocus={() => returnToText(editor)}>
          <DialogHeader>
            <DialogTitle>{t('editor.link')}</DialogTitle>
          </DialogHeader>
          <LinkForm editor={editor} onDone={() => setIsLinking(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** Level 0 is normal text. */
function StyleMenu({ editor, level }: { editor: Editor; level: number }) {
  const { t } = useTranslation()
  const labelOf = (level: number) => (level === 0 ? t('editor.normal') : t('editor.heading', { level }))

  function change(newLevel: number) {
    const heading = HEADINGS.find(({ level }) => level === newLevel)
    if (heading) editor.chain().setHeading({ level: heading.level }).run()
    else editor.chain().setParagraph().run()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button type="button" variant="outline" size="sm" className="w-28 justify-between" />}
        aria-label={`${t('editor.style')}: ${labelOf(level)}`}
      >
        {labelOf(level)}
        <ChevronDownIcon className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-44" finalFocus={() => returnToText(editor)}>
        <DropdownMenuRadioGroup value={level} onValueChange={change}>
          <DropdownMenuRadioItem value={0} closeOnClick>
            {labelOf(0)}
          </DropdownMenuRadioItem>
          {HEADINGS.map((heading) => (
            <DropdownMenuRadioItem key={heading.level} value={heading.level} closeOnClick>
              <span className={heading.className}>{labelOf(heading.level)}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Not a form element: it sits inside the product form, which would be submitted too. */
function LinkForm({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const { t } = useTranslation()
  const current: string = editor.getAttributes('link').href ?? ''
  const [address, setAddress] = useState(current)
  const [error, setError] = useState<string>()

  function save() {
    const href = toLinkAddress(address)
    if (!href) {
      setError(t('editor.invalidLink'))
      return
    }
    if (editor.state.selection.empty && !current) {
      // Nothing is selected to turn into a link, so the address becomes the text.
      const text = { type: 'text', text: address.trim(), marks: [{ type: 'link', attrs: { href } }] }
      editor.chain().focus().insertContent(text).run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
    onDone()
  }

  function remove() {
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
    onDone()
  }

  return (
    <div className="grid gap-4">
      <FormField label={t('editor.linkAddress')} required error={error}>
        <Input
          value={address}
          placeholder="https://"
          onChange={(event) => setAddress(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              save()
            }
          }}
        />
      </FormField>
      <div className="flex justify-end gap-2">
        {current && (
          <Button type="button" variant="outline" onClick={remove}>
            {t('editor.removeLink')}
          </Button>
        )}
        <Button type="button" onClick={save}>
          {t('editor.saveLink')}
        </Button>
      </div>
    </div>
  )
}

type ToolProps = { icon: LucideIcon; label: string; active?: boolean; disabled?: boolean; onClick: () => void }

function Tool({ icon: Icon, label, active, disabled, onClick }: ToolProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      className="aria-pressed:bg-muted aria-pressed:text-primary"
      // Keeps the selection in the text while clicking.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon />
    </Button>
  )
}

function Divider() {
  return <span aria-hidden className="mx-0.5 h-5 w-px bg-border" />
}

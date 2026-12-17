import type { Editor } from '@tiptap/react'
import { Link } from 'lucide-react'
import { type FormEvent, useId, useState } from 'react'

import { Button } from '@/app/_components/ui/button'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover'

import ToolButton from './ToolButton'

/** A typed address without a scheme ("example.com") becomes https; mail and phone links keep theirs. */
const withScheme = (address: string) => (/^(https?:|mailto:|tel:)/i.test(address) ? address : `https://${address}`)

const setLink = (editor: Editor, href: string) => {
  const chain = editor.chain().focus()
  if (editor.state.selection.empty && !editor.isActive('link')) {
    return chain.insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run()
  }
  return chain.extendMarkRange('link').setLink({ href }).run()
}

/** Add, change or remove a link on the selected words (AC-1); links open in a new tab on the pages. */
const LinkTool = ({ editor, href }: { editor: Editor; href: string }) => {
  const [open, setOpen] = useState(false)
  const [address, setAddress] = useState('')
  const inputId = useId()

  const onOpenChange = (next: boolean) => {
    if (next) setAddress(href || 'https://')
    setOpen(next)
  }
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    event.stopPropagation()
    const value = address.trim()
    if (value && value !== 'https://') setLink(editor, withScheme(value))
    setOpen(false)
  }
  const remove = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <ToolButton name="Link" icon={Link} pressed={Boolean(href)} />
      </PopoverTrigger>
      <PopoverContent aria-label="Link" className="w-72 sm:w-80" onCloseAutoFocus={(event) => event.preventDefault()}>
        <form className="grid gap-3" onSubmit={onSubmit}>
          <Label htmlFor={inputId}>Web address</Label>
          <Input
            id={inputId}
            type="text"
            inputMode="url"
            value={address}
            onChange={(event) => setAddress(event.currentTarget.value)}
          />
          <p className="text-sm text-muted-foreground">Opens in a new tab.</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={remove} disabled={!href}>
              Remove link
            </Button>
            <Button type="submit">Add link</Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

export default LinkTool

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import Modal, { Field } from '@/components/dash/Modal'

export default function DeleteClub({ clubId, clubName }: { clubId: string; clubName: string }) {
  const [open, setOpen]         = useState(false)
  const [typed, setTyped]       = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const router = useRouter()

  const matches = typed.trim() === clubName

  function close() {
    if (deleting) return
    setOpen(false)
    setTyped('')
    setError(null)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!matches) return
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/clubs/${clubId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm_name: typed.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? 'Failed to delete club')
      setOpen(false)
      // the active club cookie now points at nothing, so the dashboard falls back to the next club
      router.push('/dashboard')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
      setDeleting(false)
    }
  }

  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-fg">Delete club</h2>
          <p className="text-xs text-fg-subtle mt-0.5">
            Removes {clubName} with all its members, quota history, bombs and settings. This can&apos;t be undone.
          </p>
        </div>
        <button onClick={() => setOpen(true)} className="btn btn-danger shrink-0">
          <Trash2 size={15} strokeWidth={2} />
          Delete club
        </button>
      </div>

      <Modal
        open={open}
        onClose={close}
        title="Delete this club?"
        description={<>Everything tracked for <span className="font-medium text-fg">{clubName}</span> is deleted for good. Your Discord server and the bot stay as they are.</>}
        footer={
          <>
            <button type="button" onClick={close} className="btn btn-ghost">Cancel</button>
            <button type="submit" form="delete-club-form" disabled={!matches || deleting} className="btn btn-danger disabled:opacity-50">
              {deleting ? 'Deleting…' : 'Delete club'}
            </button>
          </>
        }
      >
        <form id="delete-club-form" onSubmit={submit} className="space-y-4">
          <Field label={<>Type <span className="font-mono text-fg">{clubName}</span> to confirm</>} htmlFor="dc-name">
            <input id="dc-name" value={typed} onChange={e => setTyped(e.target.value)}
              autoComplete="off" placeholder={clubName} className="field" />
          </Field>
          {error && <p className="rounded-[10px] bg-bad/10 px-3 py-2 text-[13px] text-bad">{error}</p>}
        </form>
      </Modal>
    </section>
  )
}

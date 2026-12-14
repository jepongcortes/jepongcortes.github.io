import { useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { ranked, site } from '../../config/site'
import { useAppStore } from '../../store/useAppStore'
export function Links({ priority = false }: { priority?: boolean }) {
  const lens = useAppStore((s) => s.lens)
  return (
    <div className="links">
      {ranked(site.links, lens)
        .filter((l) => !priority || lens === 'All' || lens === l.track)
        .map((link) => (
          <a
            className={link.track === lens ? 'match' : ''}
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noreferrer"
          >
            {link.name}
            <ArrowUpRight />
          </a>
        ))}
    </div>
  )
}
export function CopyEmail() {
  const [status, set] = useState('Copy Email')
  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email)
      set('Copied!')
    } catch {
      set(site.email)
    }
    setTimeout(() => set('Copy Email'), 2500)
  }
  return (
    <button className="action" aria-live="polite" onClick={copy}>
      {status === 'Copied!' ? <Check /> : <Copy />}
      {status}
    </button>
  )
}

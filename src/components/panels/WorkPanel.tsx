import { lazy, Suspense, useState, useRef, useEffect } from 'react'
import { ArrowRight, ArrowUpRight, X, ScanFace, Box, Printer, Workflow, Layers, Gamepad2 } from 'lucide-react'
import projects from '../../data/portfolio.json'
import { ranked, site } from '../../config/site'
import { update, useAppStore } from '../../store/useAppStore'
import { Links } from './Shared'
const Inspector = lazy(() => import('../scene/ModelInspectorModal'))
type Item = {
  type: string
  title: string
  link?: string
  description: string
  category: string
  track: string
  src?: string
}
const items: Item[] = projects
const icons = [ScanFace, Box, Printer, Workflow, Layers, Gamepad2]
function Preview({ item, close }: { item: Item; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={close} onKeyDown={(e) => e.stopPropagation()} aria-label={item.title}>
      <div className="flex items-center justify-between p-5 gap-3">
        <h4>{item.title}</h4>
        <button className="square" aria-label="Close preview" onClick={() => ref.current?.close()}>
          <X />
        </button>
      </div>
      {item.type === 'glb' ? (
        <Suspense fallback={<p>Loading viewer…</p>}>
          <Inspector src={item.src!} />
        </Suspense>
      ) : item.type === 'image' ? (
        <img alt={item.title} src={item.src} />
      ) : (
        <iframe title={item.title} allowFullScreen src={item.src} />
      )}
    </dialog>
  )
}
export function WorkPanel() {
  const { lens, setLens, lite, filter } = useAppStore()
  const [media, open] = useState<Item>()
  const list = ranked(items, lens).filter((i) => filter === 'All' || i.category === filter)
  return (
    <>
      <h2>
        Work gallery<span>.</span>
      </h2>
      <Links priority />
      <div className="filters">
        {['All', ...new Set(items.map((i) => i.category))].map((cat) => (
          <button
            key={cat}
            aria-pressed={filter === cat}
            onClick={() => {
              const track = items.find((i) => i.category === cat)?.track
              setLens(track === '3D Art' || track === 'AI & Auto' ? track : 'All')
              update({ filter: cat })
            }}
          >
            {cat}
          </button>
        ))}
      </div>
      <div className="work">
        {list.map((item) => {
          const url = site.links.find((l) => l.name === item.link)?.url ?? item.src
          const Icon = icons[items.indexOf(item) % icons.length]
          const card = (
            <>
              {item.type === 'image' && item.src ? (
                <img className="h-16 w-16 rounded object-cover" src={item.src} alt="" />
              ) : (
                <Icon />
              )}
              <div>
                <small className="mono">{item.link ?? item.type}</small>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
              <ArrowUpRight />
            </>
          )
          return item.type === 'link' || (lite && item.type !== 'image') ? (
            <a
              className={item.track === lens ? 'match' : ''}
              key={item.title}
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              {card}
            </a>
          ) : (
            <button key={item.title} onClick={() => open(item)}>
              {card}
            </button>
          )
        })}
      </div>
      <a className="action" href="#consulting/game-assets">
        Explore 3D game asset consulting <ArrowRight />
      </a>
      {media && <Preview item={media} close={() => open(undefined)} />}
    </>
  )
}

import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { stations } from '../scene/stations'
import { go, useAppStore } from '../../store/useAppStore'
import { ContactPanel, InquiryPanel } from './ContactPanel'
import { tracks } from '../../data/consulting.json'
import { CvPanel } from './CvPanel'
import { ConsultingPanel } from './ConsultingPanel'
import { WorkPanel } from './WorkPanel'
export { Fast2DView } from '../fallback/Fast2DView'

export function Panels() {
  const { panel, lite, lens } = useAppStore()
  const [name, slug] = panel.split('/')
  const inquiry = name === 'contact' && slug ? tracks.find((track) => track.slug === slug) : undefined
  const drawer = useRef<HTMLElement>(null)
  useEffect(() => {
    if (panel) {
      drawer.current?.focus({ preventScroll: true })
      drawer.current?.scrollTo(0, 0)
    }
  }, [panel])
  useEffect(() => {
    if (name === 'work' || name === 'cv') drawer.current?.scrollTo(0, 0)
  }, [lens, name])
  return (
    <AnimatePresence>
      {panel && (
        <motion.div
          className={
            'panels ' + (lite ? 'overlay' : stations.some((s) => s.path === panel) ? 'station-open' : '')
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button className="dismiss" aria-label="Return to hub" tabIndex={-1} onClick={() => go()} />
          <motion.aside
            ref={drawer}
            aria-label={name}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.18, 0.82, 0.26, 1] }}
          >
            <div className="drawer-head mono">
              {slug ? (
                <a href={inquiry ? '#consulting/' + inquiry.slug : '#consulting'}>
                  <ArrowLeft />
                  {inquiry ? 'Back to track' : 'All tracks'}
                </a>
              ) : (
                <span>Studio Foundry &nbsp; / &nbsp; {name}</span>
              )}
              <button className="square" onClick={() => go()} aria-label="Close panel">
                <X />
              </button>
            </div>
            <div className="body" key={panel}>
              {name === 'work' ? (
                <WorkPanel />
              ) : name === 'cv' ? (
                <CvPanel />
              ) : name === 'consulting' ? (
                <ConsultingPanel slug={slug} />
              ) : inquiry ? (
                <InquiryPanel title={inquiry.title} />
              ) : (
                <ContactPanel />
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

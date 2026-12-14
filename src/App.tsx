import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { go, update, useAppStore } from './store/useAppStore'
import { Hotspots, Intro, TopNavHud, ViewportToolbar } from './components/hud/Hud'
import { Fast2DView, Panels } from './components/panels/Panels'
const Canvas = lazy(() => import('./components/scene/StudioCanvas'))
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    useAppStore.getState().setLite(true)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export default function App() {
  const { lite, day, panel, ready, hover, setLite } = useAppStore()
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        go()
        update((s) => ({ reset: s.reset + 1 }))
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <TopNavHud />
      {lite ? (
        <Fast2DView />
      ) : (
        <main
          className={'stage ' + (day ? 'day ' : '') + (panel ? 'focus ' : '') + (hover !== -1 ? 'over' : '')}
        >
          <Boundary>
            <Suspense fallback={null}>
              <Canvas />
            </Suspense>
          </Boundary>
          {!ready && (
            <button className="loading" onClick={() => setLite(true)}>
              Loading studio · Switch to 2D
            </button>
          )}
          {!panel && (
            <>
              <Intro />
              <Hotspots />
              <ViewportToolbar />
            </>
          )}
        </main>
      )}
      <Panels />
    </MotionConfig>
  )
}

import { useState } from 'react'
import {
  Activity,
  Box,
  Boxes,
  ChevronDown,
  ChevronUp,
  Circle,
  Focus,
  Grid2X2,
  Mouse,
  MousePointer2,
  Orbit,
  Sun,
  Moon,
  SlidersHorizontal,
} from 'lucide-react'
import { lenses, site } from '../../config/site'
import { go, modes, update, useAppStore } from '../../store/useAppStore'
import { stations } from '../scene/stations'
export function TopNavHud() {
  const { lens, setLens, lite, setLite, panel } = useAppStore()
  return (
    <header>
      <a className="brand" href="#">
        <img src="/favicon.svg" alt="" width="40" />
        <span>
          JOHN PAUL CORTES{panel && <i className="online" title="Open to roles" />}
          <small>{site.role}</small>
        </span>
      </a>
      <nav>
        {['3D Hub', 'Work', 'CV', 'Consulting', 'Contact'].map((label, i) => {
          const path = i === 0 ? '' : label.toLowerCase()
          return (
            <a
              key={path}
              href={'#' + path}
              aria-current={path === panel.split('/')[0] ? 'page' : undefined}
              onClick={() => {
                if (!i) {
                  if (lite) setLite(false)
                  update((s) => ({ reset: s.reset + 1 }))
                }
              }}
            >
              {label}
            </a>
          )
        })}
      </nav>
      <div className="controls">
        <div className="lens" role="group" aria-label="Recruiter lens">
          <SlidersHorizontal size={15} aria-label="Recruiter lens" />
          {lenses.map((l) => (
            <button key={l} aria-pressed={lens === l} onClick={() => setLens(l)}>
              {l}
            </button>
          ))}
        </div>
        <button className="fast" onClick={() => setLite(!lite)}>
          {lite ? <Box /> : <Grid2X2 />}
          {lite ? '3D View' : '2D Fast View'}
        </button>
      </div>
    </header>
  )
}
export function Intro() {
  const { lens } = useAppStore()
  return (
    <section className={'intro ' + (lens === 'All' ? '' : 'tailored')}>
      <div className="available">
        <i />
        Open to roles
      </div>
      <h1>
        Studio Foundry<span>.</span>
      </h1>
      <p>
        {lens === 'All' ? (
          <>
            10+ years in 3D art & production.
            <br />
            AI orchestration & interactive pipelines.
          </>
        ) : lens === '3D Art' ? (
          <>
            Lead 3D Artist · 10+ years · Characters & props
            <br />
            ZBrush, Maya, Substance 3D Painter,
            <br />
            Marvelous Designer & Unreal Engine
          </>
        ) : (
          <>
            AI Orchestrator & Pipeline Engineer
            <br />
            Autonomous agent loops · Antigravity 2.0
            <br />
            Google Cloud, Gemini API & Three.js / WebGL
          </>
        )}
      </p>
    </section>
  )
}
export function Hotspots() {
  const { hover, toggleLight } = useAppStore()
  return (
    <div className="pins">
      {stations.map((s, i) => (
        <button
          key={s.id}
          className={'pin ' + (hover === i ? 'active ' : '') + (i === 5 ? 'warm' : '')}
          aria-label={s.title}
          data-pin={i}
          onPointerEnter={() => update({ hover: i })}
          onPointerLeave={() => update({ hover: -1 })}
          onFocus={() => update({ hover: i })}
          onBlur={() => update({ hover: -1 })}
          onClick={() => {
            if (i === 5) toggleLight(true)
            else go(s.path)
          }}
        >
          <span />{' '}
          <b>
            [0{i + 1}] {s.title}
          </b>
        </button>
      ))}
    </div>
  )
}
const icons = [Box, Circle, Boxes]
export function ViewportToolbar() {
  const { shader, day, toggleLight } = useAppStore()
  const [collapsed, toggle] = useState(false)
  return (
    <>
      <div className="instructions">
        <span>
          <Orbit />
          Drag to orbit
        </span>
        <span>
          <Mouse />
          <span className="desktop-only">Scroll to zoom</span>
          <span className="touch-only">Pinch to zoom</span>
        </span>
        <span>
          <MousePointer2 />
          <span className="desktop-only">Click to explore</span>
          <span className="touch-only">Tap to explore</span>
        </span>
      </div>
      <div className="tools">
        <button
          className="telemetry"
          onClick={() => toggle(!collapsed)}
          aria-expanded={!collapsed}
          aria-label="Viewport telemetry"
        >
          <Activity size={15} />
          <span id="stats" hidden={collapsed}>
            FPS / TRIS / CALLS
          </span>
          {collapsed ? <ChevronUp /> : <ChevronDown />}
        </button>
        <div className="toolbar">
          {modes.map((m, i) => {
            const Icon = icons[i]
            return (
              <button key={m} aria-pressed={shader === m} onClick={() => update({ shader: m })}>
                <Icon />
                {m}
              </button>
            )
          })}
          <em />
          <button onClick={() => toggleLight()} aria-label={day ? 'Studio Daylight' : 'Night Foundry'}>
            {day ? <Sun /> : <Moon />}
            <span>{day ? 'Studio Daylight' : 'Night Foundry'}</span>
          </button>
          <em />
          <button
            title="Reset camera"
            aria-label="Reset camera"
            onClick={() => update((s) => ({ reset: s.reset + 1 }))}
          >
            <Focus />
          </button>
        </div>
      </div>
    </>
  )
}

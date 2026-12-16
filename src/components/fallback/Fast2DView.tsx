import { ArrowRight, FileText, Mail, Boxes, Box } from 'lucide-react'
import { site, ranked } from '../../config/site'
import { useAppStore } from '../../store/useAppStore'
import { TrackList } from '../panels/ConsultingPanel'
import { Links } from '../panels/Shared'
export function Fast2DView() {
  const { lens, setLite, panel } = useAppStore()
  return (
    <main
      className="fastview"
      ref={(node) => {
        if (node) node.inert = !!panel
      }}
      aria-hidden={!!panel}
    >
      <div className="bento">
        <section className="bio">
          <div className="available">
            <i />
            Open to roles
          </div>
          <h1>
            {site.name}
            <span>.</span>
          </h1>
          <h3>{site.role}</h3>
          <p>{site.summary[lens]}</p>
          <Links priority />
        </section>
        <button className="still" onClick={() => setLite(false)}>
          <img
            src="/textures/studio.jpg"
            alt="Front view of the studio desk with an armored bust, dual monitors, a holographic game console and a Natsume Maya figurine"
          />
          <span className="action">
            <Box />
            Enter 3D Hub
          </span>
        </button>
        <div className="quick">
          {['Work gallery', 'Interactive CV', 'Contact'].map((title, i) => {
            const Icon = [Boxes, FileText, Mail][i]
            return (
              <a href={'#' + ['work', 'cv', 'contact'][i]} key={title}>
                <Icon />
                <h3>{title}</h3>
                <ArrowRight />
              </a>
            )
          })}
        </div>
        <section className="skills">
          <small className="mono">Technical skills</small>
          {ranked(site.skills, lens)
            .slice(0, 2)
            .map((s) => (
              <div key={s.title}>
                <h4>{s.title}</h4>
                <p>{s.items.slice(0, 5).join(' · ')}</p>
              </div>
            ))}
        </section>
        <section>
          <a href="#consulting" className="mono text-ice">
            Upcoming consulting
          </a>
          <TrackList />
        </section>
      </div>
    </main>
  )
}

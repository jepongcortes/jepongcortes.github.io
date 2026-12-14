import { ArrowRight, ArrowUpRight, ShieldCheck, Box, Printer, Gamepad2 } from 'lucide-react'
import { site } from '../../config/site'
import { tracks, safety } from '../../data/consulting.json'

export function TrackList() {
  return (
    <div className="tracks">
      {tracks.map(({ slug, title }, i) => {
        const Icon = [Box, Printer, Gamepad2][i]
        return (
          <a key={slug} href={'#consulting/' + slug}>
            <Icon />
            <div>
              <small className="mono">0{i + 1} / In production</small>
              <h4>{title}</h4>
            </div>
            <ArrowRight />
          </a>
        )
      })}
    </div>
  )
}
export function ConsultingPanel({ slug }: { slug?: string }) {
  const track = tracks.find((t) => t.slug === slug)
  if (!track)
    return (
      <>
        <h2>
          Consulting<span>.</span>
        </h2>
        <p>
          My upcoming advisory practice connects studio art production with AI-assisted workflows. Explore
          each track and request an early look at the demos.
        </p>
        <TrackList />
      </>
    )
  return (
    <>
      <div className="status mono">IN PRODUCTION — CASE STUDIES & DEMOS COMING SOON</div>
      <h2>{track.title}</h2>
      {track.label && <p className="role">{track.label}</p>}
      <p>{track.outcome}</p>
      <h3>Who this is for</h3>
      <div className="tags">
        {track.audience.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <h3>Production pipeline</h3>
      <ol className="steps">
        {track.steps.map(([title, detail], i) => (
          <li key={title}>
            <span className="mono">0{i + 1}</span>
            <div>
              <h4>{title}</h4>
              <p>{detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <section className="safety">
        <h4>
          <ShieldCheck />
          4-Layer Enterprise IP Safety
        </h4>
        <ol>
          {safety.map((text, i) => (
            <li key={text}>
              <span>0{i + 1}</span>
              {text}
            </li>
          ))}
        </ol>
      </section>
      <h3>Scope boundaries</h3>
      <p>{track.scope}</p>
      <a
        className="action primary"
        href={
          'mailto:' +
          site.email +
          '?subject=' +
          encodeURIComponent('Early access / ' + track.title) +
          '&body=' +
          encodeURIComponent(
            'Hi John Paul,\n\nI’m interested in ' +
              track.title +
              '. Please share early access details when available.\n\nMy project is ',
          )
        }
      >
        Request Early Access / Intro Inquiry <ArrowUpRight />
      </a>
    </>
  )
}

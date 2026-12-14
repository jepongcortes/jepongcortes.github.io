import { Download, Printer } from 'lucide-react'
import { hasAsset, ranked, site } from '../../config/site'
import { useAppStore } from '../../store/useAppStore'
import { CopyEmail, Links } from './Shared'
export function CvPanel() {
  const lens = useAppStore((s) => s.lens)
  const pdf = hasAsset(site.pdf)
  // Only publish timeline entries after the owner has replaced all three fields.
  const experience = site.experience.filter((entry) =>
    Object.values(entry).every((value) => value && !value.startsWith('[EDIT')),
  )
  return (
    <article className="cv">
      <div className="flex gap-3 flex-wrap actions">
        {pdf ? (
          <a className="action primary" href={site.pdf} download>
            <Download />
            Download CV (PDF)
          </a>
        ) : (
          <button className="action primary" onClick={() => window.print()}>
            <Printer />
            Download CV (PDF)
          </button>
        )}
        <CopyEmail />
      </div>
      {!pdf && <p className="hint">Choose “Save as PDF” in the print dialog.</p>}
      <h2>{site.name}</h2>
      <p className="role">{site.role}</p>
      <p>
        {site.location}
        <br />
        {site.email}
      </p>
      <h3>Executive summary</h3>
      <p>{site.summary[lens]}</p>
      <h3>Technical skills</h3>
      {ranked(site.skills, lens).map((group) => (
        <section key={group.title} className={'matrix ' + (lens === group.track ? 'match' : '')}>
          <h4>{group.title}</h4>
          <p>{group.items.join(' · ')}</p>
        </section>
      ))}
      <div className={experience.length ? '' : 'draft'}>
        <h3>Experience</h3>
        {experience.length ? (
          experience.map((entry, i) => (
            <section className="timeline" key={i}>
              <strong>{entry.role}</strong>
              <p>
                {entry.studio} · {entry.years}
              </p>
            </section>
          ))
        ) : (
          <p>10+ years in 3D production, including art direction.</p>
        )}
      </div>
      <h3>Portfolio & profiles</h3>
      <Links />
    </article>
  )
}

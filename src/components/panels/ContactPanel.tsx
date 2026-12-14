import { useState, type FormEvent } from 'react'
import { Mail, ArrowUpRight } from 'lucide-react'
import { site } from '../../config/site'
import { CopyEmail, Links } from './Shared'
export function ContactPanel() {
  const [status, set] = useState('')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget),
      { name, email, message } = Object.fromEntries(form)
    if (site.formEndpoint) {
      set('Sending…')
      try {
        const res = await fetch(site.formEndpoint, {
          method: 'POST',
          body: form,
          headers: { Accept: 'application/json' },
        })
        if (res.ok) {
          set('Inquiry sent.')
          return
        }
      } catch {
        /* Preserve the draft in the visitor’s email client. */
      }
    }
    set('Send the draft in your email app, or copy the address above.')
    location.href =
      'mailto:' +
      site.email +
      '?subject=' +
      encodeURIComponent('Portfolio inquiry from ' + name) +
      '&body=' +
      encodeURIComponent(message + '\n\n' + name + '\n' + email)
  }
  return (
    <>
      <h2>
        Get in touch<span>.</span>
      </h2>
      <p>{site.availability}</p>
      <p>{site.location}</p>
      <div className="actions flex flex-wrap gap-3">
        <a className="action primary" href={'mailto:' + site.email}>
          <Mail />
          {site.email}
        </a>
        <CopyEmail />
      </div>
      {site.bookingUrl && (
        <a href={site.bookingUrl} className="action">
          Book 15-Min Intro Call <ArrowUpRight />
        </a>
      )}
      <form onSubmit={submit}>
        <label>
          Name
          <input required name="name" autoComplete="name" maxLength={100} />
        </label>
        <label>
          Email
          <input required name="email" type="email" autoComplete="email" />
        </label>
        <label>
          What are you working on?
          <textarea required name="message" maxLength={1200} rows={4} />
        </label>
        <button disabled={status === 'Sending…'} className="action primary">
          {site.formEndpoint ? 'Send inquiry' : 'Open email draft'} <ArrowUpRight />
        </button>
        <p role="status">{status}</p>
      </form>
      <h3>Find me online</h3>
      <Links />
    </>
  )
}

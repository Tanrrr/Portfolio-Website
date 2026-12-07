import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import { EMAIL, RESUME, SOCIALS } from '../data/site';

const EMAILJS = {
  publicKey: process.env.REACT_APP_EMAILJS_PUBLIC_KEY,
  serviceId: process.env.REACT_APP_EMAILJS_SERVICE_ID,
  templateId: process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
};
const FORM_READY = Object.values(EMAILJS).every(Boolean);
const EMPTY = { name: '', email: '', message: '' };

function MessageForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const sending = status.type === 'sending';

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    setStatus({ type: 'sending', message: '' });
    try {
      await emailjs.send(
        EMAILJS.serviceId,
        EMAILJS.templateId,
        { from_name: form.name.trim(), name: form.name.trim(), email: form.email.trim(), subject: `Portfolio message from ${form.name.trim()}`, message: form.message.trim() },
        { publicKey: EMAILJS.publicKey },
      );
      setForm(EMPTY);
      setStatus({ type: 'sent', message: "Sent. I'll get back to you soon." });
    } catch (err) {
      console.error('Contact form send failed', err);
      setStatus({ type: 'error', message: `That didn't go through. Try again, or email me directly at ${EMAIL}.` });
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate={false}>
      <label className="block">
        <span className="text-[15px] font-medium text-bone">Your name</span>
        <input className="field" name="name" autoComplete="name" required maxLength={100} value={form.name} onChange={onChange} />
      </label>
      <label className="block">
        <span className="text-[15px] font-medium text-bone">Your email</span>
        <input className="field" type="email" name="email" autoComplete="email" required maxLength={200} value={form.email} onChange={onChange} />
      </label>
      <label className="block">
        <span className="text-[15px] font-medium text-bone">Message</span>
        <textarea className="field resize-y" name="message" rows={4} required maxLength={5000} value={form.message} onChange={onChange} />
      </label>
      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={sending} className="btn btn-solid disabled:cursor-wait disabled:opacity-60">
          {sending ? 'Sending…' : 'Send message'}
        </button>
        <p role="status" aria-live="polite" className={`text-[16px] ${status.type === 'error' ? 'text-signal' : 'text-bone/85'}`}>
          {status.message}
        </p>
      </div>
    </form>
  );
}

export default function Contact() {
  return (
    <section id="contact" data-sky-break className="px-5 pb-10 pt-28 md:px-10 md:pt-32">
      <div className="grid gap-14 md:grid-cols-12">
        <div className="md:col-span-6">
          <h2 className="text-[64px] font-extrabold leading-[.9] tracking-[-0.04em] md:text-[96px]">Say hi.</h2>
          <p className="mt-6 max-w-[40ch] text-[20px] font-light leading-[1.5]">
            Looking for Summer 2027 software engineering internships, and happy to talk about anything you're building.
          </p>
          <a href={`mailto:${EMAIL}`} className="link-line mt-8 break-all text-[22px] md:text-[26px]">{EMAIL}</a>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[17px]">
            {SOCIALS.map(({ label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="link-line">
                  {label} <FiArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href={RESUME.href} download={RESUME.filename} className="link-line">
                Resume <FiDownload aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
        {FORM_READY && (
          <div className="md:col-span-6 md:pt-4">
            <MessageForm />
          </div>
        )}
      </div>

      <footer className="rule mt-28 flex flex-wrap justify-between gap-4 pt-6 md:mt-40">
        <p className="text-[15px] font-light text-dim">© {new Date().getFullYear()} Tanner Bronson</p>
        <p className="text-[15px] font-light text-dim">Sun, moon, stars and Edmonton's weather placed live for 53.55° N, facing 12.5°, dithered through a 4×4 Bayer matrix</p>
      </footer>
    </section>
  );
}

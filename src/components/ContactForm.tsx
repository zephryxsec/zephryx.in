'use client';

import { useEffect, useRef, useState } from 'react';
import { bytesOf } from '@/lib/hexdump';

/* Mirror the server-side caps so the UI fails fast and identically. */
const LIMITS = {
  name: 80,
  email: 120,
  subject: 120,
  message: 4000,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status =
  | { state: 'idle' }
  | { state: 'submitting' }
  | { state: 'ok'; msg: string }
  | { state: 'error'; msg: string };

type Fields = { name: string; email: string; subject: string; message: string };

/* Subject is optional, so it never carries an error. Order matters: a failed
   submit sends focus to the first field in this list that came back bad. */
const VALIDATED = ['name', 'email', 'message'] as const;
type Validated = (typeof VALIDATED)[number];

function validateField(k: keyof Fields, v: string): string | undefined {
  const trimmed = v.trim();
  switch (k) {
    case 'name':
      return trimmed.length < 2 ? 'Add your name or handle, at least 2 characters.' : undefined;
    case 'email':
      return EMAIL_RE.test(trimmed) ? undefined : 'Add an email address I can reply to.';
    case 'message':
      return trimmed.length < 20 ? 'Write at least 20 characters.' : undefined;
    default:
      return undefined;
  }
}

/** Everything the form sends. The panel beside it prints this same object. */
const payload = (f: Fields, hp: string, elapsedMs: number) => ({
  name: f.name.trim(),
  email: f.email.trim(),
  subject: f.subject.trim(),
  message: f.message.trim(),
  // anti-spam signals
  hp,
  elapsedMs,
});

export default function ContactForm() {
  const [fields, setFields] = useState<Fields>({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [attempted, setAttempted] = useState(false);

  // Honeypot + time-trap: bots fill hidden fields and submit instantly.
  const honeypotRef = useRef<HTMLInputElement>(null);
  const mountedAt = useRef<number>(Date.now());

  // What the request panel shows. The clock only starts once mounted, so the
  // server-rendered page and the first client render agree.
  const [elapsedMs, setElapsedMs] = useState(0);
  useEffect(() => setElapsedMs(Date.now() - mountedAt.current), [fields]);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const fieldRefs: Record<Validated, React.RefObject<HTMLElement | null>> = {
    name: nameRef,
    email: emailRef,
    message: messageRef,
  };

  const set = (k: keyof Fields, max: number) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value.slice(0, max);
    setFields((f) => ({ ...f, [k]: value }));
    setErrors((prev) => {
      // Typing may correct a message that's already on screen, but it must not
      // raise a new one mid-word — before a submit attempt that's blur's job.
      if (!attempted && !prev[k]) return prev;
      return { ...prev, [k]: validateField(k, value) };
    });
  };

  const onBlur = (k: keyof Fields) => (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setTouched((t) => ({ ...t, [k]: true }));
    // Don't scold someone for tabbing through a form they haven't filled in
    // yet; empty required fields surface when they try to submit.
    if (!value.trim() && !attempted) return;
    setErrors((prev) => ({ ...prev, [k]: validateField(k, value) }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status.state === 'submitting') return;

    setAttempted(true);
    setTouched({ name: true, email: true, subject: true, message: true });

    const next: Partial<Record<keyof Fields, string>> = {};
    for (const k of VALIDATED) next[k] = validateField(k, fields[k]);
    setErrors(next);

    const firstBad = VALIDATED.find((k) => next[k]);
    if (firstBad) {
      // Errors are useless to a keyboard or screen reader user if focus stays
      // parked on the submit button at the bottom of the form.
      fieldRefs[firstBad].current?.focus();
      return;
    }

    setStatus({ state: 'submitting' });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload(fields, honeypotRef.current?.value ?? '', Date.now() - mountedAt.current)),
      });

      // The static export has no /api at build time; a 404/HTML response here
      // means the Pages Function is not wired yet. Handle it gracefully.
      const data = await res.json().catch(() => null);

      if (res.ok && data?.ok) {
        setStatus({
          state: 'ok',
          msg: 'Sent. I read every message myself.',
        });
        setFields({ name: '', email: '', subject: '', message: '' });
        setErrors({});
        setTouched({});
        setAttempted(false);
        return;
      }

      setStatus({
        state: 'error',
        msg: data?.error ?? "That didn't send. Email me directly at contact@zephryx.in.",
      });
    } catch {
      setStatus({
        state: 'error',
        msg: "That didn't send: the network failed. Try again, or email contact@zephryx.in.",
      });
    }
  };

  const disabled = status.state === 'submitting';

  const request = payload(fields, '', elapsedMs);

  return (
    <div className="pg-write">
      <form onSubmit={onSubmit} noValidate className="pg-form">
        {/* honeypot — visually hidden, off the a11y tree, off tab order. Its id,
            name and label must not look like anything a browser stores: this was
            "company" once, Chrome's autofill filled it, and the Worker threw the
            message away as a bot's. autoComplete="off" does not stop that. */}
        <div aria-hidden className="absolute left-[-9999px] top-[-9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="hp">Leave this blank</label>
          <input
            ref={honeypotRef}
            id="hp"
            name="hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="pg-form__two">
          <Field
            id="name"
            label="Name or handle"
            value={fields.name}
            max={LIMITS.name}
            onChange={set('name', LIMITS.name)}
            onBlur={onBlur('name')}
            error={errors.name}
            disabled={disabled}
            required
            autoComplete="name"
            inputRef={nameRef}
          />
          <Field
            id="email"
            label="Email"
            type="email"
            value={fields.email}
            max={LIMITS.email}
            onChange={set('email', LIMITS.email)}
            onBlur={onBlur('email')}
            error={errors.email}
            disabled={disabled}
            required
            autoComplete="email"
            inputRef={emailRef}
          />
        </div>

        <Field
          id="subject"
          label="Subject"
          hint="optional"
          value={fields.subject}
          max={LIMITS.subject}
          onChange={set('subject', LIMITS.subject)}
          onBlur={onBlur('subject')}
          disabled={disabled}
        />

        <div>
          <label htmlFor="message">Message</label>
          <textarea
            ref={messageRef}
            id="message"
            name="message"
            value={fields.message}
            onChange={set('message', LIMITS.message)}
            onBlur={onBlur('message')}
            maxLength={LIMITS.message}
            disabled={disabled}
            required
            spellCheck
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? 'message-error' : undefined}
          />
          {errors.message ? (
            <p id="message-error" className="pg-err">
              {errors.message}
            </p>
          ) : null}
          <p className="pg-count">
            {fields.message.length.toLocaleString('en')} of {LIMITS.message.toLocaleString('en')} characters
          </p>
        </div>

        {/* Both regions stay mounted so assistive tech is already watching them
            when the result lands. A live region added together with its text is
            routinely missed. */}
        <div role="status" className="pg-say is-ok">
          {status.state === 'ok' ? status.msg : null}
        </div>
        <div role="alert" className="pg-say is-bad">
          {status.state === 'error' ? status.msg : null}
        </div>

        <div>
          <button type="submit" disabled={disabled} className="pg-btn">
            {disabled ? 'Sending…' : 'Send message'}
          </button>
        </div>
      </form>

      <section className="pg-req" aria-labelledby="req-title">
        <div>
          <h2 id="req-title">What this form sends</h2>
          <pre tabIndex={0} role="region" aria-labelledby="req-title">{`POST /api/contact\n\n${JSON.stringify(request, null, 2)}`}</pre>
          <p>
            {bytesOf(JSON.stringify(request)).length.toLocaleString('en')} bytes right now, and that&apos;s the whole
            request body. <code>hp</code> is a field people can&apos;t see, and <code>elapsedMs</code> is how long the
            page was open. Both are there to catch bots.
          </p>
          <p>Your IP address is added to the mail I get, so I can deal with abuse.</p>
        </div>
      </section>
    </div>
  );
}

/* ---------------------------- sub-parts ---------------------------- */

function Field({
  id,
  label,
  hint,
  value,
  onChange,
  onBlur,
  max,
  type = 'text',
  error,
  disabled,
  required,
  autoComplete,
  inputRef,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  max: number;
  type?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  autoComplete?: string;
  inputRef?: React.Ref<HTMLInputElement>;
}) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id}>
        {label}
        {hint ? <span> ({hint})</span> : null}
      </label>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        maxLength={max}
        disabled={disabled}
        required={required}
        autoComplete={autoComplete}
        spellCheck={false}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
      />
      {error ? (
        <p id={errorId} className="pg-err">
          {error}
        </p>
      ) : null}
    </div>
  );
}

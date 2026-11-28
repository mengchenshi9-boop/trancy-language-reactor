"use client";

import { useState, type FormEvent } from "react";
import type { ContactStrings } from "../../lib/ui-strings";

// The site's one contact channel: a real form posting to the site's own
// Worker (/api/_site/contact), which stores the message in D1. The status
// line always exists so screen readers hear the change when it comes.

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm({ strings }: { strings: ContactStrings }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const trimmedEmail = email.trim();
    if (!EMAIL_SHAPE.test(trimmedEmail)) {
      setNote(strings.invalidEmail);
      return;
    }
    if (!message.trim()) {
      setNote(strings.emptyMessage);
      return;
    }
    setSending(true);
    setNote(strings.sending);
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, message: message.trim() }),
      });
      const data = (await response.json().catch(() => null)) as { ok?: boolean } | null;
      if (response.ok && data?.ok) {
        setNote(strings.sentOk);
        setEmail("");
        setMessage("");
      } else {
        setNote(strings.sentError);
      }
    } catch {
      setNote(strings.sentError);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact aria-label={strings.formLabel} onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="contact-email">{strings.emailLabel}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={strings.emailPlaceholder}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="contact-message">{strings.messageLabel}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={7}
          placeholder={strings.messagePlaceholder}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />
      </div>
      <div className="tool-actions">
        <button className="btn btn-primary" type="submit" disabled={sending}>
          {sending ? strings.sending : strings.send}
        </button>
      </div>
      <p className="status-line" data-shipsite-status role="status" aria-live="polite">
        {note}
      </p>
    </form>
  );
}

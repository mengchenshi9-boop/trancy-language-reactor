"use client";

import { useState, type FormEvent } from "react";
import type { ContactStrings } from "../../lib/ui-strings";
import { track as trackEvent } from "../../lib/shipsite-events";

// The contact form required on /contact/: posts to the site's own Worker,
// which stores the message in D1 and answers; the status line reports it.

export function ContactForm({ strings: t }: { strings: ContactStrings }) {
  const [phase, setPhase] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [status, setStatus] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setPhase("error");
      setStatus(t.invalidEmail);
      return;
    }
    if (!message) {
      setPhase("error");
      setStatus(t.emptyMessage);
      return;
    }
    setPhase("sending");
    setStatus(t.sending);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setPhase("ok");
      setStatus(t.sentOk);
      form.reset();
      trackEvent("contact_submit", { result: "stored" });
    } catch {
      setPhase("error");
      setStatus(t.sentError);
      trackEvent("task_error", { reason: "contact_send_failed" });
    }
  }

  return (
    <form className="contact-form ss-secgap" data-shipsite-contact onSubmit={submit} noValidate>
      <h2 className="ss-h2">{t.formHeading}</h2>
      <label htmlFor="cf-email">{t.emailLabel}</label>
      <input
        id="cf-email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder={t.emailPlaceholder}
        aria-invalid={phase === "error" && status === t.invalidEmail ? true : undefined}
      />
      <label htmlFor="cf-message">{t.messageLabel}</label>
      <textarea id="cf-message" name="message" placeholder={t.messagePlaceholder} required />
      <div className="tool-actions ss-secgap">
        <button
          type="submit"
          className="btn btn-primary"
          aria-busy={phase === "sending" ? true : undefined}
          disabled={phase === "sending"}
        >
          {phase === "sending" ? t.sending : t.send}
        </button>
      </div>
      <p
        className="ss-formstatus"
        data-shipsite-status
        role="status"
        aria-live="polite"
        data-state={phase === "ok" ? "ok" : phase === "error" ? "error" : undefined}
      >
        {status}
      </p>
    </form>
  );
}

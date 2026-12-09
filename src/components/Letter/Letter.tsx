"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { site } from "@/data/content";
import { useSound } from "@/hooks/useSound";
import { contactSchema, flattenContactErrors, type ContactFieldErrors } from "@/lib/validation";
import type { ContactResponse } from "@/app/api/contact/route";
import styles from "./Letter.module.css";

type Phase = "idle" | "sending" | "fold" | "fly" | "done" | "error";

export function Letter() {
  const sound = useSound();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [phase, setPhase] = useState<Phase>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  // Computed client-side only (not in the lazy initializer) so a static/SSR
  // render's date can never mismatch what the visitor's browser shows.
  const [date, setDate] = useState<string | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentionally client-only, see comment above.
    setDate(
      new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    );
  }, []);

  const reset = useCallback(() => {
    setPhase("idle");
    setMessage("");
    setFieldErrors({});
    setErrorMessage("");
  }, []);

  const onSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      const parsed = contactSchema.safeParse({ name, email, message, company });
      if (!parsed.success) {
        setFieldErrors(flattenContactErrors(parsed.error));
        return;
      }
      setFieldErrors({});
      setPhase("sending");
      sound.ensure();
      sound.thunk();

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        const data = (await res.json()) as ContactResponse;
        if (!res.ok || !data.ok) {
          setErrorMessage(!data.ok ? data.message : "The letter could not be sent.");
          if (!data.ok && data.fieldErrors) setFieldErrors(data.fieldErrors);
          setPhase("error");
          return;
        }
        setPhase("fold");
        setTimeout(() => {
          sound.whoosh();
          setPhase("fly");
        }, 1250);
        setTimeout(() => setPhase("done"), 2500);
      } catch {
        setErrorMessage("Network error. Please try again or email me directly.");
        setPhase("error");
      }
    },
    [name, email, message, company, sound]
  );

  const sending = phase === "sending";

  return (
    <section id="contact" className={styles.contact}>
      <div className="mono">Final chapter · Air mail</div>
      <h2>
        Write me a <i>letter.</i>
      </h2>
      <div className={`${styles.air} ${styles[phase] ?? ""}`}>
        <form className={styles.letter} onSubmit={onSubmit} autoComplete="off">
          <div className={styles.stampbox}>
            <span>
              <b>✉</b>2026
            </span>
          </div>
          <div className={styles.date}>{date}</div>
          <div className={styles.dear}>Dear Nitin,</div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="I saw your portfolio and I'd love to talk about…"
            aria-label="Your message"
            aria-invalid={Boolean(fieldErrors.message)}
          />
          {fieldErrors.message && <span className={styles.fieldError}>{fieldErrors.message}</span>}
          <div className={styles.sign}>
            <label>
              Yours,
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="your name"
                aria-label="Your name"
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name && <span className={styles.fieldError}>{fieldErrors.name}</span>}
            </label>
            <label>
              Reply to
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="you@email.com"
                aria-label="Your email"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && <span className={styles.fieldError}>{fieldErrors.email}</span>}
            </label>
          </div>
          <label className={styles.honeypot} aria-hidden="true">
            Company
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </label>
          <button className={styles.seal} type="submit" disabled={sending}>
            {sending ? "Sending…" : <>Seal &amp; send</>}
          </button>
        </form>
        <div className={styles.env}>AIR MAIL ✈</div>
        <div className={styles.sent}>
          <div>
            Your letter is on its way ✈
            <br />
            <small style={{ fontSize: 15 }}>(I will reply by email soon)</small>
          </div>
          <div>
            <button type="button" onClick={reset}>
              write another
            </button>
          </div>
        </div>
        <div className={styles.errorNote}>
          <div>
            {errorMessage || "Something went wrong."}
            <br />
            <a href={`mailto:${site.email}`}>Email me directly instead →</a>
          </div>
          <button type="button" onClick={reset}>
            try again
          </button>
        </div>
      </div>
      <div className={styles.alt}>
        Prefer email? <a href={`mailto:${site.email}`}>{site.email}</a>
      </div>
    </section>
  );
}

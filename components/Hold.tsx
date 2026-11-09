"use client";

// "Come see it in the evening light." A hold-your-date form over the lit barn, pre-filled
// from the checker. Submitting sends nothing: it shows the qualified request the venue
// would receive, beside (in concept mode) the vague email it replaces.

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { CoverStage } from "@/components/stage/CoverStage";
import { Sample } from "@/components/ui/Sample";
import { Title } from "@/components/ui/Reveal";
import { useBooking } from "@/components/Booking";
import { useReferrer } from "@/components/People";
import { useLightPreset } from "@/lib/useLight";
import { DAY_NAMES, estimate, formatDate, lookup, money } from "@/lib/availability";
import { FEATURED } from "@/lib/day";
import { site, type Focus } from "@/lib/site";
import { clockLabel } from "@/lib/sun";

/** Framing for the lit barn above the form: the whole front, cupola to lawn. */
const HOLD_FOCUS = { d: [1200, 1000, 1] as Focus, m: [1196, 1060, 1.12] as Focus };

const TOUR_AT = (() => {
  const [h, m] = site.tour.at.split(":").map(Number);
  return clockLabel(h * 60 + m);
})();

/** An obviously fake number in the venue's own area code. */
const PHONE_PLACEHOLDER = `(${site.phone.match(/\d{3}/)?.[0] ?? "555"}) 555-0100`;

type Errors = Partial<Record<"names" | "email" | "phone", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f: FormData): Errors {
  const out: Errors = {};
  const names = String(f.get("names") || "").trim();
  const email = String(f.get("email") || "").trim();
  const phone = String(f.get("phone") || "").trim();
  if (names.length < 2) out.names = "Tell us who's getting married, so we know who we're writing to.";
  if (!email) out.email = "We need an email to send the hold to.";
  else if (!EMAIL.test(email)) out.email = "That email doesn't look complete. Check for a typo?";
  if (phone && phone.replace(/\D/g, "").length < 10) out.phone = "A phone number needs at least 10 digits, or leave it blank.";
  return out;
}

/** "Alex & Sam" -> "Alex & Sam"; "Alex Rivera" -> "Alex". */
function firstName(names: string) {
  return /&|\band\b/i.test(names) ? names : names.split(/\s+/)[0];
}

type Sent = { names: string; email: string; phone: string; date: string; guests: number; tour: boolean; tourDay: string; note: string; referrer: string };

const field = "w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink/45 focus:border-ink/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-2/80 focus-visible:ring-offset-1 focus-visible:ring-offset-paper";
const bad = "border-[#a3463d] focus:border-[#a3463d]";
const label = "mb-1.5 block text-[12px] font-bold uppercase tracking-[0.12em] text-ink/55";

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-1.5 text-[12.5px] font-semibold text-[#a3463d]">
      {msg}
    </p>
  );
}

export function Hold() {
  const reduce = useReducedMotion();
  const light = useLightPreset("firstDance", true);
  const { date, setDate, guests, setGuests, tour, setTour } = useBooking();
  const referrer = useReferrer();
  const [sent, setSent] = useState<Sent | null>(null);
  const [tourDay, setTourDay] = useState<string>(site.tour.nights[Math.floor(site.tour.nights.length / 2)]);
  const entry = lookup(date);
  const est = entry ? estimate(entry, guests) : null;
  const vagueDate = `${FEATURED.month.toLowerCase()} ${FEATURED.day}`;

  const [errors, setErrors] = useState<Errors>({});

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const found = validate(f);
    setErrors(found);
    const first = (Object.keys(found) as (keyof Errors)[])[0];
    if (first) {
      form.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }
    // Nothing leaves the page: the request is only shown back, below.
    setSent({
      names: String(f.get("names") || "").trim(),
      email: String(f.get("email") || "").trim(),
      phone: String(f.get("phone") || "").trim(),
      date,
      guests,
      tour,
      tourDay,
      note: String(f.get("note") || "").trim(),
      referrer,
    });
  }

  const request = sent ? (
    <motion.div
      key="sent"
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-[24px] bg-paper p-6 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] sm:p-8"
      role="status"
    >
      <p
        // the thanks mounts after the form's exit animation: focus it then, so a phone
        // scrolls to it and a screen reader reads it
        ref={(el) => el?.focus()}
        tabIndex={-1} className="display text-[2rem] leading-tight outline-none sm:text-[2.4rem]">
        Thanks, {firstName(sent.names)}. <em className="text-rose">We&apos;ll reply within one business day.</em>
      </p>
      <p className="mt-2 text-[14px] leading-relaxed text-ink/70">
        {!entry
          ? `We'll write back with weekday offsite pricing for that date and what's free around it.`
          : entry.state === "open"
            ? `Your date is penciled in for seven days from today, no card and no deposit.`
            : `We'll write back with the nearest open dates and what each would cost.`}
        {sent.tour ? ` We'll confirm your ${sent.tourDay} tour at ${TOUR_AT} in the same email.` : ""}
      </p>
      <p className="eyebrow mt-6 border-t border-ink/10 pt-5 text-rose">The request {site.ownersShort} would get</p>
      <p className="display mt-2 text-[1.5rem] leading-tight">
        Hold {entry ? DAY_NAMES[entry.day] : formatDate(sent.date, { weekday: "long" })}, {formatDate(sent.date, { month: "long", day: "numeric", year: "numeric" })}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-[14px]">
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">From</dt>
          <dd className="font-semibold">{sent.names || "(no names given)"}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Reply to</dt>
          <dd className="truncate font-semibold">{sent.email || "(no email given)"}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Date status</dt>
          <dd className="font-semibold">{entry ? (entry.state === "open" ? "Open: hold for 7 days" : entry.state === "held" ? "Held: add to the waitlist" : "Booked: offer alternatives") : "Weekday: offsite pricing"}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Guests</dt>
          <dd className="font-semibold tabular-nums">{sent.guests}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Their estimate</dt>
          <dd className="font-semibold tabular-nums">
            {est ? money(est.total) : "n/a"}
            <Sample />
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Tour</dt>
          <dd className="font-semibold">{sent.tour ? `${sent.tourDay}, ${TOUR_AT}` : "Not yet"}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Found us via</dt>
          <dd className="font-semibold">{sent.referrer}</dd>
        </div>
        {sent.note ? (
          <div className="col-span-2">
            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Note</dt>
            <dd className="font-medium">{sent.note}</dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-6 rounded-xl bg-ink/[0.05] px-4 py-3 text-[12.5px] leading-relaxed text-ink/65">
        Nothing was sent anywhere: {site.name} is a demo venue. On a real site this lands in {site.ownersShort}&apos;s inbox, already answered as far as it can be.
      </p>
      <button type="button" onClick={() => setSent(null)} className="mt-4 text-[13px] font-bold text-ink/60 underline decoration-ink/30 underline-offset-4 hover:text-ink">
        Edit the request
      </button>
    </motion.div>
  ) : null;

  return (
    <section id="hold" data-tone="dark" aria-labelledby="hold-title" className="relative isolate overflow-hidden bg-ink text-linen">
      {/* the barn, lit, at the hour you'd come and see it; the form sits over its lawn */}
      <div aria-hidden className="relative h-[52vh] min-h-[340px] sm:h-[58vh] sm:min-h-[420px]">
        <CoverStage light={light} focus={HOLD_FOCUS} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(30,35,64,0.6)_0%,rgba(30,35,64,0)_20%,rgba(30,35,64,0)_52%,rgba(30,35,64,0.85)_82%,#1e2340_100%)]" />
      </div>
      <div className="relative mx-auto -mt-[14vh] grid max-w-[1320px] gap-10 px-5 pb-20 sm:-mt-[18vh] sm:px-10 sm:pb-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <p className="eyebrow text-amber">Hold your date</p>
          <h2 id="hold-title" className="display mt-4 text-[3rem] leading-[0.95] sm:text-[4.6rem]">
            <Title text="Come see it" italic="in the evening light." />
          </h2>
          <p className="mt-6 max-w-[440px] text-[16px] leading-relaxed text-linen/80">
            Pick the date, say how many, and we&apos;ll hold it free for seven days while you come for a {TOUR_AT} tour.
            <Sample /> The form already knows what you checked above.
          </p>
          <ul className="mt-8 grid max-w-[460px] gap-4">
            {site.reassurances.map((r) => (
              <li key={r.title} className="grid grid-cols-[22px_1fr] gap-3 text-[14.5px] leading-snug">
                <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 text-amber" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>
                  <strong className="font-bold text-linen">{r.title}</strong> <span className="text-linen/70">{r.body}</span>
                  <Sample />
                </span>
              </li>
            ))}
          </ul>

          {site.showConceptBanner ? (
            <div className="mt-10 max-w-[460px]">
              <p className="eyebrow text-[0.6rem] text-linen/50">What it replaces</p>
              <div className="mt-3 rounded-[18px] border border-linen/15 bg-[#171b36]/90 p-5 font-mono text-[13px] leading-relaxed text-linen/70 backdrop-blur-sm">
                <p className="text-linen/45">Subject:</p>
                <p className="text-linen/90">is {vagueDate} free? how much?</p>
                <p className="mt-3">hi!! is {vagueDate} free for a wedding? how much is it? thanks</p>
                <p className="mt-3 text-[11.5px] text-linen/40">Sent to ten venues. No year, no guest count, no budget, no phone. Two days of back-and-forth before anyone knows anything.</p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              request
            ) : (
              <motion.form
                key="form"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                onSubmit={submit}
                noValidate
                aria-label="Hold your date"
                className="rounded-[24px] bg-paper p-5 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] sm:p-8"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="names" className={label}>
                      Your names
                    </label>
                    <input
                      id="names"
                      name="names"
                      autoComplete="name"
                      placeholder="Alex & Sam"
                      required
                      aria-invalid={!!errors.names}
                      aria-describedby={errors.names ? "names-error" : undefined}
                      onChange={() => errors.names && setErrors((x) => ({ ...x, names: undefined }))}
                      className={`${field} ${errors.names ? bad : ""}`}
                    />
                    <FieldError id="names-error" msg={errors.names} />
                  </div>
                  <div>
                    <label htmlFor="email" className={label}>
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@email.com"
                      required
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      onChange={() => errors.email && setErrors((x) => ({ ...x, email: undefined }))}
                      className={`${field} ${errors.email ? bad : ""}`}
                    />
                    <FieldError id="email-error" msg={errors.email} />
                  </div>
                  <div>
                    <label htmlFor="phone" className={label}>
                      Phone <span className="normal-case tracking-normal text-ink/35">(optional)</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder={PHONE_PLACEHOLDER}
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? "phone-error" : undefined}
                      onChange={() => errors.phone && setErrors((x) => ({ ...x, phone: undefined }))}
                      className={`${field} ${errors.phone ? bad : ""}`}
                    />
                    <FieldError id="phone-error" msg={errors.phone} />
                  </div>
                  <div>
                    <label htmlFor="hold-date" className={label}>
                      Date
                    </label>
                    <input id="hold-date" type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className={`${field} tabular-nums`} />
                    <p className="mt-1.5 text-[12px] font-semibold text-ink/55">
                      {entry ? (
                        <>
                          {DAY_NAMES[entry.day]}: {entry.state === "open" ? <span className="text-sage">open</span> : entry.state === "held" ? "held (join the list)" : <span className="text-rose">booked</span>}
                        </>
                      ) : (
                        "A weekday: offsite pricing"
                      )}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="hold-guests" className={label}>
                      Guests
                    </label>
                    <input
                      id="hold-guests"
                      type="number"
                      min={site.pricing.minGuests}
                      max={site.pricing.maxGuests}
                      value={guests}
                      onChange={(e) => setGuests(Math.max(site.pricing.minGuests, Math.min(site.pricing.maxGuests, Number(e.target.value) || site.pricing.minGuests)))}
                      className={`${field} tabular-nums`}
                    />
                    <p className="mt-1.5 text-[12px] font-semibold text-ink/55 tabular-nums">
                      Estimate {est ? money(est.total) : "n/a"}
                      <Sample />
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/12 p-3.5">
                      <input type="checkbox" checked={tour} onChange={(e) => setTour(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#1e2340]" />
                      <span className="text-[14px] leading-snug">
                        <strong className="font-bold">Book a tour, too.</strong> <span className="text-ink/65">Weeknights at {TOUR_AT}, when the bulbs come on.</span>
                      </span>
                    </label>
                    {tour ? (
                      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Tour evening">
                        {site.tour.nights.map((d) => (
                          <button
                            key={d}
                            type="button"
                            aria-pressed={tourDay === d}
                            onClick={() => setTourDay(d)}
                            className={`min-h-11 rounded-full px-4 py-1.5 text-[13px] font-semibold ${tourDay === d ? "bg-ink text-linen" : "bg-ink/[0.06] text-ink/70"}`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="note" className={label}>
                      Anything we should know <span className="normal-case tracking-normal text-ink/35">(optional)</span>
                    </label>
                    <textarea id="note" name="note" rows={2} placeholder="Our dog is in the wedding party." className={field} />
                  </div>
                </div>
                <button type="submit" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 text-[15px] font-bold text-linen transition hover:bg-ink-2">
                  Hold my date for 7 days <span aria-hidden>→</span>
                </button>
                <p className="mt-3 text-center text-[12px] text-ink/50">
                  Free, no card, no deposit. {site.ownersShort} reply within one business day, usually the same afternoon.
                  <Sample />
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

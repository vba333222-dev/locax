"use client";

import type { ContactChannel, Profile, ProfileField } from "@locax/db/profile";
import clsx from "clsx";
import { Check } from "lucide-react";
import * as m from "motion/react-m";
import { AnimatePresence, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useId, useMemo, useState, type PointerEvent } from "react";
import { Input, Select } from "@/components/ui/Input";
import { spring } from "@/components/motion/tokens";
import { fmt } from "@/i18n";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { useAutosave, type SaveStatus } from "./autosave";
import { countryOptions, draftReady, flagOf, maskContact, patchProfile, SaveError } from "./profile-view";

type T = Dictionary["account"]["profile"];
type Errors = Partial<Record<ProfileField, string>>;

/**
 * The customer's member card: it fills in as they type, and each field saves itself.
 * Nothing is required and nothing nags: an empty card is an invitation, not a warning.
 */
export function ProfileCard({ locale, t, profile, memberSince }: { locale: Locale; t: T; profile: Profile; memberSince: string }) {
  const [name, setName] = useState(profile.fullName ?? "");
  const [channel, setChannel] = useState<ContactChannel>(profile.contactChannel ?? "whatsapp");
  const [contact, setContact] = useState(profile.contact ?? "");
  const [country, setCountry] = useState(profile.country ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const countries = useMemo(() => countryOptions(locale), [locale]);
  const since = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }).format(new Date(memberSince)), [locale, memberSince]);

  // one saver per field, so a slow save of one never holds back another; errors land on the field that caused them
  const saver = (field: ProfileField) => async (body: Partial<Profile>) => {
    try {
      await patchProfile(body);
      setErrors((e) => ({ ...e, [field]: undefined }));
    } catch (err) {
      const bad = err instanceof SaveError && err.fields.includes(field);
      setErrors((e) => ({ ...e, [field]: bad ? t.errors[field] : t.errors.generic }));
      throw err;
    }
  };
  const nameSave = useAutosave<Partial<Profile>>(saver("fullName"), 800, { fullName: profile.fullName ?? "" });
  const contactSave = useAutosave<Partial<Profile>>(saver("contact"), 800, { contactChannel: profile.contactChannel ?? "whatsapp", contact: profile.contact ?? "" });
  // a short pause: arrowing through the closed select fires a change per country
  const countrySave = useAutosave<Partial<Profile>>(saver("country"), 400, { country: profile.country ?? "" });

  const filled = [name.trim(), contact.trim(), country].filter(Boolean).length;

  return (
    <section aria-labelledby="profile-title" className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-center lg:gap-12">
      <div>
        <h2 id="profile-title" className="font-dusk-display text-xl font-semibold tracking-tight">
          {t.title}
        </h2>
        <p className="mt-2 max-w-md text-pretty text-mist-300">{t.invite}</p>
        <MemberCard t={t} name={name.trim()} country={country} channel={contact.trim() ? channel : null} contact={contact.trim()} since={since} filled={filled} />
      </div>

      <div className="grid gap-5">
        <Input
          label={t.name}
          name="fullName"
          autoComplete="name"
          maxLength={80}
          value={name}
          hint={t.nameHint}
          error={errors.fullName}
          suffix={statusText(nameSave.status, t)}
          onChange={(e) => (setName(e.target.value), draftReady({ fullName: e.target.value }) && nameSave.set({ fullName: e.target.value }))}
          onBlur={() => (nameSave.set({ fullName: name }), void nameSave.flush())}
        />

        <fieldset className="grid gap-2">
          <legend className="mb-2 block text-sm font-medium text-mist-200">{t.contact}</legend>
          <ChannelSwitch t={t} value={channel} onChange={(c) => (setChannel(c), contact.trim() && contactSave.set({ contactChannel: c, contact }))} />
          <Input
            label={`${t.contact} ${channel === "whatsapp" ? t.whatsapp : t.telegram}`}
            className="[&>label]:sr-only"
            name="contact"
            type={channel === "whatsapp" ? "tel" : "text"}
            inputMode={channel === "whatsapp" ? "tel" : "text"}
            autoComplete={channel === "whatsapp" ? "tel" : "off"}
            spellCheck={false}
            autoCapitalize="off"
            maxLength={40}
            placeholder={channel === "whatsapp" ? t.whatsappPlaceholder : t.telegramPlaceholder}
            value={contact}
            hint={t.contactHint}
            error={errors.contact}
            suffix={statusText(contactSave.status, t)}
            onChange={(e) => (setContact(e.target.value), draftReady({ contactChannel: channel, contact: e.target.value }) && contactSave.set({ contactChannel: channel, contact: e.target.value }))}
            onBlur={() => (contactSave.set({ contactChannel: channel, contact }), void contactSave.flush())}
          />
        </fieldset>

        <Select label={t.country} name="country" value={country} error={errors.country} onChange={(e) => (setCountry(e.target.value), countrySave.set({ country: e.target.value }))}>
          <option value="">{t.chooseCountry}</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.name}
            </option>
          ))}
        </Select>
        <p aria-live="polite" className="sr-only">
          {[nameSave.status, contactSave.status, countrySave.status].includes("saved") ? t.saved : ""}
        </p>
        {countrySave.status === "saved" && !errors.country && country && (
          <p className="-mt-3 flex items-center gap-1.5 text-sm text-mist-300">
            <Check aria-hidden className="size-4 text-ember-300" /> {t.saved}
          </p>
        )}
      </div>
    </section>
  );
}

const statusText = (s: SaveStatus, t: T) => (s === "saving" ? t.saving : s === "saved" ? `✓ ${t.saved}` : undefined);

function ChannelSwitch({ t, value, onChange }: { t: T; value: ContactChannel; onChange: (c: ContactChannel) => void }) {
  const name = useId();
  return (
    <div className="inline-flex w-fit rounded-full bg-night-950/60 p-1 ring-1 ring-inset ring-mist-400">
      {(["whatsapp", "telegram"] as const).map((c) => (
        <label key={c} className={clsx("relative inline-flex min-h-11 cursor-pointer items-center rounded-full px-5 text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-mist-50", value === c ? "text-night-950" : "text-mist-200 hover:text-mist-50")}>
          {value === c && <m.span layoutId={`${name}-pill`} transition={spring} aria-hidden className="absolute inset-0 rounded-full bg-mist-50" />}
          <input type="radio" name={name} value={c} checked={value === c} onChange={() => onChange(c)} className="sr-only" />
          <span className="relative">{c === "whatsapp" ? t.whatsapp : t.telegram}</span>
        </label>
      ))}
    </div>
  );
}

/** The card itself. Decorative (the fields carry the data for assistive tech), so it is hidden from the accessibility tree. */
function MemberCard({ t, name, country, channel, contact, since, filled }: { t: T; name: string; country: string; channel: ContactChannel | null; contact: string; since: string; filled: number }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-9, 9]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), spring);
  const shine = useMotionTemplate`radial-gradient(28rem circle at ${useTransform(px, (v) => `${v * 100}%`)} ${useTransform(py, (v) => `${v * 100}%`)}, rgb(255 255 255 / 0.22), transparent 45%)`;

  // mouse and pen only: on touch the tilt would fight the scroll
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => (px.set(0.5), py.set(0.5));

  return (
    <div aria-hidden className="mt-6 [perspective:900px]" onPointerMove={move} onPointerLeave={leave}>
      <m.div
        style={{ rotateX, rotateY, boxShadow: `0 40px 70px -30px rgb(255 138 61 / ${0.2 + filled * 0.12})` }}
        className="relative aspect-[1.586] w-full max-w-[26rem] overflow-clip rounded-[1.75rem] bg-[linear-gradient(135deg,var(--color-ember-500)_0%,var(--color-ember-700)_55%,var(--color-night-900)_100%)] p-6 text-mist-50 ring-1 ring-inset ring-mist-50/15 transition-shadow duration-700 [transform-style:preserve-3d]"
      >
        {!reduce && <m.div className="pointer-events-none absolute inset-0" style={{ background: shine }} />}
        <div className="relative flex items-start justify-between">
          <span>
            <span className="block text-xs font-bold uppercase tracking-[0.18em] text-night-950/80">{t.member}</span>
            <span className="mt-1 block text-sm font-medium text-mist-50/85">{fmt(t.memberSince, { date: since })}</span>
          </span>
          <AnimatePresence mode="popLayout">
            {country && (
              <m.span key={country} initial={{ scale: 0.3, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} transition={spring} className="text-4xl leading-none">
                {flagOf(country)}
              </m.span>
            )}
          </AnimatePresence>
        </div>
        <p className={clsx("absolute inset-x-6 bottom-12 truncate font-dusk-display text-[clamp(1.5rem,5vw,2rem)] font-semibold leading-tight tracking-[-0.02em]", !name && "text-mist-50/45")}>{name || t.placeholderName}</p>
        <p className="absolute inset-x-6 bottom-6 truncate text-sm font-medium tabular-nums text-mist-50/85">{channel ? `${channel === "whatsapp" ? t.whatsapp : t.telegram} · ${maskContact(channel, contact)}` : ""}</p>
      </m.div>
    </div>
  );
}

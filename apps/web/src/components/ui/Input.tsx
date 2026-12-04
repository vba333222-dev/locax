import clsx from "clsx";
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";

type Tone = "light" | "dark";

/** Shared label / hint / error wrapper. `dark` is for fields on a night panel (the home calculator). */
function Field({
  id,
  label,
  hint,
  error,
  tone,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  tone: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={clsx("mb-2 block text-sm font-medium", tone === "dark" ? "text-mist-200" : "text-ink")}>
        {label}
      </label>
      {children}
      {error ? (
        // On a dark panel the error colour would not reach 4.5:1, so it sits on a light chip.
        <p id={`${id}-err`} role="alert" className={clsx("mt-2 text-sm font-medium text-error", tone === "dark" && "rounded-xl bg-mist-50 px-3 py-2")}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={clsx("mt-2 text-sm", tone === "dark" ? "text-mist-300" : "text-ink-muted")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const box = (error: string | undefined, tone: Tone) =>
  tone === "dark"
    ? clsx(
        "field flex min-h-14 items-center rounded-2xl bg-night-950/60 px-4 ring-1 ring-inset transition-[box-shadow,background-color] duration-200 hover:bg-night-950/80 focus-within:bg-night-950/80 focus-within:ring-2 focus-within:ring-ember-500",
        error ? "ring-2 ring-mist-50" : "ring-mist-400",
      )
    : clsx(
        "field flex min-h-12 items-center rounded-[var(--radius-control)] border-2 bg-almond-50 px-4 transition-colors focus-within:border-cypress-900 focus-within:ring-4 focus-within:ring-orange-500",
        error ? "border-error" : "border-almond-400",
      );
const control = (tone: Tone) => (tone === "dark" ? "text-mist-50 placeholder:text-mist-300" : "text-ink placeholder:text-cypress-600");

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  /** Adornment shown at the end of the field, e.g. "USDT" or "IDR". */
  suffix?: string;
  tone?: Tone;
};

export function Input({ label, hint, error, suffix, tone = "light", className, inputClassName, id, ...rest }: InputProps & { inputClassName?: string }) {
  const auto = useId();
  const inputId = id ?? auto;
  const describedBy = error ? `${inputId}-err` : hint ? `${inputId}-hint` : undefined;
  return (
    <Field id={inputId} label={label} hint={hint} error={error} tone={tone} className={className}>
      <div className={box(error, tone)}>
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={clsx("w-full min-w-0 bg-transparent py-2.5 text-lg font-medium outline-none", control(tone), inputClassName)}
          {...rest}
        />
        {suffix && <span className={clsx("ml-3 shrink-0 text-sm font-semibold", tone === "dark" ? "text-mist-200" : "text-ink-muted")}>{suffix}</span>}
      </div>
    </Field>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  error?: string;
  tone?: Tone;
  children: ReactNode;
};

export function Select({ label, hint, error, tone = "light", className, id, children, ...rest }: SelectProps) {
  const auto = useId();
  const selectId = id ?? auto;
  const describedBy = error ? `${selectId}-err` : hint ? `${selectId}-hint` : undefined;
  return (
    <Field id={selectId} label={label} hint={hint} error={error} tone={tone} className={className}>
      <div className={box(error, tone)}>
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          // explicit option colours: Windows dark mode otherwise paints white text on a white list
          className={clsx("w-full min-w-0 cursor-pointer bg-transparent py-2.5 text-base font-medium outline-none", control(tone), tone === "dark" && "[&>option]:bg-night-900 [&>option]:text-mist-50")}
          {...rest}
        >
          {children}
        </select>
      </div>
    </Field>
  );
}

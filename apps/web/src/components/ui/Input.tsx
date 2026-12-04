import clsx from "clsx";
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";

/** Shared label / hint / error wrapper for fields on night surfaces. The error sits on a paper chip (tested contrast). */
function Field({ id, label, hint, error, className, children }: { id: string; label: string; hint?: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-mist-200">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-err`} role="alert" className="err-in mt-2 rounded-xl bg-mist-50 px-3 py-2 text-sm font-medium text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-sm text-mist-300">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

// The ring on the whole field is the focus indicator, so the inner control draws no second outline (.field in globals.css).
const box = (error?: string) =>
  clsx(
    "field flex min-h-14 items-center rounded-2xl bg-night-950/60 px-4 ring-1 ring-inset transition-[box-shadow,background-color] duration-200 hover:bg-night-950/80 focus-within:bg-night-950/80 focus-within:ring-2 focus-within:ring-ember-500",
    error ? "ring-2 ring-mist-50" : "ring-mist-400",
  );
const control = "w-full min-w-0 bg-transparent py-2.5 text-mist-50 outline-none placeholder:text-mist-300";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  /** Adornment shown at the end of the field, e.g. "USDT" or "IDR". */
  suffix?: string;
  inputClassName?: string;
};

export function Input({ label, hint, error, suffix, className, inputClassName, id, ...rest }: InputProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const describedBy = error ? `${inputId}-err` : hint ? `${inputId}-hint` : undefined;
  return (
    <Field id={inputId} label={label} hint={hint} error={error} className={className}>
      <div className={box(error)}>
        <input id={inputId} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={clsx(control, "text-lg font-medium", inputClassName)} {...rest} />
        {suffix && <span className="ml-3 shrink-0 text-sm font-semibold text-mist-200">{suffix}</span>}
      </div>
    </Field>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string; error?: string; children: ReactNode };

export function Select({ label, hint, error, className, id, children, ...rest }: SelectProps) {
  const auto = useId();
  const selectId = id ?? auto;
  const describedBy = error ? `${selectId}-err` : hint ? `${selectId}-hint` : undefined;
  return (
    <Field id={selectId} label={label} hint={hint} error={error} className={className}>
      <div className={box(error)}>
        {/* explicit option colours: Windows dark mode otherwise paints white text on a white list */}
        <select id={selectId} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={clsx(control, "cursor-pointer text-base font-medium [&>option]:bg-night-900 [&>option]:text-mist-50")} {...rest}>
          {children}
        </select>
      </div>
    </Field>
  );
}

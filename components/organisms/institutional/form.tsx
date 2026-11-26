"use client";

import { useId, type ReactNode, type TextareaHTMLAttributes } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import { IconButton } from "@/components/atoms/IconButton";
import { Select } from "@/components/atoms/Select";
import { PlusIcon, TrashIcon } from "@/components/atoms/icons";

const controlClass =
  "mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-teal-700/40 focus:outline-none focus:ring-2 focus:ring-teal-700/15";

export function FieldLabel({
  htmlFor,
  children,
  hint,
}: {
  htmlFor?: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-xs font-medium text-slate-700">
        {children}
      </label>
      {hint ? <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function FormText({
  label,
  hint,
  rows = 2,
  ...props
}: {
  label: string;
  hint?: string;
  rows?: number;
} & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint}>
        {label}
      </FieldLabel>
      <textarea id={id} rows={rows} autoComplete="off" className={controlClass} {...props} />
    </div>
  );
}

export function FormSelect({
  label,
  hint,
  value,
  onValueChange,
  options,
  placeholder,
}: {
  label: string;
  hint?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  placeholder: string;
}) {
  const id = useId();
  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint}>
        {label}
      </FieldLabel>
      <Select
        id={id}
        value={value}
        placeholder={placeholder}
        options={options}
        onChange={(event) => onValueChange(event.target.value)}
        className="mt-1 border-slate-200 bg-white px-2.5 py-1.5"
      />
    </div>
  );
}

export function RadioGroup({
  label,
  hint,
  name,
  value,
  options,
  onChange,
  clearLabel,
}: {
  label: string;
  hint?: string;
  name: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  clearLabel: string;
}) {
  return (
    <fieldset>
      <legend className="text-xs font-medium text-slate-700">{label}</legend>
      {hint ? <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{hint}</p> : null}
      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="inline-flex items-center gap-1.5 text-sm text-slate-800"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="accent-teal-800"
            />
            {option.label}
          </label>
        ))}
      </div>
      {value ? (
        <button
          type="button"
          className="mt-1 text-xs text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
          onClick={() => onChange("")}
        >
          {clearLabel}
        </button>
      ) : null}
    </fieldset>
  );
}

export function EntryCard({
  title,
  removeLabel,
  onRemove,
  children,
}: {
  title: string;
  removeLabel: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-600">{title}</p>
        <IconButton label={removeLabel} tone="danger" onClick={onRemove}>
          <TrashIcon className="h-3.5 w-3.5" />
        </IconButton>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

export function AddEntryButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      <PlusIcon className="h-3.5 w-3.5" />
      {label}
    </Button>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="text-sm text-slate-500">{children}</p>;
}

export function ModuleFrame({
  framework,
  title,
  author,
  question,
  intro,
  collapseLabel,
  onCollapse,
  children,
}: {
  framework: string;
  title: string;
  author?: string;
  question: string;
  intro: string;
  collapseLabel: string;
  onCollapse: () => void;
  children: ReactNode;
}) {
  return (
    <section
      data-framework-panel={framework}
      className="rounded-lg border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-3 py-2.5 sm:px-4">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">
            {title}
            {author ? <span className="ml-2 font-normal text-slate-500">{author}</span> : null}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{question}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onCollapse} className="shrink-0">
          {collapseLabel}
        </Button>
      </div>
      <div className="space-y-4 px-3 py-3 sm:px-4">
        <p className="text-xs leading-relaxed text-slate-500">{intro}</p>
        {children}
      </div>
    </section>
  );
}

export function useOptionList(group: string, values: readonly string[]) {
  const { t } = useTranslation();
  return values.map((value) => ({
    value,
    label: String(t(`institutional.options.${group}.${value}`)),
  }));
}

export function Guidance({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md bg-amber-50 px-2.5 py-1.5 text-xs leading-relaxed text-amber-900">
      {children}
    </p>
  );
}

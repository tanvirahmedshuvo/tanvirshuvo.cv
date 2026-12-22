'use client';
import { useRef, useState } from 'react';

type Field = HTMLInputElement | HTMLTextAreaElement;

/** A plain sentence that says what is missing in a field. `empty` holds the sentence for each empty field. */
function message(el: Field, empty: Record<string, string>) {
  const v = el.validity;
  if (v.valueMissing) return empty[el.name] ?? 'Please fill this in.';
  if (v.typeMismatch) return 'Please check your email. It should look like you@company.com.';
  if (v.tooShort) return `Please write at least ${el.minLength} characters.`;
  return el.validationMessage;
}

/** Shows form errors under their own field, in place of the browser's pop-up bubble, and clears each one once it is fixed. */
export function useFieldErrors(prefix: string, empty: Record<string, string>) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const moving = useRef(false);
  const id = (name: string) => `${prefix}-${name}-err`;
  const form = {
    onInvalidCapture: (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const el = e.target as Field;
      const text = message(el, empty);
      setErrors(p => ({ ...p, [el.name]: text }));
      // The first field with a problem gets the cursor.
      if (moving.current) return;
      moving.current = true;
      requestAnimationFrame(() => { moving.current = false; el.focus(); });
    },
    onInputCapture: (e: React.FormEvent<HTMLFormElement>) => {
      const el = e.target as Field;
      if (!errors[el.name]) return;
      const text = el.validity.valid ? '' : message(el, empty);
      setErrors(p => ({ ...p, [el.name]: text }));
    },
  };
  /** Links a field to its error for screen readers. */
  const field = (name: string) => ({ 'aria-invalid': errors[name] ? true : undefined, 'aria-describedby': errors[name] ? id(name) : undefined });
  const error = (name: string) => (errors[name] ? <span className="cf-ferr" id={id(name)}>{errors[name]}</span> : null);
  return { form, field, error };
}

'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/Button';
import { InputField, TextareaField } from '@/components/ui/Field';
import { submitContact } from '../actions';
import { INITIAL_CONTACT_STATE } from '../types';
import { MAX_MESSAGE_LENGTH, type ContactErrorCode, type ContactField } from '../validation';

export interface ContactFormLabels {
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  message: string;
  messagePlaceholder: string;
  submit: string;
  submitting: string;
  success: string;
  error: string;
  rateLimited: string;
  errors: Record<ContactErrorCode, string>;
}

interface ContactFormProps {
  labels: ContactFormLabels;
}

export function ContactForm({ labels }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(submitContact, INITIAL_CONTACT_STATE);

  const fieldErrors = state.status === 'invalid' ? state.fieldErrors : undefined;

  /** แปลง error code เป็นข้อความตามภาษาที่ส่งมาจาก server component */
  const errorFor = (field: ContactField): string | undefined => {
    const code = fieldErrors?.[field];
    return code ? labels.errors[code] : undefined;
  };

  const statusMessage = (() => {
    if (state.status === 'success') return labels.success;
    if (state.status === 'rateLimited') return labels.rateLimited;
    if (state.status === 'error') return labels.error;
    return '';
  })();

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <InputField
        id="contact-name"
        name="name"
        label={labels.name}
        placeholder={labels.namePlaceholder}
        autoComplete="name"
        required
        maxLength={80}
        error={errorFor('name')}
      />

      <InputField
        id="contact-email"
        name="email"
        type="email"
        label={labels.email}
        placeholder={labels.emailPlaceholder}
        autoComplete="email"
        required
        maxLength={160}
        error={errorFor('email')}
      />

      <TextareaField
        id="contact-message"
        name="message"
        label={labels.message}
        placeholder={labels.messagePlaceholder}
        required
        maxLength={MAX_MESSAGE_LENGTH}
        error={errorFor('message')}
      />

      {/* honeypot — ซ่อนจากทั้งสายตาและ screen reader */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />

      <Button type="submit" disabled={isPending} className="mt-2 w-full">
        {isPending ? labels.submitting : labels.submit}
      </Button>

      {/* ประกาศผลลัพธ์ให้ screen reader เสมอ แม้ตอนยังว่าง */}
      <p
        role={state.status === 'success' ? 'status' : 'alert'}
        aria-live="polite"
        className={
          state.status === 'success'
            ? 'text-sm text-success'
            : 'text-sm text-red-600 dark:text-red-400'
        }
      >
        {statusMessage}
      </p>
    </form>
  );
}

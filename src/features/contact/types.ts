import type { FieldErrors } from './validation';

export type ContactFormState =
  | { status: 'idle' }
  | { status: 'invalid'; fieldErrors: FieldErrors }
  | { status: 'rateLimited' }
  | { status: 'success' }
  | { status: 'error' };

export const INITIAL_CONTACT_STATE: ContactFormState = { status: 'idle' };

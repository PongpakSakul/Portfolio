export const MAX_NAME_LENGTH = 80;
export const MAX_EMAIL_LENGTH = 160;
export const MIN_MESSAGE_LENGTH = 10;
export const MAX_MESSAGE_LENGTH = 2000;

export type ContactField = 'name' | 'email' | 'message';

/** error เป็น "code" ไม่ใช่ข้อความ — ให้ UI แปลเป็นภาษาผู้ใช้เอง */
export type ContactErrorCode = 'required' | 'invalidEmail' | 'tooShort' | 'tooLong';

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export type FieldErrors = Partial<Record<ContactField, ContactErrorCode>>;

export type ValidationResult =
  | { ok: true; data: ContactInput }
  | { ok: false; fieldErrors: FieldErrors };

// ตรวจรูปแบบพื้นฐานเท่านั้น — การมีอยู่จริงของกล่องจดหมายพิสูจน์ได้ตอนส่งเมล
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const asString = (value: FormDataEntryValue | null): string =>
  typeof value === 'string' ? value.trim() : '';

const validateName = (value: string): ContactErrorCode | undefined => {
  if (!value) return 'required';
  if (value.length > MAX_NAME_LENGTH) return 'tooLong';
  return undefined;
};

const validateEmail = (value: string): ContactErrorCode | undefined => {
  if (!value) return 'required';
  if (value.length > MAX_EMAIL_LENGTH) return 'tooLong';
  if (!EMAIL_PATTERN.test(value)) return 'invalidEmail';
  return undefined;
};

const validateMessage = (value: string): ContactErrorCode | undefined => {
  if (!value) return 'required';
  if (value.length < MIN_MESSAGE_LENGTH) return 'tooShort';
  if (value.length > MAX_MESSAGE_LENGTH) return 'tooLong';
  return undefined;
};

export const validateContactForm = (formData: FormData): ValidationResult => {
  const input: ContactInput = {
    name: asString(formData.get('name')),
    email: asString(formData.get('email')),
    message: asString(formData.get('message')),
  };

  const fieldErrors: FieldErrors = {};
  const nameError = validateName(input.name);
  const emailError = validateEmail(input.email);
  const messageError = validateMessage(input.message);

  if (nameError) fieldErrors.name = nameError;
  if (emailError) fieldErrors.email = emailError;
  if (messageError) fieldErrors.message = messageError;

  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return { ok: true, data: input };
};

/** honeypot: field ที่ซ่อนไว้ ต้องว่างเสมอ ถ้ามีค่า = bot */
export const isHoneypotFilled = (formData: FormData): boolean =>
  asString(formData.get('company')).length > 0;

import { parsePhoneNumberFromString } from "libphonenumber-js";

export interface ContactInput {
  name: string;
  phoneNumber: string;
  email?: string;
  notes?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactInput, string>>;
  /** Phone number normalized to E.164 (e.g. +14155552671) when valid */
  normalizedPhone?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(input: Partial<ContactInput>): ValidationResult {
  const errors: ValidationResult["errors"] = {};

  const name = (input.name ?? "").trim();
  if (!name) {
    errors.name = "Name is required.";
  } else if (name.length > 120) {
    errors.name = "Name must be under 120 characters.";
  }

  const rawPhone = (input.phoneNumber ?? "").trim();
  let normalizedPhone: string | undefined;
  if (!rawPhone) {
    errors.phoneNumber = "Phone number is required.";
  } else {
    const parsed = parsePhoneNumberFromString(rawPhone, "IN"); // default region if no country code given
    if (!parsed || !parsed.isValid()) {
      errors.phoneNumber =
        "Enter a valid phone number, ideally with a country code (e.g. +14155552671).";
    } else {
      normalizedPhone = parsed.number; // E.164 format
    }
  }

  if (input.email && input.email.trim() && !EMAIL_RE.test(input.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (input.notes && input.notes.length > 500) {
    errors.notes = "Notes must be under 500 characters.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedPhone,
  };
}

/** Strips non-digit characters (keeping leading +) for use in tel:/wa.me links */
export function toDialable(phoneNumber: string): string {
  return phoneNumber.replace(/[^\d+]/g, "");
}

/** wa.me requires digits only, no leading + */
export function toWhatsAppNumber(phoneNumber: string): string {
  return toDialable(phoneNumber).replace(/^\+/, "");
}

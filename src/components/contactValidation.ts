export const CONTACT_LIMITS = { name: 100, email: 254, message: 3000 } as const;

type Contact = { name: string; email: string; message: string };
type Result = { ok: true; data: Contact } | { ok: false; error: string };

export function validateContact(values: Contact): Result {
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();
  // Names and reply-to addresses should never contain control characters.
  if (!name || name.length > CONTACT_LIMITS.name || /[\x00-\x1f\x7f]/.test(name)) {
    return { ok: false, error: 'Veuillez saisir un nom valide (100 caractères maximum).' };
  }
  if (email.length > CONTACT_LIMITS.email || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || /[\x00-\x1f\x7f]/.test(email)) {
    return { ok: false, error: 'Veuillez saisir une adresse email valide.' };
  }
  if (!message || message.length > CONTACT_LIMITS.message || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(message)) {
    return { ok: false, error: 'Veuillez saisir un message valide (3 000 caractères maximum).' };
  }
  return { ok: true, data: { name, email, message } };
}

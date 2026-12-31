import { useEffect, useRef, useState } from 'react';
import { Mail, MapPin, Send, Phone, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner';
import { validateContact, CONTACT_LIMITS } from './contactValidation';
import {
  CONTACT_COOLDOWN_MS,
  CONTACT_RATE_KEY,
  remainingContactCooldown,
  readContactAttempt,
  recordContactAttempt,
} from './contactCooldown';

const CV_REQUEST_MESSAGE =
  'Bonjour Tom, je souhaiterais recevoir votre CV. Merci d’avance pour votre retour.';

export function Contact({ request }: { request?: { subject: string } }) {
  const formRef = useRef<HTMLFormElement>(null); // Référence pour le formulaire

  const submitting = useRef(false);
  const lastAttempt = useRef(0);
  const [remaining, setRemaining] = useState(() =>
    remainingContactCooldown(readContactAttempt(), Date.now()),
  );
  useEffect(() => {
    const refresh = () =>
      setRemaining(remainingContactCooldown(Math.max(lastAttempt.current, readContactAttempt()), Date.now()));
    refresh();
    const timer = remaining > 0 ? window.setInterval(refresh, 1000) : undefined;
    window.addEventListener('storage', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('storage', refresh);
    };
  }, [remaining > 0]);
  const seconds = Math.ceil(remaining / 1000);
  const countdown = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const lastSuggestion = useRef('');
  const honeypot = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false); // État pour le chargement
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  useEffect(() => {
    if (!request) return;
    const message =
      request.subject === 'CV'
        ? CV_REQUEST_MESSAGE
        : `Bonjour Tom, j’aimerais en savoir plus sur « ${request.subject} ».`;
    const previous = lastSuggestion.current;
    lastSuggestion.current = message;
    setFormData((current) =>
      current.message.trim() && current.message !== previous ? current : { ...current, message },
    );
  }, [request]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    if (honeypot.current?.value) {
      toast.error("Le message n'a pas été envoyé.");
      return;
    }
    const result = validateContact(formData);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    if (remainingContactCooldown(Math.max(lastAttempt.current, readContactAttempt()), Date.now()) > 0) {
      toast.error('Veuillez patienter cinq minutes entre deux envois.');
      return;
    }

    submitting.current = true;
    lastAttempt.current = Date.now();
    setLoading(true);

    // EmailJS's public key and template IDs identify the public browser integration.
    // These controls are only client-side; enforce abuse protection in EmailJS too.
    const serviceID = 'service_m4xycp8';
    const templateID = 'template_ztky0a7';
    const publicKey = 'J7yFqqZQmJdgh6JPk';

    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(serviceID, templateID, result.data, {
        publicKey,
        limitRate: { id: CONTACT_RATE_KEY, throttle: CONTACT_COOLDOWN_MS },
        blockHeadless: true,
      });
      lastAttempt.current = Date.now();
      recordContactAttempt(lastAttempt.current);
      setRemaining(CONTACT_COOLDOWN_MS);
      toast.success('Message envoyé avec succès ! Je vous répondrai bientôt.');
      setFormData({ name: '', email: '', message: '' });
    } catch {
      toast.error('Une erreur est survenue. Veuillez réessayer dans quelques instants.');
    } finally {
      setRemaining(remainingContactCooldown(Math.max(lastAttempt.current, readContactAttempt()), Date.now()));
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="contact-finale min-h-screen" data-scroll-scene>
      <div className="contact-horizon" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="glass-card section-shell">
        <div className="contact-finale-grid">
          <div className="contact-copy contact-intro" data-reveal>
            <p className="section-kicker">04 / CONTACT</p>
            <h2>
              Parlons <em>technique.</em>
            </h2>
            <p className="contact-lead">
              Une question sur un projet ou une opportunité à me proposer ? Écrivez-moi.
            </p>
            <div className="contact-signal" aria-hidden="true">
              <span className="contact-signal-dot">
                <Send size={24} />
              </span>
              <div className="contact-signal-path">
                <i />
              </div>
              <span className="contact-signal-label">TOM FRANZI / ANNECY</span>
            </div>
          </div>

          {/* Contact Form avec EmailJS */}
          <div className="contact-form-panel" data-reveal data-stagger={2}>
            <div className="contact-form-title">
              <span>VOTRE MESSAGE</span>
              <Mail size={21} aria-hidden="true" />
            </div>
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="space-y-6 bg-white/40 p-8 rounded-2xl border border-white/50 shadow-sm"
            >
              <div aria-hidden="true" className="contact-honeypot">
                <label htmlFor="website">Site web (laisser vide)</label>
                <input
                  ref={honeypot}
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              {formData.message === CV_REQUEST_MESSAGE && (
                <p className="cv-request-hint" role="status">
                  Demande de CV préparée. Indiquez votre nom et votre email, puis envoyez-moi le message.
                </p>
              )}
              <div>
                <label htmlFor="name" className="block mb-2 font-medium text-slate-700">
                  Nom
                </label>
                <Input
                  id="name"
                  maxLength={CONTACT_LIMITS.name}
                  autoComplete="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Votre nom"
                  required
                  disabled={loading}
                  className="bg-white/70 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="email" className="block mb-2 font-medium text-slate-700">
                  Email
                </label>
                <Input
                  id="email"
                  maxLength={CONTACT_LIMITS.email}
                  autoComplete="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre@email.com"
                  required
                  disabled={loading}
                  className="bg-white/70 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="message" className="block mb-2 font-medium text-slate-700">
                  Message
                </label>
                <Textarea
                  id="message"
                  maxLength={CONTACT_LIMITS.message}
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Bonjour Tom, j'ai vu votre portfolio..."
                  rows={6}
                  required
                  disabled={loading}
                  className="bg-white/70 border-slate-200 resize-none focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full group btn-primary"
                disabled={loading || remaining > 0}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <span>
                      {remaining > 0
                        ? `Réessayer dans ${countdown}`
                        : formData.message === CV_REQUEST_MESSAGE
                          ? 'Envoyer ma demande de CV'
                          : 'Envoyer le message'}
                    </span>
                    <span className="contact-send-icon">
                      <Send size={18} className="ml-2" />
                    </span>
                  </>
                )}
              </Button>
              {remaining > 0 && (
                <p className="text-sm text-slate-600">
                  Pour limiter les abus, un délai de cinq minutes est nécessaire entre deux envois.
                </p>
              )}
            </form>
          </div>
          <div className="contact-copy contact-details" data-reveal>
            <div className="contact-details-intro">
              <h3 className="text-2xl mb-6 text-slate-800 font-semibold">Mes coordonnées</h3>
              <p className="text-slate-600 mb-8">
                En alternance chez ACCESS GROUP et étudiant en Bachelor ASRC à Saint-Michel Annecy, je
                m’intéresse aux réseaux, aux infrastructures et à la cybersécurité.
              </p>
            </div>

            <div className="space-y-4">
              <a
                href="mailto:tomtomfranzi74@gmail.com"
                className="flex items-center gap-4 p-4 bg-white/50 border border-white/60 rounded-xl cursor-pointer hover:bg-white/80 transition-colors shadow-sm"
              >
                <div className="p-3 contact-icon rounded-lg">
                  <Mail size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="font-medium text-slate-900">tomtomfranzi74@gmail.com</p>
                </div>
              </a>

              <a
                href="tel:+33768490819"
                className="flex items-center gap-4 p-4 bg-white/50 border border-white/60 rounded-xl cursor-pointer hover:bg-white/80 transition-colors shadow-sm"
              >
                <div className="p-3 contact-icon rounded-lg">
                  <Phone size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Téléphone</p>
                  <p className="font-medium text-slate-900">+33 7 68 49 08 19</p>
                </div>
              </a>

              <div className="flex items-center gap-4 p-4 bg-white/50 border border-white/60 rounded-xl shadow-sm">
                <div className="p-3 contact-icon rounded-lg">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Localisation</p>
                  <p className="font-medium text-slate-900">Annecy, France</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div data-reveal className="contact-footer">
          <p>© 2026 Tom Franzi. Tous droits réservés.</p>
          <p className="text-sm mt-2">Développé à Annecy avec React et TypeScript.</p>
        </div>
      </div>
    </section>
  );
}

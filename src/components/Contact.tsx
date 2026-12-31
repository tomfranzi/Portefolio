import { motion, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Mail, MapPin, Send, Phone, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner';
import { validateContact, CONTACT_LIMITS } from './contactValidation';
import { CONTACT_COOLDOWN_MS, CONTACT_RATE_KEY, remainingContactCooldown, readContactAttempt, recordContactAttempt } from './contactCooldown';
import emailjs from '@emailjs/browser';

const CV_REQUEST_MESSAGE = 'Bonjour Tom, je souhaiterais recevoir votre CV. Merci d’avance pour votre retour.';

export function Contact({ cvRequestCount }: { cvRequestCount: number }) {
  const ref = useRef(null);
  const formRef = useRef<HTMLFormElement>(null); // Référence pour le formulaire
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  
  const submitting = useRef(false);
  const lastAttempt = useRef(0);
  const [remaining, setRemaining] = useState(() => remainingContactCooldown(readContactAttempt(), Date.now()));
  useEffect(() => {
    const refresh = () => setRemaining(remainingContactCooldown(Math.max(lastAttempt.current, readContactAttempt()), Date.now()));
    refresh();
    const timer = window.setInterval(refresh, 1000);
    window.addEventListener('storage', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('storage', refresh); };
  }, []);
  const seconds = Math.ceil(remaining / 1000);
  const countdown = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const honeypot = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false); // État pour le chargement
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  useEffect(() => {
    if (cvRequestCount > 0) {
      setFormData((current) => ({ ...current, message: CV_REQUEST_MESSAGE }));
    }
  }, [cvRequestCount]);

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
      toast.error("Une erreur est survenue. Veuillez réessayer dans quelques instants.");
    } finally {
      setRemaining(remainingContactCooldown(Math.max(lastAttempt.current, readContactAttempt()), Date.now()));
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="min-h-screen py-20 px-6" ref={ref}>
      {/* Design Glass Card conservé */}
      <div className="glass-card max-w-7xl mx-auto">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-6xl mb-4 text-slate-900 font-bold">Contact</h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Un projet, une opportunité ou une question ? Parlons-en.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <div>
              <h3 className="text-2xl mb-6 text-slate-800 font-semibold">Mes Coordonnées</h3>
              <p className="text-slate-600 mb-8">
                En alternance chez ACCESS GROUP et étudiant en Bachelor ASRC à Saint-Michel Annecy, je m’intéresse aux réseaux, aux infrastructures et à la cybersécurité.
              </p>
            </div>

            <div className="space-y-4">
              <motion.a 
                href="mailto:tomtomfranzi74@gmail.com"
                whileHover={{ x: 10 }}
                className="flex items-center gap-4 p-4 bg-white/50 border border-white/60 rounded-xl cursor-pointer hover:bg-white/80 transition-colors shadow-sm"
              >
                <div className="p-3 contact-icon rounded-lg">
                  <Mail size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="font-medium text-slate-900">tomtomfranzi74@gmail.com</p>
                </div>
              </motion.a>

              <motion.a 
                href="tel:+33768490819"
                whileHover={{ x: 10 }}
                className="flex items-center gap-4 p-4 bg-white/50 border border-white/60 rounded-xl cursor-pointer hover:bg-white/80 transition-colors shadow-sm"
              >
                <div className="p-3 contact-icon rounded-lg">
                  <Phone size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Téléphone</p>
                  <p className="font-medium text-slate-900">+33 7 68 49 08 19</p>
                </div>
              </motion.a>

              <motion.div
                whileHover={{ x: 10 }}
                className="flex items-center gap-4 p-4 bg-white/50 border border-white/60 rounded-xl shadow-sm"
              >
                <div className="p-3 contact-icon rounded-lg">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Localisation</p>
                  <p className="font-medium text-slate-900">Annecy, France</p>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Contact Form avec EmailJS */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-6 bg-white/40 p-8 rounded-2xl border border-white/50 shadow-sm">
              <div aria-hidden="true" className="contact-honeypot"><label htmlFor="website">Site web (laisser vide)</label><input ref={honeypot} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
              {formData.message === CV_REQUEST_MESSAGE && <p className="cv-request-hint" role="status">Demande de CV préparée. Indiquez votre nom et votre email, puis envoyez-moi le message.</p>}
              <div>
                <label htmlFor="name" className="block mb-2 font-medium text-slate-700">Nom</label>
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
                <label htmlFor="email" className="block mb-2 font-medium text-slate-700">Email</label>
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
                <label htmlFor="message" className="block mb-2 font-medium text-slate-700">Message</label>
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

              <Button type="submit" size="lg" className="w-full group btn-primary" disabled={loading || remaining > 0}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <span>{remaining > 0 ? `Réessayer dans ${countdown}` : formData.message === CV_REQUEST_MESSAGE ? "Envoyer ma demande de CV" : "Envoyer le message"}</span>
                    <motion.div
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <Send size={18} className="ml-2" />
                    </motion.div>
                  </>
                )}
              </Button>
              {remaining > 0 && <p className="text-sm text-slate-600">Pour limiter les abus, un délai de cinq minutes est nécessaire entre deux envois.</p>}
            </form>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-20 pt-8 border-t border-slate-200 text-center text-slate-500"
        >
          <p>© 2026 Tom Franzi. Tous droits réservés.</p>
          <p className="text-sm mt-2">Développé avec React, curiosité et passion.</p>
        </motion.div>
      </div>
    </section>
  );
}
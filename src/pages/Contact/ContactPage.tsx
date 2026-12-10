import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  GraduationCap,
  Info,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { contactConfig, InquiryType, inquiryTypes } from '../../data/contact';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

interface FormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

interface ContactStatusResponse {
  configured: boolean;
  transport: string | null;
  requiredEnvVars?: string[];
  reachable: boolean;
}

export const ContactPage: React.FC = () => {
  const [deliveryStatus, setDeliveryStatus] = useState<ContactStatusResponse>({
    configured: false,
    transport: null,
    reachable: false,
  });
  const [statusLoaded, setStatusLoaded] = useState(false);

  const [inquiryType, setInquiryType] = useState<InquiryType>('General Inquiry');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [emailCopied, setEmailCopied] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      try {
        const res = await fetch(contactConfig.statusEndpoint);
        if (!res.ok) throw new Error('status error');
        const data = await res.json();
        if (active) {
          setDeliveryStatus({
            configured: Boolean(data.configured),
            transport: data.transport || null,
            requiredEnvVars: data.requiredEnvVars,
            reachable: true,
          });
        }
      } catch {
        if (active) {
          setDeliveryStatus({
            configured: false,
            transport: null,
            requiredEnvVars: ['RESEND_API_KEY + CONTACT_RECEIVER_EMAIL', 'or CONTACT_WEBHOOK_URL'],
            reachable: false,
          });
        }
      } finally {
        if (active) setStatusLoaded(true);
      }
    };
    fetchStatus();
    return () => {
      active = false;
    };
  }, []);

  const hasConfiguredMethods = Boolean(
    contactConfig.email || contactConfig.linkedin || contactConfig.github,
  );

  const handleCopyEmail = async () => {
    if (!contactConfig.email) return;
    try {
      await navigator.clipboard.writeText(contactConfig.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (subject.trim().length < 3) {
      nextErrors.subject = 'Please enter a subject (at least 3 characters).';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitState(null);
    const nextErrors = validateForm();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(contactConfig.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          inquiryType,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (data?.errorCode === 'CONTACT_NOT_CONFIGURED') {
          setSubmitState({
            type: 'error',
            text: 'Form delivery credentials are not configured on the backend yet (CONTACT_NOT_CONFIGURED). Configure RESEND_API_KEY + CONTACT_RECEIVER_EMAIL or CONTACT_WEBHOOK_URL in .env to enable live delivery.',
          });
        } else if (data?.field && data?.message) {
          setErrors((prev) => ({ ...prev, [data.field]: data.message }));
          setSubmitState({ type: 'error', text: data.message });
        } else {
          setSubmitState({
            type: 'error',
            text:
              data?.message ||
              'Unable to deliver your message right now. Please try again later.',
          });
        }
        return;
      }

      // Real success ONLY on HTTP 2xx
      setSubmitState({
        type: 'success',
        text: data?.message || 'Your message has been delivered successfully. Thank you for reaching out!',
      });
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setErrors({});
    } catch {
      setSubmitState({
        type: 'error',
        text: 'Unable to reach the contact API server (/api/contact). Start the Express backend (`npm run server`) and configure email/webhook credentials in `.env`.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const focusForm = () => {
    nameInputRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'center',
    });
    window.setTimeout(() => nameInputRef.current?.focus(), 300);
  };

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== PAGE HERO ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-12 lg:pt-14">
        <PageAmbientBackdrop preset="contact" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>{contactConfig.heroBadge}</span>
              </span>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                Let&apos;s{' '}
                <span className="relative inline-block">
                  <GradientText>Connect</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                {contactConfig.heroSubtitle}
              </p>
            </Reveal>

            {/* Minimal Abstract Connection Node SVG Card (Zero human illustrations) */}
            <Reveal delay={0.1} className="hidden lg:col-span-4 lg:flex lg:justify-end">
              <div className="glass-card flex items-center gap-4 rounded-3xl p-5">
                <svg viewBox="0 0 72 72" fill="none" className="h-14 w-14 shrink-0" aria-hidden="true">
                  <rect x="6" y="6" width="60" height="60" rx="16" fill="var(--color-mint)" />
                  <path
                    d="M18 28 L36 40 L54 28"
                    stroke="#087443"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="18"
                    y="24"
                    width="36"
                    height="24"
                    rx="5"
                    stroke="#064E3B"
                    strokeWidth="2.4"
                  />
                  <circle cx="52" cy="24" r="4.5" fill="#10B981" />
                </svg>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
                    Based In
                  </div>
                  <div className="mt-0.5 text-base font-bold text-[var(--color-text)]">
                    {contactConfig.location}
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    B.Tech Computer Engineering
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider variant="liquid" className="mt-8" />
      </section>

      {/* ==================== TWO-COLUMN CONTACT SECTION ==================== */}
      <section className="bg-[var(--color-section-bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* LEFT: CONTACT INFORMATION & METHODS */}
            <div className="min-w-0 space-y-5 lg:col-span-5">
              <Reveal>
                <div className="glass-card rounded-3xl p-6">
                  <h2 className="text-xl font-extrabold text-[var(--color-text)]">
                    Contact Details
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {contactConfig.name} • {contactConfig.educationSummary}
                  </p>

                  <div className="mt-5 space-y-3">
                    {/* Location Card (Always visible) */}
                    <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                        <MapPin className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="text-xs font-medium text-[var(--color-text-muted)]">
                          Location
                        </div>
                        <div className="text-sm font-bold text-[var(--color-text)]">
                          {contactConfig.location}
                        </div>
                      </div>
                    </div>

                    {/* Email Card (Only when configured) */}
                    {contactConfig.email && (
                      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                            <Mail className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-[var(--color-text-muted)]">
                              Email
                            </div>
                            <div className="truncate text-sm font-bold text-[var(--color-text)]">
                              {contactConfig.email}
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleCopyEmail}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-section-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                          >
                            {emailCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy Email</span>
                              </>
                            )}
                          </button>
                          <a
                            href={`mailto:${contactConfig.email}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Send Email</span>
                          </a>
                        </div>
                      </div>
                    )}

                    {/* LinkedIn Card (Only when configured) */}
                    {contactConfig.linkedin && (
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                            <Linkedin className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-[var(--color-text-muted)]">
                              LinkedIn
                            </div>
                            <div className="truncate text-sm font-bold text-[var(--color-text)]">
                              Connect Professionally
                            </div>
                          </div>
                        </div>
                        <a
                          href={contactConfig.linkedin}
                          target="_blank"
                          rel="me noopener noreferrer"
                          aria-label="Ajij Shaikh on LinkedIn"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-mint)]"
                        >
                          <span>Visit</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}

                    {/* GitHub Card (Only when configured) */}
                    {contactConfig.github && (
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                            <Github className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-[var(--color-text-muted)]">
                              GitHub
                            </div>
                            <div className="truncate text-sm font-bold text-[var(--color-text)]">
                              Code &amp; Repositories
                            </div>
                          </div>
                        </div>
                        <a
                          href={contactConfig.github}
                          target="_blank"
                          rel="me noopener noreferrer"
                          aria-label="Ajij Shaikh on GitHub"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-mint)]"
                        >
                          <span>View</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}

                    {/* Transparent Notice When Direct Channels Are Not Configured Yet */}
                    {!hasConfiguredMethods && (
                      <div className="rounded-2xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-4">
                        <div className="flex items-start gap-2.5">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                          <div className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                            <strong className="text-[var(--color-text)]">
                              Direct Contact Channels Pending Setup:
                            </strong>{' '}
                            Email, LinkedIn, and GitHub links are hidden instead of showing
                            placeholder URLs. Add your verified links inside{' '}
                            <code className="rounded bg-[var(--color-mint)] px-1 py-0.5 font-mono text-[var(--color-primary)]">
                              src/data/profile.ts
                            </code>{' '}
                            to display copy &amp; launch buttons automatically.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Reveal>

              {/* Open To Discuss Card */}
              <Reveal delay={0.08}>
                <div className="glass-card rounded-3xl p-6">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <GraduationCap className="h-4 w-4 text-[var(--color-primary)]" />
                    <span>Topics I Enjoy Discussing</span>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs text-[var(--color-text-secondary)]">
                    {contactConfig.openTopics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--color-border)] pt-4">
                    {contactConfig.interests.map((item) => (
                      <span
                        key={item}
                        className="rounded-lg bg-[var(--color-mint-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-primary)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>

            {/* RIGHT: ACCESSIBLE CONTACT FORM */}
            <div className="min-w-0 lg:col-span-7">
              <Reveal delay={0.06}>
                <div className="glass-panel rounded-3xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-5">
                    <div>
                      <h2 className="text-xl font-extrabold text-[var(--color-text)] sm:text-2xl">
                        Send a Message
                      </h2>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        All fields marked with <span className="text-[var(--color-primary)]">*</span>{' '}
                        are required.
                      </p>
                    </div>

                    {statusLoaded && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                          deliveryStatus.configured
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-700/40 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-700/40 dark:bg-amber-950/50 dark:text-amber-300'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            deliveryStatus.configured ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        <span>
                          {deliveryStatus.configured
                            ? `Delivery Ready (${deliveryStatus.transport})`
                            : deliveryStatus.reachable
                              ? 'Setup Required (.env)'
                              : 'Backend Offline'}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Honest Setup Notice when email transport credentials are missing */}
                  {statusLoaded && !deliveryStatus.configured && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/75 p-4 text-xs text-amber-900 dark:border-amber-700/35 dark:bg-amber-950/35 dark:text-amber-200">
                      <Settings2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <p className="min-w-0 break-words leading-relaxed">
                        <strong>Delivery Service Awaiting Configuration:</strong>{' '}
                        {deliveryStatus.reachable ? (
                          <>
                            Backend validation is active, but no email/webhook credentials are set
                            in <code className="font-mono font-semibold">.env</code> (
                            <code className="font-mono">RESEND_API_KEY</code> +{' '}
                            <code className="font-mono">CONTACT_RECEIVER_EMAIL</code> or{' '}
                            <code className="font-mono">CONTACT_WEBHOOK_URL</code>).
                          </>
                        ) : (
                          <>
                            Start the backend API (<code className="font-mono">npm run server</code>
                            ) and configure email/webhook credentials in{' '}
                            <code className="font-mono">.env</code> to send messages.
                          </>
                        )}
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                    {/* Inquiry Type Pills */}
                    <div>
                      <span className="block text-xs font-semibold text-[var(--color-text)]">
                        Inquiry Type
                      </span>
                      <div
                        role="group"
                        aria-label="Inquiry Type"
                        className="mt-2 flex flex-wrap gap-2"
                      >
                        {inquiryTypes.map((type) => {
                          const active = inquiryType === type;
                          return (
                            <button
                              key={type}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setInquiryType(type)}
                              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                                active
                                  ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-xs)]'
                                  : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                              }`}
                            >
                              {type}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Full Name */}
                      <div>
                        <label
                          htmlFor="contact-fullName"
                          className="block text-xs font-semibold text-[var(--color-text)]"
                        >
                          Full Name <span className="text-[var(--color-primary)]">*</span>
                        </label>
                        <input
                          ref={nameInputRef}
                          id="contact-fullName"
                          name="fullName"
                          type="text"
                          required
                          aria-invalid={Boolean(errors.fullName)}
                          aria-describedby={errors.fullName ? 'error-fullName' : undefined}
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                          }}
                          placeholder="Your full name"
                          className={`mt-1.5 w-full rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none ${
                            errors.fullName
                              ? 'border-red-500 focus:border-red-500'
                              : 'border-[var(--color-border)] focus:border-[var(--color-primary)]'
                          }`}
                        />
                        {errors.fullName && (
                          <p
                            id="error-fullName"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{errors.fullName}</span>
                          </p>
                        )}
                      </div>

                      {/* Email Address */}
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[var(--color-text)]"
                        >
                          Email Address <span className="text-[var(--color-primary)]">*</span>
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          required
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'error-email' : undefined}
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                          }}
                          placeholder="you@example.com"
                          className={`mt-1.5 w-full rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none ${
                            errors.email
                              ? 'border-red-500 focus:border-red-500'
                              : 'border-[var(--color-border)] focus:border-[var(--color-primary)]'
                          }`}
                        />
                        {errors.email && (
                          <p
                            id="error-email"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Subject */}
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold text-[var(--color-text)]"
                      >
                        Subject <span className="text-[var(--color-primary)]">*</span>
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={errors.subject ? 'error-subject' : undefined}
                        value={subject}
                        onChange={(e) => {
                          setSubject(e.target.value);
                          if (errors.subject) setErrors((p) => ({ ...p, subject: undefined }));
                        }}
                        placeholder="Project discussion, internship opportunity, or question"
                        className={`mt-1.5 w-full rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none ${
                          errors.subject
                            ? 'border-red-500 focus:border-red-500'
                            : 'border-[var(--color-border)] focus:border-[var(--color-primary)]'
                        }`}
                      />
                      {errors.subject && (
                        <p
                          id="error-subject"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{errors.subject}</span>
                        </p>
                      )}
                    </div>

                    {/* Message */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-semibold text-[var(--color-text)]"
                        >
                          Message <span className="text-[var(--color-primary)]">*</span>
                        </label>
                        <span className="font-mono text-[10px] text-[var(--color-text-muted)]">
                          {message.length}/3000
                        </span>
                      </div>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={5}
                        maxLength={3000}
                        required
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? 'error-message' : undefined}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                        }}
                        placeholder="Share details about your idea, opportunity, or how we could collaborate..."
                        className={`mt-1.5 w-full resize-y rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none ${
                          errors.message
                            ? 'border-red-500 focus:border-red-500'
                            : 'border-[var(--color-border)] focus:border-[var(--color-primary)]'
                        }`}
                      />
                      {errors.message && (
                        <p
                          id="error-message"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    {/* Submit Feedback Alert */}
                    <AnimatePresence>
                      {submitState && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          role="status"
                          aria-live="polite"
                          className={`flex items-start gap-2.5 rounded-2xl border p-4 text-xs leading-relaxed ${
                            submitState.type === 'success'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-700/40 dark:bg-emerald-950/50 dark:text-emerald-200'
                              : 'border-red-200 bg-red-50 text-red-900 dark:border-red-800/40 dark:bg-red-950/40 dark:text-red-200'
                          }`}
                        >
                          {submitState.type === 'success' ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                          )}
                          <span>{submitState.text}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Sending Message...</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            <span>Send Message</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CLOSING CTA ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-card rounded-[2rem] px-6 py-12 sm:px-12">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Next Steps</span>
              </span>
              <h2 className="mt-4 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {contactConfig.closing.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                {contactConfig.closing.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={focusForm}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                >
                  <Send className="h-4 w-4" />
                  <span>Send a Message</span>
                </button>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <span>Explore My Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

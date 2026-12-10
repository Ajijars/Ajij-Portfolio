import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ChevronDown, Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '../../data/profile';
import { useUI } from '../../context/UIContext';
import {
  SwooshUnderline,
  TypewriterRoles,
} from '../../components/Animations/MotionPrimitives';
import { PortraitOrAbstractFrame } from '../../components/Visuals/PortraitOrAbstractFrame';
import { HeroOrganicBackdrop } from '../../components/Visuals/HeroOrganicBackdrop';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

export const HomePage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { handleConfiguredAction } = useUI();
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (prefersReduced || !heroSectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 16,
        opacity: 0,
        duration: 0.42,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroSectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: -nx * 18, y: -ny * 14 });
  };

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== MINIMALIST HERO SECTION ==================== */}
      <section
        ref={heroSectionRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-6 pb-0 sm:pt-8 lg:pt-8"
      >
        {/* Multi-layer S-Shaped Organic Right Flow + Soft Mint Gradient Glow */}
        <HeroOrganicBackdrop parallaxX={parallax.x} parallaxY={parallax.y} />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 pb-6 sm:px-6 sm:pb-8 lg:px-8">
          <div className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-16">
            {/* LEFT HERO COLUMN */}
            <div className="flex flex-col justify-center lg:col-span-6 xl:col-span-6">
              {/* Group 1: Greeting + Primary Identity */}
              <div className="space-y-4">
                <div className="hero-stagger inline-flex w-fit items-center gap-2 rounded-full border border-emerald-900/10 bg-white/90 px-4 py-1.5 text-xs font-bold tracking-[0.14em] text-[var(--color-primary)] uppercase shadow-[var(--shadow-xs)] backdrop-blur-md dark:border-emerald-400/20 dark:bg-emerald-950/75 dark:text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                  <span>Hello, I&apos;m</span>
                </div>

                <div className="hero-stagger">
                  <h1 className="text-4xl leading-[1.04] font-extrabold tracking-tight text-[#081B33] sm:text-5xl lg:text-[3.85rem] xl:text-[4.15rem] dark:text-slate-50">
                    {profile.firstName.toUpperCase()}{' '}
                    <span className="relative inline-block">
                      <GradientText>{profile.lastName.toUpperCase()}</GradientText>
                      <SwooshUnderline className="absolute -bottom-2.5 left-0 h-3.5" />
                    </span>
                  </h1>
                </div>
              </div>

              {/* Group 2: Academic Subtitle, Animated Roles & Short Bio */}
              <div className="mt-7 space-y-2.5 sm:mt-8">
                <p className="hero-stagger text-lg font-bold text-[#0F172A] sm:text-[1.35rem] dark:text-slate-100">
                  {profile.subHeadline}
                </p>

                <div className="hero-stagger flex min-h-[1.95rem] flex-wrap items-center text-base sm:text-lg">
                  <TypewriterRoles roles={profile.animatedRoles} />
                </div>

                <p className="hero-stagger max-w-[500px] pt-2 text-[15px] leading-7 text-slate-600 sm:text-base sm:leading-7 dark:text-slate-300">
                  {profile.heroDescription}
                </p>
              </div>

              {/* Group 3: Connect Social Row */}
              <div className="hero-stagger mt-7 sm:mt-8">
                <div className="flex flex-wrap items-center gap-3.5">
                  {profile.social.github ? (
                    <a
                      href={profile.social.github}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label="Ajij Shaikh on GitHub"
                      title="Open GitHub"
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:text-[var(--color-primary)] hover:shadow-[var(--shadow-md)] sm:text-sm dark:border-emerald-400/20 dark:bg-[#0D1A14]/88 dark:text-slate-100 dark:hover:text-emerald-300"
                    >
                      <Github className="h-4 w-4" />
                      <span>GitHub</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleConfiguredAction(
                          profile.social.github,
                          'GitHub',
                          'src/data/profile.ts → social.github',
                        )
                      }
                      aria-label="GitHub"
                      title="GitHub link pending configuration"
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-slate-300 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[var(--color-text-muted)] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-[var(--shadow-md)] sm:text-sm dark:bg-[#0D1A14]/88"
                    >
                      <Github className="h-4 w-4" />
                      <span>GitHub</span>
                    </button>
                  )}

                  {profile.social.linkedin ? (
                    <a
                      href={profile.social.linkedin}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label="Ajij Shaikh on LinkedIn"
                      title="Open LinkedIn"
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:text-[var(--color-primary)] hover:shadow-[var(--shadow-md)] sm:text-sm dark:border-emerald-400/20 dark:bg-[#0D1A14]/88 dark:text-slate-100 dark:hover:text-emerald-300"
                    >
                      <Linkedin className="h-4 w-4" />
                      <span>LinkedIn</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleConfiguredAction(
                          profile.social.linkedin,
                          'LinkedIn',
                          'src/data/profile.ts → social.linkedin',
                        )
                      }
                      aria-label="LinkedIn"
                      title="LinkedIn link pending configuration"
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-slate-300 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[var(--color-text-muted)] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-[var(--shadow-md)] sm:text-sm dark:bg-[#0D1A14]/88"
                    >
                      <Linkedin className="h-4 w-4" />
                      <span>LinkedIn</span>
                    </button>
                  )}

                  {profile.social.email ? (
                    <a
                      href={`mailto:${profile.social.email}`}
                      aria-label="Email Ajij Shaikh"
                      title={profile.social.email}
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:text-[var(--color-primary)] hover:shadow-[var(--shadow-md)] sm:text-sm dark:border-emerald-400/20 dark:bg-[#0D1A14]/88 dark:text-slate-100 dark:hover:text-emerald-300"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Email</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleConfiguredAction(
                          null,
                          'Email',
                          'src/data/profile.ts → social.email',
                        )
                      }
                      aria-label="Email"
                      title="Email pending configuration"
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-slate-300 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[var(--color-text-muted)] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-[var(--shadow-md)] sm:text-sm dark:bg-[#0D1A14]/88"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Email</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT HERO COLUMN: Organic Portrait Integrating with Right Ribbon */}
            <div className="hero-stagger lg:col-span-6 lg:pl-4 xl:col-span-6 xl:pl-8">
              <PortraitOrAbstractFrame variant="home" />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-auto pb-6 sm:pb-5">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: Math.max(140, Math.round(window.innerHeight * 0.25)),
                  behavior: prefersReduced ? 'auto' : 'smooth',
                })
              }
              aria-label="Scroll down to reveal navigation menu and footer"
              className="group inline-flex flex-col items-center gap-0.5 rounded-full px-4 py-1 text-xs font-semibold text-[#0F172A] transition-colors hover:text-[var(--color-primary)] dark:bg-[#070E0B]/55 dark:text-slate-100 dark:backdrop-blur-md"
            >
              <span>Scroll</span>
              <ChevronDown className="h-4 w-4 animate-bounce text-[#0F172A] transition-colors group-hover:text-[var(--color-primary)] dark:text-emerald-300" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

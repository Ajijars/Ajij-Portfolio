import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ChevronDown, Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '../../data/profile';
import { useUI } from '../../context/UIContext';
import {
  SwooshUnderline,
  TypewriterRoles,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { PortraitOrAbstractFrame } from '../../components/Visuals/PortraitOrAbstractFrame';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

export const HomePage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { handleConfiguredAction } = useUI();
  const heroSectionRef = useRef<HTMLElement | null>(null);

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

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== MINIMALIST HERO SECTION ==================== */}
      <section
        ref={heroSectionRef}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-6 pb-0 sm:pt-8 lg:pt-8"
      >
        {/* Multi-layer Ambient Aurora & Organic SVG Gradient Blobs */}
        <PageAmbientBackdrop preset="hero" />
        <div
          aria-hidden="true"
          className="dot-grid-pattern pointer-events-none absolute bottom-16 left-6 hidden h-28 w-20 opacity-50 lg:block"
        />

        <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center px-4 pb-3 sm:px-6 sm:pb-4 lg:px-8">
          <div className="grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-14">
            {/* LEFT HERO COLUMN */}
            <div className="flex flex-col justify-center lg:col-span-6 xl:col-span-6">
              {/* Group 1: Greeting + Primary Identity */}
              <div className="space-y-4">
                <div className="hero-stagger glass-badge inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold tracking-[0.14em] text-[var(--color-primary)] uppercase">
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                  <span>Hello, I&apos;m</span>
                </div>

                <div className="hero-stagger">
                  <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl lg:text-[3.85rem]">
                    {profile.firstName.toUpperCase()}{' '}
                    <span className="relative inline-block">
                      <GradientText>{profile.lastName.toUpperCase()}</GradientText>
                      <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                    </span>
                  </h1>
                </div>
              </div>

              {/* Group 2: Academic Subtitle, Animated Roles & Short Bio */}
              <div className="mt-7 space-y-3 sm:mt-8">
                <p className="hero-stagger text-lg font-bold text-[var(--color-secondary)] sm:text-[1.35rem]">
                  {profile.subHeadline}
                </p>

                <div className="hero-stagger flex flex-wrap items-center text-base sm:text-lg">
                  <TypewriterRoles roles={profile.animatedRoles} />
                </div>

                <p className="hero-stagger pt-2 max-w-lg text-[15px] leading-7 text-[var(--color-text-secondary)] sm:text-base sm:leading-7">
                  {profile.heroDescription}
                </p>
              </div>

              {/* Group 3: Connect Social Row */}
              <div className="hero-stagger mt-8 border-t border-[var(--color-border)]/70 pt-6 sm:mt-9">
                <div className="flex flex-wrap items-center gap-3">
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
                    title={profile.social.github ? 'Open GitHub' : 'GitHub link pending configuration'}
                    className={`glass-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold sm:text-sm ${
                      profile.social.github
                        ? 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]'
                        : 'border-dashed text-[var(--color-text-muted)]'
                    }`}
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </button>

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
                    title={
                      profile.social.linkedin ? 'Open LinkedIn' : 'LinkedIn link pending configuration'
                    }
                    className={`glass-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold sm:text-sm ${
                      profile.social.linkedin
                        ? 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]'
                        : 'border-dashed text-[var(--color-text-muted)]'
                    }`}
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleConfiguredAction(
                        profile.social.email ? `mailto:${profile.social.email}` : null,
                        'Email',
                        'src/data/profile.ts → social.email',
                      )
                    }
                    aria-label="Email"
                    title={profile.social.email ? profile.social.email : 'Email pending configuration'}
                    className={`glass-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold sm:text-sm ${
                      profile.social.email
                        ? 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]'
                        : 'border-dashed text-[var(--color-text-muted)]'
                    }`}
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT HERO COLUMN: Portrait / Abstract Developer Composition */}
            <div className="hero-stagger lg:col-span-6 xl:col-span-6">
              <PortraitOrAbstractFrame variant="home" />
            </div>
          </div>
        </div>

        <div className="mt-auto">
          <div className="mb-1 flex justify-center">
            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: Math.max(140, Math.round(window.innerHeight * 0.25)),
                  behavior: 'smooth',
                })
              }
              aria-label="Scroll down to reveal navigation menu and footer"
              className="inline-flex flex-col items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
            >
              <span>Scroll</span>
              <ChevronDown className="h-4 w-4 animate-bounce" />
            </button>
          </div>
          <WaveDivider variant="liquid" />
        </div>
      </section>
    </div>
  );
};

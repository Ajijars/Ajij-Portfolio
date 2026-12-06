import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { profile } from '../data/profile';

export interface UnconfiguredNotice {
  label: string;
  configPath: string;
  description: string;
}

interface UIContextValue {
  isResumeModalOpen: boolean;
  openResumeModal: () => void;
  closeResumeModal: () => void;
  triggerResumeDownload: () => void;
  unconfiguredNotice: UnconfiguredNotice | null;
  clearUnconfiguredNotice: () => void;
  handleConfiguredAction: (
    url: string | null,
    label: string,
    configPath: string,
    description?: string,
  ) => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const UIContext = createContext<UIContextValue | undefined>(undefined);

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isResumeModalOpen, setResumeModalOpen] = useState(false);
  const [unconfiguredNotice, setUnconfiguredNotice] = useState<UnconfiguredNotice | null>(null);
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerResumeDownload = useCallback(() => {
    if (profile.resumeUrl) {
      const link = document.createElement('a');
      link.href = profile.resumeUrl;
      link.download = profile.resumeFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    setResumeModalOpen(true);
  }, []);

  const handleConfiguredAction = useCallback(
    (
      url: string | null,
      label: string,
      configPath: string,
      description = 'This external destination has not been linked yet so no placeholder URL is shown.',
    ) => {
      if (url) {
        if (url.startsWith('mailto:')) {
          window.location.href = url;
        } else {
          window.open(url, '_blank', 'noopener,noreferrer');
        }
        return;
      }
      setUnconfiguredNotice({ label, configPath, description });
    },
    [],
  );

  return (
    <UIContext.Provider
      value={{
        isResumeModalOpen,
        openResumeModal: () => setResumeModalOpen(true),
        closeResumeModal: () => setResumeModalOpen(false),
        triggerResumeDownload,
        unconfiguredNotice,
        clearUnconfiguredNotice: () => setUnconfiguredNotice(null),
        handleConfiguredAction,
        isCommandPaletteOpen,
        setCommandPaletteOpen,
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = (): UIContextValue => {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
};

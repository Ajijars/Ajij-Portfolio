import React from 'react';
import {
  BarChart3,
  Bot,
  Box,
  Brain,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  Flame,
  GitBranch,
  Github,
  Globe,
  Laptop,
  Layers,
  Network,
  Server,
  Sparkles,
  Table2,
  Terminal,
  Workflow,
} from 'lucide-react';

interface SkillIconProps {
  iconKey: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'h-9 w-9 rounded-xl text-xs',
  md: 'h-11 w-11 rounded-xl text-xs',
  lg: 'h-13 w-13 rounded-2xl text-sm',
};

const iconGlyphSize = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

const paletteByKey: Record<string, { bg: string; fg: string; badgeText?: string }> = {
  c: { bg: 'bg-sky-50 dark:bg-sky-950/50', fg: 'text-sky-700 dark:text-sky-300', badgeText: 'C' },
  cpp: { bg: 'bg-blue-50 dark:bg-blue-950/50', fg: 'text-blue-700 dark:text-blue-300', badgeText: 'C++' },
  python: { bg: 'bg-amber-50 dark:bg-amber-950/40', fg: 'text-amber-700 dark:text-amber-300', badgeText: 'Py' },
  java: { bg: 'bg-orange-50 dark:bg-orange-950/40', fg: 'text-orange-700 dark:text-orange-300', badgeText: 'Jv' },
  javascript: { bg: 'bg-yellow-50 dark:bg-yellow-950/40', fg: 'text-yellow-700 dark:text-yellow-300', badgeText: 'JS' },
  sql: { bg: 'bg-emerald-50 dark:bg-emerald-950/50', fg: 'text-emerald-700 dark:text-emerald-300' },
  php: { bg: 'bg-indigo-50 dark:bg-indigo-950/50', fg: 'text-indigo-700 dark:text-indigo-300', badgeText: 'PHP' },
  html: { bg: 'bg-orange-50 dark:bg-orange-950/40', fg: 'text-orange-600 dark:text-orange-300', badgeText: 'H5' },
  css: { bg: 'bg-blue-50 dark:bg-blue-950/40', fg: 'text-blue-600 dark:text-blue-300', badgeText: 'C3' },
  react: { bg: 'bg-cyan-50 dark:bg-cyan-950/40', fg: 'text-cyan-600 dark:text-cyan-300' },
  responsive: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  nodejs: { bg: 'bg-green-50 dark:bg-green-950/40', fg: 'text-green-700 dark:text-green-300' },
  dotnet: { bg: 'bg-violet-50 dark:bg-violet-950/40', fg: 'text-violet-700 dark:text-violet-300', badgeText: '.NET' },
  api: { bg: 'bg-teal-50 dark:bg-teal-950/40', fg: 'text-teal-700 dark:text-teal-300' },
  mysql: { bg: 'bg-sky-50 dark:bg-sky-950/40', fg: 'text-sky-700 dark:text-sky-300' },
  mongodb: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  firebase: { bg: 'bg-amber-50 dark:bg-amber-950/40', fg: 'text-amber-600 dark:text-amber-300' },
  powerbi: { bg: 'bg-amber-50 dark:bg-amber-950/40', fg: 'text-amber-600 dark:text-amber-300' },
  excel: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  'python-data': { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  pandas: { bg: 'bg-indigo-50 dark:bg-indigo-950/40', fg: 'text-indigo-700 dark:text-indigo-300' },
  numpy: { bg: 'bg-sky-50 dark:bg-sky-950/40', fg: 'text-sky-700 dark:text-sky-300' },
  pyspark: { bg: 'bg-orange-50 dark:bg-orange-950/40', fg: 'text-orange-600 dark:text-orange-300' },
  ml: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  dl: { bg: 'bg-teal-50 dark:bg-teal-950/40', fg: 'text-teal-700 dark:text-teal-300' },
  genai: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  datascience: { bg: 'bg-green-50 dark:bg-green-950/40', fg: 'text-green-700 dark:text-green-300' },
  langchain: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  langgraph: { bg: 'bg-teal-50 dark:bg-teal-950/40', fg: 'text-teal-700 dark:text-teal-300' },
  aws: { bg: 'bg-amber-50 dark:bg-amber-950/40', fg: 'text-amber-700 dark:text-amber-300', badgeText: 'aws' },
  azure: { bg: 'bg-sky-50 dark:bg-sky-950/40', fg: 'text-sky-600 dark:text-sky-300' },
  docker: { bg: 'bg-blue-50 dark:bg-blue-950/40', fg: 'text-blue-600 dark:text-blue-300' },
  git: { bg: 'bg-orange-50 dark:bg-orange-950/40', fg: 'text-orange-600 dark:text-orange-300' },
  github: { bg: 'bg-slate-100 dark:bg-slate-800', fg: 'text-slate-800 dark:text-slate-200' },
  vscode: { bg: 'bg-sky-50 dark:bg-sky-950/40', fg: 'text-sky-600 dark:text-sky-300' },
  jupyter: { bg: 'bg-orange-50 dark:bg-orange-950/40', fg: 'text-orange-600 dark:text-orange-300' },
  anaconda: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-600 dark:text-emerald-300' },
  workbench: { bg: 'bg-cyan-50 dark:bg-cyan-950/40', fg: 'text-cyan-700 dark:text-cyan-300' },
  'powerbi-desktop': { bg: 'bg-amber-50 dark:bg-amber-950/40', fg: 'text-amber-700 dark:text-amber-300' },
  scikit: { bg: 'bg-orange-50 dark:bg-orange-950/40', fg: 'text-orange-600 dark:text-orange-300', badgeText: 'SK' },
  eda: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  tableau: { bg: 'bg-indigo-50 dark:bg-indigo-950/40', fg: 'text-indigo-600 dark:text-indigo-300', badgeText: 'TB' },
  fastapi: { bg: 'bg-teal-50 dark:bg-teal-950/40', fg: 'text-teal-700 dark:text-teal-300' },
  nextjs: { bg: 'bg-slate-100 dark:bg-slate-800', fg: 'text-slate-800 dark:text-slate-200', badgeText: 'Next' },
  typescript: { bg: 'bg-blue-50 dark:bg-blue-950/40', fg: 'text-blue-700 dark:text-blue-300', badgeText: 'TS' },
  rag: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', fg: 'text-emerald-700 dark:text-emerald-300' },
  qdrant: { bg: 'bg-rose-50 dark:bg-rose-950/40', fg: 'text-rose-700 dark:text-rose-300' },
  ollama: { bg: 'bg-slate-100 dark:bg-slate-800', fg: 'text-slate-800 dark:text-slate-200' },
};

export const SkillIcon: React.FC<SkillIconProps> = ({ iconKey, size = 'md' }) => {
  const style = paletteByKey[iconKey] ?? {
    bg: 'bg-[var(--color-mint)]',
    fg: 'text-[var(--color-primary)]',
  };
  const glyphCls = iconGlyphSize[size];

  const renderGlyph = () => {
    if (style.badgeText) {
      return <span className="font-mono font-extrabold tracking-tight">{style.badgeText}</span>;
    }

    switch (iconKey) {
      case 'react':
        return (
          <svg viewBox="0 0 24 24" fill="none" className={glyphCls} aria-hidden="true">
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
            <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="currentColor" strokeWidth="1.6" />
            <ellipse
              cx="12"
              cy="12"
              rx="10"
              ry="4.2"
              transform="rotate(60 12 12)"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <ellipse
              cx="12"
              cy="12"
              rx="10"
              ry="4.2"
              transform="rotate(120 12 12)"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        );
      case 'sql':
      case 'mysql':
      case 'mongodb':
      case 'qdrant':
        return <Database className={glyphCls} />;
      case 'firebase':
        return <Flame className={glyphCls} />;
      case 'nodejs':
      case 'api':
      case 'fastapi':
        return <Server className={glyphCls} />;
      case 'responsive':
        return <Globe className={glyphCls} />;
      case 'powerbi':
      case 'powerbi-desktop':
      case 'datascience':
      case 'eda':
        return <BarChart3 className={glyphCls} />;
      case 'excel':
        return <FileSpreadsheet className={glyphCls} />;
      case 'python-data':
        return <Terminal className={glyphCls} />;
      case 'pandas':
      case 'workbench':
        return <Table2 className={glyphCls} />;
      case 'numpy':
        return <Layers className={glyphCls} />;
      case 'pyspark':
        return <Sparkles className={glyphCls} />;
      case 'ml':
        return <Cpu className={glyphCls} />;
      case 'dl':
        return <Brain className={glyphCls} />;
      case 'genai':
      case 'ollama':
        return <Bot className={glyphCls} />;
      case 'langchain':
      case 'rag':
        return <Network className={glyphCls} />;
      case 'langgraph':
        return <Workflow className={glyphCls} />;
      case 'azure':
        return <Cloud className={glyphCls} />;
      case 'docker':
        return <Box className={glyphCls} />;
      case 'git':
        return <GitBranch className={glyphCls} />;
      case 'github':
        return <Github className={glyphCls} />;
      case 'vscode':
      case 'jupyter':
      case 'anaconda':
        return <Laptop className={glyphCls} />;
      default:
        return <Code2 className={glyphCls} />;
    }
  };

  return (
    <span
      className={`flex shrink-0 items-center justify-center border border-black/5 shadow-[var(--shadow-xs)] dark:border-white/10 ${sizeClasses[size]} ${style.bg} ${style.fg}`}
    >
      {renderGlyph()}
    </span>
  );
};

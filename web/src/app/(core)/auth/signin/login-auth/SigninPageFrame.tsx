'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { LayoutOutlined } from '@ant-design/icons';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { usePortalBranding } from '@/hooks/usePortalBranding';
import SigninLanguageToggle from './SigninLanguageToggle';

type LoginStyleMode = 'hero' | 'split';

const LOGIN_STYLE_STORAGE_KEY = 'orca-login-style';

interface SigninPageFrameProps {
  title: string;
  children: ReactNode;
}

const ORCA_DARK_ANTD_THEME = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    colorPrimary: '#00E5C8',
    colorPrimaryHover: '#00FFDE',
    colorTextLightSolid: '#020B14',
    colorBgBase: '#050F1F',
    colorBgContainer: '#091929',
    colorBgElevated: '#0D2237',
    colorBorder: '#1B3D54',
    colorBorderSecondary: '#112B42',
    colorText: '#E8F4F8',
    colorTextSecondary: '#A9D3E2',
    colorTextTertiary: '#7FB8CC',
    colorLink: '#00E5C8',
  },
  components: {
    Button: {
      primaryColor: '#020B14',
      fontWeight: 600,
    },
  },
};

export default function SigninPageFrame({ title, children }: SigninPageFrameProps) {
  const { logoUrl, portalName } = usePortalBranding();
  const [styleMode, setStyleMode] = useState<LoginStyleMode>('hero');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOGIN_STYLE_STORAGE_KEY);
      if (saved === 'hero' || saved === 'split') {
        setStyleMode(saved);
      }
    } catch {
      // ignore storage access errors
    }
  }, []);

  const toggleStyleMode = () => {
    const next: LoginStyleMode = styleMode === 'hero' ? 'split' : 'hero';
    setStyleMode(next);
    try {
      window.localStorage.setItem(LOGIN_STYLE_STORAGE_KEY, next);
    } catch {
      // ignore storage access errors
    }
  };

  const isHero = styleMode === 'hero';
  const isSplit = styleMode === 'split';

  return (
    <ConfigProvider theme={ORCA_DARK_ANTD_THEME}>
      <div
        className={`dark min-h-screen w-[calc(100%+2rem)] -m-4 bg-[#020b14] text-[#e8f4f8] ${
          isSplit ? 'flex overflow-hidden' : 'block overflow-y-auto scroll-smooth'
        }`}
      >
        <aside
          aria-hidden="true"
          className={`relative flex flex-col justify-between overflow-hidden bg-cover bg-center bg-no-repeat p-10 ${
            isSplit
              ? 'hidden min-h-screen flex-1 md:flex'
              : 'min-h-screen w-full'
          }`}
          style={{ backgroundImage: "url('/orca-login-bg.jpg')" }}
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(2, 11, 20, 0.42) 0%, rgba(2, 11, 20, 0.12) 45%, rgba(2, 11, 20, 0.78) 100%)',
            }}
          />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={logoUrl}
                alt=""
                className="h-9 w-auto object-contain"
                style={{ filter: 'drop-shadow(0 0 12px rgba(0, 229, 200, 0.45))' }}
              />
              <span className="text-xl font-semibold tracking-wide text-[#e8f4f8] drop-shadow">
                {portalName}
              </span>
            </div>
          </div>

          <div className="relative z-10 max-w-lg pb-2">
            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#e8f4f8] drop-shadow">
              智能运维管理工作台
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d4ecf4]">
              统一资产、监控、日志、告警与自动化编排，让复杂基础设施清晰可控。
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['CMDB 资产', '全栈监控', '告警协同', 'AI 运维'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/20 bg-[#020b14]/55 px-3 py-1 text-xs font-medium text-[#e8f4f8] backdrop-blur-md"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-6 text-xs text-[#a9d3e2]/80">
              {portalName} · AI-Native Operations Workbench
            </div>
          </div>
        </aside>

        <main
          id="orca-signin-panel"
          className={`relative flex min-h-screen flex-col px-6 py-6 sm:px-9 sm:py-8 ${
            isSplit
              ? 'w-full shrink-0 border-l border-[#112b42] bg-[#050f1f] md:w-[440px] lg:w-[460px]'
              : 'w-full bg-[#020b14]'
          }`}
          style={
            isHero
              ? {
                  background:
                    'radial-gradient(circle at 50% 0%, rgba(0, 229, 200, 0.1) 0%, transparent 52%), #020b14',
                }
              : undefined
          }
        >
          <header className="flex items-center justify-between gap-3">
            <div className={`flex min-w-0 items-center gap-2.5 ${isSplit ? 'md:invisible' : ''}`}>
              <img
                src={logoUrl}
                alt=""
                className="h-7 w-auto object-contain"
                style={{ filter: 'drop-shadow(0 0 10px rgba(0, 229, 200, 0.38))' }}
              />
              <h1
                className="min-w-0 truncate text-lg font-semibold text-[#e8f4f8]"
                title={portalName}
              >
                {portalName}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={toggleStyleMode}
                aria-label={isHero ? '切换到分栏风格' : '切换到上下双屏风格'}
                title={isHero ? '切换到分栏风格' : '切换到上下双屏风格'}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1b3d54] bg-[#091929]/80 text-[#a9d3e2] transition-colors hover:border-[#00e5c8] hover:text-[#00e5c8]"
              >
                <LayoutOutlined aria-hidden className="text-sm" />
              </button>
              <SigninLanguageToggle />
            </div>
          </header>
          <div className="flex flex-1 items-center justify-center">
            <div className="w-full max-w-[368px] lg:-translate-y-6">
              <div className="mb-6 text-center">
                <div className="mb-3 flex justify-center md:hidden">
                  <img src={logoUrl} alt="" className="h-14 w-auto object-contain" />
                </div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#e8f4f8]">
                  {title}
                </h2>
                <p className="mt-1.5 text-sm text-[#7fb8cc]">
                  {portalName} Operations Console
                </p>
              </div>
              {children}
            </div>
          </div>
        </main>
      </div>
    </ConfigProvider>
  );
}

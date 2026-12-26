'use client';

import { GlobalOutlined } from '@ant-design/icons';
import { useTranslation } from '@/utils/i18n';
import { useLocale } from '@/context/locale';

export type SigninLocaleKey = 'zh-Hans' | 'en';

export default function SigninLanguageToggle() {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const isZh = locale === 'zh-Hans';
  const nextLocale: SigninLocaleKey = isZh ? 'en' : 'zh-Hans';

  return (
    <button
      type="button"
      onClick={() => setLocale(nextLocale)}
      aria-label={t('signin.languageToggle.label')}
      title={isZh ? 'Switch to English' : '切换为简体中文'}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1b3d54] bg-[#091929]/80 text-[#a9d3e2] transition-colors hover:border-[#00e5c8] hover:text-[#00e5c8]"
    >
      <GlobalOutlined aria-hidden className="text-sm" />
    </button>
  );
}

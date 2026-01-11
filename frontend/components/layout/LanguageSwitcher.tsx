'use client';

import { useLocale, useTranslations } from 'next-intl';
import { routing, usePathname, useRouter } from '@/i18n/routing';
import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleLanguageChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale as any });
  };

  const languages = [
    { code: 'fr', name: 'Français', flag: 'FR' },
    { code: 'en', name: 'English', flag: 'EN' },
    { code: 'ar', name: 'العربية', flag: 'AR' },
  ];

  return (
    <div className="flex items-center gap-2">
      <div className="relative group">
        <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium border rounded-full hover:bg-slate-50 transition-colors">
          <Globe className="h-4 w-4" />
          <span className="uppercase">{locale}</span>
        </button>
        
        <div className="absolute right-0 mt-2 w-40 py-2 bg-white border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[60]">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={cn(
                "w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors",
                locale === lang.code ? "font-bold text-primary" : "text-slate-600"
              )}
            >
              <div className="flex items-center justify-between">
                <span>{lang.name}</span>
                {locale === lang.code && (
                   <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

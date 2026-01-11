'use client';

import * as React from 'react';
import { usePathname, Link } from '@/i18n/routing';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import Container from '@/components/layout/Container';
import { Menu, X, User as UserIcon, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import LanguageSwitcher from './LanguageSwitcher';
import { useTranslations } from 'next-intl';

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const t = useTranslations('Nav');
  const authT = useTranslations('Auth');
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  // Close menu when route changes
  React.useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const navItems = [
    { name: t('home'), href: '/' },
    { name: 'Vue d\'ensemble', href: '/section-a' },
    { name: 'Filières', href: '/section-b' },
    { name: 'Services', href: '/section-c' },
    { name: 'Médicaments', href: '/section-d' },
    { name: 'Carte', href: '/section-e' },
    { name: 'Documents', href: '/section-f' },
  ];

  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <Container>
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded bg-primary flex items-center justify-center text-white font-bold">
                C
              </div>
              <span className="text-xl font-bold text-primary hidden sm:inline-block">
                CNAM Info
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-all hover:text-primary relative py-1",
                  isLinkActive(item.href)
                    ? "text-primary border-b-2 border-primary"
                    : "text-muted-foreground hover:translate-y-[-1px]"
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>


          {/* User Menu / Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <Button variant="ghost" className="gap-2">
                    <UserIcon className="h-4 w-4" />
                    <span>{user?.first_name || t('profile')}</span>
                  </Button>
                </Link>
                <Button variant="outline" size="icon" onClick={() => logout()} title="Se déconnecter">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login">
                  <Button variant="ghost">{authT('login')}</Button>
                </Link>
                <Link href="/auth/register">
                  <Button>{authT('register')}</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </Container>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t py-4 bg-background">
          <Container className="flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-sm font-semibold">Langue / Language</span>
              <LanguageSwitcher />
            </div>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium py-2 transition-colors hover:text-primary",
                  isLinkActive(item.href)
                    ? "text-primary font-bold bg-primary/5 px-2 rounded"
                    : "text-muted-foreground"
                )}
              >
                {item.name}
              </Link>
            ))}

            <div className="border-t pt-4 flex flex-col gap-2">
              {isAuthenticated ? (
                <>
                  <Link href="/dashboard">
                    <Button className="w-full justify-start gap-2" variant="ghost">
                      <UserIcon className="h-4 w-4" />
                      Mon Tableau de Bord
                    </Button>
                  </Link>
                  <Button 
                    className="w-full justify-start gap-2 text-destructive hover:text-destructive" 
                    variant="ghost" 
                    onClick={() => logout()}
                  >
                    <LogOut className="h-4 w-4" />
                    Se déconnecter
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button className="w-full" variant="ghost">Se connecter</Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button className="w-full">S'inscrire</Button>
                  </Link>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}

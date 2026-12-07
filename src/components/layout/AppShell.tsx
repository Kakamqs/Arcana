'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bookmark,
  BookOpen,
  Clock,
  Compass,
  Download,
  Home,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { ArcanaLogo } from '@/components/brand/ArcanaLogo';
import { usePwa } from '@/components/pwa/PwaProvider';
import { cn } from '@/lib/utils';

const DESKTOP_NAV = [
  { href: '/', label: 'Início', icon: Home },
  { href: '/consulta/nova', label: 'Nova Consulta', icon: Sparkles },
  { href: '/tiragens', label: 'Tiragens', icon: Compass },
  { href: '/arcano', label: 'Seu Arcano', icon: Star },
  { href: '/baralhos', label: 'Baralhos', icon: BookOpen },
  { href: '/historico', label: 'Histórico', icon: Clock },
  { href: '/favoritos', label: 'Favoritos', icon: Bookmark },
  { href: '/perfil', label: 'Perfil & Backup', icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isInstalled, canPromptInstall, promptInstall, openGuide } = usePwa();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="arcana-constellation-bg min-h-dvh flex flex-col md:flex-row overflow-x-hidden">
      {/* Desktop Sidebar (240px) */}
      <aside className="hidden md:flex md:w-[240px] md:shrink-0 md:flex-col md:justify-between md:border-r md:border-[#1E293B] md:bg-[#090B10]/95 md:px-4 md:py-6 md:sticky md:top-0 md:h-dvh">
        <div className="space-y-8">
          <Link href="/" className="block px-2">
            <ArcanaLogo size="md" />
          </Link>

          <nav aria-label="Navegação principal" className="space-y-1.5">
            {DESKTOP_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    active
                      ? 'border border-[#2563EB]/45 bg-[#111520] text-[#F1F5F9]'
                      : 'text-[#94A3B8] hover:bg-[#111520]/70 hover:text-[#F1F5F9]'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      active ? 'text-[#60A5FA]' : 'text-[#94A3B8]'
                    )}
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#1E293B]">
          {!isInstalled && (
            <button
              type="button"
              onClick={() => (canPromptInstall ? promptInstall() : openGuide())}
              className="flex w-full items-center gap-2.5 rounded-xl border border-[#1E293B] bg-[#111520] px-3 py-2.5 text-xs font-medium text-[#60A5FA] hover:border-[#3B82F6]/60 transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>Instalar App (PWA)</span>
            </button>
          )}
          <p className="px-2 text-[11px] leading-relaxed text-[#94A3B8]">
            100% local no seu navegador. Sem conta, sem rastreamento.
          </p>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#1E293B]/80 bg-[#090B10]/95 px-4 pt-safe pb-3 backdrop-blur-md md:hidden">
        <Link href="/">
          <ArcanaLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          {!isInstalled && canPromptInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1 rounded-lg border border-[#2563EB]/50 bg-[#3B82F6]/20 px-2.5 py-1.5 text-xs font-medium text-[#93C5FD] hover:bg-[#3B82F6]/30 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
              Instalar
            </button>
          )}
          <Link
            href="/arcano"
            className={cn(
              'rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
              isActive('/arcano')
                ? 'bg-[#181E2E] text-[#60A5FA]'
                : 'text-[#94A3B8] hover:text-[#F1F5F9]'
            )}
          >
            Arcano
          </Link>
          <Link
            href="/tiragens"
            className={cn(
              'rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
              isActive('/tiragens')
                ? 'bg-[#181E2E] text-[#60A5FA]'
                : 'text-[#94A3B8] hover:text-[#F1F5F9]'
            )}
          >
            Tiragens
          </Link>
          <Link
            href="/favoritos"
            aria-label="Favoritos"
            className={cn(
              'rounded-lg p-1.5 transition-colors',
              isActive('/favoritos')
                ? 'bg-[#181E2E] text-[#60A5FA]'
                : 'text-[#94A3B8] hover:text-[#F1F5F9]'
            )}
          >
            <Bookmark className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 w-full px-4 py-6 pb-28 md:px-8 md:py-8 md:pb-10">
        <div className="mx-auto w-full max-w-4xl">{children}</div>
      </main>

      {/* Mobile Bottom Tab Bar (5 points, elevated center star CTA) */}
      <nav
        aria-label="Navegação inferior"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1E293B] bg-[#090B10]/95 backdrop-blur-md md:hidden pb-safe"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-end px-2 pt-2">
          <BottomTabLink
            href="/"
            label="Início"
            active={isActive('/')}
            icon={<Home className="h-5 w-5" strokeWidth={1.5} />}
          />
          <BottomTabLink
            href="/baralhos"
            label="Baralhos"
            active={isActive('/baralhos')}
            icon={<BookOpen className="h-5 w-5" strokeWidth={1.5} />}
          />

          {/* Center Elevated Circular Star Button */}
          <div className="flex flex-col items-center -mt-6">
            <Link
              href="/consulta/nova"
              aria-label="Nova Consulta"
              className={cn(
                'flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-[0_0_24px_rgba(59,130,246,0.45)] transition-transform active:scale-95',
                isActive('/consulta/nova')
                  ? 'border-[#93C5FD] bg-[#2563EB] text-[#F1F5F9]'
                  : 'border-[#60A5FA] bg-[#3B82F6] text-[#F1F5F9] hover:bg-[#2563EB]'
              )}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
            </Link>
            <span
              className={cn(
                'mt-1 text-[11px] font-medium',
                isActive('/consulta/nova') ? 'text-[#60A5FA]' : 'text-[#94A3B8]'
              )}
            >
              Consultar
            </span>
          </div>

          <BottomTabLink
            href="/historico"
            label="Histórico"
            active={isActive('/historico')}
            icon={<Clock className="h-5 w-5" strokeWidth={1.5} />}
          />
          <BottomTabLink
            href="/perfil"
            label="Perfil"
            active={isActive('/perfil')}
            icon={<User className="h-5 w-5" strokeWidth={1.5} />}
          />
        </div>
      </nav>
    </div>
  );
}

function BottomTabLink({
  href,
  label,
  active,
  icon,
}: {
  href: string;
  label: string;
  active: boolean;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium transition-colors',
        active ? 'text-[#60A5FA]' : 'text-[#94A3B8] hover:text-[#F1F5F9]'
      )}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

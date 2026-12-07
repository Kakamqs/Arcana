'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  HardDrive,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { WitchDedicationBanner } from '@/components/brand/WitchDedicationBanner';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { usePwa } from '@/components/pwa/PwaProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { BirthDateInput } from '@/components/ui/birth-date-input';
import { useFeedback } from '@/components/ui/feedback-provider';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useAppTheme } from '@/components/ui/theme-provider';
import { useHydrated } from '@/lib/hooks';
import {
  getPersonalArcanaNumber,
  getZodiacInfo,
  isSpecialWitchDate,
} from '@/lib/personalization';
import { profileRepository } from '@/repositories/container';
import { DEFAULT_PROFILE } from '@/repositories/local-profile.repository';
import type { UserProfile } from '@/types/domain';

export default function PerfilPage() {
  const hydrated = useHydrated();
  const { isInstalled, canPromptInstall, promptInstall, openGuide } = usePwa();
  const { notify, tap } = useFeedback();
  const { theme, setTheme } = useAppTheme();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [profileSaved, setProfileSaved] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [clearStep, setClearStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    if (!hydrated) return;
    setProfile(profileRepository.getProfile());
  }, [hydrated]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const allowedRose = isSpecialWitchDate(profile.birthDate);
    const effectiveTheme = allowedRose ? theme : 'default';
    if (!allowedRose && theme !== 'default') {
      setTheme('default');
    }
    const saved = profileRepository.saveProfile({
      ...profile,
      name: profile.name.trim(),
      themePreference: effectiveTheme,
    });
    setProfile(saved);
    setProfileSaved(true);
    notify('Preferências salvas localmente', 'success');
    window.setTimeout(() => setProfileSaved(false), 2200);
  };

  const handleExportBackup = () => {
    const payload = profileRepository.exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `arcana-backup-${dateStamp}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMessage({
      type: 'success',
      text: `Backup exportado com ${payload.readings.length} leitura(s).`,
    });
    notify(`Backup exportado (${payload.readings.length} leitura(s))`, 'success');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const result = profileRepository.importBackup(raw);
      if (!result.ok) {
        setBackupMessage({ type: 'error', text: result.error });
        notify(result.error, 'error');
      } else {
        setProfile(result.payload.profile);
        setBackupMessage({
          type: 'success',
          text: `Backup importado com sucesso (${result.payload.readings.length} leitura(s) restaurada(s)).`,
        });
        notify('Backup importado com sucesso', 'success');
      }
    } catch {
      setBackupMessage({
        type: 'error',
        text: 'Arquivo de backup inválido. Seus dados atuais foram mantidos.',
      });
      notify('Arquivo de backup inválido', 'error');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleClearAllData = () => {
    profileRepository.clearAll();
    setProfile(DEFAULT_PROFILE);
    setClearStep(0);
    setBackupMessage({
      type: 'success',
      text: 'Todos os dados locais deste navegador foram apagados.',
    });
    notify('Dados locais apagados', 'info');
  };

  if (!hydrated) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 rounded-xl bg-[#111520]" />
        <div className="h-56 rounded-xl bg-[#111520]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#60A5FA]">
          <User className="h-4 w-4" strokeWidth={1.5} />
          <span>Preferências & Dispositivo</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
          Perfil, PWA & Backup
        </h1>
      </header>

      {isSpecialWitchDate(profile.birthDate) && <WitchDedicationBanner />}

      {/* Personal Preferences */}
      <Card>
        <CardContent className="p-5 sm:p-6">
          <form onSubmit={handleSaveProfile} className="min-w-0 max-w-full space-y-5">
            <div className="min-w-0 max-w-full space-y-2">
              <label htmlFor="profile-name" className="block break-words text-sm font-medium text-[#F1F5F9]">
                Seu nome (exibido na saudação e nas tiragens)
              </label>
              <Input
                id="profile-name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="Como prefere ser chamado(a)?"
                maxLength={60}
              />
            </div>

            <div className="min-w-0 max-w-full space-y-2">
              <label htmlFor="profile-birthdate" className="block break-words text-sm font-medium text-[#F1F5F9]">
                Data de nascimento (opcional — DD/MM/AAAA)
              </label>
              <BirthDateInput
                id="profile-birthdate"
                value={profile.birthDate ?? ''}
                onChange={(val) => {
                  setProfile({ ...profile, birthDate: val });
                  if (isSpecialWitchDate(val)) {
                    setTheme('rose');
                  } else if (theme === 'rose') {
                    setTheme('default');
                  }
                }}
              />
              {(() => {
                const zodiac = getZodiacInfo(profile.birthDate);
                const arcana = getPersonalArcanaNumber(profile.birthDate);
                if (!zodiac && !arcana) return null;
                return (
                  <p className="text-xs text-[#60A5FA]">
                    {zodiac ? `Signo ${zodiac.sign} (${zodiac.element})` : ''}
                    {zodiac && arcana ? ' • ' : ''}
                    {arcana ? `Arcano Pessoal: ${arcana.label}` : ''}
                  </p>
                );
              })()}
            </div>

            {isSpecialWitchDate(profile.birthDate) && (
              <div className="space-y-2 rounded-xl border border-[#EC4899]/40 bg-[#090B10] p-3.5">
                <span className="block text-sm font-medium text-[#F1F5F9]">
                  Aparência do App
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      tap();
                      setTheme('rose');
                    }}
                    aria-pressed={theme === 'rose'}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all duration-100 active:scale-95 cursor-pointer ${
                      theme === 'rose'
                        ? 'border-[#EC4899] bg-[#EC4899]/25 text-[#F1F5F9]'
                        : 'border-[#1E293B] bg-[#111520] text-[#94A3B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    Rosa de Paixão ♥
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      tap();
                      setTheme('default');
                    }}
                    aria-pressed={theme === 'default'}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all duration-100 active:scale-95 cursor-pointer ${
                      theme === 'default'
                        ? 'border-[#3B82F6] bg-[#3B82F6]/25 text-[#F1F5F9]'
                        : 'border-[#1E293B] bg-[#111520] text-[#94A3B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    Tema Normal (Azul)
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5">
              <div>
                <p className="text-sm font-medium text-[#F1F5F9]">
                  Ativar cartas invertidas por padrão
                </p>
                <p className="text-xs text-[#94A3B8]">
                  Adiciona leitura invertida (30% de chance) no Tarot Rider-Waite-Smith.
                </p>
              </div>
              <Switch
                checked={profile.allowReversedDefault}
                onCheckedChange={(checked) =>
                  setProfile({ ...profile, allowReversedDefault: checked })
                }
                aria-label="Ativar cartas invertidas por padrão"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              {profileSaved ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#60A5FA]">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                  Preferências salvas localmente
                </span>
              ) : (
                <span />
              )}
              <Button type="submit">Salvar preferências</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* PWA Installation Card */}
      <Card className="border-[#2563EB]/40">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Smartphone className="h-5 w-5 text-[#60A5FA]" strokeWidth={1.5} />
              <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
                Instalar App no Celular (PWA)
              </h2>
            </div>
            <Badge variant={isInstalled ? 'default' : 'secondary'}>
              {isInstalled ? 'Instalado' : 'Disponível para instalar'}
            </Badge>
          </div>

          <p className="text-sm text-[#94A3B8] leading-relaxed">
            O ARCANA funciona como aplicativo progressivo (PWA): adicione à tela inicial do celular para abrir sem barra do navegador e consultar suas cartas mesmo offline.
          </p>

          {!isInstalled && (
            <div className="flex flex-wrap gap-2">
              {canPromptInstall ? (
                <Button onClick={promptInstall}>
                  <Download className="h-4 w-4" strokeWidth={1.5} />
                  Instalar agora no dispositivo
                </Button>
              ) : (
                <Button variant="secondary" onClick={openGuide}>
                  <Smartphone className="h-4 w-4" strokeWidth={1.5} />
                  Ver passo a passo (Android / iOS)
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Local Storage Privacy + JSON Backup */}
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#60A5FA]" strokeWidth={1.5} />
            <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
              Privacidade Local & Backup (JSON)
            </h2>
          </div>

          <p className="text-sm text-[#94A3B8] leading-relaxed">
            Todas as consultas, favoritos e notas ficam armazenados apenas no{' '}
            <code className="text-[#93C5FD]">localStorage</code> deste navegador. Se limpar os dados do navegador ou trocar de celular, use o backup JSON abaixo.
          </p>

          {backupMessage && (
            <div
              role="status"
              className={`rounded-xl border p-3 text-xs ${
                backupMessage.type === 'error'
                  ? 'border-red-800/60 bg-red-950/40 text-red-200'
                  : 'border-[#2563EB]/40 bg-[#181E2E] text-[#93C5FD]'
              }`}
            >
              {backupMessage.text}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={handleExportBackup}>
              <HardDrive className="h-4 w-4" strokeWidth={1.5} />
              Exportar Backup (JSON)
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="Selecionar arquivo de backup JSON"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" strokeWidth={1.5} />
              Importar Backup (JSON)
            </Button>
          </div>

          <div className="pt-4 border-t border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#F1F5F9]">
                Limpar todos os dados locais
              </p>
              <p className="text-xs text-[#94A3B8]">
                Remove perfil, histórico, favoritos e configurações deste navegador.
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setClearStep(1)}>
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              Limpar dados locais
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Double Confirmation Dialog (Nielsen #5) */}
      <Dialog
        open={clearStep > 0}
        onOpenChange={(open) => {
          if (!open) setClearStep(0);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {clearStep === 1
                ? 'Deseja apagar todos os dados locais?'
                : 'Confirmação final e irreversível'}
            </DialogTitle>
            <DialogDescription>
              {clearStep === 1
                ? 'Isso apagará seu histórico, favoritos, notas pessoais e preferências salvos neste dispositivo.'
                : 'Caso não tenha exportado um backup JSON, não será possível recuperar suas leituras depois.'}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setClearStep(0)}>
              Cancelar
            </Button>
            {clearStep === 1 ? (
              <Button variant="danger" onClick={() => setClearStep(2)}>
                Sim, continuar
              </Button>
            ) : (
              <Button variant="danger" onClick={handleClearAllData}>
                Apagar tudo permanentemente
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <DisclaimerFooter />
    </div>
  );
}

import React, { useState } from 'react';
import { Bell, Lock, Monitor, Moon, Palette, Sun, Trash2, Save } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ThemePreference, useTheme } from '@/hooks/useTheme';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';

export function Configuracoes() {
  const { user, changePassword } = useAuth();
  const { preference, setPreference } = useTheme();
  const [notifPrefs, setNotifPrefs] = useState({
    email: true,
    sistema: true,
    novidades: false,
  });
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });
  const [passwordMessage, setPasswordMessage] = useState('');
  const [savedMessage, setSavedMessage] = useState('');
  const [themeMessage, setThemeMessage] = useState('');

  if (!user) return null;

  const togglePref = (key: keyof typeof notifPrefs) =>
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }));

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.next.length < 6) {
      setPasswordMessage('A nova senha deve ter ao menos 6 caracteres.');
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordMessage('A confirmação não coincide com a nova senha.');
      return;
    }
    const result = await changePassword(passwordForm.current, passwordForm.next);
    if (!result.ok) {
      setPasswordMessage(result.message ?? 'Não foi possível atualizar a senha.');
      return;
    }
    setPasswordForm({ current: '', next: '', confirm: '' });
    setPasswordMessage('Senha atualizada com sucesso.');
  };

  const handleSavePrefs = () => {
    setSavedMessage('Preferências de notificação salvas.');
    setTimeout(() => setSavedMessage(''), 2500);
  };

  const handleThemeChange = (nextPreference: ThemePreference) => {
    try {
      setPreference(nextPreference);
      setThemeMessage('Tema aplicado e salvo para esta conta neste navegador.');
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      setThemeMessage('Não foi possível salvar a preferência de aparência neste navegador.');
    }
  };

  const themeOptions = [
    { value: 'light' as const, label: 'Claro', description: 'Fundo claro', Icon: Sun },
    { value: 'dark' as const, label: 'Escuro', description: 'Fundo escuro', Icon: Moon },
    { value: 'system' as const, label: 'Sistema', description: 'Segue seu dispositivo', Icon: Monitor },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink sm:text-2xl">Configurações</h1>
        <p className="mt-1 text-sm text-ink-soft">Gerencie preferências da sua conta.</p>
      </div>

      <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
        <div className="mb-4 flex items-center gap-2">
          <Lock size={17} className="text-primary-600" />
          <h2 className="text-sm font-semibold text-ink">Alterar senha</h2>
        </div>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {passwordMessage && (
            <p
              className={`rounded-lg px-3.5 py-2.5 text-sm ${
                passwordMessage.includes('sucesso')
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              {passwordMessage}
            </p>
          )}
          <Input
            label="Senha atual"
            type="password"
            value={passwordForm.current}
            onChange={(e) => setPasswordForm((p) => ({ ...p, current: e.target.value }))}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Nova senha"
              type="password"
              value={passwordForm.next}
              onChange={(e) => setPasswordForm((p) => ({ ...p, next: e.target.value }))}
            />
            <Input
              label="Confirmar nova senha"
              type="password"
              value={passwordForm.confirm}
              onChange={(e) => setPasswordForm((p) => ({ ...p, confirm: e.target.value }))}
            />
          </div>
          <Button type="submit" icon={Save}>
            Atualizar senha
          </Button>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
        <div className="mb-4 flex items-center gap-2">
          <Bell size={17} className="text-primary-600" />
          <h2 className="text-sm font-semibold text-ink">Notificações</h2>
        </div>
        <div className="space-y-3">
          {[
            { key: 'email' as const, label: 'Receber notificações por e-mail' },
            { key: 'sistema' as const, label: 'Notificações do sistema' },
            { key: 'novidades' as const, label: 'Novidades e atualizações do SGPA' },
          ].map((item) => (
            <label key={item.key} className="flex cursor-pointer items-center justify-between gap-4">
              <span className="text-sm text-ink">{item.label}</span>
              <input
                type="checkbox"
                checked={notifPrefs[item.key]}
                onChange={() => togglePref(item.key)}
                className="h-4 w-4 rounded border-line text-primary-600 focus:ring-primary-200"
              />
            </label>
          ))}
        </div>
        {savedMessage && <p className="mt-4 text-sm text-emerald-700">{savedMessage}</p>}
        <Button className="mt-4" variant="outline" onClick={handleSavePrefs} icon={Save}>
          Salvar preferências
        </Button>
      </section>

      <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
        <div className="mb-4 flex items-center gap-2">
          <Palette size={17} className="text-primary-600" />
          <h2 className="text-sm font-semibold text-ink">Aparência</h2>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-ink">Tema da interface</legend>
          <p className="mt-1 text-sm text-ink-soft">
            A escolha fica associada a esta conta neste navegador.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {themeOptions.map(({ value, label, description, Icon }) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={preference === value}
                  onChange={() => handleThemeChange(value)}
                  className="peer sr-only"
                />
                <span
                  className={`flex h-full items-start gap-3 rounded-xl border p-4 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-600 ${
                    preference === value
                      ? 'border-primary-600 bg-primary-50/40'
                      : 'border-line bg-card hover:border-primary-200'
                  }`}
                >
                  <Icon size={18} className="mt-0.5 shrink-0 text-primary-600" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold text-ink">{label}</span>
                    <span className="mt-1 block text-xs text-ink-soft">{description}</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
          <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-ink-soft">
            {themeMessage}
          </p>
        </fieldset>
      </section>

      <section className="rounded-2xl border border-red-200 bg-red-50/40 p-6">
        <div className="mb-2 flex items-center gap-2">
          <Trash2 size={17} className="text-red-600" />
          <h2 className="text-sm font-semibold text-red-700">Zona de risco</h2>
        </div>
        <p className="text-sm text-red-700/80">
          Seus dados são armazenados com segurança no servidor do SGPA. Para excluir sua conta, procure a
          administração.
        </p>
      </section>
    </div>
  );
}

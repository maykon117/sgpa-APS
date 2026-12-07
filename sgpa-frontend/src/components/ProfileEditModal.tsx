import React, { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { Modal } from './Modal';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Select } from './Select';
import { Button } from './Button';
import { Avatar } from './Avatar';
import { User } from '@/types';

const TAMANHO_MAXIMO_FOTO_MB = 2;

interface ProfileEditModalProps {
  open: boolean;
  user: User;
  onClose: () => void;
  onSave: (patch: Partial<User>) => Promise<{ ok: boolean; message?: string }>;
}

const courseOptions = [
  { value: 'Análise e Desenvolvimento de Sistemas', label: 'Análise e Desenvolvimento de Sistemas' },
  { value: 'Ciência da Computação', label: 'Ciência da Computação' },
  { value: 'Engenharia de Software', label: 'Engenharia de Software' },
  { value: 'Sistemas de Informação', label: 'Sistemas de Informação' },
];

export function ProfileEditModal({ open, user, onClose, onSave }: ProfileEditModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    registration: user.registration ?? '',
    course: user.course ?? '',
    semester: String(user.semester ?? 1),
    bio: user.bio ?? '',
    phone: user.phone ?? '',
    location: user.location ?? '',
    linkedin: user.linkedin ?? '',
    github: user.github ?? '',
    avatarUrl: user.avatarUrl ?? '',
  });

  const update = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite selecionar o mesmo arquivo de novo depois
    if (!file) return;

    setPhotoError('');

    if (!file.type.startsWith('image/')) {
      setPhotoError('Selecione um arquivo de imagem (JPG, PNG, etc.).');
      return;
    }
    if (file.size > TAMANHO_MAXIMO_FOTO_MB * 1024 * 1024) {
      setPhotoError(`A imagem deve ter no máximo ${TAMANHO_MAXIMO_FOTO_MB}MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => update('avatarUrl', String(reader.result));
    reader.onerror = () => setPhotoError('Não foi possível ler o arquivo selecionado.');
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');

    const patch: Partial<User> = {
      name: form.name,
      email: form.email,
      bio: form.bio,
      phone: form.phone,
      location: form.location,
      linkedin: form.linkedin,
      github: form.github,
      avatarUrl: form.avatarUrl,
    };
    if (user.role === 'aluno') {
      patch.registration = form.registration;
      patch.course = form.course;
      patch.semester = Number(form.semester);
    }

    try {
      const result = await onSave(patch);
      if (!result.ok) {
        setSaveError(result.message ?? 'Não foi possível salvar as alterações.');
        return;
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Editar perfil" description="Atualize seus dados pessoais, de contato e foto." size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={form.name || user.name} avatarUrl={form.avatarUrl} size="lg" />
          <div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" icon={Camera} onClick={() => fileInputRef.current?.click()}>
                {form.avatarUrl ? 'Trocar foto' : 'Adicionar foto'}
              </Button>
              {form.avatarUrl && (
                <Button type="button" variant="ghost" icon={Trash2} onClick={() => update('avatarUrl', '')}>
                  Remover
                </Button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            <p className="mt-1.5 text-xs text-ink-soft">JPG ou PNG, até {TAMANHO_MAXIMO_FOTO_MB}MB.</p>
            {photoError && <p className="mt-1 text-xs text-red-600">{photoError}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Nome completo" value={form.name} onChange={(e) => update('name', e.target.value)} />
          <Input label="E-mail" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
        </div>
        {user.role === 'aluno' && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Matrícula" value={form.registration} onChange={(e) => update('registration', e.target.value)} />
              <Select
                label="Semestre"
                value={form.semester}
                onChange={(e) => update('semester', e.target.value)}
                options={Array.from({ length: 10 }, (_, i) => ({ value: String(i + 1), label: `${i + 1}º semestre` }))}
              />
            </div>
            <Select
              label="Curso"
              value={form.course}
              onChange={(e) => update('course', e.target.value)}
              options={courseOptions}
            />
          </>
        )}
        <Textarea
          label="Biografia"
          value={form.bio}
          onChange={(e) => update('bio', e.target.value)}
          placeholder="Fale brevemente sobre você, seus interesses e objetivos."
          rows={3}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Telefone" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
          <Input label="Localização" value={form.location} onChange={(e) => update('location', e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="LinkedIn" value={form.linkedin} onChange={(e) => update('linkedin', e.target.value)} placeholder="linkedin.com/in/seunome" />
          <Input label="GitHub" value={form.github} onChange={(e) => update('github', e.target.value)} placeholder="github.com/seunome" />
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
          {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar alterações'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

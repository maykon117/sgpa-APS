import React, { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { Input } from './Input';
import { Select } from './Select';
import { Button } from './Button';
import { User, UserRole } from '@/types';

interface UserFormValues {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  registration: string;
  course: string;
  semester: string;
}

interface UserFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  user?: User | null;
  onClose: () => void;
  onSubmit: (values: UserFormValues) => Promise<{ ok: boolean; message?: string }>;
}

const roleOptions = [
  { value: 'aluno', label: 'Aluno' },
  { value: 'professor', label: 'Professor' },
  { value: 'administrador', label: 'Administrador' },
];

const emptyForm: UserFormValues = {
  name: '',
  email: '',
  password: '',
  role: 'aluno',
  registration: '',
  course: '',
  semester: '1',
};

/**
 * RF23 — Criação e edição de usuários pelo administrador.
 * RF24 — A troca de "role" aqui é o mecanismo de gerenciamento de nível de
 * acesso já usado em todo o app (RequireRole/homeByRole).
 */
export function UserFormModal({ open, mode, user, onClose, onSubmit }: UserFormModalProps) {
  const [form, setForm] = useState<UserFormValues>(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && user) {
      setForm({
        name: user.name,
        email: user.email,
        password: '',
        role: user.role,
        registration: user.registration ?? '',
        course: user.course ?? '',
        semester: String(user.semester ?? 1),
      });
    } else {
      setForm(emptyForm);
    }
    setError('');
  }, [open, mode, user]);

  const update = (field: keyof UserFormValues, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim()) {
      setError('Nome e e-mail são obrigatórios.');
      return;
    }
    if (mode === 'create' && form.password.length < 6) {
      setError('A senha deve ter ao menos 6 caracteres.');
      return;
    }

    const result = await onSubmit(form);
    if (!result.ok) {
      setError(result.message ?? 'Não foi possível salvar o usuário.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'Novo usuário' : `Editar ${user?.name ?? 'usuário'}`}
      description={
        mode === 'create'
          ? 'Crie um acesso para aluno, professor ou administrador.'
          : 'Atualize os dados e o nível de acesso deste usuário.'
      }
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Nome completo" value={form.name} onChange={(e) => update('name', e.target.value)} />
          <Input label="E-mail" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Nível de acesso"
            value={form.role}
            onChange={(e) => update('role', e.target.value)}
            options={roleOptions}
          />
          {mode === 'create' && (
            <Input
              label="Senha inicial"
              type="password"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              hint="Mínimo de 6 caracteres."
            />
          )}
        </div>

        {form.role === 'aluno' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input label="Matrícula" value={form.registration} onChange={(e) => update('registration', e.target.value)} />
            <div className="sm:col-span-2">
              <Input label="Curso" value={form.course} onChange={(e) => update('course', e.target.value)} />
            </div>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit">{mode === 'create' ? 'Criar usuário' : 'Salvar alterações'}</Button>
        </div>
      </form>
    </Modal>
  );
}

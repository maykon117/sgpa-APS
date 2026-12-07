import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Lightbulb, Plus, X } from 'lucide-react';
import { Experience, Project, Skill } from '@/types';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  buildProfileSuggestions,
  buildSkillSuggestions,
  inferSkillCategory,
} from '@/utils/aiSuggestions';

interface AIInsightsPanelProps {
  subjectUserId: string;
  bio?: string;
  course?: string;
  experiences: Experience[];
  projects: Project[];
  skills: Skill[];
  onAddSkill?: (skill: Omit<Skill, 'id'>) => void;
}

/**
 * Sugere melhorias de perfil e habilidades com base nas informações cadastradas.
 * O aluno pode revisar as sugestões; a visualização do professor é somente leitura.
 */
export function AIInsightsPanel({
  subjectUserId,
  bio,
  course,
  experiences,
  projects,
  skills,
  onAddSkill,
}: AIInsightsPanelProps) {
  const [dismissed, setDismissed] = useLocalStorage<string[]>(
    `sgpa:ai-dismissed:${subjectUserId}`,
    []
  );
  const [addedSkills, setAddedSkills] = useLocalStorage<string[]>(
    `sgpa:ai-skills-added:${subjectUserId}`,
    []
  );

  const profileSuggestions = useMemo(
    () => buildProfileSuggestions({ bio, course }, experiences, projects).filter((s) => !dismissed.includes(s.id)),
    [bio, course, experiences, projects, dismissed]
  );

  const skillSuggestions = useMemo(
    () =>
      buildSkillSuggestions(experiences, projects, skills).filter(
        (s) => !dismissed.includes(`skill:${s.habilidade}`) && !addedSkills.includes(s.habilidade)
      ),
    [experiences, projects, skills, dismissed, addedSkills]
  );

  const dismiss = (id: string) => setDismissed((prev) => [...prev, id]);

  const acceptSkill = (habilidade: string) => {
    if (!onAddSkill) return;
    onAddSkill({
      userId: subjectUserId,
      name: habilidade,
      level: 'basico',
      category: inferSkillCategory(habilidade),
    });
    setAddedSkills((prev) => [...prev, habilidade]);
  };

  if (profileSuggestions.length === 0 && skillSuggestions.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-primary-100 bg-primary-50/40 p-6 shadow-soft">
      <div className="mb-1 flex items-center gap-2">
        <Sparkles size={17} className="text-primary-600" />
        <h3 className="text-sm font-semibold text-ink">Sugestões de IA para o seu perfil</h3>
      </div>
      {profileSuggestions.length > 0 && (
        <div className="mb-5">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary-700">
            Melhorias para o perfil
          </h4>
          <ul className="space-y-2">
            {profileSuggestions.map((s) => (
              <li
                key={s.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-line bg-white p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{s.origem}</p>
                  <p className="text-xs text-ink-soft">{s.motivo}</p>
                  <p className="mt-1 text-sm text-ink-soft">{s.sugestao}</p>
                </div>
                <div className="flex flex-shrink-0 items-center gap-1">
                  {s.link && (
                    <Link
                      to={s.link}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-50"
                    >
                      Editar
                    </Link>
                  )}
                  <button
                    onClick={() => dismiss(s.id)}
                    aria-label="Descartar sugestão"
                    className="rounded-lg p-1.5 text-ink-soft hover:bg-slate-100 hover:text-ink"
                  >
                    <X size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {skillSuggestions.length > 0 && (
        <div>
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary-700">
            <Lightbulb size={13} /> Habilidades sugeridas
          </h4>
          <ul className="space-y-2">
            {skillSuggestions.map((s) => (
              <li
                key={s.habilidade}
                className="flex items-start justify-between gap-3 rounded-xl border border-line bg-white p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{s.habilidade}</p>
                  <p className="text-xs text-ink-soft">
                    {s.motivos.map((m) => m.motivo).join('; ')}
                  </p>
                </div>
                <div className="flex flex-shrink-0 items-center gap-1">
                  <button
                    onClick={() => acceptSkill(s.habilidade)}
                    className="flex items-center gap-1 rounded-lg bg-primary-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-primary-700"
                  >
                    <Plus size={13} /> Adicionar
                  </button>
                  <button
                    onClick={() => dismiss(`skill:${s.habilidade}`)}
                    aria-label="Descartar sugestão"
                    className="rounded-lg p-1.5 text-ink-soft hover:bg-slate-100 hover:text-ink"
                  >
                    <X size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Bot, Loader2, Send, Sparkles, Trash2, UserRound } from 'lucide-react';
import { api } from '@/lib/apiClient';
import { useAuth } from '@/hooks/useAuth';
import { Button } from './Button';
import { Input } from './Input';

interface AIAnalysisPanelProps {
  /** 'aluno': analisa o próprio perfil. 'professor': analisa/consulta um aluno. */
  mode: 'aluno' | 'professor';
  studentId?: string;
  studentName?: string;
}

interface AnaliseAluno {
  fonte: 'ia' | 'regras';
  aviso?: string;
  resumo: string;
  pontosFortes: string[];
  pontosMelhoria: string[];
  informacoesAusentes: string[];
  acoesRecomendadas: string[];
}

interface AnaliseProfessor {
  fonte: 'ia' | 'regras';
  aviso?: string;
  resumo: string;
  competencias: string[];
  experiencias: string[];
  projetos: string[];
  informacoesAusentes: string[];
  perguntasAcompanhamento: string[];
  proximosPassos: string[];
}

type Analise = AnaliseAluno | AnaliseProfessor;

interface MensagemChat {
  role: 'user' | 'assistant';
  content: string;
  fonte?: 'ia' | 'regras';
  aviso?: string;
}

interface RespostaChat {
  resposta: string;
  encontradoNoPerfil: boolean;
  fonte: 'ia' | 'regras';
  aviso?: string;
}

function Lista({ titulo, itens }: { titulo: string; itens: string[] }) {
  if (!itens || itens.length === 0) return null;
  return (
    <div>
      <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-primary-700">{titulo}</h4>
      <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
        {itens.map((i, idx) => (
          <li key={idx}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Análise de perfil com IA generativa via backend.
 * A chave da API fica somente no servidor.
 */
export function AIAnalysisPanel({ mode, studentId, studentName }: AIAnalysisPanelProps) {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analise, setAnalise] = useState<Analise | null>(null);

  const [mensagemChat, setMensagemChat] = useState('');
  const [mensagensChat, setMensagensChat] = useState<MensagemChat[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatSessionRef = useRef(0);
  const [bioLoading, setBioLoading] = useState(false);
  const [bioError, setBioError] = useState('');
  const [bioMessage, setBioMessage] = useState('');
  const [bioAnterior, setBioAnterior] = useState<string | null>(null);

  useEffect(() => {
    chatSessionRef.current += 1;
    setMensagensChat([]);
    setMensagemChat('');
    setChatError('');
    setChatLoading(false);
  }, [studentId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [mensagensChat, chatLoading]);

  const analisar = async () => {
    setLoading(true);
    setError('');
    try {
      const path = mode === 'aluno' ? '/ia/perfil/analise' : `/ia/alunos/${studentId}/analise`;
      setAnalise(await api.get<Analise>(path));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível gerar a análise.');
    } finally {
      setLoading(false);
    }
  };

  const enviarMensagem = async (e: React.FormEvent) => {
    e.preventDefault();
    const mensagem = mensagemChat.trim();
    if (!studentId || chatLoading || mensagem.length < 3) return;
    const sessaoAtual = chatSessionRef.current;
    setChatLoading(true);
    setChatError('');
    try {
      const resposta = await api.post<RespostaChat>(`/ia/alunos/${studentId}/chat`, {
        mensagem,
        historico: mensagensChat.slice(-10).map(({ role, content }) => ({ role, content })),
      });
      if (sessaoAtual !== chatSessionRef.current) return;
      setMensagensChat((atuais) => {
        const novasMensagens: MensagemChat[] = [
          ...atuais,
          { role: 'user', content: mensagem },
          {
            role: 'assistant',
            content: resposta.resposta,
            fonte: resposta.fonte,
            aviso: resposta.aviso,
          },
        ];
        return novasMensagens.slice(-30);
      });
      setMensagemChat('');
    } catch (err) {
      if (sessaoAtual === chatSessionRef.current) {
        setChatError(err instanceof Error ? err.message : 'Não foi possível obter a resposta.');
      }
    } finally {
      if (sessaoAtual === chatSessionRef.current) setChatLoading(false);
    }
  };

  const limparConversa = () => {
    setMensagensChat([]);
    setMensagemChat('');
    setChatError('');
  };

  const melhorarBiografia = async () => {
    if (!user || user.role !== 'aluno') return;
    setBioLoading(true);
    setBioError('');
    setBioMessage('');
    try {
      const gerada = await api.post<{ biografia: string }>('/ia/perfil/biografia/melhorar');
      const original = user.bio ?? '';
      const resultado = await updateUser(user.id, { bio: gerada.biografia });
      if (!resultado.ok) {
        setBioError(resultado.message ?? 'A biografia foi gerada, mas não pôde ser salva.');
        return;
      }
      setBioAnterior(original);
      setBioMessage('Biografia atualizada automaticamente. Você pode desfazer a alteração.');
    } catch (err) {
      setBioError(err instanceof Error ? err.message : 'Não foi possível melhorar a biografia.');
    } finally {
      setBioLoading(false);
    }
  };

  const desfazerBiografia = async () => {
    if (!user || bioAnterior === null) return;
    setBioLoading(true);
    setBioError('');
    setBioMessage('');
    try {
      const resultado = await updateUser(user.id, { bio: bioAnterior });
      if (!resultado.ok) {
        setBioError(resultado.message ?? 'Não foi possível restaurar a biografia anterior.');
        return;
      }
      setBioAnterior(null);
      setBioMessage('Biografia anterior restaurada.');
    } finally {
      setBioLoading(false);
    }
  };

  const aluno = analise as AnaliseAluno | null;
  const prof = analise as AnaliseProfessor | null;

  return (
    <section className="rounded-2xl border border-line bg-card p-6 shadow-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Sparkles size={17} className="text-primary-600" />
            {mode === 'aluno' ? 'Análise do meu perfil com IA' : `Guia de acompanhamento — ${studentName ?? 'aluno'}`}
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            {mode === 'aluno'
              ? 'A análise usa apenas os dados do perfil, sem dados pessoais de contato. A biografia pode ser melhorada e salva automaticamente; você pode desfazer.'
              : 'O guia usa apenas dados do perfil, sem dados pessoais de contato. Não atribui notas, não compara alunos e não altera o perfil.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button icon={loading ? Loader2 : Sparkles} onClick={analisar} disabled={loading || bioLoading}>
            {loading ? 'Analisando...' : analise ? 'Analisar novamente' : mode === 'aluno' ? 'Analisar meu perfil' : 'Gerar guia'}
          </Button>
          {mode === 'aluno' && (
            <Button
              variant="outline"
              icon={bioLoading ? Loader2 : Sparkles}
              onClick={melhorarBiografia}
              disabled={bioLoading || loading || !user}
            >
              {bioLoading ? 'Gerando e salvando...' : 'Melhorar biografia'}
            </Button>
          )}
        </div>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}
      {bioError && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{bioError}</p>}
      {(bioMessage || bioAnterior !== null) && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {bioMessage && <p role="status" className="text-sm text-emerald-700">{bioMessage}</p>}
          {bioAnterior !== null && (
            <Button variant="outline" onClick={desfazerBiografia} disabled={bioLoading}>
              Desfazer
            </Button>
          )}
        </div>
      )}

      {analise && (
        <div className="mt-5 space-y-4">
          {analise.aviso && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
              <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
              {analise.aviso}
            </p>
          )}
          <p className="text-sm text-ink">{analise.resumo}</p>
          {mode === 'aluno' && aluno && (
            <>
              <Lista titulo="Pontos fortes" itens={aluno.pontosFortes} />
              <Lista titulo="Pontos de melhoria" itens={aluno.pontosMelhoria} />
              <Lista titulo="Próximas ações recomendadas" itens={aluno.acoesRecomendadas} />
            </>
          )}
          {mode === 'professor' && prof && (
            <>
              <Lista titulo="Competências" itens={prof.competencias} />
              <Lista titulo="Experiências" itens={prof.experiencias} />
              <Lista titulo="Projetos" itens={prof.projetos} />
              <Lista titulo="Perguntas para acompanhamento" itens={prof.perguntasAcompanhamento} />
              <Lista titulo="Próximos passos" itens={prof.proximosPassos} />
            </>
          )}
          <Lista titulo="Informações ausentes" itens={analise.informacoesAusentes} />
        </div>
      )}

      {mode === 'professor' && (
        <div className="mt-6 border-t border-line pt-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-ink">Converse sobre o perfil</h4>
              <p className="mt-1 text-xs text-ink-soft">
                O histórico não é salvo no SGPA. No modo IA, dados do perfil e mensagens são enviados ao serviço Ollama configurado, que pode ser Ollama Cloud ou servidor próprio. No modo demonstração, as respostas usam regras locais.
              </p>
            </div>
            {mensagensChat.length > 0 && (
              <Button type="button" variant="ghost" size="sm" icon={Trash2} onClick={limparConversa}>
                Limpar conversa
              </Button>
            )}
          </div>

          <div
            role="log"
            aria-label="Mensagens da conversa sobre o perfil"
            aria-live="polite"
            className="mt-4 max-h-96 min-h-40 space-y-3 overflow-y-auto rounded-xl border border-line bg-surface p-3"
          >
            {mensagensChat.length === 0 ? (
              <div className="flex h-full min-h-32 flex-col items-center justify-center gap-2 text-center">
                <Bot size={22} className="text-primary-600" />
                <p className="text-sm text-ink-soft">
                  Explore o que está por trás das informações do perfil.
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  {[
                    'O que vale aprofundar numa conversa com o aluno?',
                    'Como as experiências e os projetos se relacionam?',
                    'Que pergunta pode ajudar a entender melhor a contribuição do aluno?',
                  ].map((sugestao) => (
                    <button
                      key={sugestao}
                      type="button"
                      disabled={chatLoading}
                      onClick={() => setMensagemChat(sugestao)}
                      className="rounded-full border border-line bg-card px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-primary-300 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sugestao}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              mensagensChat.map((item, index) => (
                <div
                  key={`${item.role}-${index}`}
                  className={`flex items-start gap-2 ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {item.role === 'assistant' && (
                    <Bot size={17} className="mt-2 flex-shrink-0 text-primary-600" aria-hidden="true" />
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      item.role === 'user' ? 'bg-primary-600 text-white' : 'border border-line bg-card text-ink'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{item.content}</p>
                    {item.role === 'assistant' && item.fonte === 'regras' && (
                      <p className="mt-2 border-t border-line pt-2 text-xs text-ink-soft">
                        {item.aviso || 'Resposta baseada nos dados do perfil, sem IA generativa.'}
                      </p>
                    )}
                  </div>
                  {item.role === 'user' && (
                    <UserRound size={17} className="mt-2 flex-shrink-0 text-primary-600" aria-hidden="true" />
                  )}
                </div>
              ))
            )}
            {chatLoading && (
              <div className="flex items-center gap-2 text-sm text-ink-soft" role="status">
                <Loader2 size={16} className="animate-spin" />
                Preparando resposta...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {chatError && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {chatError}
            </p>
          )}

          <form onSubmit={enviarMensagem} className="mt-3 flex gap-2">
            <div className="flex-1">
              <Input
                aria-label="Mensagem sobre o perfil do aluno"
                value={mensagemChat}
                maxLength={300}
                onChange={(e) => setMensagemChat(e.target.value)}
                placeholder="Escreva sua mensagem..."
                disabled={chatLoading}
              />
            </div>
            <Button
              type="submit"
              icon={Send}
              loading={chatLoading}
              disabled={!studentId || mensagemChat.trim().length < 3}
            >
              Enviar
            </Button>
          </form>
        </div>
      )}
    </section>
  );
}

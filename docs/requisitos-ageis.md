# SGPA — Documento de Requisitos Ágeis

- **Projeto:** Sistema de Gestão de Perfis e Experiências Acadêmicas
- **Disciplina:** Análise e Projeto de Sistemas
- **Repositório:** [maykon117/sgpa-frontend](https://github.com/maykon117/sgpa-frontend)
- **Project público:** [SGPA — Projeto APS](https://github.com/users/maykon117/projects/3)
**Data desta versão:** 7 de dezembro de 2026

## 1. Visão do produto

O SGPA centraliza o histórico acadêmico e profissional de estudantes e oferece
ferramentas de consulta e orientação para professores e coordenadores. O sistema
deve permitir que estudantes mantenham seus perfis e portfólios, que docentes
consultem informações autorizadas e que a administração gerencie usuários.

### Objetivo SMART

Até **16 de dezembro de 2026**, disponibilizar uma aplicação web do SGPA que
permita a um estudante criar conta e entrar, manter pelo menos cinco categorias
de registros acadêmicos por operações CRUD, consultar seu currículo e receber
orientações de perfil geradas por um modelo de IA executado localmente. A
entrega será demonstrada por fluxos de interface e API para cadastro/login,
CRUD de projetos e experiências, consulta do currículo e análise local do
perfil, incluindo pelo menos um cenário de erro por fluxo.

- **Específico:** organizar perfis, experiências, projetos, cursos,
  certificados e habilidades, com acesso distinto para estudantes, docentes e
  administradores.
- **Mensurável:** validar os fluxos de cadastro/login, CRUD, currículo e IA
  local por critérios de aceite e demonstração.
- **Alcançável:** usar a aplicação React/TypeScript, a API Node.js/Express, o
  PostgreSQL e o Ollama local já adotados no projeto.
- **Relevante:** reduzir a dispersão do histórico acadêmico e apoiar sua
  apresentação e o acompanhamento docente.
- **Temporal:** concluir a entrega da Sprint VI até 16 de dezembro de 2026.

### Público-alvo e benefício esperado

O público-alvo são estudantes que precisam organizar sua trajetória, professores
e coordenadores que acompanham estudantes, e administradores responsáveis pelo
acesso ao sistema. O benefício esperado é manter informações acadêmicas
atualizadas em um único local e facilitar sua consulta, apresentação e
orientação.

## 2. Personas

### Lucas — estudante de ADS

- **Papel:** estudante.
- **Objetivo:** registrar projetos, cursos, experiências e habilidades e gerar
  um currículo atualizado.
- **Problema/dor:** suas informações estão espalhadas por documentos e perfis
  diferentes, o que torna difícil manter um histórico consistente.

### Ana — professora orientadora

- **Papel:** professora.
- **Objetivo:** consultar o perfil de estudantes autorizados e preparar
  conversas de acompanhamento.
- **Problema/dor:** precisa reunir informações de diferentes fontes e não quer
  basear a orientação em dados incompletos ou suposições.

### Marina — administradora

- **Papel:** administradora do SGPA.
- **Objetivo:** criar e gerenciar contas, papéis e status de acesso.
- **Problema/dor:** alterações manuais e sem controle aumentam o risco de
  conceder permissões incorretas.

## 3. Estrutura de requisitos

| Épico | Funcionalidade | User stories relacionadas |
|---|---|---|
| EP01 — Acesso seguro ao SGPA | Cadastro, login, sessão e configurações de conta | US01, US02, US03 |
| EP02 — Histórico acadêmico organizado | Perfil e CRUD de experiências, projetos, cursos, certificados e habilidades | US04, US05, US06 |
| EP03 — Consulta e apresentação da trajetória | Busca de estudantes, dashboard, currículo e compartilhamento | US07, US08, US09, US10 |
| EP04 — Administração confiável | Gerenciamento de usuários, papéis e status | US11 |
| EP05 — Orientação contextual e privada | Análises e sugestões com IA local, revisão de biografia e apoio docente | US12, US13, US14, US15 |
| EP06 — Comunicação da plataforma | Notificações e atividades recentes | US16 |
| EP07 — Experiência de uso | Protótipos das telas centrais e navegação responsiva | US17–US21 |

### Modelo relacional

O banco PostgreSQL usa `usuarios` como entidade central. Cada usuário pode ter
um perfil e vários registros de experiências, projetos, cursos, certificados e
habilidades. As entidades de portfólio são associadas ao titular por chave
estrangeira e removidas em cascata quando a conta é excluída.

```mermaid
erDiagram
    USUARIOS ||--o| PERFIS : possui
    USUARIOS ||--o{ EXPERIENCIAS : registra
    USUARIOS ||--o{ PROJETOS : desenvolve
    USUARIOS ||--o{ CURSOS : conclui
    USUARIOS ||--o{ CERTIFICADOS : obtem
    USUARIOS ||--o{ HABILIDADES : demonstra

    USUARIOS {
        uuid id PK
        string nome
        string email UK
        string senha_hash
        enum papel
        boolean ativo
    }
    PERFIS {
        uuid id PK
        uuid usuario_id FK
        string curso
        string instituicao
        text biografia
        string matricula
        int semestre
    }
    EXPERIENCIAS {
        uuid id PK
        uuid usuario_id FK
        string instituicao
        string cargo
        date data_inicio
        date data_fim
    }
    PROJETOS {
        uuid id PK
        uuid usuario_id FK
        string nome
        text descricao
        string tecnologias
    }
    CURSOS {
        uuid id PK
        uuid usuario_id FK
        string nome
        string instituicao
        int carga_horaria
    }
    CERTIFICADOS {
        uuid id PK
        uuid usuario_id FK
        string nome
        string instituicao
        date data_emissao
    }
    HABILIDADES {
        uuid id PK
        uuid usuario_id FK
        string nome
        string nivel
        string categoria
    }
```

O diagrama representa as tabelas do schema e as colunas adicionadas pelas
migrações incrementais do backend.

## 4. User stories

### Acesso, perfil e CRUD

| ID | Título e descrição | Issue |
|---|---|---|
| US01 | **Cadastro:** Como estudante sem conta, quero criar uma conta com meus dados básicos, para começar a usar o SGPA. | [Feature #1](https://github.com/maykon117/sgpa-frontend/issues/1) |
| US02 | **Login:** Como estudante cadastrado, quero entrar com e-mail e senha, para acessar meus dados de forma segura. | [Feature #2](https://github.com/maykon117/sgpa-frontend/issues/2) |
| US03 | **Perfil:** Como estudante, quero atualizar meus dados e preferências, para manter minha apresentação correta. | [Protótipo #33](https://github.com/maykon117/sgpa-frontend/issues/33) |
| US04 | **Portfólio:** Como estudante, quero criar, consultar, atualizar e excluir registros do meu portfólio, para manter meu histórico organizado. | [Feature #4](https://github.com/maykon117/sgpa-frontend/issues/4) |
| US05 | **Projetos:** Como estudante, quero gerenciar meus projetos acadêmicos, para documentar atividades e resultados. | [Feature #37](https://github.com/maykon117/sgpa-frontend/issues/37) |
| US06 | **Experiências:** Como estudante, quero gerenciar minhas experiências acadêmicas e profissionais, para manter minha trajetória atualizada. | [Feature #39](https://github.com/maykon117/sgpa-frontend/issues/39) |

### Negócio, consulta e administração

| ID | Título e descrição | Issue |
|---|---|---|
| US07 | **Busca:** Como professor ou coordenador, quero pesquisar estudantes e consultar seus perfis autorizados, para preparar o acompanhamento. | [Feature #7](https://github.com/maykon117/sgpa-frontend/issues/7) |
| US08 | **Dashboard:** Como estudante, quero visualizar indicadores e evolução dos meus registros, para acompanhar meu percurso. | [Feature #15](https://github.com/maykon117/sgpa-frontend/issues/15) |
| US09 | **Currículo:** Como estudante, quero visualizar e exportar meu currículo, para compartilhar uma síntese da minha trajetória. | [Feature #9](https://github.com/maykon117/sgpa-frontend/issues/9) |
| US10 | **Envio de currículo:** Como estudante, quero enviar meu currículo por e-mail, para compartilhá-lo sem anexar o arquivo manualmente. | [Feature #11](https://github.com/maykon117/sgpa-frontend/issues/11) |
| US11 | **Administração:** Como administradora, quero gerenciar usuários, papéis e status, para controlar o acesso ao sistema. | [Feature #27](https://github.com/maykon117/sgpa-frontend/issues/27) |

### Inteligência artificial

| ID | Título e descrição | Issue |
|---|---|---|
| US12 | **Análise local do perfil:** Como estudante, quero receber uma análise baseada nos dados que cadastrei, para identificar lacunas e próximos passos. A inferência deve usar o Ollama local, sem enviar dados a um serviço online. | [Feature #19](https://github.com/maykon117/sgpa-frontend/issues/19) |
| US13 | **Revisão de biografia:** Como estudante, quero pedir uma sugestão de melhoria para minha biografia, para comunicar minha experiência com clareza sem inventar fatos. | [Feature #21](https://github.com/maykon117/sgpa-frontend/issues/21) |
| US14 | **Orientação docente:** Como professora, quero receber perguntas e próximos passos relacionados ao perfil autorizado, para conduzir uma conversa de acompanhamento baseada em evidências. | [Feature #23](https://github.com/maykon117/sgpa-frontend/issues/23) |
| US15 | **Chat de orientação:** Como professora, quero conversar temporariamente sobre o perfil selecionado, para explorar questões sem persistir a conversa. | [Feature #25](https://github.com/maykon117/sgpa-frontend/issues/25) |

As respostas de IA são recomendações, não fatos ou avaliações. O sistema não deve
criar notas, rankings ou comparações entre estudantes. Se o modelo local estiver
indisponível, a tela deve identificar o fallback baseado em regras ou informar
explicitamente que a operação não foi concluída.

### Comunicação e protótipos de tela

| ID | Título e descrição | Issue |
|---|---|---|
| US16 | **Atividades e notificações:** Como usuário, quero consultar avisos e atividades recentes, para acompanhar ações relevantes da plataforma. | [Feature #29](https://github.com/maykon117/sgpa-frontend/issues/29) |
| US17 | **Protótipo de login:** Como estudante cadastrado, quero visualizar o fluxo de login, para entender como acessar o sistema. | [Issue #31](https://github.com/maykon117/sgpa-frontend/issues/31) |
| US18 | **Protótipo de cadastro:** Como estudante sem conta, quero visualizar o cadastro, para entender como iniciar meu perfil. | [Issue #32](https://github.com/maykon117/sgpa-frontend/issues/32) |
| US19 | **Protótipo de dashboard:** Como estudante, quero visualizar o resumo inicial, para encontrar rapidamente meus indicadores. | [Issue #34](https://github.com/maykon117/sgpa-frontend/issues/34) |
| US20 | **Protótipo do portfólio:** Como estudante, quero visualizar as telas de gestão de registros, para entender as operações disponíveis. | [Issue #35](https://github.com/maykon117/sgpa-frontend/issues/35) |
| US21 | **Protótipo de perfil e configurações:** Como usuário, quero visualizar as opções de perfil e conta, para saber como manter meus dados atualizados. | [Issue #33](https://github.com/maykon117/sgpa-frontend/issues/33) |

## 5. Product Backlog Prioritário — MoSCoW

### Must — essenciais

- Cadastro e autenticação próprios: US01–US02.
- Perfil e CRUD dos registros acadêmicos e profissionais: US03–US06.
- Persistência relacional e autorização por titular.
- Consulta segura dos estudantes por papéis autorizados: US07.
- Currículo baseado nos dados persistidos: US09.
- Análise de perfil com modelo local e privacidade: US12.
- Protótipos navegáveis dos fluxos principais: US17–US21.

### Should — importantes, mas não críticas para o primeiro fluxo

- Dashboard e evolução: US08.
- Administração de usuários, papéis e status: US11.
- Sugestões de perfil e habilidades: [Feature #17](https://github.com/maykon117/sgpa-frontend/issues/17).
- Melhoria assistida da biografia: US13.
- Orientação docente contextual: US14.
- Foto de perfil: [Feature #13](https://github.com/maykon117/sgpa-frontend/issues/13).

### Could — desejáveis

- Envio do currículo por e-mail, condicionado a SMTP: US10.
- Chat temporário de orientação: US15.
- Histórico persistente de atividades e notificações: US16.

### Won't — fora do escopo desta versão

- Login por GitHub ou por rede social.
- Envio de dados do estudante a modelos de IA hospedados em serviços externos.
- Ranking, nota automatizada ou comparação entre estudantes.
- Integrações com redes sociais e portais de emprego.

## 6. Análise de riscos e desafios

| Risco | Impacto | Mitigação |
|---|---|---|
| O modelo local pode produzir informação incorreta ou não fundamentada no perfil. | Alto | Limitar o contexto aos dados cadastrados, exigir resposta estruturada, validar o formato, identificar a fonte e apresentar a saída como sugestão revisável. |
| Dados pessoais ou de outro estudante podem ser enviados à IA ou exibidos sem autorização. | Alto | Usar inferência local; enviar apenas campos necessários; remover identificadores; validar papéis e titularidade no backend; testar acesso permitido e negado. |
| Falha de banco, migração ou chave estrangeira pode causar perda ou inconsistência de registros. | Alto | Aplicar migrações versionadas, validar relacionamentos, manter backups do ambiente de implantação e testar operações CRUD e exclusão em cascata. |
| Um ambiente sem Ollama ou com hardware limitado pode impedir ou atrasar respostas. | Médio | Documentar instalação/modelo, configurar timeout, limitar contexto e geração, testar em máquina-alvo e mostrar fallback ou erro explícito. |
| E-mail do currículo pode falhar ou ser enviado ao destinatário incorreto. | Médio | Validar o destinatário, não apresentar sucesso antes da confirmação SMTP, proteger credenciais em variáveis de ambiente e manter alternativa de compartilhamento manual. |

## Sprints e rastreabilidade

| Sprint | Objetivo | Milestone |
|---|---|---|
| I — Protótipos de Tela | Fluxos das telas centrais | [Sprint I](https://github.com/maykon117/sgpa-frontend/milestone/1) |
| II — Requisitos e Modelagem do Banco | Documento, apresentação e modelo relacional | [Sprint II](https://github.com/maykon117/sgpa-frontend/milestone/2) |
| III — Login | Cadastro e autenticação sem GitHub | [Sprint III](https://github.com/maykon117/sgpa-frontend/milestone/3) |
| IV — Funcionalidades CRUD | Dois CRUDs relacionados e banco relacional | [Sprint IV](https://github.com/maykon117/sgpa-frontend/milestone/4) |
| V — Funcionalidade de Negócio | Três fluxos que usam os CRUDs e dados do banco | [Sprint V](https://github.com/maykon117/sgpa-frontend/milestone/5) |
| VI — Funcionalidade de IA | IA local e funcionalidade de negócio adicional | [Sprint VI](https://github.com/maykon117/sgpa-frontend/milestone/6) |

O escopo e as histórias detalhadas estão vinculados às issues do repositório e
ao [Project público do SGPA](https://github.com/users/maykon117/projects/3).
As datas das milestones reproduzem as datas informadas na atividade; as Sprints
I–IV já estão vencidas no calendário atual.

# SGPA — Histórias de usuário e backlog

Este documento organiza as funcionalidades do SGPA no formato de histórias de
usuário e aponta para as issues que detalham os critérios de aceite e as tarefas
de desenvolvimento.

## Planejamento do curso — Sprints I a VI

- **Project público:** [SGPA — Projeto APS](https://github.com/users/maykon117/projects/3)
- **Documento de requisitos:** [Requisitos Ágeis](./requisitos-ageis.md)
- **Apresentação:** [Requisitos Ágeis — slides](./apresentacao-requisitos-ageis.html)

| Sprint | Objetivo | Milestone |
|---|---|---|
| I — Protótipos de Tela | Fluxos das telas centrais | [Sprint I](https://github.com/maykon117/sgpa-frontend/milestone/1) |
| II — Requisitos e Modelagem do Banco | Documento, apresentação e modelo relacional | [Sprint II](https://github.com/maykon117/sgpa-frontend/milestone/2) |
| III — Login | Cadastro e autenticação sem GitHub | [Sprint III](https://github.com/maykon117/sgpa-frontend/milestone/3) |
| IV — Funcionalidades CRUD | Dois CRUDs relacionados e banco relacional | [Sprint IV](https://github.com/maykon117/sgpa-frontend/milestone/4) |
| V — Funcionalidade de Negócio | Três fluxos usando CRUDs e dados do banco | [Sprint V](https://github.com/maykon117/sgpa-frontend/milestone/5) |
| VI — Funcionalidade de IA | IA local e funcionalidade de negócio adicional | [Sprint VI](https://github.com/maykon117/sgpa-frontend/milestone/6) |

As milestones reproduzem as datas informadas na atividade; as Sprints I–IV já
estão vencidas no calendário atual. O Project também mantém a iteração
**Sprint 1**, de 08 a 21 de dezembro de 2026, criada no planejamento anterior.

## Issues de protótipos e requisitos

- Sprint I: [#31 login](https://github.com/maykon117/sgpa-frontend/issues/31),
  [#32 cadastro](https://github.com/maykon117/sgpa-frontend/issues/32),
  [#34 dashboard](https://github.com/maykon117/sgpa-frontend/issues/34),
  [#35 portfólio](https://github.com/maykon117/sgpa-frontend/issues/35) e
  [#33 perfil/configurações](https://github.com/maykon117/sgpa-frontend/issues/33).
- Sprint II: [#36 documento, modelo relacional e apresentação](https://github.com/maykon117/sgpa-frontend/issues/36).
- Sprint IV: [#37 projetos](https://github.com/maykon117/sgpa-frontend/issues/37),
  [#38 task de projetos](https://github.com/maykon117/sgpa-frontend/issues/38),
  [#39 experiências](https://github.com/maykon117/sgpa-frontend/issues/39) e
  [#40 task de experiências](https://github.com/maykon117/sgpa-frontend/issues/40).

## Backlog de funcionalidades

## Histórias e issues

| Funcionalidade | História de usuário | Issue Feature | Issue Task |
|---|---|---|---|
| Cadastro | Como estudante sem conta, quero me cadastrar com meus dados básicos, para acessar o SGPA e começar a construir meu perfil. | [#1 — Cadastro de estudante](https://github.com/maykon117/sgpa-frontend/issues/1) | [#6 — Implementar cadastro](https://github.com/maykon117/sgpa-frontend/issues/6) |
| Login e sessão | Como estudante cadastrado, quero entrar com meu e-mail e senha, para acessar meu perfil de forma segura. | [#2 — Login e sessão segura](https://github.com/maykon117/sgpa-frontend/issues/2) | [#3 — Implementar login e sessão](https://github.com/maykon117/sgpa-frontend/issues/3) |
| Perfil e portfólio | Como estudante autenticado, quero cadastrar e atualizar meu perfil, experiências, projetos, cursos, certificados e habilidades, para manter meu histórico organizado. | [#4 — Manter perfil e portfólio](https://github.com/maykon117/sgpa-frontend/issues/4) | [#5 — Integrar CRUD do perfil e portfólio](https://github.com/maykon117/sgpa-frontend/issues/5) |
| Busca de estudantes | Como professor ou coordenador, quero pesquisar estudantes e abrir seus perfis, para acompanhar suas trajetórias com informações atualizadas. | [#7 — Pesquisar estudantes e consultar perfis](https://github.com/maykon117/sgpa-frontend/issues/7) | [#8 — Implementar busca e visualização](https://github.com/maykon117/sgpa-frontend/issues/8) |
| Currículo | Como estudante, quero visualizar e exportar meu currículo acadêmico e profissional, para compartilhar uma síntese da minha trajetória. | [#9 — Gerar e exportar currículo](https://github.com/maykon117/sgpa-frontend/issues/9) | [#10 — Implementar geração e exportação](https://github.com/maykon117/sgpa-frontend/issues/10) |
| Envio de currículo | Como estudante autenticado, quero enviar meu currículo por e-mail, para compartilhá-lo sem anexar o arquivo manualmente. | [#11 — Enviar currículo por e-mail](https://github.com/maykon117/sgpa-frontend/issues/11) | [#12 — Implementar envio por e-mail](https://github.com/maykon117/sgpa-frontend/issues/12) |
| Foto de perfil | Como usuário autenticado, quero adicionar ou atualizar minha foto, para reconhecer minha conta e personalizar meu perfil. | [#13 — Adicionar foto ao perfil](https://github.com/maykon117/sgpa-frontend/issues/13) | [#14 — Implementar atualização da foto](https://github.com/maykon117/sgpa-frontend/issues/14) |
| Dashboard e evolução | Como estudante, quero visualizar indicadores e a evolução do meu histórico, para acompanhar meu progresso acadêmico e profissional. | [#15 — Consultar dashboard e evolução](https://github.com/maykon117/sgpa-frontend/issues/15) | [#16 — Integrar dashboard aos dados reais](https://github.com/maykon117/sgpa-frontend/issues/16) |
| Sugestões de perfil | Como estudante, quero receber sugestões para completar meu perfil e desenvolver habilidades, para melhorar a apresentação da minha trajetória. | [#17 — Sugestões de perfil e habilidades](https://github.com/maykon117/sgpa-frontend/issues/17) | [#18 — Integrar sugestões](https://github.com/maykon117/sgpa-frontend/issues/18) |
| Análise pessoal por IA | Como estudante, quero solicitar uma análise do meu perfil, para identificar pontos fortes e oportunidades de melhoria. | [#19 — Analisar o próprio perfil](https://github.com/maykon117/sgpa-frontend/issues/19) | [#20 — Implementar análise pessoal](https://github.com/maykon117/sgpa-frontend/issues/20) |
| Melhoria de biografia | Como estudante, quero pedir à IA que refine minha biografia sem alterar os fatos, para comunicar minha experiência com mais clareza. | [#21 — Melhorar biografia com IA](https://github.com/maykon117/sgpa-frontend/issues/21) | [#22 — Implementar revisão da biografia](https://github.com/maykon117/sgpa-frontend/issues/22) |
| Orientação de estudantes | Como professor ou coordenador, quero consultar uma análise assistida do perfil de um estudante, para preparar um acompanhamento individual baseado em evidências. | [#23 — Análise de perfil para orientação](https://github.com/maykon117/sgpa-frontend/issues/23) | [#24 — Implementar análise assistida](https://github.com/maykon117/sgpa-frontend/issues/24) |
| Chat de orientação | Como professor ou coordenador, quero conversar com um assistente temporário sobre um perfil, para explorar perguntas de acompanhamento com contexto. | [#25 — Assistente de orientação por IA](https://github.com/maykon117/sgpa-frontend/issues/25) | [#26 — Implementar chat temporário](https://github.com/maykon117/sgpa-frontend/issues/26) |
| Administração de usuários | Como administrador, quero gerenciar usuários, status e papéis de acesso, para manter o acesso ao sistema sob controle. | [#27 — Administrar usuários e papéis](https://github.com/maykon117/sgpa-frontend/issues/27) | [#28 — Integrar administração e permissões](https://github.com/maykon117/sgpa-frontend/issues/28) |
| Atividades e notificações | Como usuário, quero consultar avisos e atividades recentes, para acompanhar ações relevantes relacionadas ao meu perfil. | [#29 — Atividades e notificações](https://github.com/maykon117/sgpa-frontend/issues/29) | [#30 — Consolidar atividades e notificações](https://github.com/maykon117/sgpa-frontend/issues/30) |

Cada issue do tipo **Feature** contém critérios de aceite e escopo técnico. A
issue **Task** correspondente detalha as atividades de implementação e testes.

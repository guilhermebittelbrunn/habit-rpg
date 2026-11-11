---
topic: exercise-frequency
collected: 2026-11-11
revalidate_after: 2027-11-11
---

# Frequência semanal e formação do hábito de exercício

Nota feita para a spec [`engine-baseline-frequency`](../engine-baseline-frequency.md), que propõe partir da
frequência atual de cada hábito e subir os dias separados da meta. A pergunta era se há base para tratar a
frequência como uma dimensão própria da progressão.

## Fontes lidas

| Fonte | Tipo | Como foi lida |
|-------|------|---------------|
| [Kaushal N, Rhodes RE. Exercise habit formation in new gym members: a longitudinal study. J Behav Med, 2015, 38:652–663. DOI 10.1007/s10865-015-9640-7](https://www.uvic.ca/research/labs/bmed/assets/docs/Kaushal,%20Rhodes,%202015.pdf) | estudo longitudinal, 111 novos alunos de academia acompanhados por 12 semanas | resumo e trechos do PDF do laboratório (UVic) |
| Lally et al., 2010 | estudo de 12 semanas, 82 analisados | já resumido na `KNOWLEDGE-BASE.md` |
| Wood e Rünger, 2016 | revisão | já resumida na `KNOWLEDGE-BASE.md`; o dado de academia vem de Kaushal e Rhodes |

## O que o estudo diz

- Exercitar-se pelo menos 4 vezes por semana durante 6 semanas foi o mínimo para estabelecer o hábito de
  academia nessa amostra.
- Quatro antecedentes previram o ganho de hábito ao longo do tempo: constância (b = 0,21), baixa
  complexidade do comportamento (b = 0,19), ambiente (b = 0,17) e o quanto a pessoa gosta da atividade
  (b = 0,13), todos com p < 0,05.
- Os autores recomendam manter o exercício simples e divertido para quem começa e focar na constância.
- A `KNOWLEDGE-BASE.md` já registra, de Lally (2010), que quem repetiu pouco ficou com um teto de hábito mais
  baixo.

## Como isso conversa com o motor

- A baixa complexidade sustenta a versão mínima nas semanas 1 a 3 (KB-4). Juntando os dois achados, dá para
  subir os dias enquanto a meta continua mínima: a repetição cresce sem a ação ficar mais difícil.
- O limiar de 4 vezes por semana coincide com o alvo de frequência do treino de força no catálogo (2× a 4×).
- O estudo não testa a regra "começar pela frequência atual". Essa parte é decisão de design, apoiada no
  princípio "dados reais antes de respostas" do `PRODUCT-SPEC.md`.

## Limites

- Uma amostra só, de novos alunos de academia, com média de idade de 47,7 anos. O resultado não se
  estende automaticamente a meditação, leitura ou outros hábitos.
- A leitura foi do resumo e de trechos do PDF; a análise completa do limiar não foi conferida.
- O PubMed (PMID 25851609) bloqueou a leitura automática.

# Base de conhecimento

> Por que o motor faz o que faz. As regras da tabela "Do estudo à regra" são citadas no código e nos
> planos como `KB-1` a `KB-14`. O que o app faz está em [`PRODUCT-SPEC.md`](PRODUCT-SPEC.md).

## O que as fontes do Life Reset dizem

As 6 fontes listadas pelo app sustentam uma ideia só: um hábito se forma repetindo uma ação simples sempre na mesma situação, e isso leva cerca de 2 meses, com enorme variação entre pessoas. Nenhuma delas trata de perfis, tipos de personalidade ou pontuação de atributos; essa parte do app não tem base declarada.

| Fonte | O que é | Achado principal |
| --- | --- | --- |
| [Lally et al., 2010](https://core.ac.uk/download/70653523.pdf) | Estudo de 12 semanas; 96 participantes, 82 analisados; cada um escolheu um hábito de comer, beber ou se exercitar, ligado a uma pista diária | Mediana de **66 dias** até 95% da automaticidade máxima, de 18 a 254 dias; só 39 dos 82 tiveram curva bem ajustada. Faltar um dia não teve custo duradouro. Exercício levou cerca de 1,5× mais que beber água (91 vs 59 dias), sem significância estatística. Quem repetiu pouco ficou com um teto de hábito mais baixo. |
| [Gardner, Lally e Wardle, 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3505409/) | Artigo para médicos de família sobre como prescrever hábitos | Três fases: início, aprendizado, estabilidade. Plano no formato "depois de \[pista\], eu vou \[ação\]", num horário e lugar de todos os dias. Prefira ações simples e escolhidas pela pessoa. "Não é possível formar hábito de *não* fazer algo": troque o comportamento por outro. Ficha de 10 semanas com marcação diária e nota semanal de automaticidade de 1 a 10. |
| [Singh et al., 2024](https://www.mdpi.com/2227-9032/12/23/2488/htm) | Revisão sistemática e meta-análise; 20 estudos, 2.601 participantes | Medianas de 59 a 66 dias; médias de 106 a 154 dias; variação individual de 4 a 335 dias. Ganho médio na força do hábito de 0,69 desvio-padrão. Hábitos mais fortes quando escolhidos pela pessoa, feitos de manhã (alongamento: 106 dias de manhã vs 154 à noite) e com planos específicos. Pistas de horário e de rotina tiveram efeito parecido. Os autores recomendam planejar 2 a 5 meses. |
| [Blog UCL, 2012](https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/) | Texto de divulgação de Gardner | O mito dos 21 dias vem de um livro de 1960 sobre cirurgia plástica. Ações simples (um copo de água) se automatizam mais rápido que complexas (50 abdominais). O conselho: insistir na mesma ação, na mesma situação. |
| [NIH Record](https://nihrecord.nih.gov/node/22606) | Resumo de webinar de Michael Kim, da empresa Habit Design | Começar com a "menor dose viável" (andar um quarteirão) e crescer aos poucos. Encadear três passos: um hábito âncora que já existe, um passo-gatilho e o novo hábito. Reforço positivo a cada avanço (*shaping*). Fonte de mercado, sem dados controlados. |
| [The Guardian, Natasha May](https://inkl.com/news/66-days-to-build-better-sleep-habits-by-saturday-afternoon-i-am-utterly-listless) | Relato pessoal de 66 dias tentando dormir mais cedo, com uma especialista em sono | O cronotipo é em parte genético: forçar um notivago a virar matutino dá errado. Funcionou um horário consistente perto do natural e sair da cama após \~30 min sem sono. É um depoimento, não um estudo; o original no site do Guardian não foi localizado, só a republicação no inkl. |

## Teoria complementar

Três linhas de pesquisa cobrem o que as fontes do app deixam de fora: como planejar o gatilho, o papel da recompensa e dos lembretes, e como largar um mau hábito. Todas foram lidas nas páginas citadas.

**Intenções de implementação (planos "se–então").** Escrever antes "se acontecer Y, então faço X" aumenta a chance de cumprir metas, com efeito médio a grande (d = 0,65 em 94 testes). O efeito é de d = 0,61 para começar a agir e de 0,77 para não sair dos trilhos ([Gollwitzer e Sheeran, 2006](https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f); números por tipo de problema no [resumo do NIH](https://webarchive.library.unt.edu/eot2008/20090813064657/http:/dccps.nci.nih.gov/brp/constructs/implementation_intentions/ii4.html)).

**Psicologia do hábito ([Wood e Rünger, 2016](https://dornsife.usc.edu/wendy-wood/wp-content/uploads/sites/183/2023/10/wood.runger.2016.pdf))**

- Hábito é uma associação contexto–resposta: disparado por pistas recorrentes e pouco sensível a mudanças de objetivo. Cerca de 43% das ações diárias são repetidas quase todo dia no mesmo contexto.
- A recompensa move a repetição no início; com o tempo o sinal de dopamina diminui e o hábito se sustenta sozinho.
- Lembretes eletrônicos aumentaram a repetição, mas *atrapalharam* a automaticidade; avisos físicos perderam força com o tempo. Pistas estáveis funcionam melhor (escovar os dentes como gatilho para usar fio dental).
- Cerca de 90% de quem se exercita com regularidade tem um lugar ou horário fixo como pista. Idas à academia ficaram automáticas em cerca de 6 semanas com 4 idas por semana.
- Mudar a intenção muda comportamentos esporádicos, não hábitos fortes (47 estudos). Para largar um hábito: evitar a pista, aproveitar mudanças de vida (mudança de casa, emprego novo), monitorar com atenção ("não faça") e trocar a resposta ligada à mesma pista ("depois do jantar, troco a sobremesa por fruta"). A UCL dá o mesmo conselho: controlar o ambiente para não encontrar a pista ([UCL News, 2009](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)).

**Dados reais em grande escala ([Buyalskaya et al., 2023](https://neurosciencenews.com/habit-formation-23038), resumo do PNAS)**

- Mais de 30 mil frequentadores de academia e 3 mil profissionais de hospital, com 12 milhões e 40 milhões de registros.
- Academia leva meses para virar hábito (cerca de 6, segundo o resumo); lavar as mãos, semanas.
- O melhor preditor foi o tempo desde a última vez (76% das pessoas): quanto maior o intervalo, menor a chance. 69% iam mais nos mesmos dias da semana; o horário do dia não fez diferença.
- Quem já era previsível respondeu menos a incentivos: recompensas ajudam a criar o hábito, não a mantê-lo.

## Do estudo à regra

A pesquisa muda o motor em três pontos que o Life Reset não mostra. Cada quest passa a ter um gatilho fixo. O hábito é dado como formado pela automaticidade medida, não pelo Dia 66. E todo mau hábito ganha um substituto. A tabela lista as 14 regras; todas foram aplicadas à especificação em 09/11/2026.

| # | Achado (fonte) | Regra no motor |
| --- | --- | --- |
| 1 | Hábito nasce de uma ação repetida na mesma situação (Lally, Gardner, Wood) | Cada quest tem uma **âncora**: um momento fixo da rotina ("depois do café", "ao chegar em casa"). Nova pergunta S11 lista os momentos fixos do seu dia. |
| 2 | Planos "se–então" têm efeito d = 0,65 (Gollwitzer e Sheeran) | No fim do questionário, cada quest vira uma frase "Depois de \[âncora\], eu vou \[ação\]", sugerida pelo app e editável. A frase aparece no card. |
| 3 | Hábitos escolhidos pela pessoa ficam mais fortes (Singh, Gardner) | Depois de montar o plano, uma tela de revisão oferece 2 alternativas por quest para trocar ou remover. |
| 4 | Ações simples automatizam mais rápido que complexas (Lally, blog UCL) | Nas semanas 1–3, só versões mínimas ("1 flexão", "1 página"); a rampa começa na semana 4. |
| 5 | O tempo até o hábito varia de 4 a 335 dias; exercício leva mais (Lally, Singh, Buyalskaya) | O Dia 66 deixa de ser a linha de chegada. Toda semana o app pergunta "quanto isto já é automático?" (1 a 10, da ficha de Gardner). Com nota ≥ 8 por 2 semanas e ≥ 80% de conclusão, a quest **se gradua**: vai para "Hábitos formados" e libera espaço no plano. |
| 6 | Faltar um dia isolado não atrapalha (Lally) | Uma falta isolada, depois de 3 cumprimentos seguidos, não zera o streak da quest. |
| 7 | O tempo desde a última vez é o melhor preditor de abandono (Buyalskaya) | Duas ocorrências perdidas seguidas disparam um aviso de resgate com a versão mínima da quest. |
| 8 | Repetir nos mesmos dias da semana ajuda (Buyalskaya: 69%) | Quests de N× por semana ficam sempre nos mesmos dias; a rampa acrescenta dias, sem trocar os já existentes. |
| 9 | De manhã, o hábito forma mais rápido (Singh: alongamento, 106 vs 154 dias) | Com S10 = Tanto faz, quests novas vão para a manhã. |
| 10 | Lembretes eletrônicos aumentam a repetição mas atrapalham a automaticidade (Wood e Rünger) | Lembrete diário só nas 3 primeiras semanas de cada quest; depois, só o aviso de resgate. |
| 11 | A recompensa ajuda a criar o hábito, não a mantê-lo (Buyalskaya, Wood e Rünger) | Bônus de +10 XP nas 21 primeiras conclusões de cada quest; depois, só os 25 XP normais. |
| 12 | Não existe hábito de *não* fazer algo (Gardner) | Toda quest de abstinência ganha um **substituto** ligado ao gatilho de recaída (D2): "tarde da noite → ler 10 min em vez de ver pornografia". |
| 13 | Largar hábito = evitar a pista e mudar o ambiente (Wood e Rünger, UCL) | Cada vício sugere uma quest de ambiente ("celular fora do quarto", "sem álcool em casa"). Mudanças de vida (casa, emprego) disparam a sugestão de reiniciar o plano. |
| 14 | Cronotipo é em parte genético; forçar demais dá errado (Guardian) | A rampa de acordar para quando o sono medido fica abaixo de 7 h por uma semana; o alvo nunca é mais cedo que o necessário. |

**Sem base na pesquisa:** tipos de reset, pilares e atributos não aparecem em nenhuma fonte. Ficam como camada de jogo e de tom, sem poder sobre o que é recomendado.

## Números do app sem fonte

O carrossel "ganho real medido em 10 semanas" afirma que "todo número acima vem de pesquisa publicada", mas não cita nenhum estudo, e nenhuma das 6 fontes contém esses valores. Proposta: o nosso app não mostra números de benefício sem um link para a fonte.

| Quest | O que o app afirma |
| --- | --- |
| Acordar cedo | Produtividade +15% · risco de doença crônica −10% · estresse −5% |
| Meditar | Cortisol −21% · ansiedade −10% · resiliência emocional +12% |
| Diário | Clareza emocional +18% · memória de trabalho +12% · estresse −15% |
| Beber água | Desempenho cognitivo +14% · energia +10% · clareza mental +8% |
| Limite de redes sociais | Depressão −25% · ansiedade −16% · atenção +10% |
| No fap | Sensibilidade à recompensa "restaurada" · foco +12% · autocontrole +15% |
| Sem álcool | Saúde do fígado +25% · qualidade do sono +20% · pressão arterial −10% |

Se quiser esses textos no app, o próximo passo é procurar um estudo para cada um e trocar o número pelo que a fonte realmente diz.

## Fontes

Citadas pelo Life Reset:

- [Lally P, van Jaarsveld C, Potts H, Wardle J. How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology, 2010](https://core.ac.uk/download/70653523.pdf)
- [Gardner B, Lally P, Wardle J. Making health habitual: the psychology of "habit-formation" and general practice. British Journal of General Practice, 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3505409/)
- [Singh B, Murphy A, Maher C, Smith AE. Time to Form a Habit: A Systematic Review and Meta-Analysis of Health Behaviour Habit Formation and Its Determinants. Healthcare, 2024](https://www.mdpi.com/2227-9032/12/23/2488/htm)
- [Gardner B. Busting the 21 days habit formation myth. Blog UCL Behavioural Science & Health, 2012](https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/)
- ["Little by Little" Supports Habit Formation, Says Kim. NIH Record](https://nihrecord.nih.gov/node/22606)
- [May N. 66 days to build better sleep habits. The Guardian (republicado no inkl)](https://inkl.com/news/66-days-to-build-better-sleep-habits-by-saturday-afternoon-i-am-utterly-listless)

Complementares:

- [Gollwitzer PM, Sheeran P. Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology, 2006](https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f) e [resumo do NIH com os efeitos por tipo de problema](https://webarchive.library.unt.edu/eot2008/20090813064657/http:/dccps.nci.nih.gov/brp/constructs/implementation_intentions/ii4.html)
- [Wood W, Rünger D. Psychology of Habit. Annual Review of Psychology, 2016](https://dornsife.usc.edu/wendy-wood/wp-content/uploads/sites/183/2023/10/wood.runger.2016.pdf)
- [Buyalskaya A et al. What can machine learning teach us about habit formation? PNAS, 2023 (resumo do Neuroscience News)](https://neurosciencenews.com/habit-formation-23038)
- [UCL News. How long does it take to form a habit?, 2009](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)

Limitações: o PMC bloqueou a leitura automática de Singh (lido na editora MDPI, parte em resumo) e de Buyalskaya (lido só o resumo de imprensa). Do Gollwitzer, só o resumo e a síntese do NIH; o total de participantes não foi confirmado.

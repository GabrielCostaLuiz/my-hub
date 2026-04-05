# PRD — App Pessoal de Dieta, Compras, Contas e Treino

**Versão:** 3.0  
**Data:** Abril/2026  
**Status:** Rascunho

> **v3.0 — o que mudou:** vínculo entre alimentos das refeições e produtos do catálogo; consumo de refeição desconta automaticamente do estoque doméstico; catálogo passa a exibir quantidade em estoque por produto; fluxo de confirmação de consumo; regras de negócio do ciclo dieta → estoque.

---

## 1. Visão Geral

Aplicativo pessoal com quatro módulos principais:

1. **Dieta** — cálculo de macros, acompanhamento de peso, planejamento de refeições e consumo do estoque
2. **Compras** — catálogo de produtos com preços por mercado, listas de compra, estoque doméstico e histórico
3. **Contas** — controle de despesas recorrentes e parceladas por mês
4. **Treino** — registro de fichas de treino, histórico de sessões e progressão de carga

Os módulos de **Dieta** e **Compras** são integrados por um **estoque doméstico**: produtos comprados entram no estoque, e o consumo de refeições desconta automaticamente desse estoque. Isso fecha o ciclo entre o que você compra e o que você come.

---

## 2. Módulo 1 — Dieta

### 2.1 Configuração Inicial do Perfil

O usuário preenche seus dados pessoais uma única vez. Esses dados alimentam todos os cálculos automáticos.

**Campos do perfil:**
- Peso atual (kg)
- Altura (cm)
- Idade
- Sexo biológico
- Nível de atividade física (sedentário / leve / moderado / ativo / muito ativo)
- Objetivo: emagrecer / manter / ganhar massa

**Lógica de cálculo:**
1. Calcula o **Metabolismo Basal (TMB)** pela fórmula de Harris-Benedict revisada
2. Multiplica pela taxa de atividade correspondente ao nível escolhido → resulta no TDEE
3. Aplica o ajuste calórico conforme o objetivo:
   - Emagrecer: TDEE − 15%
   - Manter: TDEE
   - Ganhar massa: TDEE + 15%
4. Calcula os macros na ordem de prioridade:
   - **Proteína:** peso × 2 g/kg → converte em kcal (× 4)
   - **Gordura:** peso × 1 g/kg → converte em kcal (× 9)
   - **Carboidrato:** calorias restantes ÷ 4 → converte em gramas

O app exibe: meta calórica total, gramas e kcal de cada macro, e gramas por kg de cada macro.

---

### 2.2 Painel Principal de Macros

Tela inicial do módulo. Exibe de forma clara:

- Meta calórica diária
- Metas de cada macro (gramas e kcal)
- Peso atual registrado e data do último registro
- Botão de acesso rápido ao ajuste fino

---

### 2.3 Acompanhamento Semanal de Peso

O usuário registra seu peso uma vez por semana. O app armazena o histórico completo.

**Funcionalidades:**
- Campo para inserir o peso da semana com data automática
- Gráfico de evolução do peso ao longo do tempo
- Indicador de tendência: subindo / estável / caindo
- Diferença em relação ao registro anterior

**Lógica de sugestão automática:**
- Objetivo de ganhar massa + peso estável por 2 semanas → sugere aumentar carboidrato
- Objetivo de emagrecer + peso estável por 2 semanas → sugere revisão calórica
- Ganho acima de 0,5 kg/semana no bulking → alerta que o superávit pode estar alto demais

---

### 2.4 Ajuste Fino dos Macros

Ajuste manual das metas sem refazer o perfil completo.

**O que o usuário pode ajustar:**
- Carboidrato em passos de 10g, 20g ou valor personalizado
- Proteína em passos de 5g ou valor personalizado
- Meta calórica total manualmente

**Comportamento:**
- Modo automático: ajustar um macro recalcula os outros proporcionalmente
- Modo manual: os demais macros ficam fixos
- Toda alteração fica registrada no histórico de ajustes com data e motivo opcional
- Botão para restaurar ao cálculo original a qualquer momento

---

### 2.5 Histórico de Ajustes de Macros

Lista cronológica de todas as alterações com:
- Data da alteração
- Valores anteriores vs. novos valores
- Motivo registrado (se preenchido)
- Botão para restaurar aquela versão específica

---

### 2.6 Planejamento de Refeições (Dieta do Dia)

O usuário monta seu plano alimentar diário estruturado por refeições.

**Estrutura de uma refeição:**
- Título da refeição (ex: Café da Manhã, Almoço, Pré-Treino, Jantar)
- Horário da refeição
- Lista de alimentos da refeição

**Estrutura de um alimento dentro da refeição:**
- Nome do alimento
- Quantidade (número + unidade livre: unidades, fatias, colheres, porções, etc.)
- Peso em gramas (opcional, pode coexistir com a quantidade)
- Observação/variação (ex: "ou 2 Franceses", "mexidos ou cozidos")
- **Vínculo com produto do catálogo** (opcional): o usuário pode associar aquele alimento a um produto cadastrado no módulo de Compras, definindo quanto desse produto uma porção daquela refeição consome

**Exemplo de refeição cadastrada com vínculos:**

> **Café da Manhã — 08h**
> - 4 Ovos (mexidos ou cozidos) → *vinculado a "Ovos" — consome 4 unidades*
> - 3 Fatias de Pão de Forma → *vinculado a "Pão de Forma" — consome 3 fatias (ou Xg)*
> - 1 Fruta (Banana ou Mamão) → *sem vínculo (alimento variável)*
> - 30g de Pasta de Amendoim → *vinculado a "Pasta de Amendoim" — consome 30g*

**Funcionalidades:**
- Criar, editar e remover refeições
- Reordenar refeições manualmente ou automaticamente por horário
- Salvar o plano como um modelo reutilizável (ex: "Dieta Base", "Semana de Treino Pesado")
- Alternar entre modelos salvos facilmente
- Duplicar um plano existente para criar variações

---

### 2.7 Consumo de Refeições e Desconto do Estoque

Quando o usuário realiza uma refeição, ele registra o consumo no app. Esse registro desconta automaticamente do estoque doméstico os produtos vinculados àquela refeição.

**Fluxo de consumo:**
1. O usuário acessa a refeição do dia (ex: Café da Manhã)
2. Toca em "Marcar como consumida"
3. O app exibe um resumo dos itens que serão descontados do estoque — apenas os alimentos com vínculo ativo — com as quantidades que serão deduzidas
4. O usuário confirma ou ajusta as quantidades antes de confirmar (ex: comeu 3 ovos em vez de 4)
5. Ao confirmar, o estoque de cada produto vinculado é decrementado pela quantidade informada
6. A refeição fica marcada como consumida no dia

**Regras de consumo:**
- Alimentos sem vínculo com o catálogo são marcados como consumidos mas não geram desconto de estoque
- O usuário sempre vê e pode editar as quantidades antes de confirmar o desconto — o app nunca debita estoque sem confirmação explícita
- Se um produto vinculado estiver zerado no estoque no momento do consumo, o app exibe um alerta, mas permite confirmar mesmo assim (o estoque ficará negativo, sinalizando a divergência)
- Refeições consumidas ficam registradas no histórico do dia com hora do consumo e quantidades descontadas

**Visão diária de consumo:**
- A tela de Refeições exibe o status de cada refeição do dia: pendente / consumida
- Ao final do dia, o usuário tem um registro completo de quais refeições foram realizadas
- Esse histórico de consumo pode ser consultado por data

---

## 3. Módulo 2 — Compras

### 3.1 Produtos de Casa (Catálogo Base)

Espaço onde o usuário cadastra todos os produtos que costuma comprar. Os produtos do catálogo são a base tanto para as listas de compra quanto para o estoque doméstico e para o vínculo com os alimentos das refeições.

**Campos por produto:**
- Nome do produto
- Unidade de medida do estoque (ex: unidades, gramas, ml, kg, litros) — define como o estoque desse produto é controlado e como os descontos de consumo são calculados
- Quantidade atual em estoque (atualizada automaticamente pelas compras e pelo consumo das refeições)
- Preço base (preço de referência geral do produto)
- Preços por mercado: o usuário pode adicionar N registros de mercado, cada um com nome do mercado e valor praticado (ex: Mercado X → R$ 12,90 / Mercado Y → R$ 11,50)
- Categoria opcional (ex: proteínas, laticínios, grãos, higiene)
- Nota opcional

**O catálogo exibe, para cada produto:**
- Nome e categoria
- Quantidade em estoque com barra visual de nível (cheio / médio / baixo / zerado)
- Preço base de referência
- Indicador de menor preço entre os mercados cadastrados

**Funcionalidades:**
- Adicionar, editar e remover produtos
- Adicionar, editar e remover entradas de preço por mercado dentro de um produto
- Ajuste manual de estoque com campo de motivo opcional (ex: produto venceu, foi descartado)
- Busca e filtragem por nome, categoria ou situação de estoque (ex: filtrar apenas "estoque baixo")
- Visualização em lista ou agrupada por categoria

---

### 3.2 Criação de Lista de Compra

O usuário monta uma lista para uma ida ao mercado.

**Fluxo de criação:**
1. Cria nova lista com nome (ex: "Compra 05/04" ou "Semana Santa")
2. Seleciona produtos do catálogo ou adiciona itens avulsos diretamente na lista
3. Define quantidade desejada de cada item
4. Inicia a lista

**Funcionalidades durante a compra:**
- Cada item exibe: nome, quantidade e preço ativo (inicialmente o preço base)
- Checkbox para marcar como "já peguei"
- Ao marcar ou a qualquer momento, o usuário pode editar o preço daquele item naquela compra:
  - Selecionar um dos preços cadastrados por mercado (ex: usar o preço do Mercado X)
  - Digitar um preço manual livre
  - A edição de preço na lista nunca altera o preço base nem os preços de mercado do catálogo
- Somatória em tempo real: valor dos itens marcados / valor estimado total da lista
- Reordenação manual dos itens ou ordenação automática por categoria

---

### 3.3 Finalização de Compra

Ao encerrar a ida ao mercado:

- O app registra:
  - Data e hora
  - Itens comprados com preço pago e quantidade
  - Itens não comprados (os que ficaram sem check)
  - Valor total real pago
  - Campo de observação geral (opcional)
- A lista é arquivada como somente leitura no histórico
- **Todos os itens comprados que possuem vínculo com um produto do catálogo são automaticamente adicionados ao estoque doméstico**, somando à quantidade já existente (se o produto já estiver em estoque, a quantidade é incrementada; se não estiver, uma entrada nova é criada)
- Itens avulsos da lista (sem vínculo com o catálogo) não entram no estoque automaticamente — o usuário pode vinculá-los manualmente se quiser

---

### 3.4 Estoque Doméstico

Visão em tempo real de tudo que o usuário tem em casa, com base nas compras realizadas descontado o que já foi consumido pelas refeições.

**O que aparece por produto:**
- Nome do produto
- Quantidade atual em estoque (na unidade de medida definida no cadastro)
- Quantidade originalmente comprada (da última entrada)
- Indicador visual de nível: cheio / médio / baixo / zerado

**Funcionalidades:**
- O usuário pode ajustar o estoque manualmente a qualquer momento (ex: produto venceu, foi descartado, foi dado de presente)
- Ao ajustar, registra o motivo opcionalmente (ex: "venceu", "usei de outra forma")
- Alerta de estoque baixo: quando um produto atinge um nível mínimo configurável, o app sinaliza que está acabando
- Botão de atalho "adicionar à próxima lista" a partir do estoque baixo, facilitando o reabastecimento

---

### 3.4 Histórico de Compras

Lista cronológica de todas as compras finalizadas.

**Por compra, exibe:**
- Data, nome da lista, valor total pago
- Resumo: X de Y itens comprados
- Observação registrada

**Ao abrir uma compra:**
- Lista de itens comprados com preço pago e quantidade
- Lista de itens não comprados
- Botão "usar como base para nova lista": cria nova lista pré-populada com os mesmos itens

---

### 3.5 Comparativo de Preços

Com base no catálogo e no histórico de compras, exibe para cada produto:

- Preço base cadastrado
- Preços por mercado cadastrados (com nome do mercado e valor)
- Histórico de preços pagos em compras reais (datas e valores)
- Menor, maior e média de preço já registrados
- Indicação de qual mercado tem o menor preço cadastrado

---

## 4. Módulo 3 — Contas

### 4.1 Cadastro de Contas

O usuário registra todas as suas despesas recorrentes ou parceladas.

**Campos por conta:**
- Nome da conta (ex: Academia, Netflix, Aluguel, Cartão Nubank)
- Valor da cobrança
- Data de início (mês e ano)
- Tipo de recorrência:
  - **Recorrente:** cobra todos os meses indefinidamente (ex: plano de academia)
  - **Parcelado / N vezes:** cobra por um número definido de meses a partir da data de início (ex: 3x → cobra no mês 1, 2 e 3)
- Dia do vencimento no mês (opcional)
- Categoria (ex: saúde, lazer, moradia, alimentação, educação)
- Observação (opcional)

**Exemplos:**
- Academia → R$ 168,00 → Recorrente → vence dia 10
- Tênis novo → R$ 150,00 → 3x → início: janeiro → cobra em jan, fev, mar
- Netflix → R$ 45,00 → Recorrente → vence dia 15

---

### 4.2 Visão Mensal

O usuário visualiza todas as contas que incidem em um determinado mês.

**Funcionalidades:**
- Navegação por mês (mês anterior / mês atual / próximo mês)
- Lista de contas do mês com nome, valor, vencimento e categoria
- Indicador visual de status: paga / pendente / em atraso
- Somatória total do mês (todas as contas)
- Somatória por categoria
- Opção de marcar uma conta daquele mês como paga

---

### 4.3 Marcação de Pagamento

Para cada incidência mensal de uma conta, o usuário pode:
- Marcar como paga (com data do pagamento registrada)
- Registrar se o valor pago foi diferente do valor cadastrado (ex: cobrança com juros, desconto, etc.)
- Adicionar observação naquela ocorrência específica

A marcação de pagamento em um mês específico não altera o cadastro original da conta.

---

### 4.4 Resumo e Visão Geral

Tela de resumo financeiro com:
- Total mensal de contas recorrentes ativas
- Total de parcelas em andamento no mês atual
- Projeção dos próximos 3 meses (quais contas vencem e quanto totalizam)
- Lista de contas que encerram em breve (últimas parcelas)

---

### 4.5 Histórico de Contas

Registro de todas as ocorrências mensais já pagas ou registradas, com possibilidade de filtrar por conta, período ou categoria.

---

## 5. Módulo 4 — Treino

### 5.1 Cadastro de Fichas de Treino

O usuário cria fichas de treino que servem como plano base para as sessões.

**Estrutura de uma ficha:**
- Nome da ficha (ex: Treino A — Peito e Tríceps, Treino B — Costas e Bíceps)
- Lista de exercícios

**Estrutura de um exercício dentro da ficha:**
- Nome do exercício
- Número de séries (referência base)
- Número de repetições por série (referência base)
- Tempo de descanso entre séries (em segundos ou minutos)
- Observação opcional (ex: "pegada pronada", "execução lenta na descida")

Os valores de séries e repetições na ficha são apenas referência — o que vale de verdade é o que o usuário registra no dia do treino.

---

### 5.2 Registro de Sessão de Treino

Quando o usuário vai treinar, inicia uma sessão a partir de uma ficha.

**Fluxo da sessão:**
1. Seleciona a ficha do dia (ou inicia sem ficha, em modo livre)
2. A sessão carrega os exercícios da ficha como base
3. Para cada exercício, o usuário registra o que fez de fato:
   - Para cada série realizada: número de repetições e carga (peso em kg ou indicação de sem peso)
   - Pode adicionar mais séries do que o previsto na ficha
   - Pode remover séries
   - Pode pular um exercício (registrado como "não realizado")
   - Pode adicionar exercícios extras não previstos na ficha
4. Ao concluir, finaliza a sessão

**Informações da sessão anterior (Progressão de Carga):**
Durante o registro de cada exercício, o app exibe automaticamente os dados do último treino em que aquele exercício foi realizado:

- Data da última sessão
- Carga usada em cada série
- Repetições feitas em cada série
- Número total de séries realizadas

Isso permite ao usuário comparar em tempo real e tentar superar o desempenho anterior — seja em carga, repetições ou séries.

---

### 5.3 Finalização da Sessão

Ao finalizar a sessão, o app registra:
- Data e hora de início e fim
- Ficha utilizada (ou "sessão livre")
- Todos os exercícios realizados com séries, repetições e cargas
- Exercícios pulados
- Exercícios extras adicionados
- Duração total da sessão
- Campo de observação geral (ex: "treino pesado, pouco sono", "novo recorde no supino")

---

### 5.4 Histórico de Treinos

Lista cronológica de todas as sessões finalizadas.

**Por sessão, exibe:**
- Data, ficha utilizada, duração
- Resumo dos exercícios realizados
- Observação registrada

**Ao abrir uma sessão:**
- Detalhamento completo: exercício por exercício com séries, repetições e carga
- Opção de repetir essa sessão (inicia nova sessão com os mesmos exercícios como base)

---

### 5.5 Progressão por Exercício

Para cada exercício, o app exibe um histórico de desempenho ao longo do tempo:

- Gráfico de evolução de carga máxima por sessão
- Volume total por sessão (séries × repetições × carga)
- Comparação entre a primeira vez que realizou e a mais recente
- Recorde pessoal de carga registrado (com data)

---

### 5.6 Gerenciamento de Fichas

- Criar, editar, duplicar e arquivar fichas
- Reordenar exercícios dentro de uma ficha
- Fichas arquivadas não aparecem na lista principal mas ficam acessíveis no histórico

---

## 6. Navegação Geral

O app tem quatro módulos acessíveis por uma navegação principal (barra de abas ou menu lateral):

- **Dieta** — macros, peso e planejamento de refeições
- **Compras** — catálogo, listas ativas e histórico
- **Contas** — despesas recorrentes e visão mensal
- **Treino** — fichas, sessão atual e histórico

Configurações gerais e perfil de dieta ficam em uma seção de ajustes acessível de qualquer módulo.

---

## 7. Módulo 5 — Home & Dashboard

### 7.1 Card de Compras Dinâmico
- Exibição em tempo real do status do estoque.
- Contador de produtos com "estoque baixo".
- Listagem rápida dos nomes dos produtos que precisam de atenção.
- Ícones dinâmicos baseados no nível de urgência (alerta/erro).

### 7.2 Gerenciador de Tarefas (Quick Tasks)
- Organização por **Conjuntos de Tarefas** (ex: "Casa", "Trabalho").
- Criação inline de conjuntos e subtarefas (sem modais obstrutivos).
- Checklist com indicação de progresso (X de Y concluídas).
- Exclusão de conjuntos e itens via pressão longa (Long Press).

### 7.3 Mural de Anotações (Quick Notes)
- Registro rápido de notas com título e conteúdo.
- Edição inline diretamente no card.
- Visualização expansível (Accordion) para manter o dashboard limpo.
- Data da última edição visível em cada nota.

---

## 8. Lógicas e Regras de Negócio Importantes

| Regra | Descrição |
|---|---|
| Prioridade de macro | Proteína e gordura são calculados primeiro; carboidrato absorve o restante |
| Ajuste não destrutivo | Alterar macros manualmente não sobrescreve o cálculo original |
| Vínculo alimento × produto | Um alimento da refeição pode estar vinculado a zero ou um produto do catálogo; o vínculo é opcional e pode ser feito ou desfeito a qualquer momento |
| Consumo sempre confirmado | O app nunca debita estoque automaticamente — o usuário confirma (e pode ajustar quantidades) antes de cada desconto |
| Estoque negativo permitido | Se o produto estiver zerado e o usuário confirmar o consumo assim mesmo, o estoque vai para negativo, sinalizando divergência para revisão |
| Entrada de estoque via compra | Ao finalizar uma lista de compra, os itens vinculados ao catálogo incrementam o estoque automaticamente |
| Item avulso não entra no estoque | Itens sem vínculo ao catálogo (avulsos na lista) não geram entrada de estoque automática |
| Ajuste manual de estoque | O usuário pode corrigir o estoque de qualquer produto manualmente a qualquer momento, com motivo opcional |
| Alerta de estoque baixo | Quando o estoque de um produto cai abaixo de um limite configurável, o app sinaliza na tela do catálogo |
| Preço na lista vs. catálogo | Editar preço durante uma compra nunca altera preço base nem preços por mercado |
| Finalização de compra irreversível | Compra finalizada vai para histórico como somente leitura |
| Conta parcelada vs. recorrente | Parcelada tem data de fim definida; recorrente cobra indefinidamente até ser cancelada |
| Marcação mensal não edita cadastro | Pagar ou ajustar valor de uma ocorrência não altera o cadastro original da conta |
| Referência de ficha vs. realidade | Séries e reps na ficha são base; o que vale é o registrado na sessão |
| Sessão anterior sempre visível | Durante o exercício, o histórico do último treino daquele exercício fica sempre à vista |
| Sugestão apenas sugere | O app nunca altera nada automaticamente sem ação explícita do usuário |

---

## 8. Fora do Escopo (V1)

- Integração com wearables ou apps de treino externos
- Cálculo de micronutrientes e macros dos alimentos por tabela nutricional
- Comparativo de preços de mercados em tempo real (scraping)
- Modo multi-usuário ou compartilhamento
- Integração bancária para importar contas automaticamente
- Módulo financeiro completo (receitas, saldo, fluxo de caixa)

---

## 9. Possíveis Evoluções Futuras (V2+)

- Diário alimentar com registro do que foi realmente consumido (vs. o que estava planejado)
- Notificações de vencimento de contas
- Notificações para registrar o peso semanal
- Sugestão automática de lista de compra com base no histórico
- Exportação de dados em planilha
- Integração de treino com cronômetro de descanso nativo
- Relatório mensal consolidado (dieta + treino + gastos)

---

*Este documento descreve o produto em nível funcional e de lógica de negócio. Decisões de tecnologia, plataforma e arquitetura são tratadas separadamente.*
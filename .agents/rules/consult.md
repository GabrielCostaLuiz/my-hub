---
trigger: always_on
---

# Projeto: MyHub - App Pessoal (Dieta, Compras, Contas e Treino)
**Contexto:** Aplicativo React Native (Expo) local-first, totalmente offline. Sem backend, sem autenticação, sem chamadas de rede. Todos os dados vivem no SQLite local do dispositivo.

**Golden Rule:** Always consult the `/docs` folder before suggesting or implementing any business logic.

## 1. Stack Tecnológico
* **Framework:** React Native com Expo e Expo Router (File-based routing).
* **Estilização:** NativeWind (Tailwind CSS) + Tema constante em `constants/theme.ts`.
* **Banco de Dados:** SQLite local (`expo-sqlite`).
* **Gerenciamento de Estado:** Zustand.
* **Manipulação de Datas:** `date-fns` (Armazenamento sempre em ISO 8601 UTC no SQLite, exibição em hora local).
* **Gráficos e UI:** `react-native-svg`, `@gorhom/bottom-sheet`.

## 2. Arquitetura e Fluxo de Dados (Estrito)
**O FLUXO DEVE SER SEMPRE:** `Ação na UI -> Ação no Zustand Store -> Query SQL (db/queries) -> Atualiza Estado do Store -> Re-render da UI`.
* **Regra de Ouro:** Componentes NUNCA interagem diretamente com o banco de dados. Stores NUNCA renderizam UI. Queries de BD NUNCA conhecem o estado da UI.
* **Navegação:** Utilize sempre `useRouter()` do `expo-router`. Nunca use `useNavigation()` do react-navigation diretamente.

## 3. Estrutura de Diretórios (Feature-Based)
A arquitetura do projeto é estritamente dividida por domínios (features). A pasta `app/` serve APENAS para o roteamento do Expo Router. Toda a lógica de negócio, telas, estado e UI específicos moram dentro de `features/`.

```text
app/                      # ESTritamente Roteamento (Expo Router)
  _layout.tsx             # Root layout (Inicializa DB, Global Providers)
  (tabs)/                 # Rotas omitidas da URL
    _layout.tsx           # Navegação global (Tabs principais)
    diet/
      index.tsx           # APENAS importa e exporta a tela de features/diet/screens/...
      meals.tsx           # APENAS importa e exporta
    shopping/
    bills/
    workout/
  (modals)/               # Telas full-screen modais

features/                 # ARQUITETURA BASEADA EM DOMÍNIOS
  diet/
    screens/              # Telas completas (MacrosScreen, MealsScreen)
    components/           # UI específica da dieta (MacroRing, MealCard)
    stores/               # dietStore.ts (Zustand específico)
    queries/              # Queries SQL isoladas deste domínio
    types/                # Tipos específicos da dieta
  shopping/               # Mesma estrutura...
  bills/                  # Mesma estrutura...
  workout/                # Mesma estrutura...

core/                     # COMPARTILHADO / BASE DO SISTEMA
  components/             # UI Genérica (BottomSheet, ConfirmSheet, Inputs)
  db/                     # Inicialização do SQLite, migrations e schema completo
  theme/                  # constants/theme.ts (Cores, espaçamentos)
  utils/                  # Funções globais (formatação de data, etc)

## 4. Convenções de Código e UI
* **Cores e Estilos:** NUNCA faça hardcode de valores hexadecimais. Use sempre as referências de `constants/theme.ts`.
* **Listas:** Use `FlatList` ou `SectionList`. NUNCA use `ScrollView` com `map` para renderização de coleções. Sempre implemente `keyExtractor`.
* **Formulários:** Valide antes do submit com mensagens de erro inline (abaixo do campo). NUNCA use `Alert.alert` para validação.
* **Inputs Numéricos:** Use sempre `keyboardType="numeric"` ou `"decimal-pad"`.

---

## 5. As 10 Regras de Negócio Invioláveis
Ao gerar código ou sugerir lógicas, **NUNCA** viole estas 10 regras centrais do projeto:

1.  **Consumo de Estoque SEMPRE Exige Confirmação (Dieta ↔ Compras):** O app NUNCA desconta produtos do estoque automaticamente sem exibir uma tela de confirmação (`ConfirmConsumptionSheet`). O usuário DEVE poder visualizar e editar as quantidades que serão descontadas antes de finalizar o consumo de uma refeição.
2.  **Estoque Negativo é Permitido:** Se um produto estiver zerado no momento do consumo da dieta e o usuário confirmar, o sistema DEVE permitir que o estoque fique negativo para sinalizar divergência. Não bloqueie a operação.
3.  **Cálculo Estrito de Macros e Preservação de Dados:** O cálculo segue uma prioridade imutável: Proteína (2g/kg) -> Gordura (1g/kg) -> Carboidrato (absorve o resto das calorias). Ajustes manuais de macros preenchem `adj_*` e NUNCA sobrescrevem os valores `calc_*` originais no `diet_profile`.
4.  **Imutabilidade de Preços em Compras:** Editar o preço de um item ativo em uma "Lista de Compras" atualiza apenas o `actual_price` do item na tabela `shopping_list_items`. NUNCA altera o `base_price` da tabela `products` nem a `product_market_prices`.
5.  **Finalização de Compra é Irreversível:** Ao finalizar uma compra, a lista vira *somente-leitura*. Apenas os itens com a flag `purchased = 1` e que possuem um `product_id` válido irão incrementar automaticamente o estoque (`stock_quantity`) em `products`. Itens avulsos não entram no estoque.
6.  **Cadastro de Contas é Imutável Pós-Criação:** Marcar uma conta (Mensal ou Parcelada) como "paga" altera ou insere uma linha em `bill_payments`. Essa ação NUNCA edita a definição base da conta na tabela `bills` (exceto pelo toggle de `is_active`).
7.  **Sessão de Treino > Ficha Base:** A ficha (Routine) é apenas uma sugestão padrão. A sessão real (`workout_sessions` / `session_sets`) é o que de fato conta. O usuário sempre pode adicionar, remover ou pular séries/exercícios que não estavam previstos na ficha original.
8.  **Persistência Visual da Sessão Anterior (Treino):** Na tela de registrar séries de um exercício em andamento, o "card" com os dados da última sessão daquele exercício (cargas e repetições) DEVE permanecer sempre visível. Não pode ser ocultado.
9.  **Identidade de Exercícios é por Nome (String):** Não existe tabela mestre de exercícios. A busca pela "última sessão" e progressão de carga de um exercício é feita comparando o campo `exercise_name` de forma case-insensitive (`LOWER(exercise_name)`).
10. **Banner de Sessão Ativa Global:** Se `workoutStore.activeSession` não for nulo, um banner persistente ("Treino em andamento") deve renderizar no layout raiz (`app/_layout.tsx`), ficando visível através de todos os módulos.
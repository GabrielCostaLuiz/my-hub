# MyHub - App Pessoal All-in-One 🚀

**MyHub** é um aplicativo mobile local-first construído com **React Native (Expo)**, projetado para centralizar sua vida em um único lugar. Ele gerencia sua dieta, compras, contas e treinos de forma totalmente offline, priorizando privacidade e velocidade.

---

## 📸 Dashboard Inteligente
O app abre em um Dashboard dinâmico que se adapta ao seu dia:
- **Saudação Adaptativa**: "Bom dia", "Boa tarde", "Boa noite" ou "Boa madrugada" conforme o horário.
- **Mural de Notas & Tarefas**: Gerenciamento rápido de checklists e anotações com suporte a cópia para área de transferência.
- **Alertas de Estoque**: Visualização imediata de produtos que estão acabando no seu inventário doméstico.
- **Resumo de Macros & Treino**: Acompanhe suas metas de nutrição e sua última sessão de exercícios sem trocar de tela.

---

## 🛠️ Módulos Principais

### 🍎 Dieta & Nutrição
Controle rigoroso de calorias e macronutrientes.
- **Cálculo Estrito**: Definição baseada em peso corporal (Proteína 2g/kg, Gordura 1g/kg).
- **Consumo Inteligente**: Dedução automática do estoque doméstico ao registrar refeições (com tela de confirmação).
- **Ajustes Manuais**: Flexibilidade para dias de "cheat meal" ou mudanças de plano sem perder o histórico base.

### 🛒 Compras & Estoque
Seu inventário doméstico sempre atualizado.
- **Catálogo de Produtos**: Registro de preços base e histórico por mercado para comparação.
- **Modo Seleção em Massa**: Organização rápida de listas e catálogo via Long Press.
- **Validação de Segurança**: Alertas de estoque baixo (threshold padrão de 3 unidades).
- **Local-First**: Todas as listas e preços salvos no SQLite do dispositivo.

### 💸 Contas & Finanças
Gestão simples de despesas mensais.
- **Contas Recorrentes & Parceladas**: Visão clara do que já foi pago e do que está pendente no mês.
- **Status Imutável**: Registros de pagamentos protegidos pós-finalização para auditoria pessoal.

### 🏋️ Treino & Performance
Progressão de carga e histórico de sessões.
- **Fichas Dinâmicas**: Rotinas sugeridas que podem ser alteradas durante a execução.
- **Memória de Carga**: O card do exercício sempre mostra o peso e repetições da última sessão para facilitar a progressão.
- **Banner Global**: Um treino iniciado fica visível em todo o app até ser finalizado.

---

## 💻 Tech Stack
- **Core**: React Native + Expo (SDK 51+)
- **Navegação**: Expo Router (File-based)
- **Banco de Dados**: SQLite via **Drizzle ORM** (Migrations automáticas)
- **Estilização**: NativeWind (Tailwind CSS)
- **Estado**: Zustand (Store-Center Architecture)
- **Data**: date-fns (ISO 8601 UTC)

---

## 🏗️ Arquitetura
O projeto segue uma abordagem **Feature-Based**:
- `app/`: Apenas roteamento.
- `features/`: Lógica de negócio, telas e componentes específicos por domínio.
- `core/`: Componentes globais, inicialização do banco de dados e tema do sistema.

---

## 🚀 Como Rodar
1.  **Instale as dependências**:
    ```bash
    npm install
    ```
2.  **Gere as Migrações do Banco**:
    ```bash
    npm run db:generate
    ```
3.  **Inicie o Expo**:
    ```bash
    npx expo start --clear
    ```

---

## 🛡️ Privacidade
**Zero Cloud. Zero Tracking.** Todos os seus dados vivem e morrem no seu dispositivo. Nenhuma informação é enviada para servidores externos.

---
*Desenvolvido com foco em UX Premium e Performance.*

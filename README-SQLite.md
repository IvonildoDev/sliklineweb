# Sistema de Banco de Dados SQLite - Slikline Web

## Visão Geral

O sistema Slikline Web agora conta com um banco de dados SQLite local que funciona diretamente no navegador usando SQL.js (WebAssembly). Isso proporciona:

- ✅ **Armazenamento persistente** de dados no navegador
- ✅ **Backup e restauração** de informações
- ✅ **Consultas avançadas** e estatísticas
- ✅ **Compatibilidade** com localStorage como fallback
- ✅ **Performance melhorada** para grandes volumes de dados

## Como Funciona

### Arquitetura

- **SQL.js**: Versão WebAssembly do SQLite que roda no navegador
- **localStorage**: Usado para persistir o banco entre sessões
- **Fallback automático**: Se o SQLite falhar, usa localStorage

### Estrutura do Banco

#### Tabela `registros`

```sql
CREATE TABLE registros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    secao TEXT NOT NULL,           -- Ex: 'operacoes', 'planejamento'
    tipo_registro TEXT,            -- Tipo específico do registro
    poco TEXT,                     -- Nome do poço
    servico TEXT,                  -- Tipo de serviço
    dados JSON,                    -- Dados do formulário em JSON
    timestamp DATETIME,            -- Data/hora do registro
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Funcionalidades Principais

### 1. Inicialização Automática

O banco é inicializado automaticamente quando você acessa o sistema:

```javascript
// Auto-inicialização
await initDatabase();
```

### 2. Salvamento de Dados

Quando você preenche um formulário, os dados são salvos automaticamente:

```javascript
// Exemplo de registro de operação
const dados = {
  tipo: "Sal",
  horaInicio: "08:00",
  horaFim: "09:30",
  ucaq: "Sim",
  // ... outros campos
};

// Salvo automaticamente no banco
const id = await sliklineDB.insertRecord(
  "operacoes",
  dados,
  "POCO-001",
  "Desparafinação"
);
```

### 3. Consulta de Dados

Os relatórios agora consultam o banco SQLite primeiro:

```javascript
// Buscar registros de uma seção
const operacoes = sliklineDB.getRecordsBySection("operacoes");

// Buscar todos os registros
const todos = sliklineDB.getAllRecords();

// Estatísticas
const stats = sliklineDB.getStats();
```

### 4. Backup e Restauração

#### Exportar Dados

```javascript
const backup = sliklineDB.exportData();
// Gera arquivo JSON para download
```

#### Importar Dados

```javascript
sliklineDB.importData(jsonData);
// Restaura dados de um arquivo JSON
```

## Páginas Atualizadas

### 1. Página Inicial (`index.html`)

- ✅ Inicialização automática do banco
- ✅ Informações sobre o sistema SQLite

### 2. Operações (`operacoes.html`)

- ✅ Salvamento automático no banco
- ✅ Fallback para localStorage

### 3. Relatórios (`relatorio.html`)

- ✅ Consulta dados do banco primeiro
- ✅ Exibição em cards visuais
- ✅ Compartilhamento WhatsApp

### 4. Teste SQLite (`teste-sqlite.html`)

- ✅ Interface completa de gerenciamento
- ✅ Criação de dados de teste
- ✅ Estatísticas em tempo real
- ✅ Export/Import de dados
- ✅ Limpeza do banco

## Como Usar

### Acesso ao Sistema de Teste

1. Acesse `teste-sqlite.html`
2. Clique em "Inicializar Banco"
3. Use "Criar Dados de Teste" para popular o banco
4. Explore as funcionalidades disponíveis

### Operações Normais

1. Use o sistema normalmente (operações, relatórios, etc.)
2. Os dados são salvos automaticamente no banco
3. Em caso de falha, o sistema usa localStorage

### Backup de Segurança

1. Acesse a página de teste SQLite
2. Clique em "Exportar Dados"
3. Salve o arquivo JSON gerado
4. Para restaurar: use "Importar Dados"

## Vantagens do SQLite

### Performance

- Consultas mais rápidas que localStorage
- Índices para otimização de buscas
- Operações em lote mais eficientes

### Funcionalidades

- Consultas SQL complexas
- Agregações e estatísticas
- Relacionamentos entre dados
- Transações ACID

### Confiabilidade

- Fallback automático para localStorage
- Validação de integridade dos dados
- Logs detalhados de operações

## Compatibilidade

### Navegadores Suportados

- ✅ Chrome 57+
- ✅ Firefox 52+
- ✅ Safari 11+
- ✅ Edge 16+

### Requisitos

- JavaScript habilitado
- WebAssembly suportado
- localStorage disponível (fallback)

## Troubleshooting

### Problemas Comuns

#### Banco não inicializa

```javascript
// Verificar se WebAssembly está disponível
if (typeof WebAssembly === "undefined") {
  console.error("WebAssembly não suportado");
}
```

#### Dados não são salvos

- Verifique o console para erros
- Sistema usa localStorage como fallback
- Verifique se há espaço disponível no navegador

#### Performance lenta

- Limite de dados no navegador (~5-10MB)
- Use export/import para arquivar dados antigos
- Limpe dados desnecessários regularmente

### Logs e Debug

O sistema gera logs detalhados no console:

- 🗄️ Inicialização do banco
- ✅ Operações bem-sucedidas
- ⚠️ Avisos e fallbacks
- ❌ Erros

## Migração de Dados

Se você já tem dados no localStorage, eles serão preservados:

1. O banco SQLite é inicializado
2. Dados existentes no localStorage continuam funcionando
3. Novos dados são salvos no SQLite
4. Gradualmente migre dados antigos se necessário

## Conclusão

O sistema SQLite proporciona uma experiência mais robusta e profissional para o Slikline Web, mantendo a simplicidade de uso e compatibilidade com sistemas existentes.

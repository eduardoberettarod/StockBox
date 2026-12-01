# StockBox

StockBox é um aplicativo móvel de gerenciamento de estoque desenvolvido com React Native e Expo. Ele permite cadastrar produtos, acompanhar a quantidade disponível, consultar valores unitários e calcular o valor total de cada item diretamente no dispositivo.

Os dados são armazenados localmente em um banco SQLite, portanto não é necessário configurar servidor, API ou conta externa para utilizar o aplicativo.

## Funcionalidades

- Painel com valor total, quantidade em estoque e quantidade de produtos cadastrados.
- Distribuição visual do valor do estoque em gráfico de pizza.
- Visualização e busca de produtos pelo nome.
- Cadastro e edição de produtos com imagem da câmera ou da galeria.
- Configuração de estoque mínimo por produto.
- Registro de entradas e saídas com bloqueio de saída acima do estoque disponível.
- Consulta do valor total de cada produto e das informações de estoque.
- Exclusão de produtos com confirmação.
- Central de notificações com histórico, leitura individual ou em massa e limpeza.
- Alertas de estoque baixo e zerado.
- Alertas de alterações importantes e resumos diário ou semanal.
- Persistência dos dados em banco SQLite local.

## Como funciona

Ao iniciar o aplicativo, a tela principal calcula os totais a partir da tabela `products` do banco `stockbox.db`. A aba Inventário lista os produtos e oferece uma barra de busca que filtra os itens pelo nome.

Cada produto contém:

| Campo | Descrição |
| --- | --- |
| Nome | Nome utilizado para identificar o produto |
| Descrição | Informações adicionais sobre o produto |
| Quantidade | Quantidade disponível em estoque |
| Valor unitário | Preço de uma unidade do produto |
| Estoque mínimo | Quantidade desejada antes de considerar o estoque baixo |
| Imagem | Caminho local ou URI usado para exibir a imagem do produto |

A tela de detalhes calcula automaticamente o valor total pela multiplicação da quantidade pelo valor unitário:

```text
valor total = quantidade em estoque x valor unitário
```

## Tecnologias

- React Native
- Expo
- Expo Router
- TypeScript
- Expo SQLite
- Expo Notifications
- Expo Image Picker
- Expo Media Library
- Expo Font
- Expo Constants
- Expo Linking
- Expo Status Bar
- React Native Reanimated
- React Native Worklets
- React Native Keyboard Controller
- React Native SVG
- React Native Safe Area Context
- React Native Screens
- Expo Image
- React Native Gifted Charts
- React Native Currency Input
- Expo Linear Gradient e Expo Blur
- @expo/vector-icons

## Estrutura do projeto

```text
StockBox/
├── src/
│   ├── app/                 # Telas e rotas do Expo Router
│   │   ├── index.tsx        # Painel principal
│   │   ├── add.tsx          # Cadastro e edição
│   │   ├── products.tsx     # Lista e pesquisa de produtos
│   │   ├── notifications/   # Central e configurações de alertas
│   │   └── in-progress/
│   │       └── [id].tsx     # Detalhes do produto
│   ├── components/          # Componentes reutilizáveis
│   ├── database/
│   │   ├── migrate.ts       # Criação da tabela SQLite
│   │   └── useStockBoxDatabase.ts
│   ├── notifications/       # Regras, preferências e serviço de notificações
│   ├── contexts/
│   │   └── AlertContext.tsx # Janelas de alerta do aplicativo
│   └── theme/
│       └── colors.ts        # Paleta de cores
├── assets/                  # Ícones e imagens do aplicativo
├── app.json                 # Configuração do Expo
└── package.json
```

## Banco de dados

O banco é criado automaticamente na primeira execução pelo arquivo `src/database/migrate.ts`.

Nome do banco:

```text
stockbox.db
```

Tabela principal:

```sql
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  quantity FLOAT NOT NULL,
  price FLOAT NOT NULL,
  min_quantity INTEGER NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  created_at timestamp NOT NULL DEFAULT current_timestamp,
  updated_at timestamp NOT NULL DEFAULT current_timestamp
);
```

As operações de consulta, cadastro, atualização, exclusão e movimentação são centralizadas no hook `useStockBoxDatabase`.

Além da tabela `products`, a migração cria estruturas de apoio para notificações:

- `inventory_metadata`: registra a última atualização do estoque.
- `notifications`: mantém o histórico da central de notificações.
- `notification_preferences`: salva os recursos habilitados e o horário dos resumos.
- `stock_alerts`: evita alertas duplicados enquanto uma condição de estoque permanece ativa.
- Triggers para atualizar a data do estoque e limpar alertas ao excluir produtos.

## Pré-requisitos

- Node.js
- npm
- Expo Go ou um emulador Android/iOS configurado
- Para Android no Windows, Android Studio e SDK Android configurados

Versões específicas das dependências podem ser consultadas no [package.json](./package.json).

## Instalação

No diretório do projeto, instale as dependências:

```powershell
npm install
```

## Execução

Inicie o servidor de desenvolvimento:

```powershell
npm start
```

Outras formas de iniciar a aplicação:

```powershell
npm run android
npm run ios
npm run web
```

### Android

Com um dispositivo físico:

1. Instale o aplicativo Expo Go.
2. Execute `npm start`.
3. Leia o QR Code mostrado no terminal ou no Expo Developer Tools.

Com um emulador Android:

```powershell
npm run android
```

### Web

```powershell
npm run web
```

## Como usar

### Cadastrar um produto

1. Na tela principal, toque em **Produto**.
2. Toque em **Adicionar imagem** e escolha a câmera ou a galeria.
3. Informe o nome do produto.
4. Informe a quantidade em estoque.
5. Informe o valor unitário.
6. Informe opcionalmente o estoque mínimo.
7. Informe a descrição.
8. Toque em **SALVAR**.

Nome, imagem, quantidade e valor unitário devem ser preenchidos para concluir o cadastro. Quantidade e valor unitário precisam ser maiores que zero. O estoque mínimo aceita valores inteiros iguais ou maiores que zero. A descrição é opcional na interface.

Ao selecionar uma imagem, o aplicativo tenta copiar a foto ou o arquivo para uma localização durável do dispositivo.

### Buscar um produto

Digite parte do nome do produto na barra de busca da aba **Inventário**. A lista será filtrada automaticamente.

### Consultar detalhes

Toque em um produto da lista para abrir a tela de detalhes. Ela apresenta a imagem, nome, quantidade, valor unitário, valor total e descrição.

### Editar um produto

1. Abra os detalhes do produto.
2. Toque em **Editar**.
3. Atualize os campos desejados.
4. Toque em **ATUALIZAR**.

### Registrar entrada ou saída

Na tela de detalhes:

1. Toque em **Entrada** ou **Saída**.
2. Informe a quantidade no modal.
3. Confirme a movimentação.

Entradas somam unidades ao estoque. Saídas reduzem unidades e não permitem que o estoque fique negativo.

### Configurar o estoque mínimo

Na tela de cadastro ou de edição, informe o campo **Estoque mínimo**. Esse valor também pode ser alterado diretamente na tela de detalhes.

Quando a quantidade chega ao limite configurado, o aplicativo considera o produto em estoque baixo. Quantidade igual a zero ativa o alerta de estoque zerado.

### Consultar o painel

A tela principal apresenta:

- Valor total estimado de todo o estoque.
- Quantidade total de unidades.
- Quantidade de produtos cadastrados.
- Distribuição do valor em até três produtos destacados e um agrupamento chamado **Outros**.

### Usar a central de notificações

Na central, o usuário pode:

- Consultar alertas de estoque baixo e zerado.
- Consultar resumos e alterações importantes.
- Marcar notificações como lidas.
- Marcar todas como lidas.
- Excluir uma notificação.
- Limpar todo o histórico.

Ao tocar em uma notificação ligada a um produto existente, o aplicativo abre os detalhes desse produto.

### Configurar notificações

Na tela de configurações de notificações é possível:

- Ativar ou desativar as notificações do dispositivo.
- Separar alertas de estoque baixo.
- Separar alertas de estoque zerado.
- Ativar ou desativar avisos de alterações importantes.
- Configurar o resumo como desativado, diário ou semanal.
- Escolher o dia da semana e o horário dos resumos.

O histórico continua disponível no app mesmo quando as notificações do dispositivo estão desativadas. O envio externo depende da autorização concedida pelo sistema operacional.

## Limitações atuais

- Não existe sincronização entre dispositivos.
- Os dados são locais e dependem da instalação/dispositivo em execução.
- Não há importação ou exportação de dados.
- Os resumos refletem o estoque da última vez que o app foi usado e podem ser enviados com variação de alguns minutos.

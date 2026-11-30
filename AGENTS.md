# AGENTS.md

Guia para agentes de IA (e pessoas) que trabalham neste projeto.

## Visão geral

**A Note per Day** é um app web minúsculo para registrar uma nota curta por dia. Cada linha mostra uma data e um campo de texto. O botão `+` adiciona uma nova linha com a data de hoje.

Projeto originalmente criado no CodePen (https://codepen.io/vtmx/pen/MWbrWKW) e movido para um repositório próprio.

## Princípios

1. **Zero dependências externas.** Sem npm, bundlers, frameworks, CDNs, fontes remotas ou CSS de terceiros (inclusive o `normalize.css`). Tudo que o app usa vive em `public/`.
2. **Simplicidade acima de tudo.** HTML, CSS e JavaScript puros, sem etapa de build. Abrir `public/index.html` no navegador deve bastar.
3. **Mudanças pequenas e focadas.** Não introduza abstrações, arquivos ou ferramentas que o problema não exige.
4. **Sem "extras" silenciosos.** Não adicione bibliotecas, `package.json`, linters, testes ou CI sem pedido explícito.

## Estrutura do Projeto

```text
├── AGENTS.md
├── LICENSE.md
├── README.md
└── public/
    ├── index.html
    ├── style.css
    └── script.js
```

- `public/index.html`: marcação do app (`#app` > `.notes` com `.note`s + botão `#add`).
- `public/style.css`: tema escuro, variáveis em `:root` (`--font`, `--white`, `--blue`).
- `public/script.js`: classe `Note` e helper global `$`.
- `README.md`: descrição curta do projeto.
- `LICENSE.md`: licença.

## Como rodar

Não há build nem servidor obrigatório. Opções:

- Abrir `public/index.html` diretamente no navegador; ou
- Servir a pasta com qualquer servidor estático, por exemplo `python3 -m http.server --directory public`.

Não há testes automatizados. Valide manualmente no navegador (adicionar nota, foco, rolagem com muitas notas).

## Convenções de código

- **JavaScript:** ES6+ puro, sem módulos nem transpilação. Indentação de 2 espaços, aspas simples, ponto e vírgula.
- **CSS:** sem pré-processadores. Cores e fonte via variáveis em `:root`. Seletores por classe (`.note`, `.date`, `.text`, `.btn`).
- **HTML:** semântico e mínimo. Caminhos relativos (`./style.css`, `./script.js`).
- **Idioma:** documentação e comentários em português. Textos da interface hoje estão em inglês/português misto (`texto`); mantenha consistência ao alterar e prefira definir `<html lang>` conforme o idioma da interface.
- **Datas:** o formato padrão de exibição deve ser único em todo o app (ver pendências abaixo).

## Comportamento esperado

- Cada nota = data (`span.date`) + campo (`input.text`).
- Ao clicar em `+`, cria-se uma nota com a data de **hoje** e o foco vai para o campo.
- Ao focar um campo de texto existente, o conteúdo é selecionado.
- A lista rola verticalmente (`.notes`) e o botão fica fixo na base.
- Regra de produto: **uma nota por dia**.

## Problemas conhecidos (para corrigir, sem adicionar dependências)

1. **Dependência externa em `index.html`:** o `<link>` para `public.codepenassets.com/.../normalize-5.0.0.min.css` deve ser removido. Se necessário, substitua por um reset mínimo no próprio `style.css`. Os caminhos de `style.css` e `script.js` precisam continuar válidos dentro de `public/`.
2. **`getToday()` retorna data errada:** usa `getDay()` (dia da semana 0–6) em vez de `getDate()`, e `getMonth()` é baseado em zero (somar 1).
3. **Formato de data inconsistente:** as notas do HTML usam `DD-MM-YYYY`, enquanto o JS gera `YYYY-MM-DD`. Escolha um formato e use-o em todo lugar.
4. **Helper `$` frágil:** retorna um `Element` quando há 1 resultado e uma `NodeList` quando há vários, então `$('.text').forEach` quebra com uma só nota. Além disso, usa `alert` quando não encontra nada. Prefira `querySelector` / `querySelectorAll` diretos, ou um helper com retorno consistente.
5. **Foco não vale para notas novas:** o listener de `focus` → `select()` só é ligado às notas existentes em `init()`. Use delegação de eventos em `.notes` ou registre o listener em `createNote`.
6. **Sem persistência:** as notas somem ao recarregar. Se for implementar, use `localStorage` (sem dependências) com chave única e tratamento de JSON inválido.
7. **"Uma nota por dia" não é imposto:** é possível criar várias notas para a mesma data. Ao implementar, ou foque a nota de hoje já existente, ou bloqueie a criação.
8. **Código morto/estado desnecessário:** parâmetro `direction` não usado em `createNote`; `$note`, `$date` e `$text` poderiam ser variáveis locais.
9. **Valores de exemplo fixos no HTML:** as notas iniciais (`26-02-2021`, `25-02-2021`) são dados de demonstração; devem ser removidas ou renderizadas via JS.

## O que NÃO fazer

- Não adicionar frameworks (React, Vue, jQuery etc.), bundlers ou gerenciadores de pacote.
- Não carregar recursos remotos (CDNs, Google Fonts, analytics).
- Não mover arquivos para fora de `public/` nem alterar a estrutura acima sem pedido.
- Não reescrever o projeto inteiro para corrigir um problema pontual.

## Checklist antes de concluir uma alteração

- [ ] Funciona abrindo `public/index.html` direto no navegador.
- [ ] Nenhuma requisição externa no painel de rede.
- [ ] Sem erros no console.
- [ ] Notas novas e existentes se comportam igual (foco, seleção, data).
- [ ] `README.md` atualizado se o comportamento visível mudou.

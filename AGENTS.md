# AGENTS.md

Guia para agentes de IA (e pessoas) que trabalham neste projeto.

## Visão geral

**Nota Por Dia** é um app web minúsculo para registrar uma nota curta por dia.

## Princípios

1. **Simplicidade e zero dependências:** mantenha a arquitetura em `index.html`, `style.css` e `script.js` sem adicionar frameworks ou empacotadores desnecessários.
2. **Comportamento mobile e viewport:** preserve `100dvh` e `interactive-widget=resizes-content` para que o teclado virtual no celular não oculte a barra inferior nem quebre a rolagem interna de `.notes`.
3. **Interação de notas:** não torne os itens editáveis por toque direto no texto; a edição deve ocorrer pelo botão de lápis (`.edit`), selecionando o conteúdo do `input` e salvando ao pressionar `Enter` ou perder o foco (`focusout`).
4. **Identidade visual e toque:** mantenha `font-size: 1rem`, `--item-min-height: 60px`, `--footer-height: 60px`, `--action-btn-width: 60px`, `--row-action-btn-size: 40px`, largura máxima de `480px` em desktop, cores discretas para divisórias e datas, e a ausência de realce azul padrão de toque (`-webkit-tap-highlight-color: transparent` e controle de `user-select`).
5. **Formato de dados e licenciamento:** preserve a validação de datas `AAAA-MM-DD`, a compatibilidade com `notes.md` e os termos da licença **GPLv3**.
6. **Documentação:** sempre que alterar funcionalidades, estrutura de arquivos, seletores principais ou regras visuais/de interação, atualize este `AGENTS.md` para refletir o estado real do projeto.

## Estrutura do Projeto

```text
├── AGENTS.md
├── LICENSE.md
├── README.md
└── public/
    ├── index.html
    ├── style.css
    └── script.js
    └── favicons/
```

- `public/index.html`: marcação do app (`#app` > `.notes` com `.note`s + botão `#add`).
- `public/style.css`: tema escuro, variáveis em `:root` (`--font`, `--white`, `--blue`).
- `public/script.js`: classe `Note` e helper global `$`.
- `public/icons/*`: contem ícones do proje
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

## O que não fazer

- Não adicionar frameworks (React, Vue, jQuery etc.), bundlers ou gerenciadores de pacote.
- Não carregar recursos remotos (CDNs, Google Fonts, analytics).
- Não mover arquivos para fora de `public/` nem alterar a estrutura acima sem pedido.
- Não reescrever o projeto inteiro para corrigir um problema pontual.
- Não estilizar elementos com cores.

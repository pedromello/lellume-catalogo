# Lellume · Catálogo de personalizados

[Abrir o catálogo da Lellume](https://lellume.pedro.tec.br/)

Catálogo responsivo de ímãs, minicalendários e impressos personalizados. Cada produto abre uma conversa pelo WhatsApp com uma mensagem que inclui as escolhas do cliente.

## Desenvolvimento

O projeto usa React e Vite. Com Node.js 22 ou superior e npm, execute `npm ci` e `npm run dev`.

## Publicação e testes

Execute `npm run build` e depois `node --test tests/*.test.mjs`. A cada envio à branch `main`, o GitHub Actions executa os dois comandos e publica a pasta `dist/client` no GitHub Pages. As páginas usam rotas com hash e caminhos relativos para funcionar também em subpastas.

Para gerar uma versão portátil com as fotos, fontes e código incorporados, execute `node scripts/standalone.mjs` após a compilação. Abra o arquivo `Lellume.html` no navegador. O WhatsApp precisa de internet.

## Frete dos ímãs

O catálogo calcula estimativas de PAC e SEDEX com as tabelas do Melhor Envio, diretamente no navegador. O CEP não sai do navegador durante a estimativa. A modalidade escolhida e o CEP aparecem no texto do WhatsApp. Uma integração PHP opcional substitui a tabela quando houver uma hospedagem própria. Consulte o [guia de atualização e testes](frete/README.md).

## Conteúdo

Edite o número e os textos em src/catalog.js. O rodapé de src/App.jsx mostra o telefone formatado. Pré-seleções são exemplos de orçamento e não garantem preços, prazos ou disponibilidade. O cliente revisa e envia a mensagem no WhatsApp. Fotos e artes são anexadas manualmente na conversa.

O pacote inclui as fontes Fredoka e Nunito e utiliza os arquivos licenciados dos ícones Phosphor. As imagens de produtos são ilustrativas. Conserve a autorização para quaisquer fotos pessoais.

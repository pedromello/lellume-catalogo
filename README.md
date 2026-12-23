# Lellume · Catálogo de personalizados

Catálogo responsivo de ímãs, minicalendários e impressos personalizados. Cada produto abre uma conversa pelo WhatsApp com uma mensagem que inclui as escolhas do cliente.

## Desenvolvimento

O projeto usa React e Vite. Com Node.js 22 ou superior e npm, execute `npm ci` e `npm run dev`.

## Publicação e testes

Execute `npm run build` e depois `node --test tests/*.test.mjs`. A Vercel executa os dois comandos e publica a pasta `dist/client`. As páginas usam rotas com hash e funcionam em hospedagem estática.

Para gerar uma versão portátil com as fotos, fontes e código incorporados, execute `node scripts/standalone.mjs` após a compilação. Abra o arquivo `Lellume.html` no navegador. O WhatsApp precisa de internet.

## Conteúdo

Edite o número e os textos em src/catalog.js. O rodapé de src/App.jsx mostra o telefone formatado. Pré-seleções são exemplos de orçamento e não garantem preços, prazos ou disponibilidade. O cliente revisa e envia a mensagem no WhatsApp. Fotos e artes são anexadas manualmente na conversa.

O pacote inclui as fontes Fredoka e Nunito e utiliza os arquivos licenciados dos ícones Phosphor. As imagens de produtos são ilustrativas. Conserve a autorização para quaisquer fotos pessoais.

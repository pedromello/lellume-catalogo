# Cotações do Melhor Envio

## GitHub Pages

Sem `VITE_FRETE_URL`, o navegador usa `src/tarifas.json`. A data de referência fica na meta tag `lellume-tabela-frete` e não aparece na interface. Renove a cada 30 dias. Após o 30º dia, o catálogo deixa de apresentar as tarifas antigas e mantém o contato por WhatsApp. Não troque apenas a data.

1. No [gerador do Melhor Envio](https://melhorenvio.com.br/portal/integracoes/gerador-de-tabelas), atualize Lellume PAC e Lellume SEDEX, origem 35348-000, formato Melhor Envio, Correios, sem acréscimos ou pacote fixo. Aguarde as duas ficarem prontas e baixe os arquivos XLSX.
2. Com Python e openpyxl, execute `python scripts/importar-fretes.py AAAA-MM-DD caminho/PAC.xlsx caminho/SEDEX.xlsx`. Informe a data de atualização mais antiga das duas exibidas no painel. O script verifica o formato e extrai as faixas até 2 kg. Mantenha os XLSX fora do repositório.
3. Compare um lote com a calculadora oficial. A estimativa soma à tarifa-base 1% do valor declarado acima de R$ 25,63, arredondado em centavos. Essa aproximação reproduziu os preços consultados para 10 e 100 peças em Belo Horizonte na primeira importação. Confira se o adicional continua compatível. As caixas provisórias permanecem abaixo do peso real na cubagem com fator 6000.
4. Rode os testes abaixo e publique apenas o JSON renovado na branch main. Confira a meta tag na página publicada e simule um pedido em cada modalidade.

## Alternativa com API em tempo real

O catálogo pode continuar no GitHub Pages enquanto o serviço de fretes roda em uma hospedagem PHP 8.1+ com HTTPS, cURL e sessões. O serviço solicita apenas a permissão `shipping-calculate`. Não há emissão de etiquetas ou compra de fretes.

## Preparar a hospedagem

1. Em um site PHP dedicado, copie o conteúdo de `frete/public/` para a raiz pública (`public_html/`). Coloque `lellume-private/` ao lado de `public_html/`, fora da área pública. Dê acesso de leitura e escrita apenas à conta que executa o PHP. Verifique se a hospedagem permite acesso a esse diretório.
2. Cadastre o aplicativo no [Melhor Envio](https://melhorenvio.com.br/portal/integracoes/area-dev). Use o endereço HTTPS definitivo do serviço seguido de `/conectar.php` como URL de retorno.
3. Copie `exemplo.json` para `lellume-private/frete.json` no servidor. Preencha `email` com o contato técnico, `client_id` com o número do aplicativo e `redirect_uri` com a URL exata do retorno. Revise o CEP e as embalagens. Em `services`, deixe a lista vazia para usar os serviços configurados na conta ou informe os IDs das modalidades disponíveis na origem.
4. Abra a URL de retorno no navegador da conta que fará as postagens. Cole o Client Secret no campo protegido e autorize apenas a cotação. Os tokens e a chave ficam em `lellume-private/oauth.json`. Nunca publique esse arquivo, a pasta privada ou a chave em variáveis VITE. A renovação ocorre durante as consultas. Se a conta ficar inativa além da validade do refresh token ou o acesso for revogado, mova o arquivo de credenciais para um local privado seguro e autorize novamente.
5. Faça uma consulta de teste antes da ativação. O endpoint aceita POST com JSON e a origem HTTPS do catálogo. Compare com a calculadora do Melhor Envio para o mesmo pacote e CEP. Confirme a disponibilidade de postagem de cada transportadora.
6. No GitHub, configure a variável de repositório `VITE_FRETE_URL` com a URL pública HTTPS que termina em `/frete.php`. Execute o fluxo “Publicar catálogo”. Em uma compilação local, defina a mesma variável antes de `npm run build`. Mantenha o endereço do catálogo na lista de origens permitidas em `frete.php` se mudar o domínio.

## Conferir os lotes

A primeira versão cobre os ímãs personalizados, com frases, de pets e de viagem. As embalagens de `magnetBoxes` são provisórias. Confira dimensões externas e peso embalado antes de confirmar o pedido. O valor declarado é de R$ 8,00 por ímã até 11 unidades e R$ 4,17 para cada peça a partir de 12.

| Unidades | Caixa em cm | Peso estimado | Valor declarado |
| --- | --- | --- | --- |
| 10 | 16 × 12 × 5 | 200 g | R$ 80,00 |
| 20 | 16 × 12 × 5 | 350 g | R$ 83,40 |
| 50 | 20 × 15 × 7 | 830 g | R$ 208,50 |
| 100 | 25 × 18 × 10 | 1.620 g | R$ 417,00 |

Para substituir uma estimativa por um volume medido, adicione a quantidade em `packages.imas` com `length`, `width` e `height` em cm e `weight` em kg. O lote medido tem prioridade. Acima de 100 unidades a pessoa pode pedir ajuda no WhatsApp. O CEP e a modalidade escolhida entram na mensagem, que o comprador pode revisar antes de enviar.

## Testes

Execute `php tests/frete.php` e `node --test tests/*.test.mjs` na raiz do projeto, depois do build. Os testes não compram fretes e não dependem de uma conta. Consulte a [documentação de cotação](https://docs.melhorenvio.com.br/reference/calculo-de-fretes-por-produtos) e a [renovação da autorização](https://docs.melhorenvio.com.br/reference/solicitacao-do-token).

# Integração API PIX (SigiloPay)

Este plano descreve como vamos implementar o fluxo de pagamento real via Pix utilizando a documentação e credenciais fornecidas.

## User Review Required
> [!IMPORTANT]
> A API exige os campos **E-mail** e **Documento (CPF)** do cliente, que atualmente não existem no nosso formulário de endereço. 
> Minha proposta é adicionar esses dois campos na seção "Dados de contato" na tela de "Adicione um endereço". Você está de acordo?
> Além disso, por questões de segurança, a chamada para a API será feita no nosso servidor (`server.js`) para não expor suas chaves secretas no navegador do cliente.

## Proposed Changes

### Frontend - Formulário (checkout.html)
#### [MODIFY] checkout.html
- Adicionar os campos `E-mail` e `CPF` no formulário de endereço.
- Criar a **View 4: Tela do PIX** (`#view-pix`) contendo:
  - Header com a logo do site informando "Pagamento Pix".
  - A imagem do QR Code (Base64) retornado pela API.
  - O código "Pix Copia e Cola".
  - Um botão azul "Copiar Código".

### Frontend - Lógica (checkout.js)
#### [MODIFY] checkout.js
- Coletar os dados completos do cliente (Nome, Email, Telefone, CPF).
- Modificar a função `selectPayment('pix')` para:
  1. Mudar o botão Pix para "Gerando PIX...".
  2. Enviar um `POST` para a nossa API local (`/api/payments/pix`) com os dados do cliente e o preço do produto.
  3. Ao receber a resposta, ocultar a tela "Escolha como pagar" e exibir a "Tela do PIX" preenchida com o QR Code.

### Backend - Rota Segura (server.js)
#### [MODIFY] server.js
- Criar a rota `POST /api/payments/pix`.
- Esta rota irá utilizar a biblioteca nativa `fetch` (ou similar) para enviar uma requisição `POST` para `https://app.sigilopay.com.br/api/v1/gateway/pix/receive`.
- Construir o JSON conforme a documentação, gerando um `identifier` único (ex: `Date.now()`).
- Inserir os cabeçalhos de autenticação:
  - `viacaobrasilbus_w48cv1ih6bwmpiut`
  - `ytzxdi4n3xqgd9uaym97bzajwru6h0zul4or760r0yltm9ntgpwey1drm16xgf9z`
- Retornar o `pix.code` e `pix.base64` para o Frontend.

## Verification Plan
1. Preencher os dados de entrega (agora com CPF e Email).
2. Clicar na opção "Pix" na tela de pagamentos.
3. Verificar no console do servidor se a requisição para a SigiloPay foi montada corretamente.
4. A tela de PIX deve abrir no frontend exibindo o QR Code real da transação.

document.addEventListener('DOMContentLoaded', () => {
    const viewLoading = document.getElementById('view-loading');
    const viewAddress = document.getElementById('view-address');
    const viewPayment = document.getElementById('view-payment');
    const checkoutHeader = document.getElementById('checkout-header');
    const addressForm = document.getElementById('address-form');
    const btnBackPayment = document.getElementById('btn-back-payment');
    const checkoutTotal = document.getElementById('checkout-total');

    // Recuperar os dados salvos pelo script.js
    const checkoutDataStr = localStorage.getItem('checkoutData');
    if (checkoutDataStr) {
        try {
            const checkoutData = JSON.parse(checkoutDataStr);
            if (checkoutData.price) {
                // Formata o preço (ex: R$ 802,99)
                const priceFormatted = parseFloat(checkoutData.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                checkoutTotal.textContent = priceFormatted;
            }
        } catch(e) {
            console.error('Erro ao ler checkoutData', e);
        }
    }

    // Step 1: Mostrar Loading, e depois de 2 segundos mostrar Formulário de Endereço
    setTimeout(() => {
        viewLoading.style.display = 'none';
        checkoutHeader.style.display = 'block';
        viewAddress.style.display = 'block';
    }, 2000);

    // Step 2: Ao submeter formulário de endereço, ir para Pagamento
    addressForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Salvar dados do cliente
        const clientData = {
            name: document.getElementById('chk-nome').value,
            email: document.getElementById('chk-email').value,
            document: document.getElementById('chk-cpf').value,
            phone: document.getElementById('chk-telefone').value
        };
        localStorage.setItem('checkoutClient', JSON.stringify(clientData));

        checkoutHeader.style.display = 'none';
        viewAddress.style.display = 'none';
        viewPayment.style.display = 'block';
        
        window.scrollTo(0, 0);
    });

    // Eventos do botão de voltar da view-pix
    document.getElementById('btn-back-pix').addEventListener('click', () => {
        document.getElementById('view-pix').style.display = 'none';
        viewPayment.style.display = 'block';
    });

    // Copiar PIX
    document.getElementById('btn-copy-pix').addEventListener('click', () => {
        const input = document.getElementById('pix-code-input');
        input.select();
        document.execCommand('copy');
        const btn = document.getElementById('btn-copy-pix');
        btn.textContent = 'Copiado!';
        btn.style.backgroundColor = '#00a650';
        setTimeout(() => {
            btn.textContent = 'Copiar';
            btn.style.backgroundColor = '#3483fa';
        }, 3000);
    });

    // Step 3: Botão de voltar no pagamento
    btnBackPayment.addEventListener('click', () => {
        viewPayment.style.display = 'none';
        checkoutHeader.style.display = 'block';
        viewAddress.style.display = 'block';
    });
});

// Função para quando o usuário seleciona um método de pagamento
async function selectPayment(method) {
    if (method === 'pix') {
        const checkoutDataStr = localStorage.getItem('checkoutData');
        const clientDataStr = localStorage.getItem('checkoutClient');
        
        if (!checkoutDataStr || !clientDataStr) {
            alert('Erro: Dados do produto ou cliente não encontrados.');
            return;
        }

        const checkoutData = JSON.parse(checkoutDataStr);
        const clientData = JSON.parse(clientDataStr);

        // Mudar visual para carregando
        const viewPayment = document.getElementById('view-payment');
        const viewPix = document.getElementById('view-pix');
        
        // Mostrar um loading simples (opcional) mudando o texto do footer
        const totalSection = document.querySelector('.total-section');
        const oldContent = totalSection.innerHTML;
        totalSection.innerHTML = '<span style="font-weight: 500; font-size: 16px;">Gerando PIX... aguarde.</span>';

        try {
            const response = await fetch('/api/payments/pix', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product: checkoutData,
                    client: clientData
                })
            });

            const data = await response.json();

            if (response.ok && data.pix) {
                // Tentar encontrar as propriedades com nomes comuns retornados por gateways
                let qrBase64 = data.pix.base64 || data.pix.qrcode_base64 || data.pix.qrCodeBase64 || data.pix.qr_code_base64 || data.pix.qrCode;
                let qrCode = data.pix.code || data.pix.qrcode || data.pix.emv || data.pix.qr_code;

                // Se o base64 vier sem o prefixo, adiciona para que a tag <img> consiga ler
                if (qrBase64 && !qrBase64.startsWith('data:image')) {
                    qrBase64 = `data:image/png;base64,${qrBase64}`;
                }

                if (qrBase64) document.getElementById('pix-qr-code').src = qrBase64;
                if (qrCode) document.getElementById('pix-code-input').value = qrCode;

                // Trocar as telas
                viewPayment.style.display = 'none';
                viewPix.style.display = 'block';
                window.scrollTo(0, 0);
            } else {
                alert('Erro ao gerar PIX: ' + (data.message || 'Desconhecido'));
            }
        } catch (err) {
            console.error('Erro na requisição PIX:', err);
            alert('Falha na conexão ao gerar PIX.');
        } finally {
            totalSection.innerHTML = oldContent; // Restaurar texto do footer em caso de erro
        }

    } else if (method === 'credit') {
        alert('Abrindo formulário de cartão de crédito...');
    }
}

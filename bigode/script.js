document.addEventListener('DOMContentLoaded', async () => {
    try {
        const pathSlug = window.location.pathname.substring(1); // remove o "/"
        
        const response = await fetch('/api/products');
        const data = await response.json();

        if (data.products && data.products.length > 0) {
            let product;
            
            // Tenta encontrar o produto pelo slug ou pega o último
            if (pathSlug && pathSlug !== 'index.html' && pathSlug !== 'admin.html') {
                product = data.products.find(p => p.slug === pathSlug);
            }
            
            if (!product) {
                product = data.products[data.products.length - 1]; // Fallback para o mais recente
            }

            await loadFullProduct(product.id);
            
            // Os outros produtos viram "relacionados"
            let relatedProducts = data.products.filter(p => p.id !== product.id);
            
            // Embaralhar a lista de forma aleatória para o carrossel de cima
            for (let i = relatedProducts.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [relatedProducts[i], relatedProducts[j]] = [relatedProducts[j], relatedProducts[i]];
            }
            renderRelatedProducts(relatedProducts, 'related-products-top');

            // Embaralhar novamente para o carrossel de baixo (ficar em ordem diferente)
            for (let i = relatedProducts.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [relatedProducts[i], relatedProducts[j]] = [relatedProducts[j], relatedProducts[i]];
            }
            renderRelatedProducts(relatedProducts, 'related-products');
        } else {
            document.getElementById('p-title').textContent = 'Nenhum produto cadastrado.';
        }
    } catch (error) {
        console.error('Erro ao carregar produto:', error);
        document.getElementById('p-title').textContent = 'Erro ao carregar os dados.';
    }
});

function renderProduct(product) {
    document.getElementById('p-title').textContent = product.title;
    
    if (product.condition) {
        document.getElementById('p-condition').textContent = product.condition;
    }

    if (product.rating && document.getElementById('p-rating')) {
        document.getElementById('p-rating').textContent = product.rating;
    }
    
    if (product.reviews && document.getElementById('p-reviews')) {
        document.getElementById('p-reviews').textContent = `(${product.reviews})`;
    }

    if (product.rank_text && document.getElementById('p-rank')) {
        document.getElementById('p-rank').textContent = product.rank_text;
    }

    if (product.image_url) {
        document.getElementById('p-image').src = product.image_url;
    }

    if (product.color) {
        document.getElementById('p-color').textContent = product.color;
    }

    // Formatar preço sem os centavos como na imagem
    document.getElementById('p-price').textContent = `R$ ${Math.floor(product.price)}`;

    if (product.installments) {
        document.getElementById('p-installments').textContent = product.installments;
        document.getElementById('p-installments').style.display = 'block';
    } else {
        document.getElementById('p-installments').style.display = 'none';
    }

    if (product.stock_amount !== undefined && product.stock_amount !== null) {
        const pStock = document.getElementById('p-stock');
        if (pStock) pStock.textContent = `(+${product.stock_amount} disponíveis)`;
    }

    // Vendedor
    if (product.seller_name) {
        if(document.getElementById('s-name')) document.getElementById('s-name').textContent = product.seller_name;
        if(document.getElementById('s-name-top')) document.getElementById('s-name-top').textContent = product.seller_name;
    }
    if (product.seller_sales !== undefined) {
        if(document.getElementById('s-sales')) document.getElementById('s-sales').textContent = product.seller_sales;
        if(document.getElementById('s-sales-big')) document.getElementById('s-sales-big').textContent = '+' + product.seller_sales;
    }

    // Imagens e Carrossel
    let allImages = [];
    if (product.image_url) allImages.push(product.image_url);
    if (product.images && product.images.length > 0) {
        allImages = allImages.concat(product.images.map(img => img.image_url));
    }

    const imgContainer = document.querySelector('.product-image-container');
    if (allImages.length > 0) {
        document.getElementById('p-image').src = allImages[0];
        const counter = document.querySelector('.image-counter');
        counter.textContent = `1 / ${allImages.length}`;

        // Limpar os dots se existirem
        let dotsContainer = document.querySelector('.carousel-dots');
        if (dotsContainer) {
            dotsContainer.innerHTML = '';
        } else {
            dotsContainer = document.createElement('div');
            dotsContainer.className = 'carousel-dots';
            imgContainer.appendChild(dotsContainer);
        }

        allImages.forEach((imgSrc, index) => {
            const dot = document.createElement('div');
            dot.className = `dot ${index === 0 ? 'active' : ''}`;
            dot.addEventListener('click', () => {
                document.getElementById('p-image').src = imgSrc;
                counter.textContent = `${index + 1} / ${allImages.length}`;
                document.querySelectorAll('.dot').forEach(d => d.classList.remove('active'));
                dot.classList.add('active');
            });
            dotsContainer.appendChild(dot);
        });
    }

    // Features
    const featuresList = document.getElementById('p-features');
    if (featuresList) {
        featuresList.innerHTML = '';
        if (product.features && product.features !== '[]') {
            try {
                const feats = JSON.parse(product.features);
                feats.forEach(feat => {
                    const li = document.createElement('li');
                    li.textContent = feat;
                    featuresList.appendChild(li);
                });
            } catch(e) {}
        }
    }

    // Characteristics
    const charsContainer = document.getElementById('p-characteristics');
    if (charsContainer) {
        charsContainer.innerHTML = '';
        if (product.characteristics && product.characteristics !== '[]') {
            try {
                const chars = JSON.parse(product.characteristics);
                chars.forEach(char => {
                    const div = document.createElement('div');
                    div.className = 'characteristic-item';
                    div.innerHTML = `
                        <i class="fa-solid fa-check characteristic-icon" style="font-size: 14px;"></i>
                        <div class="characteristic-text">
                            <p>${char.name}: <strong>${char.value}</strong></p>
                        </div>
                    `;
                    charsContainer.appendChild(div);
                });
            } catch(e) {}
        }
    }

    // Perguntas
    renderQuestions(product.questions || [], product.id);

    // Botão Comprar (Checkout)
    const btnBuy = document.getElementById('btn-buy');
    if (btnBuy) {
        // Remover event listeners antigos clonando o elemento (boa prática para evitar multiplos clicks se renderizar novamente)
        const newBtnBuy = btnBuy.cloneNode(true);
        btnBuy.parentNode.replaceChild(newBtnBuy, btnBuy);
        
        newBtnBuy.addEventListener('click', () => {
            const checkoutData = {
                id: product.id,
                title: product.title,
                price: product.price
            };
            localStorage.setItem('checkoutData', JSON.stringify(checkoutData));
            window.location.href = '/checkout.html';
        });
    }
}

async function loadFullProduct(id) {
    try {
        const response = await fetch(`/api/products/${id}`);
        const data = await response.json();
        if (data.product) {
            renderProduct(data.product);
        }
    } catch (error) {
        console.error('Erro ao buscar detalhes do produto:', error);
    }
}

function renderQuestions(questions, productId) {
    const list = document.getElementById('questions-list');
    list.innerHTML = '';

    if (questions.length === 0) {
        list.innerHTML = '<p style="color: #666; font-size: 14px;">Nenhuma pergunta ainda. Seja o primeiro a perguntar!</p>';
    } else {
        questions.forEach(q => {
            const qDiv = document.createElement('div');
            qDiv.style.marginBottom = '8px';
            qDiv.innerHTML = `
                <p style="font-size: 14px; color: #333; margin-bottom: 4px;"><strong>${q.question}</strong></p>
                <p style="font-size: 13px; color: #666; margin-left: 12px; border-left: 2px solid #ddd; padding-left: 8px;">
                    ${q.answer ? q.answer : '<i>Aguardando resposta do vendedor...</i>'}
                </p>
            `;
            list.appendChild(qDiv);
        });
    }

    const btnSend = document.getElementById('btn-send-question');
    // Remove listeners antigos clonando o botão
    const newBtn = btnSend.cloneNode(true);
    btnSend.parentNode.replaceChild(newBtn, btnSend);

    newBtn.addEventListener('click', async () => {
        const input = document.getElementById('new-question');
        const questionText = input.value.trim();
        if (!questionText) return;

        try {
            const res = await fetch(`/api/products/${productId}/questions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: questionText })
            });

            if (res.ok) {
                input.value = '';
                loadFullProduct(productId); // recarrega as perguntas
            }
        } catch (error) {
            console.error('Erro ao enviar pergunta', error);
        }
    });
}

function renderRelatedProducts(products, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = ''; // Limpa antes de renderizar

    if (products.length === 0) {
        container.innerHTML = '<p style="padding: 16px; color: #999; font-size: 14px;">Nenhum outro produto cadastrado ainda.</p>';
        return;
    }

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'related-card';

        const imgSrc = product.image_url ? product.image_url : 'https://via.placeholder.com/140';
        const price = product.price ? product.price.toFixed(2) : '0.00';
        
        // Simular parcelamento e frete como na imagem original
        const installmentsText = `10x R$ ${(product.price / 10).toFixed(2)} sem juros`;

        card.innerHTML = `
            <img src="${imgSrc}" class="related-img" alt="${product.title}">
            <h3 class="related-title">${product.title}</h3>
            <div class="related-price">R$ ${price}</div>
            <div class="related-installments">${installmentsText}</div>
            <div class="related-shipping">Frete grátis</div>
        `;

        // Navegar para o slug correspondente
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            const destUrl = product.slug ? `/${product.slug}` : '/';
            window.location.href = destUrl;
        });

        container.appendChild(card);
    });
}

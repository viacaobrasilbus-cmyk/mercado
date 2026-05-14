document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('productForm');
    const tableBody = document.querySelector('#productsTable tbody');

    // Carregar produtos ao iniciar
    loadProducts();

    const btnPull = document.getElementById('btn-pull');
    const urlInput = document.getElementById('ml-url');
    const titleInput = document.getElementById('title');
    const slugInput = document.getElementById('slug');
    const featuresText = document.getElementById('features_text');
    const featuresHidden = document.getElementById('features');
    const charText = document.getElementById('char_text');
    const charHidden = document.getElementById('characteristics');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    const formTitle = document.getElementById('form-title');
    const btnSave = document.getElementById('btn-save');

    // Gerar slug automaticamente a partir do título
    titleInput.addEventListener('input', () => {
        const slug = titleInput.value.toLowerCase().trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
        slugInput.value = slug;
    });

    // Formatar os textareas em arrays/JSON para enviar ao backend
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Converte as textareas para JSON
        const fArray = featuresText.value.split('\n').map(l => l.trim()).filter(l => l);
        featuresHidden.value = JSON.stringify(fArray);

        const cArray = charText.value.split('\n').map(l => {
            const parts = l.split(':');
            if (parts.length >= 2) {
                return { name: parts[0].trim(), value: parts.slice(1).join(':').trim() };
            }
            return null;
        }).filter(item => item);
        charHidden.value = JSON.stringify(cArray);

        const formData = new FormData(form);
        const editId = document.getElementById('edit_id').value;
        const method = editId ? 'PUT' : 'POST';
        const url = editId ? `/api/products/${editId}` : '/api/products';
        
        try {
            const response = await fetch(url, {
                method: method,
                body: formData
            });
            
            if (response.ok) {
                alert(editId ? 'Produto atualizado com sucesso!' : 'Produto salvo com sucesso!');
                resetForm();
                loadProducts();
            } else {
                const error = await response.json();
                alert('Erro ao salvar: ' + error.error);
            }
        } catch (error) {
            console.error('Erro na requisição:', error);
            alert('Erro de conexão com o servidor.');
        }
    });

    function resetForm() {
        form.reset();
        document.getElementById('edit_id').value = '';
        formTitle.textContent = 'Adicionar Novo Produto';
        btnSave.textContent = 'Salvar Produto';
        btnCancelEdit.style.display = 'none';
        featuresHidden.value = '';
        charHidden.value = '';
    }

    btnCancelEdit.addEventListener('click', resetForm);

    if (btnPull) {
        btnPull.addEventListener('click', async () => {
            const url = urlInput.value.trim();
            if (!url) {
                alert('Por favor, insira o link do Mercado Livre.');
                return;
            }

            btnPull.textContent = 'Buscando...';
            btnPull.disabled = true;
            btnPull.style.opacity = '0.7';

            try {
                const response = await fetch('/api/scrape', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url })
                });

                const data = await response.json();

                if (response.ok) {
                    if (data.title) {
                        document.getElementById('title').value = data.title;
                        if (data.price) document.getElementById('price').value = data.price;
                        if (data.image_url) {
                            document.getElementById('scraped_image').value = data.image_url;
                            alert('Dados preenchidos com sucesso! Uma imagem principal foi encontrada. Você pode adicionar fotos extras abaixo se desejar.');
                        } else {
                            alert('Dados preenchidos com sucesso!');
                        }
                    } else {
                        alert('Nenhum dado foi encontrado. Verifique o link.');
                    }
                } else {
                    alert('Erro ao extrair: ' + (data.error || 'Desconhecido'));
                }
            } catch (error) {
                console.error('Erro na requisição do scraper:', error);
                alert('Erro de conexão ao tentar extrair dados.');
            } finally {
                btnPull.textContent = 'Puxar Dados';
                btnPull.disabled = false;
                btnPull.style.opacity = '1';
            }
        });
    }

    // A função de submit foi reescrita acima para lidar com POST/PUT.

    // Função para carregar produtos do banco
    async function loadProducts() {
        try {
            const response = await fetch('/api/products');
            const data = await response.json();
            
            tableBody.innerHTML = ''; // Limpar tabela
            
            data.products.forEach(product => {
                const tr = document.createElement('tr');
                
                // Tratar imagem se não houver
                const imgSrc = product.image_url ? product.image_url : 'https://via.placeholder.com/50';
                
                tr.innerHTML = `
                    <td>${product.id}</td>
                    <td><img src="${imgSrc}" class="product-img-thumb" alt="Foto"></td>
                    <td>${product.title}</td>
                    <td>R$ ${product.price.toFixed(2)}</td>
                    <td>${product.stock_amount || 0}</td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button class="btn-edit" onclick="editProduct(${product.id})" style="background-color: #f39c12; color: white; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer;"><i class="fa-solid fa-pen"></i> Editar</button>
                            <button class="btn-delete" onclick="deleteProduct(${product.id})"><i class="fa-solid fa-trash"></i> Excluir</button>
                        </div>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        } catch (error) {
            console.error('Erro ao buscar produtos:', error);
        }
    }

    // Função para excluir produto (disponível no escopo global)
    window.deleteProduct = async function(id) {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            try {
                const response = await fetch(`/api/products/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    loadProducts();
                } else {
                    alert('Erro ao excluir produto.');
                }
            } catch (error) {
                console.error('Erro:', error);
            }
        }
    };

    // Função para editar produto
    window.editProduct = async function(id) {
        try {
            const response = await fetch(`/api/products/${id}`);
            const data = await response.json();
            
            if (data.product) {
                const p = data.product;
                document.getElementById('edit_id').value = p.id;
                document.getElementById('title').value = p.title || '';
                document.getElementById('slug').value = p.slug || '';
                document.getElementById('condition').value = p.condition || '';
                document.getElementById('color').value = p.color || '';
                document.getElementById('price').value = p.price || '';
                document.getElementById('original_price').value = p.original_price || '';
                document.getElementById('installments').value = p.installments || '';
                document.getElementById('stock_amount').value = p.stock_amount || '';
                document.getElementById('rating').value = p.rating || '';
                document.getElementById('seller_name').value = p.seller_name || '';
                document.getElementById('seller_sales').value = p.seller_sales || '';
                
                // Load features
                if (p.features && p.features !== '[]') {
                    try {
                        const feats = JSON.parse(p.features);
                        document.getElementById('features_text').value = feats.join('\n');
                    } catch(e) {}
                } else {
                    document.getElementById('features_text').value = '';
                }

                // Load characteristics
                if (p.characteristics && p.characteristics !== '[]') {
                    try {
                        const chars = JSON.parse(p.characteristics);
                        document.getElementById('char_text').value = chars.map(c => `${c.name}: ${c.value}`).join('\n');
                    } catch(e) {}
                } else {
                    document.getElementById('char_text').value = '';
                }

                // UI Changes
                formTitle.textContent = `Editar Produto: ${p.title}`;
                btnSave.textContent = 'Salvar Alterações';
                btnCancelEdit.style.display = 'inline-block';
                
                // Scroll to form
                document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
            }
        } catch (error) {
            console.error('Erro ao carregar dados para edição:', error);
        }
    };
});

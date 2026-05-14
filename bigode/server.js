require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
const supabase = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Garante que a pasta uploads existe
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Configuração do Multer para upload de imagens
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos (HTML, CSS, JS e imagens de upload)
app.use(express.static(__dirname));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Rotas da API ---

// Listar todos os produtos
app.get('/api/products', async (req, res) => {
    try {
        const { data, error } = await supabase.from('products').select('*').order('id', { ascending: true });
        if (error) throw error;
        res.json({ products: data || [] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Obter um produto específico pelo ID
app.get('/api/products/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const { data: row, error } = await supabase.from('products').select('*').eq('id', id).single();
        if (error || !row) return res.status(404).json({ error: 'Produto não encontrado' });

        const { data: images } = await supabase.from('product_images').select('*').eq('product_id', id);
        const { data: questions } = await supabase.from('product_questions').select('*').eq('product_id', id).order('created_at', { ascending: false });

        row.images = images || [];
        row.questions = questions || [];
        res.json({ product: row });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Obter um produto específico pelo Slug
app.get('/api/products/slug/:slug', async (req, res) => {
    const slug = req.params.slug;
    try {
        const { data: row, error } = await supabase.from('products').select('*').eq('slug', slug).single();
        if (error || !row) return res.status(404).json({ error: 'Produto não encontrado' });

        const { data: images } = await supabase.from('product_images').select('*').eq('product_id', row.id);
        const { data: questions } = await supabase.from('product_questions').select('*').eq('product_id', row.id).order('created_at', { ascending: false });

        row.images = images || [];
        row.questions = questions || [];
        res.json({ product: row });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Criar um novo produto (com upload de imagem)
app.post('/api/products', upload.array('images', 6), async (req, res) => {
    const {
        title, condition, rating, reviews, rank_text, color,
        price, original_price, installments, delivery_text,
        delivery_price, stock_amount, description,
        seller_name, seller_sales, slug, features, characteristics
    } = req.body;
    
    let mainImageUrl = null;
    let extraImages = [];
    if (req.files && req.files.length > 0) {
        mainImageUrl = `/uploads/${req.files[0].filename}`; // A primeira imagem é a principal
        if (req.files.length > 1) {
            for (let i = 1; i < req.files.length; i++) {
                extraImages.push(`/uploads/${req.files[i].filename}`);
            }
        }
    } else if (req.body.scraped_image) {
        mainImageUrl = req.body.scraped_image;
    }

    try {
        const { data: newProduct, error } = await supabase.from('products').insert({
            title, condition, rating: rating ? parseFloat(rating) : null, 
            reviews: reviews ? parseInt(reviews) : null, rank_text, color,
            price: price ? parseFloat(price) : null, 
            original_price: original_price ? parseFloat(original_price) : null, 
            installments, delivery_text, delivery_price, 
            stock_amount: stock_amount ? parseInt(stock_amount) : null, 
            description, image_url: mainImageUrl,
            seller_name: seller_name || 'Vendedor Padrão', 
            seller_sales: seller_sales ? parseInt(seller_sales) : 100,
            slug: slug || null, features: features || '[]', characteristics: characteristics || '[]'
        }).select().single();

        if (error) throw error;
        
        const productId = newProduct.id;
        
        // Salvar imagens extras
        if (extraImages.length > 0) {
            const imageInserts = extraImages.map(img => ({ product_id: productId, image_url: img }));
            const { error: imgError } = await supabase.from('product_images').insert(imageInserts);
            if (imgError) throw imgError;
        }

        res.status(201).json({ id: productId, message: 'Produto criado com sucesso!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Atualizar um produto existente (PUT)
app.put('/api/products/:id', upload.array('images', 6), async (req, res) => {
    const productId = req.params.id;
    const {
        title, condition, rating, reviews, rank_text, color,
        price, original_price, installments, delivery_text,
        delivery_price, stock_amount, description,
        seller_name, seller_sales, slug, features, characteristics
    } = req.body;
    
    // Processamento de imagens
    let mainImageUrl = null;
    let extraImages = [];
    if (req.files && req.files.length > 0) {
        mainImageUrl = `/uploads/${req.files[0].filename}`;
        if (req.files.length > 1) {
            for (let i = 1; i < req.files.length; i++) {
                extraImages.push(`/uploads/${req.files[i].filename}`);
            }
        }
    } else if (req.body.scraped_image) {
        mainImageUrl = req.body.scraped_image;
    }

    try {
        const updateData = {
            title, condition, rating: rating ? parseFloat(rating) : null, 
            reviews: reviews ? parseInt(reviews) : null, rank_text, color,
            price: price ? parseFloat(price) : null, 
            original_price: original_price ? parseFloat(original_price) : null, 
            installments, delivery_text, delivery_price, 
            stock_amount: stock_amount ? parseInt(stock_amount) : null, 
            description, seller_name: seller_name || 'Vendedor Padrão', 
            seller_sales: seller_sales ? parseInt(seller_sales) : 100,
            slug: slug || null, features: features || '[]', characteristics: characteristics || '[]'
        };

        if (mainImageUrl) {
            updateData.image_url = mainImageUrl;
        }

        const { error } = await supabase.from('products').update(updateData).eq('id', productId);
        if (error) throw error;

        // Se houverem novas imagens extras, apagamos as antigas e inserimos as novas
        if (extraImages.length > 0) {
            await supabase.from('product_images').delete().eq('product_id', productId);
            const imageInserts = extraImages.map(img => ({ product_id: productId, image_url: img }));
            await supabase.from('product_images').insert(imageInserts);
        }

        res.json({ message: 'Produto atualizado com sucesso!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Adicionar pergunta a um produto
app.post('/api/products/:id/questions', async (req, res) => {
    const productId = req.params.id;
    const { user_name, question } = req.body;

    if (!question) {
        return res.status(400).json({ error: 'A pergunta é obrigatória' });
    }

    try {
        const { data, error } = await supabase.from('product_questions').insert({
            product_id: productId,
            user_name: user_name || 'Usuário Anônimo',
            question
        }).select().single();

        if (error) throw error;
        res.status(201).json({ id: data.id, message: 'Pergunta enviada com sucesso!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const axios = require('axios');
const cheerio = require('cheerio');

// Extrator do Mercado Livre
app.post('/api/scrape', async (req, res) => {
    const { url } = req.body;
    if (!url || !url.includes('mercadolivre.com.br')) {
        return res.status(400).json({ error: 'Forneça uma URL válida do Mercado Livre' });
    }

    try {
        const { data: html } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            }
        });

        const $ = cheerio.load(html);
        
        let title = $('h1.ui-pdp-title').text().trim() || $('h1').first().text().trim();
        
        let priceText = $('.ui-pdp-price__second-line .andes-money-amount__fraction').first().text().trim() || $('.andes-money-amount__fraction').first().text().trim();
        let price = parseFloat(priceText.replace(/\./g, '').replace(',', '.'));
        
        if (!priceText || isNaN(price)) {
             const metaPrice = $('meta[itemprop="price"]').attr('content');
             if (metaPrice) price = parseFloat(metaPrice);
        }
        
        let image_url = $('meta[property="og:image"]').attr('content') || $('.ui-pdp-gallery__figure__image').attr('src');

        if (!title) {
             return res.status(400).json({ error: 'O Mercado Livre bloqueou a leitura (Anti-Bot). Por favor, preencha manualmente.' });
        }

        res.json({
            title,
            price: isNaN(price) ? 0 : price,
            image_url: image_url || '',
            message: 'Dados extraídos com sucesso'
        });
        
    } catch (error) {
        console.error('Erro no Scraper:', error.message);
        res.status(500).json({ error: 'Não foi possível extrair os dados. O site pode ter bloqueado o acesso.' });
    }
});
// Pagamento PIX via SigiloPay
app.post('/api/payments/pix', async (req, res) => {
    const { product, client } = req.body;
    
    if (!product || !client) {
        return res.status(400).json({ message: 'Dados incompletos' });
    }

    try {
        // Garantir formato do telefone: (XX) 9XXXX-XXXX
        let phone = client.phone || "11999999999";
        phone = phone.replace(/\D/g, '');
        if (phone.length === 11) {
            phone = `(${phone.substring(0,2)}) ${phone.substring(2,7)}-${phone.substring(7,11)}`;
        } else if (phone.length === 10) {
            phone = `(${phone.substring(0,2)}) ${phone.substring(2,6)}-${phone.substring(6,10)}`;
        }

        // Garantir formato do CPF: XXX.XXX.XXX-XX
        let doc = client.document || "00000000000";
        doc = doc.replace(/\D/g, '');
        if (doc.length === 11) {
            doc = `${doc.substring(0,3)}.${doc.substring(3,6)}.${doc.substring(6,9)}-${doc.substring(9,11)}`;
        }

        const payload = {
            identifier: `pix_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            amount: parseFloat(product.price),
            client: {
                name: client.name || "Cliente Não Informado",
                email: client.email || "cliente@email.com",
                phone: phone,
                document: doc
            },
            products: [
                {
                    id: "1", // Hardcoded para evitar GATEWAY_INVALID_ARGUMENT na SigiloPay
                    name: product.title || "Produto",
                    quantity: 1,
                    price: parseFloat(product.price)
                }
            ],
            metadata: {
                provider: "Bigode Store",
                orderId: `order_${Date.now()}`
            }
        };

        const response = await axios.post('https://app.sigilopay.com.br/api/v1/gateway/pix/receive', payload, {
            headers: {
                'Content-Type': 'application/json',
                'x-public-key': 'viacaobrasilbus_rvdl5eq6l2lpabla',
                'x-secret-key': 'uyl6a0u3e2htfs3vd2ppxpmiuax7qfs11gu2eehbla77b2ibffqpug7pj6isol7f'
            }
        });

        if (response.data && response.data.pix) {
            res.status(201).json({ pix: response.data.pix });
        } else {
            res.status(400).json({ message: 'Erro ao gerar PIX', details: response.data });
        }
    } catch (error) {
        console.error('Erro SigiloPay:', error.response ? error.response.data : error.message);
        
        let msg = 'Erro interno ao comunicar com o gateway de pagamento';
        if (error.response && error.response.data) {
            if (error.response.data.errorCode === 'GATEWAY_INVALID_DATA') {
                msg = 'Dados inválidos! Verifique se o CPF e o Telefone estão corretos.';
            } else if (error.response.data.errorCode === 'GATEWAY_NO_CREDENTIALS') {
                msg = 'Credenciais inválidas na SigiloPay. Verifique suas chaves de API.';
            }
        }

        res.status(400).json({ 
            message: msg, 
            details: error.response ? error.response.data : error.message 
        });
    }
});

// Deletar produto
app.delete('/api/products/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
        res.json({ message: 'Produto removido com sucesso' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Fallback para servir o index.html em URLs dinâmicas (como /telefone)
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.includes('.')) {
        res.sendFile(path.join(__dirname, 'index.html'));
    } else {
        res.status(404).send('Not Found');
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log(`Painel Admin em http://localhost:${PORT}/admin.html`);
});

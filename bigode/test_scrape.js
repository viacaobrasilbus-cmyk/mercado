const axios = require('axios');
const cheerio = require('cheerio');

async function testScrape() {
    const url = 'https://produto.mercadolivre.com.br/MLB-3619553765-apple-iphone-13-128-gb-meia-noite-_JM'; // Example iPhone URL
    try {
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            }
        });
        
        const $ = cheerio.load(data);
        
        const title = $('h1.ui-pdp-title').text().trim() || $('h1').first().text().trim();
        
        // Try to get price
        let priceText = $('.ui-pdp-price__second-line .andes-money-amount__fraction').first().text().trim() || $('.andes-money-amount__fraction').first().text().trim();
        let price = parseFloat(priceText.replace(/\./g, '').replace(',', '.'));
        
        // If the above doesn't work, let's look for meta tags
        if (!priceText || isNaN(price)) {
             const metaPrice = $('meta[itemprop="price"]').attr('content');
             if (metaPrice) price = parseFloat(metaPrice);
        }
        
        const imageUrl = $('meta[property="og:image"]').attr('content') || $('.ui-pdp-gallery__figure__image').attr('src');
        
        console.log({ title, price, imageUrl });
    } catch (err) {
        console.error('Error:', err.message);
    }
}

testScrape();

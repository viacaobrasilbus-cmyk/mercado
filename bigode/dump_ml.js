const axios = require('axios');
const fs = require('fs');

async function testScrape() {
    const url = 'https://produto.mercadolivre.com.br/MLB-3619553765-apple-iphone-13-128-gb-meia-noite-_JM';
    try {
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            }
        });
        fs.writeFileSync('ml_dump.html', data);
        console.log('Saved HTML');
    } catch (err) {
        console.error('Error:', err.message);
    }
}

testScrape();

const axios = require('axios');
const cheerio = require('cheerio');

async function test() {
    try {
        const url = 'https://produto.mercadolivre.com.br/MLB-3619553765-apple-iphone-13-128-gb-meia-noite-_JM';
        
        // Emulate a standard browser completely
        const headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
            'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            'Cache-Control': 'max-age=0',
            'Connection': 'keep-alive',
            'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
            'Sec-Ch-Ua-Mobile': '?0',
            'Sec-Ch-Ua-Platform': '"Windows"',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'none',
            'Sec-Fetch-User': '?1',
            'Upgrade-Insecure-Requests': '1'
        };

        const { data } = await axios.get(url, { headers });
        const $ = cheerio.load(data);
        const title = $('h1.ui-pdp-title').text().trim();
        console.log("Title found:", title);
        if(!title) {
            console.log("Failed. Title is empty. Bot detected.");
        }
    } catch(e) {
        console.log(e.message);
    }
}
test();

const axios = require('axios');
const cheerio = require('cheerio');

async function test() {
    try {
        const url = 'https://produto.mercadolivre.com.br/MLB-3619553765-apple-iphone-13-128-gb-meia-noite-_JM';
        const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
        const { data } = await axios.get(proxyUrl);
        const html = data.contents;
        
        const $ = cheerio.load(html);
        const title = $('h1.ui-pdp-title').text().trim() || $('h1').first().text().trim();
        console.log("Title found:", title);
        if(!title) {
            console.log("Failed. Title is empty.");
        }
    } catch(e) {
        console.log(e.message);
    }
}
test();

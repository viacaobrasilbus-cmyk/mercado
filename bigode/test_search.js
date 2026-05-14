const axios = require('axios');
async function test() {
    try {
        const { data } = await axios.get('https://api.mercadolibre.com/sites/MLB/search?q=MLB3619553765');
        console.log("Results:", data.results.length);
        if(data.results.length > 0) {
            console.log(data.results[0].title);
            console.log(data.results[0].price);
            console.log(data.results[0].thumbnail);
        }
    } catch(e) {
        console.log(e.response ? e.response.data : e.message);
    }
}
test();

const axios = require('axios');
async function test() {
    try {
        const { data } = await axios.get('https://api.mercadolibre.com/items/MLB3619553765');
        console.log(data);
    } catch(e) {
        console.log(e.response ? e.response.data : e.message);
    }
}
test();

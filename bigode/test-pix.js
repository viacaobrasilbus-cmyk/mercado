const axios = require('axios');

async function testPix() {
    try {
        const response = await axios.post('http://localhost:3000/api/payments/pix', {
            product: { price: 10, title: "Test", id: 1 },
            client: { name: "João da Silva", email: "joao@gmail.com", document: "12345678909", phone: "(11) 98765-4321" } // 123.456.789-09 is valid mathematically
        });
        console.log(response.data);
    } catch (e) {
        console.error("ERRO:", e.response ? e.response.data : e.message);
    }
}
testPix();

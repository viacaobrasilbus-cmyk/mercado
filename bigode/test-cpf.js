const axios = require('axios');

async function testCPF() {
    const payload = {
        product: { price: 10, title: "Test", id: 1 },
        client: { name: "Test", email: "test@test.com", document: "00592422305", phone: "11999999999" }
    };

    try {
        const res = await axios.post('http://localhost:3000/api/payments/pix', payload);
        console.log("SUCESSO:", res.data);
    } catch (e) {
        console.log("FALHA ESPERADA:", e.response ? e.response.data : e.message);
    }
}
testCPF();

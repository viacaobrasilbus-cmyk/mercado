const axios = require('axios');

async function testBruteForce() {
    const payload = {
        identifier: `pix_${Date.now()}`,
        amount: 10,
        client: {
            name: "João da Silva", email: "joao@gmail.com", document: "00592422305", phone: "(11) 99999-9999"
        },
        products: [ { id: "1", name: "Produto 1", quantity: 1, price: 10 } ],
        metadata: { provider: "Checkout", orderId: "1234" }
    };

    const pub = "viacaobrasilbus_w48cv1ih6bwmpiut";
    const sec = "ytzxdi4n3xqgd9uaym97bzajwru6h0zul4or760r0yltm9ntgpwey1drm16xgf9z";

    const possibleHeaderNames = [
        { [pub]: pub, [sec]: sec },
        { [pub]: sec },
        { "viacaobrasilbus_w48cv1ih6bwmpiut": "Sua chave pública", "ytzxdi4n3xqgd9uaym97bzajwru6h0zul4or760r0yltm9ntgpwey1drm16xgf9z": "Sua chave secreta" },
        { "public_key": pub, "secret_key": sec },
        { "api_key": pub, "api_secret": sec },
        { "token": pub, "secret": sec },
        { "clientid": pub, "clientsecret": sec },
        { "app_key": pub, "app_secret": sec },
        { "app-key": pub, "app-secret": sec }
    ];

    for (let i = 0; i < possibleHeaderNames.length; i++) {
        console.log(`\nTestando variação ${i + 1}...`, Object.keys(possibleHeaderNames[i]));
        try {
            const res = await axios.post('https://app.sigilopay.com.br/api/v1/gateway/pix/receive', payload, {
                headers: { 'Content-Type': 'application/json', ...possibleHeaderNames[i] }
            });
            console.log("SUCESSO:", res.data);
            return;
        } catch (e) {
            console.log("FALHA:", e.response ? e.response.data : e.message);
        }
    }
}
testBruteForce();

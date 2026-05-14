const axios = require('axios');

async function testSigiloMore() {
    const payload = {
        identifier: `pix_${Date.now()}`,
        amount: 10,
        client: {
            name: "João da Silva", email: "joao@gmail.com", document: "12345678909", phone: "(11) 99999-9999"
        },
        products: [ { id: "1", name: "Produto 1", quantity: 1, price: 10 } ],
        metadata: { provider: "Checkout", orderId: "1234" }
    };

    const variations = [
        { "api-key": "viacaobrasilbus_w48cv1ih6bwmpiut", "api-secret": "ytzxdi4n3xqgd9uaym97bzajwru6h0zul4or760r0yltm9ntgpwey1drm16xgf9z" },
        { "ApiKey": "viacaobrasilbus_w48cv1ih6bwmpiut", "ApiSecret": "ytzxdi4n3xqgd9uaym97bzajwru6h0zul4or760r0yltm9ntgpwey1drm16xgf9z" },
        { "Authorization": "Bearer viacaobrasilbus_w48cv1ih6bwmpiut" },
        { "Authorization": "viacaobrasilbus_w48cv1ih6bwmpiut" },
        { "x-api-key": "viacaobrasilbus_w48cv1ih6bwmpiut" },
        { "key": "viacaobrasilbus_w48cv1ih6bwmpiut", "secret": "ytzxdi4n3xqgd9uaym97bzajwru6h0zul4or760r0yltm9ntgpwey1drm16xgf9z" },
        { "publickey": "viacaobrasilbus_w48cv1ih6bwmpiut", "secretkey": "ytzxdi4n3xqgd9uaym97bzajwru6h0zul4or760r0yltm9ntgpwey1drm16xgf9z" },
        { "Public-Key": "viacaobrasilbus_w48cv1ih6bwmpiut", "Secret-Key": "ytzxdi4n3xqgd9uaym97bzajwru6h0zul4or760r0yltm9ntgpwey1drm16xgf9z" }
    ];

    for (let i = 0; i < variations.length; i++) {
        console.log(`\nTestando variação ${i + 1}...`, Object.keys(variations[i]));
        try {
            const res = await axios.post('https://app.sigilopay.com.br/api/v1/gateway/pix/receive', payload, {
                headers: { 'Content-Type': 'application/json', ...variations[i] }
            });
            console.log("SUCESSO:", res.data);
            return;
        } catch (e) {
            console.log("FALHA:", e.response ? e.response.data : e.message);
        }
    }
}
testSigiloMore();

const https = require('https');

const urls = [
    'https://http2.mlstatic.com/storage/logos-api-admin/a5f047d0-9be0-11ec-aad4-c3381f368aaf-m.svg',
    'https://http2.mlstatic.com/storage/logos-api-admin/09bcead0-706a-11eb-9f22-f12b2e811c03-m.svg',
    'https://http2.mlstatic.com/storage/logos-api-admin/a0606da0-f3be-11eb-91b4-ad0f6c2dc479-m.svg',
    'https://http2.mlstatic.com/storage/logos-api-admin/aa2b8f70-5c85-11ec-ae75-df2bef173be2-m.svg',
    'https://http2.mlstatic.com/storage/logos-api-admin/cb0af1c0-f3be-11eb-8e0d-6f4af49bf82e-m.svg',
    'https://http2.mlstatic.com/storage/logos-api-admin/a78b54f0-f3be-11eb-8ad1-eb97ebdd703f-m.svg',
    'https://http2.mlstatic.com/storage/logos-api-admin/b3afb890-a541-11eb-b3bb-6b19da4cbb11-m.svg'
];

urls.forEach(url => {
    https.get(url, (res) => {
        console.log(`URL: ${url} - Status: ${res.statusCode}`);
    }).on('error', (e) => {
        console.error(`URL: ${url} - Error: ${e.message}`);
    });
});

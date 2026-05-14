const supabase = require('./database');

async function testConnection() {
    console.log("Testing connection...");
    try {
        const { data, error } = await supabase.from('products').select('*').limit(1);
        if (error) {
            console.error("Connection Error:", error.message);
        } else {
            console.log("Connection Success! Data:", data);
        }
    } catch (e) {
        console.error("Crash:", e.message);
    }
}
testConnection();

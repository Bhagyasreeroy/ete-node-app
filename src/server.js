const { createApp } = require('./app');
const { memoryStore, mongoStore } = require('./store');

const PORT = process.env.PORT || 3000;

async function main() {
  const store = process.env.MONGO_URL ? await mongoStore(process.env.MONGO_URL) : memoryStore();
  createApp(store).listen(PORT, () => console.log(`cats-vs-dogs listening on :${PORT} (store: ${storeName()})`));
}
function storeName() { return process.env.MONGO_URL ? 'mongodb' : 'memory'; }

main().catch((err) => { console.error(err); process.exit(1); });

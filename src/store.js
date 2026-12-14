// Vote storage: MongoDB when MONGO_URL is set, otherwise in memory (used by tests).
const { MongoClient } = require('mongodb');

function memoryStore() {
  const counts = { cat: 0, dog: 0 };
  return {
    async vote(animal) { counts[animal] += 1; },
    async results() { return { ...counts }; },
    async ping() { return 'memory'; },
  };
}

async function mongoStore(url) {
  const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const votes = client.db('catsdogs').collection('votes');
  return {
    async vote(animal) { await votes.insertOne({ animal, at: new Date() }); },
    async results() {
      const rows = await votes.aggregate([{ $group: { _id: '$animal', n: { $sum: 1 } } }]).toArray();
      const out = { cat: 0, dog: 0 };
      rows.forEach((r) => { out[r._id] = r.n; });
      return out;
    },
    async ping() { await client.db('admin').command({ ping: 1 }); return 'mongodb'; },
  };
}

module.exports = { memoryStore, mongoStore };

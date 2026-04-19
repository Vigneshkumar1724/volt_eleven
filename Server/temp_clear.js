require('dotenv').config();
const m = require('mongoose');
m.connect(process.env.MONGODB_URI).then(async () => {
    await m.connection.db.collection('matches').updateOne(
        { apiMatchId: 'b481f31f-5ad7-4218-8a6e-16fc34d38048' },
        { $set: { players: [] } }
    );
    console.log('Cleared players array for GT vs KKR');
    process.exit();
});

const express = require('express')
const app = express()

//timedate  formatting
const moment = require("moment");

// listening port
const port = 3000
    //set view engine as ejs
app.set('view engine', 'ejs');

// Get MongoClient
var MongoClient = require('mongodb').MongoClient;

// db url, collection name and db name
const dburl = 'mongodb://192.168.1.159:27017';
const dbname = 'deauth_attacks';
const collname = 'attacks';

app.get('/', (req, res) => {
    res.render('index')
})

// Read stored events; handle database errors without leaving the request open.
app.get('/dashboard', async (req, res, next) => {
    const client = new MongoClient(dburl);
    try {
        await client.connect();
        const attacks = await client.db(dbname).collection(collname)
            .find().sort({ timestamp: -1 }).toArray();

        res.locals.moment = moment;
        res.render('dashboard', { attacks });
    } catch (error) {
        next(error);
    } finally {
        try {
            await client.close();
        } catch (error) {
            console.error('Could not close MongoDB connection:', error.message);
        }
    }
});

if (require.main === module) {
    app.listen(port, () => {
        console.log(`App listening on port:${port}`);
    });
}
module.exports = app;

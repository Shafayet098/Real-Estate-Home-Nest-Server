const express = require('express');
const { MongoClient, ServerApiVersion } = require('mongodb');
const app = express();
const cors = require('cors');
const port = process.env.PORT || 3000;

//middleWare
app.use(cors())
app.use(express.json())

//user:realEstate
//pass:nU2EVN2n3qrV3v3e
const uri = "mongodb+srv://realEstate:nU2EVN2n3qrV3v3e@cluster0.4qasang.mongodb.net/?appName=Cluster0";

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();
        const database = client.db("realestatedb");
        const realEstateCollection = database.collection("properties");

        app.post('/addproperties', async (req, res) => {
            const data = req.body;
            console.log(data)
            const result = await realEstateCollection.insertOne(data);
            res.send(result)
        })
        app.get('/properties', async (req, res) => {
            const result = await realEstateCollection
                .find()
                .sort({ postedTime: -1 })
                .toArray();
            // const cursor = realEstateCollection.find();
            // const result = await cursor.toArray()
            res.send(result)
        })
        app.get('/properties/:email', async (req, res) => {
            const email = req.params.email;
            console.log(email)
            const query = { userEmail: email }
            const cursor = realEstateCollection.find(query)
            const result = await cursor.toArray()
            res.send(result)
        })


        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);

app.get('/', (req, res) => {
    res.send('user server is running')
})

app.listen(port, () => {
    console.log(`user server is running on port ${port}`)
})
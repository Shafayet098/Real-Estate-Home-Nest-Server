const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const cors = require('cors');
const port = process.env.PORT || 3000;

//middleWare
app.use(cors())
app.use(express.json())

//user:
//pass:
const uri = "mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.4qasang.mongodb.net/?appName=Cluster0";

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
        const reviewsCollection = database.collection("reviews");

        app.post('/addproperties', async (req, res) => {
            const data = req.body;
            const result = await realEstateCollection.insertOne(data);
            res.send(result)
        })
        app.get('/properties', async (req, res) => {
            const result = await realEstateCollection
                .find()
                .sort({ postedTime: -1 })
                .toArray();
            res.send(result)
        })
        app.get('/properties/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await realEstateCollection.findOne(query)
            res.send(result)
        })

        app.get('/properties/admin/:email', async (req, res) => {
            const email = req.params.email;
            // console.log(email)
            const query = { userEmail: email }
            const cursor = realEstateCollection.find(query)
            const result = await cursor.toArray()
            res.send(result)
        })

        app.put('/properties/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) }
            const options = { upsert: true };
            const property = req.body;
            const updateDoc = {
                $set: property
            }
            const result = await realEstateCollection.updateOne(filter, updateDoc, options)
            res.send(result)
        })

        app.delete('/properties/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await realEstateCollection.deleteOne(query)
            res.send(result)
        })

        //Reviews Section
        app.post('/reviews', async (req, res) => {
            const data = req.body;
            // console.log(data)
            const result = await reviewsCollection.insertOne(data);
            res.send(result)
        })
        app.get('/reviews', async (req, res) => {
            const result = await reviewsCollection.find().toArray();
            res.send(result)
        })


        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");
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
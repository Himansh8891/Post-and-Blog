const dotenv = require("dotenv")
dotenv.config()
const { MongoClient } = require("mongodb")
const password = encodeURIComponent("*Himanshu@1234*");
let uri = `mongodb+srv://dbUser1:Himanshu1234@cluster1.65qo6fd.mongodb.net/complex-app?retryWrites=true&w=majority&appName=Cluster1`
const client = new MongoClient(uri)

async function start() {
  await client.connect()
  module.exports = client
  const app = require("./app")
  app.listen(process.env.PORT)
}

start();

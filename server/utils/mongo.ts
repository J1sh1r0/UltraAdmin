import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017'
const dbName = 'ultralink' // Cambia este nombre por el de tu base real

let cachedClient: MongoClient | null = null

export async function connectToDatabase() {
  if (cachedClient) {
    return { db: cachedClient.db(dbName) }
  }

  const client = new MongoClient(uri)
  await client.connect()
  cachedClient = client

  return { db: client.db(dbName) }
}

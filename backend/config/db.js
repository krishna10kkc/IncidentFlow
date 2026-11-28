import mongoose from 'mongoose';

let mongoMemoryServer = null;

/**
 * Normalizes MongoDB URI:
 * - Trims whitespace
 * - Strips accidental '<' and '>' angle brackets from Atlas placeholders
 * - Appends default database name if string ends with trailing slash
 */
export const normalizeMongoUri = (uri) => {
  if (!uri) return '';
  let cleaned = uri.trim();
  if (cleaned.includes('<') || cleaned.includes('>')) {
    cleaned = cleaned.replace(/<([^>]+)>/g, '$1');
  }
  if (cleaned.startsWith('mongodb+srv://')) {
    const [baseUrl, queryString] = cleaned.split('?');
    const match = baseUrl.match(/^mongodb\+srv:\/\/[^/]+(\/.*)?$/);
    const path = match && match[1] ? match[1].replace(/^\//, '').trim() : '';
    const query = queryString ? `?${queryString}` : '?retryWrites=true&w=majority';

    if (!path) {
      cleaned = `${baseUrl.replace(/\/+$/, '')}/incidentflow${query}`;
    } else {
      cleaned = `${baseUrl.replace(/\/+$/, '')}${query}`;
    }
  }
  return cleaned;
};

export const connectDB = async () => {
  try {
    const rawUri = process.env.MONGODB_URI;
    const mongoUri = normalizeMongoUri(rawUri);

    mongoose.set('strictQuery', false);

    // 1. Cloud / Remote connection (e.g., MongoDB Atlas)
    if (mongoUri && (mongoUri.startsWith('mongodb+srv://') || (!mongoUri.includes('127.0.0.1') && !mongoUri.includes('localhost')))) {
      try {
        const maskedUri = mongoUri.replace(/:([^:@]+)@/, ':****@');
        console.log(`[Database] Connecting to MongoDB Atlas: ${maskedUri}`);

        const conn = await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: process.env.NODE_ENV === 'test' ? 3000 : 15000,
        });

        console.log(`[Database] MongoDB Atlas Connected successfully: ${conn.connection.host}`);
        return conn;
      } catch (atlasErr) {
        if (process.env.NODE_ENV === 'production') {
          throw atlasErr;
        }
        console.warn(`[Database] Remote Atlas connection failed (${atlasErr.message}). Falling back to local/in-memory DB for non-production environment...`);
      }
    }

    // 2. Local MongoDB connection attempt
    try {
      const localUri = mongoUri || 'mongodb://127.0.0.1:27017/incidentflow';
      const conn = await mongoose.connect(localUri, {
        serverSelectionTimeoutMS: 2000,
      });
      console.log(`[Database] Local MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (localErr) {
      // 3. Fallback to in-memory MongoDB for offline testing / sandbox
      console.warn(`[Database] Local MongoDB unreachable (${localErr.message}). Starting MongoMemoryServer...`);
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoMemoryServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoMemoryServer.getUri();
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`[Database] In-Memory MongoDB Connected at: ${inMemoryUri}`);
      return conn;
    }
  } catch (error) {
    console.error(`[Database Error] Failed to connect to MongoDB: ${error.message}`);
    throw error;
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
  } catch (error) {
    console.error(`[Database Disconnect Error] ${error.message}`);
  }
};

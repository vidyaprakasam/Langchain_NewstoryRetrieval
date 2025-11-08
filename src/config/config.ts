import { config } from 'dotenv';

config();

export const CONFIG = {
  mongodb: {
    uri: process.env.MONGODB_URI || '',
    dbName: process.env.DB_NAME || 'rag_userstories',
    collectionName: process.env.COLLECTION_NAME || 'stories',
    vectorIndexName: process.env.USER_STORIES_VECTOR_INDEX_NAME || 'stories_vector_index',
    bm25IndexName: process.env.USER_STORIES_BM25_INDEX_NAME || 'BM25_Stories_index',
  },
  api: {
    mistralApiKey: process.env.MISTRAL_API_KEY || '',
    groqApiKey: process.env.GROQ_API_KEY || '',
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
  },
  models: {
    embeddingModel: 'mistral-embed',
    llmModel: 'llama-3.3-70b-versatile', // Groq-hosted model
  },
};

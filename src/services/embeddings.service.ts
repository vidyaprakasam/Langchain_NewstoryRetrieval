import { MistralAIEmbeddings } from '@langchain/mistralai';
import { CONFIG } from '../config/config';

export class EmbeddingService {
  private embeddings: MistralAIEmbeddings;

  constructor() {
    this.embeddings = new MistralAIEmbeddings({
      apiKey: CONFIG.api.mistralApiKey,
      model: CONFIG.models.embeddingModel,
    });
  }

  async embedQuery(text: string): Promise<number[]> {
    return await this.embeddings.embedQuery(text);
  }

  async embedDocuments(texts: string[]): Promise<number[][]> {
    return await this.embeddings.embedDocuments(texts);
  }
}

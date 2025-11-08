import { MongoClient, Collection, Document } from 'mongodb';
import { CONFIG } from '../config/config';
import { UserStory, SearchResult } from '../types';
import { EmbeddingService } from './embeddings.service';

export class MongoDBService {
  private client: MongoClient;
  private collection!: Collection<Document>;
  private embeddingService: EmbeddingService;

  constructor() {
    this.client = new MongoClient(CONFIG.mongodb.uri);
    this.embeddingService = new EmbeddingService();
  }

  async connect(): Promise<void> {
    await this.client.connect();
    const db = this.client.db(CONFIG.mongodb.dbName);
    this.collection = db.collection(CONFIG.mongodb.collectionName);
    console.log('Connected to MongoDB Atlas');
  }

  async disconnect(): Promise<void> {
    await this.client.close();
  }

  /**
   * Perform vector search using MongoDB Atlas Vector Search
   */
  async vectorSearch(queryEmbedding: number[], topK: number): Promise<SearchResult[]> {
    const pipeline = [
      {
        $vectorSearch: {
          index: CONFIG.mongodb.vectorIndexName,
          path: 'embedding',
          queryVector: queryEmbedding,
          numCandidates: topK * 10,
          limit: topK,
        },
      },
      {
        $project: {
          _id: 0,
          score: { $meta: 'vectorSearchScore' },
          // Include all possible field variations
          id: 1,
          story_id: 1,
          storyId: 1,
          ID: 1,
          title: 1,
          Title: 1,
          description: 1,
          Description: 1,
          summary: 1,
          Summary: 1,
          priority: 1,
          Priority: 1,
          preconditions: 1,
          Preconditions: 1,
          acceptanceCriteria: 1,
          acceptance_criteria: 1,
          AcceptanceCriteria: 1,
          text: 1,
          content: 1,
        },
      },
    ];

    const results = await this.collection.aggregate(pipeline).toArray();

    // Debug: Log the first result to see actual field names
    if (results.length > 0) {
      console.log('Vector search - Sample document fields:', Object.keys(results[0]));
      console.log('Vector search - Sample document:', JSON.stringify(results[0], null, 2));
    }

    return results.map((doc) => ({
      story: {
        id: doc.id || doc.story_id || doc.storyId || doc.ID,
        title: doc.title || doc.Title || doc.summary || doc.Summary,  // Use summary as fallback for title
        description: doc.description || doc.Description,
        summary: doc.summary || doc.Summary,
        priority: doc.priority || doc.Priority,
        preconditions: doc.preconditions || doc.Preconditions,
        acceptanceCriteria: doc.acceptanceCriteria || doc.acceptance_criteria || doc.AcceptanceCriteria,
      } as UserStory,
      score: doc.score || 0,
      vectorScore: doc.score || 0,
    }));
  }

  /**
   * Perform BM25 text search using MongoDB Atlas Search
   */
  async bm25Search(query: string, topK: number): Promise<SearchResult[]> {
    const pipeline = [
      {
        $search: {
          index: CONFIG.mongodb.bm25IndexName,
          text: {
            query: query,
            path: ['title', 'Title', 'description', 'Description', 'summary', 'Summary', 'text', 'content'],
          },
        },
      },
      {
        $limit: topK,
      },
      {
        $project: {
          _id: 0,
          score: { $meta: 'searchScore' },
          // Include all possible field variations
          id: 1,
          story_id: 1,
          storyId: 1,
          ID: 1,
          title: 1,
          Title: 1,
          description: 1,
          Description: 1,
          summary: 1,
          Summary: 1,
          priority: 1,
          Priority: 1,
          preconditions: 1,
          Preconditions: 1,
          acceptanceCriteria: 1,
          acceptance_criteria: 1,
          AcceptanceCriteria: 1,
          text: 1,
          content: 1,
        },
      },
    ];

    const results = await this.collection.aggregate(pipeline).toArray();

    return results.map((doc) => ({
      story: {
        id: doc.id || doc.story_id || doc.storyId || doc.ID,
        title: doc.title || doc.Title || doc.summary || doc.Summary,  // Use summary as fallback for title
        description: doc.description || doc.Description,
        summary: doc.summary || doc.Summary,
        priority: doc.priority || doc.Priority,
        preconditions: doc.preconditions || doc.Preconditions,
        acceptanceCriteria: doc.acceptanceCriteria || doc.acceptance_criteria || doc.AcceptanceCriteria,
      } as UserStory,
      score: doc.score || 0,
      bm25Score: doc.score || 0,
    }));
  }

  /**
   * Hybrid search combining vector and BM25 results
   */
  async hybridSearch(
    query: string,
    topK: number,
    vectorWeight: number = 0.7,
    bm25Weight: number = 0.3
  ): Promise<SearchResult[]> {
    // Get query embedding
    const queryEmbedding = await this.embeddingService.embedQuery(query);

    // Perform both searches in parallel
    const [vectorResults, bm25Results] = await Promise.all([
      this.vectorSearch(queryEmbedding, topK),
      this.bm25Search(query, topK),
    ]);

    // Normalize scores for both result sets
    const normalizedVectorResults = this.normalizeScores(vectorResults);
    const normalizedBM25Results = this.normalizeScores(bm25Results);

    // Merge results with hybrid scoring
    const mergedResults = this.mergeAndScore(
      normalizedVectorResults,
      normalizedBM25Results,
      vectorWeight,
      bm25Weight
    );

    // Sort by hybrid score and return top K
    return mergedResults
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  /**
   * Normalize scores to 0-1 range
   */
  private normalizeScores(results: SearchResult[]): SearchResult[] {
    if (results.length === 0) return results;

    const scores = results.map((r) => r.score);
    const maxScore = Math.max(...scores);
    const minScore = Math.min(...scores);
    const range = maxScore - minScore || 1;

    return results.map((result) => ({
      ...result,
      originalScore: result.score,  // Keep original score
      score: (result.score - minScore) / range,
    }));
  }

  /**
   * Merge and deduplicate results with hybrid scoring
   */
  private mergeAndScore(
    vectorResults: SearchResult[],
    bm25Results: SearchResult[],
    vectorWeight: number,
    bm25Weight: number
  ): SearchResult[] {
    const resultMap = new Map<string, SearchResult>();

    // Add vector results
    for (const result of vectorResults) {
      const id = result.story.id || JSON.stringify(result.story);
      resultMap.set(id, {
        ...result,
        vectorScore: result.score,
        bm25Score: 0,
        score: result.score * vectorWeight,
      });
    }

    // Merge BM25 results
    for (const result of bm25Results) {
      const id = result.story.id || JSON.stringify(result.story);
      if (resultMap.has(id)) {
        const existing = resultMap.get(id)!;
        existing.bm25Score = result.score;
        existing.score = (existing.vectorScore || 0) * vectorWeight + result.score * bm25Weight;
      } else {
        resultMap.set(id, {
          ...result,
          vectorScore: 0,
          bm25Score: result.score,
          score: result.score * bm25Weight,
        });
      }
    }

    return Array.from(resultMap.values());
  }
}

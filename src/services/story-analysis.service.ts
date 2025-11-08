import { MongoDBService } from './mongodb.service';
import { LLMService } from './llm.service';
import { StoryAnalysisResult, HybridSearchParams } from '../types';

export class StoryAnalysisService {
  private mongoService: MongoDBService;
  private llmService: LLMService;

  constructor() {
    this.mongoService = new MongoDBService();
    this.llmService = new LLMService();
  }

  async initialize(): Promise<void> {
    await this.mongoService.connect();
  }

  async cleanup(): Promise<void> {
    await this.mongoService.disconnect();
  }

  /**
   * Main analysis pipeline
   */
  async analyzeStory(
    rawInput: string,
    searchParams: HybridSearchParams
  ): Promise<StoryAnalysisResult> {
    // Step 1: Normalize the story
    console.log('Step 1: Normalizing story...');
    const normalizedStory = await this.llmService.normalizeStory(rawInput);

    // Step 2: Search for related stories
    console.log('Step 2: Searching for related stories...');
    const searchQuery = normalizedStory.normalized || rawInput;
    const relatedStories = await this.mongoService.hybridSearch(
      searchQuery,
      searchParams.topK,
      searchParams.vectorWeight,
      searchParams.bm25Weight
    );

    // Step 3: Evaluate quality
    console.log('Step 3: Evaluating story quality...');
    const qualityScore = await this.llmService.evaluateQuality(
      normalizedStory.structured,
      relatedStories
    );

    // Step 4: Refine the story
    console.log('Step 4: Refining story...');
    const refinedStory = await this.llmService.refineStory(
      normalizedStory.structured,
      qualityScore,
      relatedStories
    );

    return {
      normalizedStory,
      relatedStories,
      qualityScore,
      refinedStory,
    };
  }
}

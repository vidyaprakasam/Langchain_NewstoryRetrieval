export interface UserStory {
  id?: string;
  title?: string;
  description?: string;
  summary?: string;
  priority?: string;
  preconditions?: string[];
  acceptanceCriteria?: string[];
  [key: string]: any;
}

export interface SearchResult {
  story: UserStory;
  score: number;
  originalScore?: number;
  vectorScore?: number;
  bm25Score?: number;
}

export interface HybridSearchParams {
  query: string;
  topK: number;
  vectorWeight: number; // 0-1, where 1 is 100% vector
  bm25Weight: number; // 0-1, where 1 is 100% BM25
}

export interface NormalizedStory {
  original: string;
  normalized: string;
  normalizationSteps?: string;
  structured: UserStory;
}

export interface StoryQualityScore {
  clarity: number;
  completeness: number;
  businessValueAlignment: number;
  testability: number;
  technicalFeasibility: number;
  overall: number;
  rationale: string;
}

export interface StoryAnalysisResult {
  normalizedStory: NormalizedStory;
  relatedStories: SearchResult[];
  qualityScore: StoryQualityScore;
  refinedStory: string;
}

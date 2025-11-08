import { ChatGroq } from '@langchain/groq';
import { CONFIG } from '../config/config';
import { UserStory, NormalizedStory, StoryQualityScore, SearchResult } from '../types';

export class LLMService {
  private llm: ChatGroq;

  constructor() {
    this.llm = new ChatGroq({
      apiKey: CONFIG.api.groqApiKey,
      model: CONFIG.models.llmModel,
      temperature: 0.3,
    });
  }

  /**
   * Normalize user story input
   */
  async normalizeStory(rawInput: string): Promise<NormalizedStory> {
    const systemPrompt = `You are an expert Agile business analyst. Your task is to normalize user stories into a clean, structured format.

Convert the input into standard Agile syntax: "As a [role], I want to [action], so that [benefit]."

Normalization Process:
1. Remove extra spaces, tabs, and unnecessary line breaks
2. Standardize the story format to Agile syntax
3. Extract all available fields (ID, Title, Description, etc.)
4. Only include fields that are present in the input
5. Do NOT add placeholder values like "Not specified" or empty arrays for missing fields

Return ONLY a valid JSON object (no markdown, no extra text):
{
  "normalized": "the clean normalized story text in Agile format",
  "normalizationSteps": "Brief description of what was done during normalization (e.g., 'Cleaned formatting, standardized to Agile syntax, extracted ID and Title')",
  "structured": {
    "id": "story ID (only if provided)",
    "title": "story title (only if provided)",
    "description": "As a [role], I want to [action], so that [benefit]",
    // Only include the following fields if they exist in the input:
    // "summary": "brief summary",
    // "priority": "priority level",
    // "preconditions": ["list of preconditions"],
    // "acceptanceCriteria": ["list of acceptance criteria"]
  }
}

IMPORTANT: Omit any field from "structured" if it's not present in the input. Do not use placeholder values.`;

    const userPrompt = `Normalize this user story:\n\n${rawInput}`;

    const response = await this.llm.invoke([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    try {
      let content = response.content.toString();
      
      // Remove markdown code blocks if present
      content = content.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      // Try to extract JSON object if it's embedded in text
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        content = jsonMatch[0];
      }
      
      const parsed = JSON.parse(content);
      return {
        original: rawInput,
        normalized: parsed.normalized || content,
        normalizationSteps: parsed.normalizationSteps,
        structured: parsed.structured || this.extractBasicStructure(rawInput),
      };
    } catch (error) {
      // Fallback if JSON parsing fails
      console.log('JSON parsing failed, using fallback. Error:', error);
      return {
        original: rawInput,
        normalized: response.content.toString(),
        structured: this.extractBasicStructure(rawInput),
      };
    }
  }

  /**
   * Evaluate story quality
   */
  async evaluateQuality(story: UserStory, relatedStories: SearchResult[]): Promise<StoryQualityScore> {
    const systemPrompt = `You are a senior business analyst with 10+ years of experience in healthcare IT systems, specializing in EHR (Electronic Health Records), clinical workflow automation, and regulatory compliance.

Evaluate the user story based on these criteria (each scored out of 20):
1. Clarity - Is the story clear and unambiguous?
2. Completeness - Are all necessary details included?
3. Business Value Alignment - Does it align with business goals?
4. Testability - Can it be tested effectively?
5. Technical Feasibility - Is it technically achievable?

Provide your response as JSON:
{
  "clarity": <score>,
  "completeness": <score>,
  "businessValueAlignment": <score>,
  "testability": <score>,
  "technicalFeasibility": <score>,
  "overall": <total score out of 100>,
  "rationale": "Brief explanation of the scores"
}`;

    const userPrompt = `Evaluate this user story:

**User Story:**
- ID: ${story.id || 'N/A'}
- Title: ${story.title || 'N/A'}
- Description: ${story.description || 'N/A'}
- Summary: ${story.summary || 'N/A'}
- Priority: ${story.priority || 'N/A'}

**Related Stories:**
${relatedStories.map((r, i) => `${i + 1}. ${r.story.title} (Score: ${r.score.toFixed(3)})`).join('\n')}

Provide a professional, analytical evaluation.`;

    const response = await this.llm.invoke([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    try {
      const parsed = JSON.parse(response.content.toString());
      return parsed as StoryQualityScore;
    } catch {
      // Fallback scoring
      return {
        clarity: 15,
        completeness: 15,
        businessValueAlignment: 15,
        testability: 15,
        technicalFeasibility: 15,
        overall: 75,
        rationale: response.content.toString(),
      };
    }
  }

  /**
   * Refine the user story
   */
  async refineStory(story: UserStory, qualityScore: StoryQualityScore, relatedStories: SearchResult[]): Promise<string> {
    const systemPrompt = `You are a senior business analyst with expertise in healthcare IT systems.

Your task is to refine and improve the user story while preserving its original intent.

Focus on:
- Improving clarity and structure
- Adding missing details based on the quality evaluation
- Incorporating best practices from related stories
- Using professional, constructive tone
- Healthcare-specific improvements

Provide the refined story in a clear, structured format.`;

    const improvementAreas = [];
    if (qualityScore.clarity < 16) improvementAreas.push('Improve clarity and remove ambiguity');
    if (qualityScore.completeness < 16) improvementAreas.push('Add missing details and preconditions');
    if (qualityScore.testability < 16) improvementAreas.push('Define clearer acceptance criteria');

    const userPrompt = `Refine this user story:

**Original Story:**
- ID: ${story.id || 'N/A'}
- Title: ${story.title || 'N/A'}
- Description: ${story.description || 'N/A'}
- Summary: ${story.summary || 'N/A'}
- Priority: ${story.priority || 'N/A'}
${story.preconditions ? `- Preconditions: ${story.preconditions.join(', ')}` : ''}

**Quality Scores:**
- Clarity: ${qualityScore.clarity}/20
- Completeness: ${qualityScore.completeness}/20
- Business Value: ${qualityScore.businessValueAlignment}/20
- Testability: ${qualityScore.testability}/20
- Technical Feasibility: ${qualityScore.technicalFeasibility}/20
- Overall: ${qualityScore.overall}/100

**Improvement Areas:**
${improvementAreas.join('\n')}

**Related Stories for Context:**
${relatedStories.slice(0, 3).map((r, i) => `${i + 1}. ${r.story.title}`).join('\n')}

Provide the refined version with improved structure, clarity, and completeness.`;

    const response = await this.llm.invoke([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    return response.content.toString();
  }

  /**
   * Extract basic structure from raw text (fallback method)
   */
  private extractBasicStructure(rawInput: string): UserStory {
    const lines = rawInput.split('\n').map(l => l.trim()).filter(l => l);
    const story: UserStory = {};
    let inDescription = false;
    let descriptionLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.toLowerCase().startsWith('id:')) {
        story.id = line.substring(3).trim();
        inDescription = false;
      } else if (line.toLowerCase().startsWith('title:')) {
        story.title = line.substring(6).trim();
        inDescription = false;
      } else if (line.toLowerCase().startsWith('description:')) {
        const descOnSameLine = line.substring(12).trim();
        if (descOnSameLine) {
          descriptionLines.push(descOnSameLine);
        }
        inDescription = true;
      } else if (line.toLowerCase().startsWith('summary:') || 
                 line.toLowerCase().startsWith('priority:') ||
                 line.toLowerCase().startsWith('preconditions:')) {
        inDescription = false;
        if (line.toLowerCase().startsWith('summary:')) {
          story.summary = line.substring(8).trim();
        } else if (line.toLowerCase().startsWith('priority:')) {
          story.priority = line.substring(9).trim();
        }
      } else if (inDescription && line) {
        descriptionLines.push(line);
      }
    }

    if (descriptionLines.length > 0) {
      story.description = descriptionLines.join('\n');
    }

    return story;
  }
}

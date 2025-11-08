import express, { Request, Response } from 'express';
import path from 'path';
import { CONFIG } from './config/config';
import { StoryAnalysisService } from './services/story-analysis.service';
import { HybridSearchParams } from './types';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Initialize services
const analysisService = new StoryAnalysisService();

// Routes
app.get('/', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.post('/api/analyze', async (req: Request, res: Response) => {
  try {
    const { story, topK = 6, vectorWeight = 0.7, bm25Weight = 0.3 } = req.body;

    if (!story) {
      return res.status(400).json({ error: 'Story input is required' });
    }

    const searchParams: HybridSearchParams = {
      query: story,
      topK: parseInt(topK.toString(), 10),
      vectorWeight: parseFloat(vectorWeight.toString()),
      bm25Weight: parseFloat(bm25Weight.toString()),
    };

    const result = await analysisService.analyzeStory(story, searchParams);

    res.json(result);
  } catch (error: any) {
    console.error('Error analyzing story:', error);
    res.status(500).json({ 
      error: 'Failed to analyze story', 
      details: error.message 
    });
  }
});

// Start server
async function startServer() {
  try {
    await analysisService.initialize();
    
    app.listen(CONFIG.server.port, () => {
      console.log(`Server running on http://localhost:${CONFIG.server.port}`);
      console.log('Ready to analyze user stories!');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await analysisService.cleanup();
  process.exit(0);
});

startServer();

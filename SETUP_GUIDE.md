# Setup and Testing Guide

## Quick Start

### Step 1: Configure Environment Variables

Edit the `.env` file in the root directory and add your credentials:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
MISTRAL_API_KEY=your_mistral_api_key_here
GROQ_API_KEY=your_groq_api_key_here
```

### Step 2: Verify MongoDB Indexes

Make sure your MongoDB Atlas cluster has the following search indexes:

#### Vector Search Index: `stories_vector_index`
- **Type**: Vector Search
- **Field**: `embedding`
- **Dimensions**: 1024
- **Similarity**: cosine

#### BM25 Search Index: `BM25_Stories_index`
- **Type**: Search (Atlas Search)
- **Fields**: title, description, summary, text

### Step 3: Run the Application

```bash
# Development mode (with auto-reload)
npm run dev

# OR Production mode
npm run build
npm start
```

### Step 4: Access the Web Interface

Open your browser and navigate to:
```
http://localhost:3000
```

## Testing with the Provided User Story

The application comes pre-loaded with the test story:

```
ID: US-BILL-1023
Title: Ensure accurate audit logging for billing and refund actions
Description:
As a system administrator,
I want every billing or refund action to generate a corresponding audit log entry,
So that I can trace and verify all financial operations for compliance and troubleshooting.
```

### Testing Steps:

1. **Open the web interface** at http://localhost:3000

2. **Configure search parameters**:
   - Number of Related Stories: 6 (default)
   - Vector Search Weight: 70% (default)
   - BM25 Search Weight: 30% (default)

3. **Click "Analyze Story"**

4. **Verify the output sections**:
   - ✅ **Section 1**: Normalized User Story (clean, structured format)
   - ✅ **Section 2**: Related Stories (top 6 with hybrid scores)
   - ✅ **Section 3**: Story Quality Evaluation (scores + rationale)
   - ✅ **Section 4**: Refined User Story (AI-enhanced version)

### Expected Results:

- **Normalization**: Story converted to standard Agile format with structured JSON
- **Related Stories**: 6 relevant stories from MongoDB with hybrid scores (combining vector + BM25)
- **Quality Scores**: Evaluation across 5 dimensions (0-20 each, total 0-100)
- **Refined Story**: Improved version with better clarity and completeness

## Adjusting Search Weights

You can experiment with different search weight combinations:

### Scenarios:

1. **Semantic-Heavy** (90% Vector, 10% BM25)
   - Best for finding conceptually similar stories
   - Focus on meaning over exact keywords

2. **Balanced** (70% Vector, 30% BM25)
   - Default setting
   - Good mix of semantic and keyword matching

3. **Keyword-Heavy** (30% Vector, 70% BM25)
   - Best for finding stories with exact term matches
   - Focus on specific keywords

4. **Equal Mix** (50% Vector, 50% BM25)
   - Balanced hybrid approach

## Troubleshooting

### Issue: "Cannot connect to MongoDB"
- Verify `MONGODB_URI` is correct in `.env`
- Check network connectivity
- Ensure IP is whitelisted in MongoDB Atlas

### Issue: "API key error"
- Verify `MISTRAL_API_KEY` and `GROQ_API_KEY` are set
- Check API key validity

### Issue: "No results found"
- Verify data exists in MongoDB collection
- Check index names match configuration
- Ensure embeddings exist in documents

### Issue: Build errors
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then reinstall

## API Testing with curl/Postman

You can also test the API directly:

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "story": "ID: US-BILL-1023\nTitle: Ensure accurate audit logging for billing and refund actions\nDescription:\nAs a system administrator,\nI want every billing or refund action to generate a corresponding audit log entry,\nSo that I can trace and verify all financial operations for compliance and troubleshooting.",
    "topK": 6,
    "vectorWeight": 0.7,
    "bm25Weight": 0.3
  }'
```

## Performance Notes

- **Normalization**: ~2-5 seconds
- **Hybrid Search**: ~1-3 seconds (depends on collection size)
- **Quality Evaluation**: ~3-7 seconds
- **Story Refinement**: ~5-10 seconds

**Total Processing Time**: 10-25 seconds per story

## Next Steps

1. Add more user stories to test different scenarios
2. Experiment with different search weight ratios
3. Try different values for topK (1-20)
4. Test with complex multi-line stories
5. Test with JSON-formatted input

## Support

For issues or questions:
- Check the README.md
- Review error logs in the terminal
- Verify all environment variables are set correctly

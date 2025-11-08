# 🎯 User Story Analysis - Agile QA Assistant

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3.3-blue.svg)](https://www.typescriptlang.org/)
[![LangChain](https://img.shields.io/badge/LangChain-0.3.0-green.svg)](https://www.langchain.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen.svg)](https://www.mongodb.com/atlas)

An AI-powered web application for analyzing, evaluating, and enhancing Agile user stories using advanced **hybrid search** (Vector + BM25) capabilities powered by **LangChain**, **MongoDB Atlas**, and state-of-the-art language models.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [How It Works](#how-it-works)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [MongoDB Setup](#mongodb-setup)
- [Understanding Scores](#understanding-scores)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## 🌟 Overview

This application serves as an **Agile QA assistant** that helps teams improve their user stories by:

1. **Normalizing** raw user story input into clean, structured Agile format
2. **Searching** historical story repositories using hybrid search (semantic + keyword)
3. **Evaluating** story quality across multiple dimensions
4. **Refining** stories with AI-powered suggestions and improvements

Built with a focus on **healthcare IT** domain expertise, the system acts as a senior business analyst with 10+ years of experience in EHR, clinical workflow automation, and regulatory compliance.

---

## ✨ Key Features

### 1. **Intelligent Story Normalization**
- Converts unstructured input into standard Agile syntax: _"As a [role], I want to [action], so that [benefit]"_
- Cleans formatting (removes extra spaces, tabs, line breaks)
- Extracts structured fields: ID, Title, Description, Summary, Priority, Preconditions, Acceptance Criteria
- Provides detailed normalization steps explanation
- **Only includes fields present in input** - no placeholder values

### 2. **Advanced Hybrid Search**
- **Vector Search** (Semantic): Uses Mistral AI embeddings (1024 dimensions) for conceptual similarity
- **BM25 Search** (Keyword): Atlas Search for exact term matching
- **Configurable Weights**: Adjust vector/BM25 ratio from 0-100%
- **Smart Deduplication**: Merges results from both searches
- **Dynamic Top-K**: Retrieve 1-20 most relevant stories
- **Normalized Scoring**: Results ranked 0-1 for easy comparison

### 3. **Comprehensive Quality Evaluation**
Scores each story on 5 dimensions (0-20 points each):
- **Clarity**: Is the story unambiguous and well-written?
- **Completeness**: Are all necessary details included?
- **Business Value Alignment**: Does it align with business goals?
- **Testability**: Can it be effectively tested?
- **Technical Feasibility**: Is it technically achievable?
- **Overall Score**: 0-100 with detailed rationale

### 4. **AI-Powered Story Refinement**
- Rewrites stories with improved clarity and structure
- Adds missing details based on quality evaluation
- Incorporates best practices from related stories
- Maintains original intent while enhancing completeness
- Professional, constructive healthcare-specific tone

### 5. **Interactive Web Interface**
- Clean, modern UI with gradient design
- Real-time weight adjustment with visual sliders
- Organized result sections with color-coded badges
- Score tooltips with detailed explanations
- Responsive design for desktop and mobile
- Loading indicators and error handling

---

## 🏗️ Architecture & Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.3.3
- **Framework**: Express.js
- **AI Orchestration**: LangChain 0.3.0

### AI & ML
- **Embeddings**: Mistral AI (`mistral-embed`, 1024 dimensions)
- **LLM**: Groq (`llama-3.3-70b-versatile`)
- **Vector DB**: MongoDB Atlas with Vector Search
- **Text Search**: MongoDB Atlas Search (BM25)

### Frontend
- **HTML5** with vanilla JavaScript
- **CSS3** with modern gradients and animations
- **Fetch API** for async requests

### Development
- **TypeScript Compiler**: tsc
- **Package Manager**: npm
- **Environment Management**: dotenv

---

## 🔄 How It Works

### **End-to-End Processing Pipeline**

```
User Input (Raw Story)
        ↓
┌───────────────────────────────────────────┐
│  STEP 1: Normalization                    │
│  - Clean text formatting                  │
│  - Extract structured fields              │
│  - Convert to Agile syntax                │
│  - LLM: Groq (llama-3.3-70b)             │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│  STEP 2: Embedding Generation             │
│  - Convert normalized text to vector      │
│  - Model: Mistral AI (mistral-embed)      │
│  - Output: 1024-dimensional vector        │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│  STEP 3: Hybrid Search                    │
│                                           │
│  ┌─────────────────┐  ┌────────────────┐ │
│  │ Vector Search   │  │ BM25 Search    │ │
│  │ (Semantic)      │  │ (Keywords)     │ │
│  │ MongoDB Atlas   │  │ Atlas Search   │ │
│  └─────────────────┘  └────────────────┘ │
│           ↓                    ↓          │
│  ┌─────────────────────────────────────┐ │
│  │  Score Normalization (0-1 range)    │ │
│  └─────────────────────────────────────┘ │
│           ↓                               │
│  ┌─────────────────────────────────────┐ │
│  │  Hybrid Score Calculation           │ │
│  │  score = (vector × weight_v) +      │ │
│  │          (bm25 × weight_b)          │ │
│  └─────────────────────────────────────┘ │
│           ↓                               │
│  ┌─────────────────────────────────────┐ │
│  │  Deduplication & Sorting            │ │
│  └─────────────────────────────────────┘ │
│           ↓                               │
│  ┌─────────────────────────────────────┐ │
│  │  Return Top K Stories               │ │
│  └─────────────────────────────────────┘ │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│  STEP 4: Quality Evaluation               │
│  - Analyze normalized story + related     │
│  - Score 5 dimensions (0-20 each)         │
│  - Generate detailed rationale            │
│  - LLM: Groq (llama-3.3-70b)             │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│  STEP 5: Story Refinement                 │
│  - Incorporate quality feedback           │
│  - Add missing details                    │
│  - Improve clarity and structure          │
│  - Apply healthcare best practices        │
│  - LLM: Groq (llama-3.3-70b)             │
└───────────────────────────────────────────┘
        ↓
Complete Analysis Result
(Normalized, Related, Evaluated, Refined)
```

### **Detailed Process Breakdown**

#### **1. Story Normalization**
```typescript
Input: Raw text or JSON
↓
LLM Processing (Groq):
  - System Prompt: Expert Agile BA persona
  - Task: Clean and structure the story
  - Output: JSON with normalized text + structured fields
↓
Fallback Parser (if JSON fails):
  - Line-by-line text parsing
  - Field extraction (ID, Title, Description, etc.)
  - Multi-line description handling
↓
Output: NormalizedStory object
  {
    original: string,
    normalized: string,
    normalizationSteps: string,
    structured: UserStory
  }
```

#### **2. Hybrid Search Mechanics**

**Vector Search:**
```typescript
Query Vector = embeddings.embedQuery(normalizedText)
↓
MongoDB Aggregation Pipeline:
  $vectorSearch:
    - index: stories_vector_index
    - queryVector: [1024 floats]
    - numCandidates: topK × 10
    - similarity: cosine
↓
Results with scores (0.0 - 1.0)
```

**BM25 Search:**
```typescript
MongoDB Aggregation Pipeline:
  $search:
    - index: BM25_Stories_index
    - text query: normalizedText
    - paths: [title, description, summary, text]
↓
Results with scores (variable range)
```

**Score Normalization:**
```typescript
For each result set (vector, BM25):
  maxScore = max(scores)
  minScore = min(scores)
  range = maxScore - minScore
  
  normalizedScore = (score - minScore) / range
  // Result: 0.0 (lowest) to 1.0 (highest)
```

**Hybrid Score Calculation:**
```typescript
For each story ID:
  if (found in both vector AND BM25):
    hybridScore = (vectorScore × vectorWeight) + 
                  (bm25Score × bm25Weight)
  else if (found only in vector):
    hybridScore = vectorScore × vectorWeight
  else:
    hybridScore = bm25Score × bm25Weight
```

#### **3. Quality Evaluation**
```typescript
Input: Normalized story + Related stories
↓
LLM Prompt Engineering:
  - System: Senior BA with healthcare expertise
  - Context: Story + related stories
  - Task: Evaluate 5 dimensions
↓
Scoring Criteria:
  1. Clarity (0-20): Ambiguity check
  2. Completeness (0-20): Required details check
  3. Business Value (0-20): Goal alignment
  4. Testability (0-20): Test coverage feasibility
  5. Technical Feasibility (0-20): Implementation check
↓
Output: StoryQualityScore
  {
    clarity: number,
    completeness: number,
    businessValueAlignment: number,
    testability: number,
    technicalFeasibility: number,
    overall: number (sum of 5),
    rationale: string
  }
```

#### **4. Story Refinement**
```typescript
Input: Original story + Quality scores + Related stories
↓
LLM Processing:
  - System: Healthcare BA expert
  - Context: Quality gaps + improvement areas
  - Task: Rewrite with improvements
  - Constraints: Preserve original intent
↓
Output: Refined story text with:
  - Better clarity
  - Added missing details
  - Improved structure
  - Healthcare-specific enhancements
```

---

## 📦 Prerequisites

### Required Software
- **Node.js**: 18.x or higher ([Download](https://nodejs.org/))
- **npm**: 9.x or higher (comes with Node.js)
- **Git**: For cloning the repository

### Required Services
1. **MongoDB Atlas Account** (Free tier works)
   - Create at: https://www.mongodb.com/cloud/atlas
   - Set up a cluster
   - Configure network access (whitelist your IP)
   - Create a database user

2. **Mistral AI API Key**
   - Sign up at: https://console.mistral.ai/
   - Generate API key from dashboard
   - Used for embeddings generation

3. **Groq API Key**
   - Sign up at: https://console.groq.com/
   - Generate API key
   - Used for LLM-based analysis

---

## 🚀 Installation

### Step 1: Clone the Repository
```bash
git clone <your-repo-url>
cd "Langchain story Retrieval"
```

### Step 2: Install Dependencies
```bash
npm install
```

This installs:
- `@langchain/community` - LangChain community integrations
- `@langchain/core` - Core LangChain functionality
- `@langchain/mongodb` - MongoDB vector store
- `@langchain/mistralai` - Mistral AI embeddings
- `@langchain/groq` - Groq LLM integration
- `express` - Web server framework
- `mongodb` - MongoDB driver
- `dotenv` - Environment variable management
- `typescript` - TypeScript compiler
- Development dependencies for type definitions

### Step 3: Build TypeScript
```bash
npm run build
```

Compiles TypeScript files from `src/` to JavaScript in `dist/`

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
DB_NAME=rag_userstories
COLLECTION_NAME=stories
USER_STORIES_VECTOR_INDEX_NAME=stories_vector_index
USER_STORIES_BM25_INDEX_NAME=BM25_Stories_index

# API Keys
MISTRAL_API_KEY=your_mistral_api_key_here
GROQ_API_KEY=your_groq_api_key_here

# Server Configuration
PORT=3000
```

### Important Notes

**MongoDB URI:**
- Use connection string from MongoDB Atlas dashboard
- Format: `mongodb+srv://username:password@cluster.mongodb.net/`
- **URL-encode special characters** in password (e.g., `@` becomes `%40`)

**Database & Collection:**
- `DB_NAME`: Your MongoDB database name
- `COLLECTION_NAME`: Collection containing user stories
- Must have both vector and BM25 indexes configured (see [MongoDB Setup](#mongodb-setup))

**Index Names:**
- `USER_STORIES_VECTOR_INDEX_NAME`: Vector search index name
- `USER_STORIES_BM25_INDEX_NAME`: Full-text search index name
- Must match exact index names in MongoDB Atlas

---

## 🎮 Usage

### Starting the Server

**Development Mode** (recommended for testing):
```bash
npm run dev
```
- Uses `ts-node` for direct TypeScript execution
- Auto-restarts on file changes (if using nodemon)

**Production Mode**:
```bash
npm run build
npm start
```
- Compiles TypeScript first
- Runs compiled JavaScript
- Better performance

### Accessing the Application

Open your browser and navigate to:
```
http://localhost:3000
```

### Using the Web Interface

#### 1. **Enter User Story**
Paste your user story in the text area. Supports two formats:

**Plain Text:**
```
ID: US-BILL-1023
Title: Ensure accurate audit logging for billing and refund actions
Description:
As a system administrator,
I want every billing or refund action to generate a corresponding audit log entry,
So that I can trace and verify all financial operations for compliance and troubleshooting.
```

**JSON Format:**
```json
{
  "id": "US-BILL-1023",
  "title": "Accurate audit logging",
  "description": "As a system administrator, I want every billing or refund action to generate a corresponding audit log entry, so that I can trace and verify all financial operations."
}
```

#### 2. **Configure Search Parameters**

**Number of Related Stories (1-20)**
- Default: 6
- Higher values return more results
- Affects processing time

**Vector Search Weight (0-100%)**
- Default: 70%
- Higher = More semantic/conceptual matching
- Best for finding similar ideas expressed differently

**BM25 Search Weight (0-100%)**
- Default: 30%
- Automatically adjusts (total must = 100%)
- Higher = More exact keyword matching
- Best for finding specific terms

**Weight Adjustment Examples:**
- **90% Vector / 10% BM25**: Conceptual similarity focus
- **70% Vector / 30% BM25**: Balanced (default)
- **50% Vector / 50% BM25**: Equal weighting
- **30% Vector / 70% BM25**: Keyword focus

#### 3. **Analyze Story**
Click **"🚀 Analyze Story"** button

Processing time: **10-25 seconds** depending on:
- Story complexity
- Number of related stories requested
- API response times

#### 4. **Review Results**

Results are displayed in 4 sections:

**Section 1: Normalized User Story**
- Shows normalization steps performed
- Displays structured JSON format
- Includes extracted fields (ID, title, description, etc.)

**Section 2: Related Stories**
- Top K most relevant stories from database
- Each story shows:
  - Title (from summary field)
  - Hybrid score (0-1 range)
  - Vector score (green badge)
  - BM25 score (orange badge)
  - Story ID and Priority
  - Acceptance Criteria
- Info box explaining score meanings

**Section 3: Story Quality Evaluation**
- Overall score (0-100)
- 5 dimension scores (0-20 each)
- Detailed rationale for scores
- Improvement areas highlighted

**Section 4: Refined User Story**
- AI-enhanced version
- Improved clarity and structure
- Added missing details
- Professional formatting

---

## 📡 API Documentation

### Endpoint: Analyze User Story

**POST** `/api/analyze`

Analyzes a user story and returns normalization, related stories, quality evaluation, and refinement.

#### Request

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "story": "ID: US-XXX\nTitle: ...\nDescription: As a...",
  "topK": 6,
  "vectorWeight": 0.7,
  "bm25Weight": 0.3
}
```

**Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `story` | string | Yes | - | User story text (plain or JSON) |
| `topK` | number | No | 6 | Number of related stories (1-20) |
| `vectorWeight` | number | No | 0.7 | Vector search weight (0-1) |
| `bm25Weight` | number | No | 0.3 | BM25 search weight (0-1) |

#### Response

**Success (200 OK):**
```json
{
  "normalizedStory": {
    "original": "Raw input text",
    "normalized": "Clean Agile format text",
    "normalizationSteps": "Explanation of what was done",
    "structured": {
      "id": "US-XXX",
      "title": "Story title",
      "description": "As a [role], I want to [action], so that [benefit]"
    }
  },
  "relatedStories": [
    {
      "story": {
        "id": "HC-154",
        "title": "Related story title",
        "description": "...",
        "priority": "P1",
        "acceptanceCriteria": "..."
      },
      "score": 1.000,
      "vectorScore": 0.913,
      "bm25Score": 0.856
    }
  ],
  "qualityScore": {
    "clarity": 18,
    "completeness": 16,
    "businessValueAlignment": 19,
    "testability": 17,
    "technicalFeasibility": 18,
    "overall": 88,
    "rationale": "Detailed explanation of scores"
  },
  "refinedStory": "Enhanced version of the user story with improvements"
}
```

**Error (400 Bad Request):**
```json
{
  "error": "Story input is required"
}
```

**Error (500 Internal Server Error):**
```json
{
  "error": "Failed to analyze story",
  "details": "Error message details"
}
```

#### Example cURL Request

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "story": "ID: US-BILL-1023\nTitle: Accurate audit logging\nDescription: As a system administrator, I want every billing action to generate an audit log entry.",
    "topK": 6,
    "vectorWeight": 0.7,
    "bm25Weight": 0.3
  }'
```

---

## 📁 Project Structure

```
Langchain story Retrieval/
│
├── src/                          # Source code (TypeScript)
│   ├── config/
│   │   └── config.ts             # Environment configuration loader
│   │
│   ├── services/
│   │   ├── embeddings.service.ts # Mistral AI embedding generation
│   │   ├── mongodb.service.ts    # MongoDB operations & hybrid search
│   │   ├── llm.service.ts        # Groq LLM for analysis & refinement
│   │   └── story-analysis.service.ts  # Main orchestration pipeline
│   │
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces & types
│   │
│   └── server.ts                 # Express server & API routes
│
├── public/                       # Static frontend files
│   └── index.html                # Web UI (HTML/CSS/JS)
│
├── dist/                         # Compiled JavaScript (generated)
│   └── ...                       # Build output from TypeScript
│
├── node_modules/                 # Dependencies (generated)
│
├── package.json                  # Project dependencies & scripts
├── package-lock.json             # Locked dependency versions
├── tsconfig.json                 # TypeScript compiler configuration
│
├── .env                          # Environment variables (DO NOT COMMIT)
├── .env.example                  # Environment template
├── .gitignore                    # Git ignore rules
│
├── README.md                     # This file
├── SETUP_GUIDE.md                # Detailed setup instructions
└── PROJECT_SUMMARY.md            # Project overview summary
```

### Key Files Explained

**`src/config/config.ts`**
- Loads environment variables from `.env`
- Exports configuration object
- Provides defaults for missing values

**`src/services/embeddings.service.ts`**
- Wraps Mistral AI embeddings API
- Converts text to 1024-dimensional vectors
- Methods: `embedQuery()`, `embedDocuments()`

**`src/services/mongodb.service.ts`**
- MongoDB connection management
- Vector search implementation
- BM25 full-text search
- Hybrid search with score normalization
- Result merging and deduplication

**`src/services/llm.service.ts`**
- Groq LLM integration
- Story normalization logic
- Quality evaluation prompts
- Story refinement prompts
- JSON parsing with fallbacks

**`src/services/story-analysis.service.ts`**
- Orchestrates the complete pipeline
- Calls services in sequence
- Error handling and logging
- Returns complete analysis result

**`src/server.ts`**
- Express.js server setup
- API route: `POST /api/analyze`
- Static file serving
- Graceful shutdown handling

**`public/index.html`**
- Complete frontend UI
- Form inputs and controls
- Result display logic
- Score visualization
- Client-side validation

---

## 🗄️ MongoDB Setup

### Prerequisites
- MongoDB Atlas cluster (M0 Free Tier works)
- Database: `rag_userstories`
- Collection: `stories`

### Document Schema

Your MongoDB documents should have this structure:

```json
{
  "_id": ObjectId("..."),
  "storyId": "HC-154",
  "summary": "Billing Execution Deposit Refund",
  "text": "As a user, I want to billing execution deposit refund so that...",
  "priority": "P1",
  "acceptanceCriteria": "Given valid billing records, when...",
  "embedding": [0.123, -0.456, 0.789, ...],  // 1024 floats
  "createdAt": ISODate("..."),
  "updatedAt": ISODate("...")
}
```

**Field Mapping:**
- `storyId` → Story ID
- `summary` → Used as title
- `text` → Full story description
- `priority` → Priority level (P1, P2, P3, P4)
- `acceptanceCriteria` → AC (string or array)
- `embedding` → Vector (1024 dimensions)

### Index 1: Vector Search Index

**Name:** `stories_vector_index`

**Configuration:**
```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 1024,
      "similarity": "cosine"
    }
  ]
}
```

**Steps to Create:**
1. Navigate to Atlas → Database → Search
2. Click "Create Search Index"
3. Choose "JSON Editor"
4. Select database: `rag_userstories`
5. Select collection: `stories`
6. Name: `stories_vector_index`
7. Paste the JSON configuration above
8. Click "Create Search Index"

### Index 2: BM25 Full-Text Search Index

**Name:** `BM25_Stories_index`

**Configuration:**
```json
{
  "mappings": {
    "dynamic": false,
    "fields": {
      "summary": {
        "type": "string",
        "analyzer": "lucene.standard"
      },
      "text": {
        "type": "string",
        "analyzer": "lucene.standard"
      },
      "acceptanceCriteria": {
        "type": "string",
        "analyzer": "lucene.standard"
      }
    }
  }
}
```

**Steps to Create:**
1. Navigate to Atlas → Database → Search
2. Click "Create Search Index"
3. Choose "JSON Editor"
4. Select database: `rag_userstories`
5. Select collection: `stories`
6. Name: `BM25_Stories_index`
7. Paste the JSON configuration above
8. Click "Create Search Index"

### Verify Indexes

Run this in MongoDB shell or Compass:
```javascript
db.stories.getIndexes()
```

Should show both `stories_vector_index` and `BM25_Stories_index`.

---

## 📊 Understanding Scores

### Score Normalization

All scores are **normalized to 0-1 range** for consistent comparison:

```
normalizedScore = (rawScore - minScore) / (maxScore - minScore)
```

**What This Means:**
- **1.000** = Highest score in the result set (most relevant)
- **0.500** = Middle of the range
- **0.000** = Lowest score in the result set (least relevant)

**Important:** A score of **0.000 does NOT mean "no match"**. It means this story is the least relevant among the retrieved results, but it was still relevant enough to be included in the top K.

### Hybrid Score Calculation

```typescript
hybridScore = (vectorScore × vectorWeight) + (bm25Score × bm25Weight)
```

**Example:**
- Vector score (normalized): 0.850
- BM25 score (normalized): 0.620
- Vector weight: 70% (0.7)
- BM25 weight: 30% (0.3)

```
hybridScore = (0.850 × 0.7) + (0.620 × 0.3)
            = 0.595 + 0.186
            = 0.781
```

### Quality Scores

**Dimensions (0-20 each):**
1. **Clarity**: Is the story well-written and unambiguous?
2. **Completeness**: Are all necessary details present?
3. **Business Value**: Does it align with business goals?
4. **Testability**: Can it be effectively tested?
5. **Technical Feasibility**: Is it realistic to implement?

**Overall Score:** Sum of all 5 dimensions (0-100)

**Interpretation:**
- **90-100**: Excellent - Ready for implementation
- **75-89**: Good - Minor improvements needed
- **60-74**: Fair - Moderate improvements needed
- **Below 60**: Needs significant work

---

## 🐛 Troubleshooting

### Issue: Cannot connect to MongoDB

**Symptoms:**
```
Error: querySrv ENOTFOUND
```

**Solutions:**
1. Verify `MONGODB_URI` in `.env` is correct
2. Check network access in MongoDB Atlas (whitelist your IP)
3. Ensure password is URL-encoded (e.g., `@` → `%40`)
4. Test connection string with MongoDB Compass

### Issue: API key errors

**Symptoms:**
```
Error: Invalid API key
```

**Solutions:**
1. Verify `MISTRAL_API_KEY` is set correctly in `.env`
2. Verify `GROQ_API_KEY` is set correctly in `.env`
3. Check API key validity on provider dashboards
4. Ensure no extra spaces or quotes in `.env` values

### Issue: No results from search

**Symptoms:**
- Empty related stories array
- No matches found

**Solutions:**
1. Verify data exists in MongoDB collection
2. Check index names match configuration exactly
3. Ensure documents have `embedding` field
4. Verify embeddings are 1024-dimensional arrays
5. Check search index status (Active in Atlas)

### Issue: Build errors

**Symptoms:**
```
TS2322: Type error
```

**Solutions:**
1. Delete `node_modules` and `package-lock.json`
2. Run `npm install` again
3. Run `npm run build`
4. Check TypeScript version compatibility

### Issue: Port already in use

**Symptoms:**
```
Error: listen EADDRINUSE :::3000
```

**Solutions:**
1. Change `PORT` in `.env` to another value (e.g., 3001)
2. Or kill the process using port 3000:
   - Windows: `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`
   - macOS/Linux: `lsof -ti:3000 | xargs kill`

### Issue: Slow response times

**Causes:**
- Large `topK` values
- API rate limiting
- Network latency

**Solutions:**
1. Reduce `topK` to 5-6 stories
2. Check Groq API rate limits
3. Verify MongoDB cluster performance
4. Consider upgrading MongoDB tier

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/your-feature-name`
3. **Make your changes**
4. **Test thoroughly**
5. **Commit with clear messages**: `git commit -m "Add feature: description"`
6. **Push to your fork**: `git push origin feature/your-feature-name`
7. **Create a Pull Request**

### Coding Standards
- Use TypeScript for all backend code
- Follow existing code structure
- Add comments for complex logic
- Update README if adding features
- Test with multiple user stories

---

## 📄 License

**ISC License**

Copyright (c) 2025

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

---

## 🙏 Acknowledgments

- **LangChain** - AI orchestration framework
- **Mistral AI** - High-quality embeddings
- **Groq** - Fast LLM inference
- **MongoDB Atlas** - Vector search capabilities

---

## 📞 Support

For issues, questions, or suggestions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions
3. Open an issue on GitHub
4. Check existing issues for solutions

---

**Built with ❤️ for Agile teams working on healthcare IT systems**

# Электроправо (ElectroLaw) - AI Legal Assistant

## Overview

Электроправо is a professional AI-powered legal assistant designed for Russian law students and practicing lawyers. The application provides intelligent legal consultation using the Groq API with Llama 3.3 70B model. The system features a conversational interface with persistent chat history, dark/light theme support, and markdown-formatted legal responses optimized for clarity and professional use.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Core Technology Stack**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool providing fast HMR and optimized production builds
- Wouter for lightweight client-side routing (single-page application pattern)
- TanStack Query (React Query) for server state management, automatic caching, and optimistic updates

**UI Component System**
- Shadcn/ui component library built on Radix UI primitives providing accessible, unstyled components
- Tailwind CSS with custom design tokens defined in `tailwind.config.ts`
- Comprehensive theme system supporting light/dark modes with CSS custom properties
- Design philosophy: Hybrid approach drawing from Material Design structure and Apple HIG minimalism, optimized for legal professionals requiring clarity, trust, and efficiency

**State Management Strategy**
- React Context API for global theme state (ThemeProvider)
- TanStack Query for API response caching and server state
- LocalStorage for chat history persistence (key: `electrolaw_chat_history`)
- Component-level state for UI interactions

**Key Design Decisions**
- Professional color palette emphasizing trust (blue primary at 215° hue) with enhanced dark mode readability
- Message history preserved across sessions using localStorage
- Markdown rendering for legal responses with ReactMarkdown library
- Responsive design with mobile breakpoint at 768px

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- Vite middleware integration in development for seamless HMR
- Production build uses esbuild for backend bundling with ESM format

**API Design**
- RESTful endpoint pattern:
  - `POST /api/chat` - Processes legal queries with message history
  - `POST /api/feedback` - Collects user feedback on AI responses
- Request/response validation using Zod schemas defined in `shared/schema.ts`
- Shared type definitions between client and server via TypeScript path aliases

**AI Integration Strategy**
- Groq API client (OpenAI-compatible SDK) for Llama 3.3 70B Versatile model
- Maximum response length: 8000 tokens per completion (users can manually request continuation if response is truncated)
- System prompt engineering optimized for Russian legal context
- Temperature set to 0.7 for balanced creativity and accuracy
- Chat history preserved in localStorage maintains full conversation context for natural continuation requests

**Error Handling & Logging**
- Custom error middleware with status code preservation
- Request/response logging with duration tracking for API endpoints
- Graceful error messages returned to client in JSON format

### Data Storage Solutions

**Current Implementation (In-Memory)**
- MemStorage class implementing IStorage interface for user management
- In-memory Map for user storage (id-based and username-indexed lookups)
- Chat history persisted client-side in localStorage (no server persistence)

**Database Schema Preparation**
- Drizzle ORM configured with PostgreSQL dialect
- Schema defined for users table with UUID primary keys
- Neon serverless PostgreSQL adapter configured (via `@neondatabase/serverless`)
- Migration system ready via drizzle-kit with output to `./migrations`
- **Note**: Database infrastructure prepared but not actively used; storage layer uses in-memory implementation

**Feedback Collection**
- Append-only JSONL file (`feedback.jsonl`) for storing user ratings
- Each entry includes timestamp, prompt, response, and rating (helpful/not_helpful)

### External Dependencies

**AI Services**
- **Groq API**: Primary AI inference service using Llama 3.3 70B Versatile model
  - Configuration: Temperature 0.7, max 8000 completion tokens
  - Requires `GROQ_API_KEY` environment variable
  - Base URL: `https://api.groq.com/openai/v1`

**Database Services**
- **Neon Serverless PostgreSQL**: Configured via `@neondatabase/serverless` with WebSocket support
  - Requires `DATABASE_URL` environment variable
  - Drizzle ORM with schema-first approach
  - Currently not in active use (in-memory storage implementation)

**Development Tools & Replit Integration**
- **Replit-specific plugins**:
  - `@replit/vite-plugin-runtime-error-modal` - Runtime error overlay
  - `@replit/vite-plugin-cartographer` - Code navigation (dev only)
  - `@replit/vite-plugin-dev-banner` - Development banner (dev only)
- Vite server configured with `allowedHosts: true` for Replit proxy compatibility

**UI & Styling Libraries**
- **Radix UI**: 20+ primitive component packages (@radix-ui/react-*)
- **Tailwind CSS**: Utility-first styling with PostCSS processing
- **Google Fonts**: Inter (primary), JetBrains Mono (code/legal citations)
- **React Markdown**: Markdown rendering for AI responses
- **Embla Carousel**: Carousel component support
- **date-fns**: Date manipulation utilities

**Form & Validation**
- **React Hook Form**: Form state management with `@hookform/resolvers`
- **Zod**: Runtime type validation with `drizzle-zod` integration
- **CVA (class-variance-authority)**: Component variant styling

**Build & Development**
- **TypeScript**: Strict mode with ESNext modules
- **ESBuild**: Production backend bundling
- **TSX**: Development server execution
- **Vite**: Frontend build tool with React plugin
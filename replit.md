# Taxology Precision Pro

## Overview

Taxology Precision Pro is a professional-grade modular tax and estate planning system designed for tax professionals. The application guides users through a 5-step progressive workflow: Engagement Scope Selection → Planning Objectives → Concept Module Selection → Detailed Fact Pattern Input → Results Summary with downloadable PDFs. Built with React frontend and Express backend, it features dynamic dropdown filtering, 10,000-character fact pattern input, and modular PDF downloads for comprehensive client reports.

## Recent Changes (August 5, 2025)

✅ **COMPLETE MVP SUCCESS** - Full 5-step workflow operational with robust navigation and PDF generation

**Navigation System Breakthrough:**
✓ RESOLVED: Complex navigation issues by creating simplified component architecture
✓ IMPLEMENTED: Bulletproof step-by-step navigation with clear visual feedback
✓ ADDED: Emergency navigation buttons for debugging and fail-safe operation
✓ TESTED: Complete user workflow from engagement scope to final download

**Core Application Features:**
✓ STEP 1: Engagement Scope selection (Individual Tax, Business, Estate, Bankruptcy)
✓ STEP 2: Planning Objectives selection with multi-select capability
✓ STEP 3: Concept Module selection for specialized PDF guides
✓ STEP 4: Fact Pattern input (10,000 character limit with real-time counter)
✓ STEP 5: Results Summary with comprehensive report download

**Professional PDF Generation:**
✓ ENDPOINT: /api/generate-report generates professional tax planning reports
✓ CONTENT: Includes executive summary, selected objectives, modules, and client fact patterns
✓ TESTED: Successfully generates downloads with real client data (Mark Reynolds case study)

**Technical Infrastructure:**
✓ ARCHITECTURE: Simplified static data approach for maximum reliability
✓ VALIDATION: Form validation with step-by-step progression logic
✓ UI/UX: Professional SaaS design with progress indicators and visual feedback
✓ ERROR HANDLING: Comprehensive debugging tools and fallback navigation

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Component-based UI using modern React patterns with strict typing
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, professional design
- **State Management**: React Query (@tanstack/react-query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Charts**: Chart.js integration for generating visual tax analysis diagrams

### Backend Architecture
- **Express.js**: RESTful API server with TypeScript support
- **In-Memory Storage**: Custom storage implementation using Maps for document and tax module persistence
- **Content Engine**: Intelligent module selection system that analyzes fact patterns and matches relevant tax content
- **PDF Generation**: Puppeteer-based PDF generation with professional document formatting
- **Modular Content System**: JSON-based tax modules containing narratives, citations, and diagram specifications

### Data Layer
- **Schema Validation**: Zod schemas for runtime type checking and validation
- **Tax Modules**: Structured JSON files containing tax explanations, IRS references, and content sections
- **Document Assembly**: Dynamic content compilation based on fact pattern analysis and category selection
- **Database Ready**: Drizzle ORM configuration prepared for PostgreSQL integration

### Key Design Patterns
- **Content-Driven Architecture**: Tax knowledge stored as reusable, modular content blocks
- **Template-Based PDF Generation**: HTML-to-PDF conversion with professional styling and layout
- **Type-Safe Development**: End-to-end TypeScript with shared schemas between client and server
- **Component-Based UI**: Reusable UI components with consistent design system
- **Separation of Concerns**: Clear boundaries between content selection, document assembly, and PDF generation

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL client for database connectivity
- **drizzle-orm & drizzle-kit**: Type-safe ORM and migration toolkit for PostgreSQL
- **puppeteer**: Headless Chrome automation for high-quality PDF generation
- **express**: Web application framework for API server

### UI and Styling
- **@radix-ui components**: Accessible, unstyled UI primitives for consistent user interface
- **tailwindcss**: Utility-first CSS framework for responsive design
- **class-variance-authority**: Type-safe variant management for component styling
- **lucide-react**: Modern icon library for professional interface elements

### Development and Build Tools
- **vite**: Fast build tool and development server with hot module replacement
- **typescript**: Static type checking and enhanced developer experience
- **tsx**: TypeScript execution environment for development workflows
- **esbuild**: Fast JavaScript bundler for production builds

### Data and Validation
- **zod**: Runtime type validation and schema definition
- **@tanstack/react-query**: Server state management with caching and synchronization
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Integration between React Hook Form and Zod validation

### Chart and Visualization
- **chart.js**: Canvas-based charting library for tax analysis visualizations
- **date-fns**: Date utility library for temporal data processing
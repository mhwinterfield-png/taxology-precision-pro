# Taxology Precision Pro

## Overview

Taxology Precision Pro is a professional-grade modular tax and estate planning system designed for tax professionals. The application guides users through a 5-step progressive workflow: Engagement Scope Selection → Planning Objectives → Concept Module Selection → Detailed Fact Pattern Input → Results Summary with downloadable PDFs. Built with React frontend and Express backend, it features dynamic dropdown filtering, 10,000-character fact pattern input, and modular PDF downloads for comprehensive client reports.

## Recent Changes (August 5, 2025)

✓ MAJOR TRANSFORMATION: Converted from Taxology Blueprint to Taxology Precision Pro
✓ CRITICAL FIX: Expanded fact pattern input from 2,000 to 10,000 characters with 10-line visible textarea
✓ CRITICAL FIX: Restructured dropdowns from "Tax Planning Category/Planning Type" to "Engagement Scope/Planning Objectives"
✓ CRITICAL FIX: Resolved "Maximum update depth exceeded" infinite loop error in useEffect dependency handling
✓ ENHANCED: Professional SaaS-grade UI with modern card-based design, gradients, and hover animations
✓ UPGRADED: Interactive Concept Module selection with clickable cards, visual feedback, and selection states
✓ IMPROVED: Fact Pattern input with enhanced styling, real-time character counter overlay, and professional design
✓ TRANSFORMED: Results Summary screen with comprehensive engagement summary, selected modules display, and organized download sections
✓ IMPLEMENTED: Modern progress indicators, professional color scheme with soft blues/grays, and proper visual hierarchy
✓ ADDED: "Run Advanced AI Analysis (Coming Soon)" disabled button as requested
✓ NEW: Dynamic dropdown filtering - Planning Objectives filter based on selected Engagement Scope
✓ NEW: Enhanced dropdown data structure with proper scope/objective relationships for all engagement types
✓ NEW: Scoped module system - modules appear only for applicable engagement scopes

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
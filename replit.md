# Taxology Blueprint

## Overview

Taxology Blueprint is a full-stack web application that generates professional tax planning documents from user-provided fact patterns. The application transforms general tax scenarios into comprehensive, educational reports featuring visual aids, IRS references, and modular content explanations. Built with React frontend and Express backend, it uses a content engine to dynamically select relevant tax modules and assembles them into polished PDF documents suitable for professional consulting environments.

## Recent Changes (August 3, 2025)

✓ Enhanced user interface with separate dropdowns for tax categories and planning types
✓ Fixed Chrome/Puppeteer installation for reliable PDF generation
✓ Added comprehensive planning type selection (Transaction Analysis, Strategic Planning, etc.)
✓ Improved API endpoints with dual categorization system
✓ Professional form validation and user experience enhancements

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
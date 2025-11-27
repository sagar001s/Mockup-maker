# AI Mockup Maker - Product Imprint Preview Tool

## Overview

AI Mockup Maker is a web-based application that enables users to create realistic product mockups by uploading product images, placing logos with various imprint effects, and previewing the final result. The application uses AI-powered shape detection to intelligently identify product boundaries and ensure logos stay within realistic placement areas. Built as a modern React SPA with Express backend, it provides a professional mockup editing experience with support for multiple imprint methods (print, laser engrave, embossed, debossed, metal etch, wood engrave, sticker, UV print).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript in SPA mode

**Build System**: Vite with custom configuration for monorepo structure (client/server separation)

**Routing**: Wouter for lightweight client-side routing

**State Management**: 
- Zustand for global mockup state (product images, logo positioning, imprint methods, processing status)
- TanStack Query (React Query) for server state and API interactions
- Local component state for UI interactions

**UI Component System**: 
- shadcn/ui components built on Radix UI primitives
- Tailwind CSS with custom design tokens following Fluent Design principles
- New York style variant with custom spacing and typography scales
- Theme provider supporting light/dark/system modes

**Design Philosophy**: Utility-focused with emphasis on clarity over decoration, workflow efficiency, and professional tool aesthetic. Three-column desktop layout (left sidebar for uploads, center canvas for preview, right panel for controls).

### Backend Architecture

**Server Framework**: Express.js with TypeScript

**Development Mode**: Vite middleware integration for HMR during development

**File Upload**: Multer for handling product and logo image uploads with size limits (10MB) and type validation

**Storage Strategy**: 
- In-memory storage implementation (MemStorage) for development/demo
- Database schema defined using Drizzle ORM for PostgreSQL (production-ready but not yet connected)
- File uploads stored in local `/uploads` directory

**API Design**: RESTful endpoints for image upload and project management

**Image Processing**: Sharp library for server-side image manipulation and optimization

### Data Models

**User Schema** (defined but not actively used):
- Basic authentication structure with username/password
- UUID-based primary keys

**Mockup Project Schema**:
- Project metadata (name, timestamps)
- Product image URL reference
- Logo URL reference
- Logo positioning data (x, y, scale, rotation)
- Imprint method selection
- Product mask data for boundary detection
- Owner reference for multi-tenancy support

**Logo Position Structure**:
- Coordinates (x, y) as percentages (0-1 range)
- Scale factor (0-2 range, default 1)
- Rotation in degrees (0-360)

**Imprint Methods**: Eight predefined methods with labels and descriptions (print, laser-engrave, embossed, debossed, metal-etch, wood-engrave, sticker, uv-print)

### Key Technical Decisions

**Monorepo Structure**: 
- Shared schema definitions in `/shared` for type safety across client/server
- Path aliases configured (@/, @shared/, @assets/) for clean imports
- Single build process that compiles both client and server

**Database Approach**: 
- Drizzle ORM selected for type-safe database operations
- PostgreSQL dialect configured via Neon serverless driver
- Schema-first approach with Zod validation integration
- Migration system ready (`drizzle-kit`) but currently using in-memory storage for simplicity

**Build Strategy**:
- Development: Concurrent Vite dev server with Express API
- Production: Static client build served by Express, server bundled with esbuild
- Selective dependency bundling (allowlist) to optimize cold starts
- Custom build script handles both client (Vite) and server (esbuild) compilation

**State Synchronization**: 
- Client state (Zustand) reflects UI/user interactions
- Server state (optional) for persistence via TanStack Query
- No real-time synchronization currently implemented

**Error Handling**:
- Custom error modal overlay in development (Replit plugin)
- Structured logging with timestamps and source tracking
- Client-side toast notifications for user feedback

## External Dependencies

### AI/ML Services (Planned)
- TensorFlow.js with body-segmentation model for product shape detection
- Client-side inference for privacy and performance
- Alternative: Server-side AI API integration possibility (structure exists but not implemented)

### UI Component Library
- Radix UI primitives for accessible, unstyled components
- shadcn/ui as the component layer with custom theming
- Lucide React for iconography

### Image Processing
- Sharp (server-side) for image optimization and manipulation
- HTML5 Canvas (client-side) for logo rendering and preview
- Fabric.js types suggest canvas-based editing (structure present but not fully implemented)

### Build & Development Tools
- Vite for frontend bundling and dev server
- esbuild for server bundling (production)
- Replit-specific plugins for development experience (cartographer, dev banner, error modal)

### Database & Storage
- Neon PostgreSQL (serverless) configured but optional
- Drizzle ORM for database operations
- connect-pg-simple for session storage (configured but not active)

### Styling & Theming
- Tailwind CSS with custom configuration
- PostCSS with autoprefixer
- CSS variables for dynamic theming
- Google Fonts (Inter, JetBrains Mono) via CDN

### Form Handling (Prepared)
- React Hook Form with Zod resolvers for validation
- Integration ready but not extensively used yet

### Development Dependencies
- TypeScript for type safety across stack
- tsx for running TypeScript directly in development
- Custom build script for production bundling

**Note**: The application has TensorFlow dependencies installed but AI-powered shape detection is not yet implemented in the codebase. The architecture supports adding this functionality without major refactoring.
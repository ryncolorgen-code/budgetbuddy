# Overview

This is a Progressive Web Application (PWA) for daily budget planning and tracking. The application allows users to record income and expenses, categorize transactions, view spending patterns through charts and reports, and track their financial goals. It's designed as a mobile-first application with offline capabilities using service workers and local storage for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses React with TypeScript as the primary frontend framework, built with Vite for development and bundling. The UI is constructed using shadcn/ui components built on top of Radix UI primitives, providing a consistent and accessible design system. Tailwind CSS handles styling with CSS custom properties for theme support (light/dark modes).

The application follows a client-side routing pattern using Wouter for navigation between different sections: Dashboard, Add Entry, History, and Reports. The layout uses a mobile-first approach with a bottom navigation bar for easy thumb navigation on mobile devices.

State management is handled through React hooks and context providers, with React Query managing server state and caching (though the current implementation is client-only). The theme system uses React Context to provide dark/light mode switching with persistence to localStorage.

## Data Storage
The application uses a client-side storage approach with localStorage as the primary data persistence layer. A custom BudgetStorage class abstracts localStorage operations and provides methods for CRUD operations on budget entries. Data validation is handled through Zod schemas defined in the shared directory.

The storage layer includes methods for:
- Creating, reading, updating, and deleting budget entries
- Date-range filtering for reports and history views
- Settings persistence for user preferences
- Data export functionality for CSV downloads

## PWA Features
The application implements Progressive Web App capabilities through:
- Service worker registration for offline functionality and caching
- Web app manifest for installability and native app-like experience
- Cache-first strategy for static assets and offline support
- Responsive design optimized for mobile devices

## Chart and Visualization System
Chart.js integration provides data visualization capabilities for:
- Category-based expense breakdown (pie/doughnut charts)
- Daily income/expense trends (line charts)
- Monthly spending patterns and comparisons

Charts are rendered using HTML5 Canvas with responsive design and theme-aware color schemes that adapt to light/dark mode settings.

## Component Architecture
The UI is built using a compound component pattern with shadcn/ui providing:
- Form components with react-hook-form integration and Zod validation
- Data display components (cards, tables, badges)
- Navigation and layout components
- Interactive elements (dialogs, dropdowns, toast notifications)

Components are organized by functionality with shared UI components in the components/ui directory and page-specific components in their respective page directories.

## Backend Preparation
While currently client-only, the architecture includes Express.js server setup with:
- Route registration system ready for API endpoints
- Database configuration using Drizzle ORM with PostgreSQL support
- Session management preparation with connect-pg-simple
- Development middleware for Vite integration

The shared schema directory contains TypeScript types and Zod validation schemas that can be used on both client and server sides when backend functionality is implemented.

# External Dependencies

## Core Framework Dependencies
- **React 18**: Frontend framework with TypeScript support
- **Vite**: Build tool and development server with React plugin
- **Wouter**: Lightweight client-side routing library

## UI and Styling
- **shadcn/ui**: Component library built on Radix UI primitives
- **Radix UI**: Unstyled, accessible UI components
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography

## Data Management
- **Zod**: Schema validation and TypeScript type inference
- **React Hook Form**: Form state management and validation
- **TanStack React Query**: Server state management and caching
- **nanoid**: Unique ID generation for client-side records

## Visualization and Charts
- **Chart.js**: Canvas-based charting library for financial data visualization
- **date-fns**: Date manipulation and formatting utilities

## Development and Build Tools
- **TypeScript**: Static type checking and enhanced development experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration

## Backend Infrastructure (Prepared)
- **Express.js**: Web application framework for API endpoints
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL support
- **Neon Database**: Serverless PostgreSQL database service
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Development Utilities
- **Replit Plugins**: Development tools for Replit environment integration
- **Runtime error overlays**: Enhanced debugging experience during development
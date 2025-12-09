# Typicode Data Explorer

A robust React application built to fetch, filter, and analyze data from the [JSONPlaceholder](https://jsonplaceholder.typicode.com/) API. 

## Features

- **Multi-Endpoint Fetching**: Aggregates data from `/posts`, `/users`, and `/comments` endpoints.
- **Client-Side Caching**: Implements a generic caching mechanism using `localStorage` (5-minute TTL) to minimize redundant network requests.
- **Filtering**: Allows users to filter posts by specific authors.
- **Detailed Views**: Provides a drill-down view for posts showing the full body and associated comments.
- **AI Integration**: Uses Google's **Gemini 2.5 Flash** model to generate smart summaries and sentiment analysis of the post and its comments on demand.
- **Robust Error Handling**: Manages timeouts, 404s, and network failures with user-friendly error states.
- **Responsive Design**: Built with a mobile-first approach using Tailwind CSS.

## Setup & Run

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Configuration**
    To use the AI features, you must provide a Google Gemini API Key.
    Create a `.env` file in the root directory (or configure your environment variables):
    ```
    API_KEY=your_gemini_api_key_here
    ```

3.  **Run Development Server**
    ```bash
    npm start
    ```

4.  **Build**
    ```bash
    npm run build
    ```

## Implementation Details

### Architecture
- **App.tsx**: Central controller handling routing (view state) and initial data aggregation.
- **services/api.ts**: A typed wrapper around `fetch`. It handles:
    - Checking `localStorage` for valid cache hits.
    - Aborting requests that exceed 8 seconds.
    - Standardizing error objects.
- **services/geminiService.ts**: Specialized service for interacting with the Gemini API to process text.

### Assumptions
- The JSONPlaceholder API is read-only; therefore, no mutation (create/update/delete) logic was implemented.
- The user has a valid internet connection (though basic offline checks are handled via error catching).
- For the purpose of this assignment, the Gemini API key is accessed via `process.env.API_KEY`. In a strict production environment, this call would likely be proxied through a backend to prevent key exposure.

### Endpoints Used
- `GET /posts`: Main dashboard list.
- `GET /users`: Used to map `userId` to human-readable names and populate the filter dropdown.
- `GET /posts/{id}`: Fetch specific post details.
- `GET /posts/{id}/comments`: Fetch comments for the AI analysis context.

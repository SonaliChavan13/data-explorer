import { Post, User, Comment, ApiError, CacheEntry } from '../types';

const BASE_URL = 'https://dummyjson.com';
const CACHE_PREFIX = 'api_cache_v2_'; // Changed version to invalidate old Latin cache
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const TIMEOUT_MS = 8000;

// Helper to handle local storage caching
const getFromCache = <T>(key: string): T | null => {
  try {
    const item = localStorage.getItem(CACHE_PREFIX + key);
    if (!item) return null;

    const parsed: CacheEntry<T> = JSON.parse(item);
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return parsed.data;
  } catch (e) {
    console.warn('Cache read error', e);
    return null;
  }
};

const setToCache = <T>(key: string, data: T) => {
  try {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch (e) {
    console.warn('Cache write error', e);
  }
};

// Generic fetch wrapper with timeout and caching
async function fetchData<T>(endpoint: string): Promise<T> {
  // 1. Check Cache
  const cached = getFromCache<T>(endpoint);
  if (cached) {
    console.log(`[API] Serving ${endpoint} from cache`);
    return cached;
  }

  // 2. Setup Timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    // 3. Network Request
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw {
        message: `HTTP Error: ${response.status} ${response.statusText}`,
        status: response.status,
      } as ApiError;
    }

    const data = await response.json();

    // 4. Validate (Basic check)
    if (data === undefined || data === null) {
      throw { message: 'Received empty or malformed data' } as ApiError;
    }

    // 5. Store in Cache
    setToCache(endpoint, data);

    return data as T;

  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw { message: 'Request timed out. Please try again.' } as ApiError;
    }
    throw { message: error.message || 'Unknown network error' } as ApiError;
  }
}

// Interfaces for DummyJSON raw responses
interface DummyPostResponse { posts: any[] }
interface DummyUserResponse { users: any[] }
interface DummyCommentResponse { comments: any[] }

export const api = {
  getPosts: async (): Promise<Post[]> => {
    // Fetch 50 posts (DummyJSON defaults to 30)
    const data = await fetchData<DummyPostResponse>('/posts?limit=50');
    return data.posts.map((p) => ({
      userId: p.userId,
      id: p.id,
      title: p.title,
      body: p.body,
    }));
  },
  
  getUsers: async (): Promise<User[]> => {
    // Fetch all users to ensure we can map authors correctly
    const data = await fetchData<DummyUserResponse>('/users?limit=0');
    return data.users.map((u) => ({
      id: u.id,
      name: `${u.firstName} ${u.lastName}`,
      username: u.username,
      email: u.email,
      website: u.domain || 'example.com',
    }));
  },

  getPost: async (id: number): Promise<Post> => {
    const p = await fetchData<any>(`/posts/${id}`);
    return {
      userId: p.userId,
      id: p.id,
      title: p.title,
      body: p.body,
    };
  },

  getComments: async (postId: number): Promise<Comment[]> => {
    const data = await fetchData<DummyCommentResponse>(`/posts/${postId}/comments`);
    return data.comments.map((c) => ({
      postId: c.postId,
      id: c.id,
      // DummyJSON comments have a 'user' object with username, but no direct name/email fields on the comment root
      name: c.user.username, 
      email: `${c.user.username}@example.com`, // Synthetic email
      body: c.body,
    }));
  },
};
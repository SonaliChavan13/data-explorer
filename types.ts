export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  website: string;
}

export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}

export interface ApiError {
  message: string;
  status?: number;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

/**
 * CommunityPage
 */

export interface Reply {
  id: number;
  author: string;
  content: string;
  created_at: string;
  is_mine: boolean
}

export interface Comment {
  id: number;
  author: string;
  content: string
  created_at: string;
  replies: Reply[];
  is_mine: boolean
}

export interface MediaItem {
  id: number;
  media_type: string
  image_url: string | null;
  embed_url: string | null
  youtube_url: string | null;
  caption: string
  author: string;
  is_mine: boolean
}

export interface Post {
  id: number;
  title: string;
  description: string
  task_type: string;
  level: number
  likes_count: number;
  liked: boolean
  comments_count: number;
  comments: Comment[]
  media: MediaItem[]
  created_at: string
  is_participant: boolean
  partner: string
}

/**
 * MatchesPage
 */

export interface Candidate {
  username: string
  city: string
  native_language: string
  learning_language: string
  interests: string
  similarity: number
}

export interface Pair {
  id: number
  partner: string
  level: number
  status: string
  score: number
}

/**
 * User
 */

export interface Profile {
  id: number
  username: string
  email: string
  native_language: string
  learning_language: string
  city: string
  canton: string
  interests: string
  skills: string
  needs: string
  bio: string
  is_active: boolean
  created_at: string
}

/**
 * Task
 */

export interface Task {
    task_id: number
    pair_id: number
    partner: string
    title: string
    description: string
    task_type: string
    level: number
    has_feedback: boolean
}

/**
 * Media
 */

export interface MediaItem {
    id: number
    media_type: string
    image_url: string | null
    embed_url: string | null
    youtube_url: string | null
    caption: string
    author: string
    is_mine: boolean
}

export interface MediaProps {
    media: MediaItem[]
    canDelete?: boolean
    onDelete?: (id: number) => void
    onReport?: (id: number) => void
}

/**
 * AuthState
 */
export interface AuthState {
  token: string | null
  username: string | null
  language: string | null
  setAuth: (token: string, username: string) => void
  setLanguage: (lang: string) => void
  logout: () => void
}

/**
 * Post
 */

export type ReplyToType = { id: number; author: string } | null;

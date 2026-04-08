-- ReadActually Database Schema
-- Run once in Supabase SQL Editor (Dashboard → SQL Editor → New query).
-- Dashboard checklist: Site URL http://localhost:3000; Redirect URLs http://localhost:3000/**
-- Optional for local dev: Auth → Providers → Email → disable "Confirm email".

-- Enable pgvector extension for semantic search
CREATE EXTENSION IF NOT EXISTS vector;

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  interests TEXT[] DEFAULT '{}',
  reading_frequency TEXT DEFAULT 'daily' CHECK (reading_frequency IN ('daily', 'few_times_week', 'weekly')),
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Items table (saved content)
CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  url TEXT,
  title TEXT NOT NULL,
  content_preview TEXT,
  summary TEXT,
  tags TEXT[] DEFAULT '{}',
  cluster TEXT,
  source_domain TEXT,
  status TEXT DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  embedding VECTOR(1536),
  saved_at TIMESTAMPTZ DEFAULT NOW(),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Queue table (smart reading queue)
CREATE TABLE queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES items(id) ON DELETE CASCADE NOT NULL,
  reason TEXT,
  position INTEGER,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'read', 'skipped', 'pinned')),
  generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_items_user_id ON items(user_id);
CREATE INDEX idx_items_status ON items(status);
CREATE INDEX idx_items_cluster ON items(cluster);
CREATE INDEX idx_items_tags ON items USING GIN(tags);
CREATE INDEX idx_queue_user_id ON queue(user_id);
CREATE INDEX idx_queue_status ON queue(status);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for items
CREATE POLICY "Users can view own items" ON items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own items" ON items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own items" ON items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own items" ON items
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for queue
CREATE POLICY "Users can view own queue" ON queue
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own queue" ON queue
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own queue" ON queue
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own queue" ON queue
  FOR DELETE USING (auth.uid() = user_id);

-- Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function for semantic search using pgvector
CREATE OR REPLACE FUNCTION match_items(
  query_embedding VECTOR(1536),
  match_user_id UUID,
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  summary TEXT,
  tags TEXT[],
  cluster TEXT,
  url TEXT,
  status TEXT,
  saved_at TIMESTAMPTZ,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    items.id,
    items.title,
    items.summary,
    items.tags,
    items.cluster,
    items.url,
    items.status,
    items.saved_at,
    1 - (items.embedding <=> query_embedding) AS similarity
  FROM items
  WHERE items.user_id = match_user_id
    AND items.status != 'archived'
    AND items.embedding IS NOT NULL
  ORDER BY items.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Semantic search RPC: allow JWT-authenticated API callers (PostgREST / supabase-js)
GRANT EXECUTE ON FUNCTION public.match_items(vector, uuid, int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.match_items(vector, uuid, int) TO service_role;

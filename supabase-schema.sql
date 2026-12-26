-- Multi-Month Recap Support Schema
-- Run this SQL in your Supabase SQL Editor

-- Recaps table to track monthly recaps
CREATE TABLE IF NOT EXISTS recaps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  year INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  revealed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, month, year)
);

-- Photos table to link photos to recaps
CREATE TABLE IF NOT EXISTS photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recap_id UUID NOT NULL REFERENCES recaps(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_recaps_user_month_year ON recaps(user_id, year, month DESC);
CREATE INDEX IF NOT EXISTS idx_recaps_user_id ON recaps(user_id);
CREATE INDEX IF NOT EXISTS idx_photos_recap_id ON photos(recap_id);
CREATE INDEX IF NOT EXISTS idx_photos_user_id ON photos(user_id);
CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE recaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to allow re-running this script)
DROP POLICY IF EXISTS "Users can view their own recaps" ON recaps;
DROP POLICY IF EXISTS "Users can view friends recaps" ON recaps;
DROP POLICY IF EXISTS "Users can insert their own recaps" ON recaps;
DROP POLICY IF EXISTS "Users can update their own recaps" ON recaps;
DROP POLICY IF EXISTS "Users can delete their own recaps" ON recaps;
DROP POLICY IF EXISTS "Users can view their own photos" ON photos;
DROP POLICY IF EXISTS "Users can view friends photos" ON photos;
DROP POLICY IF EXISTS "Users can insert their own photos" ON photos;
DROP POLICY IF EXISTS "Users can update their own photos" ON photos;
DROP POLICY IF EXISTS "Users can delete their own photos" ON photos;

-- RLS Policies for recaps
-- Users can see their own recaps
CREATE POLICY "Users can view their own recaps"
  ON recaps FOR SELECT
  USING (auth.uid() = user_id);

-- Users can see recaps of their accepted friends
CREATE POLICY "Users can view friends recaps"
  ON recaps FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM friendships
      WHERE status = 'accepted'
      AND (
        (requester_id = auth.uid() AND addressee_id = recaps.user_id)
        OR
        (addressee_id = auth.uid() AND requester_id = recaps.user_id)
      )
    )
  );

-- Users can insert their own recaps
CREATE POLICY "Users can insert their own recaps"
  ON recaps FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own recaps
CREATE POLICY "Users can update their own recaps"
  ON recaps FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own recaps
CREATE POLICY "Users can delete their own recaps"
  ON recaps FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for photos
-- Users can see their own photos
CREATE POLICY "Users can view their own photos"
  ON photos FOR SELECT
  USING (auth.uid() = user_id);

-- Users can see photos of their accepted friends
CREATE POLICY "Users can view friends photos"
  ON photos FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM friendships
      WHERE status = 'accepted'
      AND (
        (requester_id = auth.uid() AND addressee_id = photos.user_id)
        OR
        (addressee_id = auth.uid() AND requester_id = photos.user_id)
      )
    )
  );

-- Users can insert their own photos
CREATE POLICY "Users can insert their own photos"
  ON photos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own photos
CREATE POLICY "Users can update their own photos"
  ON photos FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own photos
CREATE POLICY "Users can delete their own photos"
  ON photos FOR DELETE
  USING (auth.uid() = user_id);

-- Recap reactions table for emoji reactions and comments on friends' recaps
CREATE TABLE IF NOT EXISTS recap_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recap_id UUID NOT NULL REFERENCES recaps(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('emoji', 'comment')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Prevent duplicate emoji reactions (same user, same recap, same emoji)
CREATE UNIQUE INDEX IF NOT EXISTS unique_emoji_reaction
  ON recap_reactions(recap_id, user_id, content) WHERE type = 'emoji';

CREATE INDEX IF NOT EXISTS idx_recap_reactions_recap_id ON recap_reactions(recap_id);
CREATE INDEX IF NOT EXISTS idx_recap_reactions_user_id ON recap_reactions(user_id);

-- Enable RLS
ALTER TABLE recap_reactions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view reactions on their own recaps" ON recap_reactions;
DROP POLICY IF EXISTS "Users can view their own reactions" ON recap_reactions;
DROP POLICY IF EXISTS "Users can insert reactions on friends recaps" ON recap_reactions;
DROP POLICY IF EXISTS "Users can delete their own reactions" ON recap_reactions;

-- Recap owners can see all reactions on their recaps
CREATE POLICY "Users can view reactions on their own recaps"
  ON recap_reactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM recaps
      WHERE recaps.id = recap_reactions.recap_id
      AND recaps.user_id = auth.uid()
    )
  );

-- Users can see their own reactions
CREATE POLICY "Users can view their own reactions"
  ON recap_reactions FOR SELECT
  USING (auth.uid() = user_id);

-- Users can react to friends' recaps
CREATE POLICY "Users can insert reactions on friends recaps"
  ON recap_reactions FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM recaps
      JOIN friendships ON (
        (friendships.requester_id = auth.uid() AND friendships.addressee_id = recaps.user_id)
        OR
        (friendships.addressee_id = auth.uid() AND friendships.requester_id = recaps.user_id)
      )
      WHERE recaps.id = recap_reactions.recap_id
      AND friendships.status = 'accepted'
    )
  );

-- Users can delete their own reactions
CREATE POLICY "Users can delete their own reactions"
  ON recap_reactions FOR DELETE
  USING (auth.uid() = user_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if it exists (to allow re-running this script)
DROP TRIGGER IF EXISTS update_recaps_updated_at ON recaps;

-- Trigger to update updated_at on recaps
CREATE TRIGGER update_recaps_updated_at
  BEFORE UPDATE ON recaps
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- STORAGE BUCKET POLICIES
-- ============================================
-- Note: Make sure the 'avatars' and 'photos' buckets exist in Supabase Storage
-- You can create them in the Supabase Dashboard under Storage

-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "Users can upload their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can read their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can read their own photos" ON storage.objects;
DROP POLICY IF EXISTS "Friends can read each other's photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own photos" ON storage.objects;

-- Storage Policies for 'avatars' bucket
-- Users can upload avatars to their own folder ({user_id}/...)
CREATE POLICY "Users can upload their own avatars"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can read their own avatars
CREATE POLICY "Users can read their own avatars"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'avatars' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can update their own avatars
CREATE POLICY "Users can update their own avatars"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete their own avatars
CREATE POLICY "Users can delete their own avatars"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage Policies for 'photos' bucket
-- Users can upload photos to their own folder ({user_id}/...)
CREATE POLICY "Users can upload their own photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'photos' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can read their own photos
CREATE POLICY "Users can read their own photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'photos' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Friends can read each other's photos
CREATE POLICY "Friends can read each other's photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'photos' AND
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM friendships
      WHERE status = 'accepted'
      AND (
        (requester_id = auth.uid() AND addressee_id::text = (storage.foldername(name))[1])
        OR
        (addressee_id = auth.uid() AND requester_id::text = (storage.foldername(name))[1])
      )
    )
  );

-- Users can update their own photos
CREATE POLICY "Users can update their own photos"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'photos' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete their own photos
CREATE POLICY "Users can delete their own photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'photos' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================
-- MIGRATION: Pivot to event-based recaps
-- Run this in Supabase SQL Editor
-- ============================================

-- Add title column
ALTER TABLE recaps ADD COLUMN IF NOT EXISTS title TEXT;

-- Add closes_at column (when the recap locks and photos are revealed)
ALTER TABLE recaps ADD COLUMN IF NOT EXISTS closes_at TIMESTAMP WITH TIME ZONE;

-- Allow multiple recaps per user (drop the month/year unique constraint)
ALTER TABLE recaps DROP CONSTRAINT IF EXISTS recaps_user_id_month_year_key;

-- Make month and year optional (new recaps don't need them)
ALTER TABLE recaps ALTER COLUMN month DROP NOT NULL;
ALTER TABLE recaps ALTER COLUMN year DROP NOT NULL;
ALTER TABLE recaps DROP CONSTRAINT IF EXISTS recaps_month_check;


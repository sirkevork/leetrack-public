-- Enable RLS on storage.objects if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to upload files to the audio-uploads bucket
CREATE POLICY "Allow authenticated uploads" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'audio-uploads');

-- Allow anyone to view files in the audio-uploads bucket (since we need to send public URLs to Python)
CREATE POLICY "Allow public viewing" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'audio-uploads');

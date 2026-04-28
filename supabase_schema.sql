-- SQL Script to set up the necessary tables in Supabase
-- You can simply copy and paste this entire file into the Supabase SQL Editor and click "Run"

-- 1. Create the Analysis Results Table
create table if not exists analysis_results (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  content text not null,
  truth_score integer not null,
  credibility_level text not null,
  summary text not null,
  result_data jsonb not null
);

-- Enable Row Level Security (RLS)
alter table analysis_results enable row level security;

-- Create policies for analysis_results
create policy "Allow public read access on analysis_results" on analysis_results
  for select using (true);

create policy "Allow public insert access on analysis_results" on analysis_results
  for insert with check (true);


-- 2. Create the Sources Directory Table
create table if not exists sources (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  domain text not null unique,
  score integer not null,
  bias text not null,
  region text not null,
  status text not null,
  parent_id text,
  established text
);

-- Enable Row Level Security (RLS)
alter table sources enable row level security;

-- Create policies for sources
create policy "Allow public read access on sources" on sources
  for select using (true);

create policy "Allow public insert access on sources" on sources
  for insert with check (true);

-- Optional: Insert some starter data to populate the Source Database
insert into sources (name, domain, score, bias, region, status) values 
('Reuters', 'reuters.com', 95, 'CENTER', 'Global', 'VERIFIED'),
('The Associated Press', 'apnews.com', 96, 'CENTER', 'Global', 'VERIFIED'),
('NPR', 'npr.org', 92, 'CENTER', 'USA', 'VERIFIED'),
('BBC News', 'bbc.com', 91, 'CENTER', 'UK', 'VERIFIED')
on conflict do nothing;

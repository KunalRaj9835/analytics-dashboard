import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);


export interface DataItem {
  id?: number;
  end_year?: string | number;
  intensity?: number;
  sector?: string;
  topic?: string;
  insight?: string;
  region?: string;
  country?: string;
  relevance?: number;
  pestle?: string;
  source?: string;
  likelihood?: number;
  city?: string;
  year?: string | number;
  swot?: string;
}
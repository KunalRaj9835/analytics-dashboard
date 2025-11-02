import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '../lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    

    let query = supabase.from('analytics_data').select('*');

    const endYear = searchParams.get('endYear');
    const topic = searchParams.get('topic');
    const sector = searchParams.get('sector');
    const region = searchParams.get('region');
    const pestle = searchParams.get('pestle');
    const source = searchParams.get('source');
    const swot = searchParams.get('swot');
    const country = searchParams.get('country');
    const city = searchParams.get('city');

    if (endYear) query = query.eq('end_year', endYear);
    if (topic) query = query.eq('topic', topic);
    if (sector) query = query.eq('sector', sector);
    if (region) query = query.eq('region', region);
    if (pestle) query = query.eq('pestle', pestle);
    if (source) query = query.eq('source', source);
    if (swot) query = query.eq('swot', swot);
    if (country) query = query.eq('country', country);
    if (city) query = query.eq('city', city);

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
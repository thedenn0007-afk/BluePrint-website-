import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const supabase = createServerSupabaseClient()

    const { data, error } = await supabase
      .from('website_projects')
      .insert([{
        business_name: body.business_name,
        business_type: body.business_type,
        business_description: body.business_description,
        location: body.location,
        services_offered: body.services_offered,
        customer_location: body.customer_location,
        customer_city: body.customer_city,
        target_customers: body.target_customers,
        website_goal: body.website_goal,
        pages: body.pages,
        features: body.features,
        design_styles: body.design_styles,
        color_mode: body.color_mode,
        color_preset: body.color_preset,
        color_primary: body.color_primary,
        color_secondary: body.color_secondary,
        color_tertiary: body.color_tertiary,
        platform_preference: body.platform_preference,
        brand_assets_available: body.brand_assets_available,
        brand_personality: body.brand_personality,
        tone_of_voice: body.tone_of_voice,
        unique_selling_points: body.unique_selling_points,
        business_goals: body.business_goals,
        seo_location: body.seo_location,
        competitors: body.competitors,
        inspiration_images: body.inspiration_images,
        generated_prompt: body.generated_prompt,
      }])
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, project: data })
  } catch (err) {
    console.error('Save project error:', err)
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('user_id')

    let query = supabase.from('website_projects').select('*').order('created_at', { ascending: false })
    if (userId) query = query.eq('user_id', userId)

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ success: true, projects: data })
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 })
  }
}

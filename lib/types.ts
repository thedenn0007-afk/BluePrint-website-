// ─── Project Types ────────────────────────────────────────────────────────────

export interface InspirationImage {
  id: string
  url: string
  tag: ImageTag
  rank: number
  file?: File
  preview?: string
}

export type ImageTag =
  | 'Hero image'
  | 'Inspiration'
  | 'Layout reference'
  | 'Color inspiration'
  | 'UI style'
  | 'Photography style'

export type ColorMode = 'preset' | 'style-based' | 'custom'

export type CustomerLocation = 'Local area' | 'City' | 'State' | 'Country' | 'Global'

export interface ProjectFormData {
  // Business
  business_name: string
  business_type: string
  business_description: string
  location: string

  // Website
  website_goal: string
  pages: string[]
  features: string[]

  // Design
  design_styles: string[]
  color_mode: ColorMode
  color_preset: string
  color_primary: string
  color_secondary: string
  color_tertiary: string

  // Audience & Services (replaces seo_keywords)
  services_offered: string[]
  customer_location: CustomerLocation | string
  customer_city: string
  target_customers: string[]

  // Platform
  platform_preference: string

  // Brand (extra details page)
  brand_assets_available: boolean | null
  brand_personality: string
  tone_of_voice: string
  unique_selling_points: string
  business_goals: string
  seo_location: string
  competitors: string

  // Images
  inspiration_images: InspirationImage[]
}

export interface SavedProject extends ProjectFormData {
  id: string
  user_id?: string
  generated_prompt: string
  created_at: string
  updated_at: string
}

// ─── Flashcard Types ─────────────────────────────────────────────────────────

export interface FlashCard {
  id: keyof ProjectFormData
  title: string
  description?: string
  recommended?: string
  options: string[]
  multi: boolean
  allow_custom: boolean
  tip?: string
}

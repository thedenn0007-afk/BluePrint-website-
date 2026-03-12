import type { ProjectFormData } from './types'

export function generateMasterPrompt(data: Partial<ProjectFormData>): string {
  const pages = Array.isArray(data.pages) ? data.pages.join(', ') : 'Home, About, Contact'
  const features = Array.isArray(data.features) ? data.features.join(', ') : 'Contact form'
  const designStyles = Array.isArray(data.design_styles) ? data.design_styles.join(' + ') : data.design_styles || 'Modern'
  const services = Array.isArray(data.services_offered) ? data.services_offered.join(', ') : ''
  const targetCustomers = Array.isArray(data.target_customers) ? data.target_customers.join(', ') : ''

  const colorInfo = buildColorInfo(data)
  const locationInfo = data.customer_location === 'City' && data.customer_city
    ? `${data.customer_city} (City-level)`
    : data.customer_location || 'Not specified'

  return `You are an expert web strategist, UX designer, SEO specialist, and full-stack web developer.
Your task is to create a complete website blueprint based on the following business information.
The output must be structured, detailed, and practical for developers and business owners.

${'═'.repeat(60)}
BUSINESS INFORMATION
${'═'.repeat(60)}
Business Name:        ${data.business_name || 'N/A'}
Industry / Type:      ${data.business_type || 'N/A'}
Description:          ${data.business_description || 'N/A'}
Location:             ${data.location || 'N/A'}

${'═'.repeat(60)}
BRAND & PERSONALITY
${'═'.repeat(60)}
Brand Personality:    ${data.brand_personality || 'N/A'}
Tone of Voice:        ${data.tone_of_voice || 'N/A'}
Unique Selling Points: ${data.unique_selling_points || 'N/A'}
Business Goals:       ${data.business_goals || 'N/A'}
Brand Assets:         ${data.brand_assets_available ? 'Yes — logo, photos, colors available' : 'No — needs to be created'}

${'═'.repeat(60)}
WEBSITE OBJECTIVE
${'═'.repeat(60)}
Primary Goal:         ${data.website_goal || 'N/A'}

${'═'.repeat(60)}
WEBSITE STRUCTURE
${'═'.repeat(60)}
Pages Required:       ${pages}

${'═'.repeat(60)}
FEATURES & FUNCTIONALITY
${'═'.repeat(60)}
Required Features:    ${features}

${'═'.repeat(60)}
DESIGN REQUIREMENTS
${'═'.repeat(60)}
Design Style(s):      ${designStyles}
${colorInfo}

${'═'.repeat(60)}
SERVICES / PRODUCTS OFFERED
${'═'.repeat(60)}
${services || 'Not specified'}

${'═'.repeat(60)}
AUDIENCE & MARKET
${'═'.repeat(60)}
Target Customers:     ${targetCustomers || 'N/A'}
Customer Location:    ${locationInfo}
Competitors:          ${data.competitors || 'Not specified'}

${'═'.repeat(60)}
TECHNICAL PREFERENCES
${'═'.repeat(60)}
Preferred Platform:   ${data.platform_preference || 'Next.js'}

${'═'.repeat(60)}
SEO INSTRUCTION FOR AI
${'═'.repeat(60)}
Do NOT use generic keywords. Instead, generate SEO keywords automatically based on:
- Services offered: ${services}
- Customer location: ${locationInfo}
- Target audience: ${targetCustomers}
- Business type: ${data.business_type || 'N/A'}

Generate hyper-specific, high-intent keywords that match real search behavior.

${'═'.repeat(60)}
OUTPUT REQUIREMENTS
${'═'.repeat(60)}
Provide the following 10 sections in full detail:

1. WEBSITE STRATEGY
   Explain the recommended approach for this specific business.
   Include positioning, differentiators, and conversion strategy.

2. WEBSITE STRUCTURE
   Describe the purpose and content focus of each required page.

3. PAGE-BY-PAGE CONTENT PLAN
   For each page, provide:
   - Section layout (Hero, About block, CTA, etc.)
   - Headline ideas
   - Key content to include
   - Call-to-action recommendation

4. UX / UI LAYOUT
   Describe:
   - Navigation structure
   - Layout hierarchy
   - Mobile-first recommendations
   - User flow from landing to conversion

5. VISUAL DESIGN SYSTEM
   Recommend:
   - Color palette (based on style: ${designStyles})
   - ${colorInfo}
   - Typography pairings
   - Spacing and component style
   - Image / illustration direction

6. FEATURE IMPLEMENTATION PLAN
   For each feature listed, explain:
   - How it works for the user
   - Recommended tools or integrations
   - Priority level (Must have / Nice to have)

7. SEO STRATEGY
   Include:
   - Generated primary keywords (based on services + location + audience)
   - Page-level keyword targets
   - Meta title and description formulas
   - Local SEO recommendations (if applicable)
   - Content strategy for blog/resources

8. RECOMMENDED TECH STACK
   Based on platform preference (${data.platform_preference || 'Next.js'}), suggest:
   - Frontend framework and libraries
   - CMS or backend setup
   - Database / storage
   - Hosting and deployment
   - Third-party integrations

9. DEPLOYMENT PLAN
   Step-by-step guide to:
   - Set up the development environment
   - Configure hosting
   - Connect domain
   - Launch checklist

10. FUTURE IMPROVEMENTS
    Suggest 5–8 features or enhancements to add in Phase 2.

${'═'.repeat(60)}
IMPORTANT INSTRUCTIONS
${'═'.repeat(60)}
- Be specific to this business. Avoid generic advice.
- Use the brand personality and tone when suggesting copy.
- All content suggestions should reflect the target audience.
- Prioritize conversion — every page should have a clear next step.
- Format the output with clear headers and bullet points.
- Make it immediately actionable for a developer and business owner.`
}

function buildColorInfo(data: Partial<ProjectFormData>): string {
  if (data.color_mode === 'custom' && data.color_primary) {
    return `Color Mode:           Custom\nPrimary Color:        ${data.color_primary}\nSecondary Color:      ${data.color_secondary || 'N/A'}\nTertiary Color:       ${data.color_tertiary || 'N/A'}`
  }
  if (data.color_mode === 'preset' && data.color_preset) {
    return `Color Palette:        ${data.color_preset} (preset)`
  }
  return `Color Direction:      Style-based (generate palette for ${Array.isArray(data.design_styles) ? data.design_styles.join(' + ') : 'Modern'} style)`
}

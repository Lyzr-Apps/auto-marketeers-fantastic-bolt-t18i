'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import parseLLMJson from '@/lib/jsonParser'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { FiEdit3, FiImage, FiSend, FiClock, FiCopy, FiCheck, FiChevronDown, FiChevronUp, FiX, FiDownload, FiRefreshCw, FiArrowRight, FiExternalLink, FiAlertCircle, FiLoader, FiSearch, FiTag, FiTrendingUp, FiTarget, FiFileText, FiZap, FiActivity } from 'react-icons/fi'

// ============================================================
// THEME
// ============================================================
const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 10%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '0 0% 100%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--border': '30 35% 88%',
  '--input': '30 35% 88%',
  '--ring': '24 95% 53%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
  '--popover': '30 40% 98%',
  '--popover-foreground': '20 40% 10%',
  '--radius': '0.875rem',
} as React.CSSProperties

// ============================================================
// AGENT IDS
// ============================================================
const CONTENT_PIPELINE_ID = '699881a5cbf2112bbf46886d'
const GRAPHICS_GENERATOR_ID = '699881bc1b41f953752f21d5'
const SOCIAL_PUBLISHER_ID = '699881cd4f3283889d70ac58'

// ============================================================
// INTERFACES
// ============================================================
interface KeywordData {
  keyword: string
  volume: string
  difficulty: string
  relevance: string
}

interface CompetitorInsight {
  competitor: string
  content_type: string
  key_topics: string
}

interface RecommendedStructure {
  title_tag: string
  meta_description: string
  headings: string[]
  content_length: string
}

interface SeoResearch {
  keywords: KeywordData[]
  competitor_insights: CompetitorInsight[]
  recommended_structure: RecommendedStructure
  trending_topics: string[]
  seo_score: string
}

interface ContentData {
  title: string
  meta_description: string
  body: string
  content_type: string
  word_count: string
  keywords_used: string[]
  readability_score: string
  seo_score: string
  suggestions: string[]
}

interface ContentPipelineResponse {
  seo_research: SeoResearch
  content: ContentData
  overall_seo_score: string
  summary: string
}

interface GraphicItem {
  file_url: string
  description: string
  alt_text: string
  style: string
  prompt_used: string
}

interface SocialPublisherResponse {
  platform: string
  post_text: string
  post_url: string
  status: string
  hashtags: string[]
  character_count: string
  published_at: string
}

interface Campaign {
  id: string
  title: string
  type: string
  platform: string
  status: 'draft' | 'published' | 'failed'
  date: string
  content?: ContentPipelineResponse
  graphics?: GraphicItem[]
  publishResult?: SocialPublisherResponse
}

// ============================================================
// SAMPLE DATA
// ============================================================
const SAMPLE_CONTENT: ContentPipelineResponse = {
  seo_research: {
    keywords: [
      { keyword: 'content marketing strategy', volume: '12,000/mo', difficulty: 'Medium', relevance: 'High' },
      { keyword: 'digital marketing 2026', volume: '8,500/mo', difficulty: 'Low', relevance: 'High' },
      { keyword: 'content creation tips', volume: '6,200/mo', difficulty: 'Low', relevance: 'Medium' },
      { keyword: 'SEO content writing', volume: '4,800/mo', difficulty: 'High', relevance: 'High' },
    ],
    competitor_insights: [
      { competitor: 'HubSpot', content_type: 'Long-form blog post', key_topics: 'Content marketing frameworks, ROI measurement' },
      { competitor: 'Semrush', content_type: 'Guide + Tool', key_topics: 'Keyword research, competitive analysis' },
      { competitor: 'Moz', content_type: 'Research study', key_topics: 'Search ranking factors, link building' },
    ],
    recommended_structure: {
      title_tag: 'Content Marketing Strategy: Complete Guide for 2026',
      meta_description: 'Learn how to build a winning content marketing strategy with actionable tips, tools, and frameworks for 2026.',
      headings: ['What is Content Marketing?', 'Building Your Strategy', 'Content Creation Process', 'Distribution Channels', 'Measuring Success'],
      content_length: '2500-3000 words',
    },
    trending_topics: ['AI-powered content', 'Video-first strategies', 'Personalization at scale', 'Voice search optimization'],
    seo_score: '85',
  },
  content: {
    title: 'Content Marketing Strategy: The Complete Guide for 2026',
    meta_description: 'Discover proven content marketing strategies to boost engagement and drive conversions in 2026.',
    body: '## Introduction\n\nContent marketing continues to evolve at a rapid pace. In 2026, brands must adapt their strategies to meet changing consumer expectations and leverage new technologies.\n\n## Building Your Strategy\n\nA successful content marketing strategy starts with understanding your audience. **Define your target personas**, analyze their pain points, and create content that provides genuine value.\n\n### Key Components\n\n- Audience research and persona development\n- Content audit and gap analysis\n- Editorial calendar planning\n- Distribution and promotion strategy\n- Performance measurement framework\n\n## Content Creation Process\n\nCreating high-quality content requires a systematic approach:\n\n1. Research topics and keywords thoroughly\n2. Outline content structure before writing\n3. Write engaging, SEO-optimized copy\n4. Add visual elements and multimedia\n5. Review, edit, and optimize\n\n## Measuring Success\n\nTrack these key metrics to measure your content marketing ROI:\n\n- Organic traffic growth\n- Engagement rates (time on page, scroll depth)\n- Conversion rates\n- Social shares and backlinks\n- Revenue attribution',
    content_type: 'Blog Post',
    word_count: '2800',
    keywords_used: ['content marketing', 'content strategy', 'digital marketing', 'SEO content'],
    readability_score: '72 (Flesch-Kincaid)',
    seo_score: '88',
    suggestions: ['Add more internal links', 'Include a FAQ section', 'Add schema markup recommendations'],
  },
  overall_seo_score: '86',
  summary: 'Comprehensive blog post covering content marketing strategy for 2026, targeting high-volume keywords with medium competition. Content is well-structured with strong readability and SEO optimization.',
}

const SAMPLE_GRAPHICS: GraphicItem[] = [
  {
    file_url: 'https://placehold.co/800x450/F97316/FFFFFF?text=Content+Marketing+Banner',
    description: 'Hero banner for content marketing blog post',
    alt_text: 'Content Marketing Strategy 2026 - Hero Banner',
    style: 'Hero Image',
    prompt_used: 'Modern hero banner for content marketing strategy guide, warm sunset gradient tones',
  },
  {
    file_url: 'https://placehold.co/600x600/EA580C/FFFFFF?text=Social+Graphic',
    description: 'Social media promotional graphic',
    alt_text: 'Content Marketing Tips - Social Post',
    style: 'Social Graphic',
    prompt_used: 'Square social media graphic highlighting content marketing tips with engaging design',
  },
]

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-s1',
    title: 'Content Marketing Strategy Guide',
    type: 'Blog Post',
    platform: 'Twitter',
    status: 'published',
    date: '2026-02-18',
  },
  {
    id: 'camp-s2',
    title: 'SEO Best Practices Infographic',
    type: 'Social Post',
    platform: '-',
    status: 'draft',
    date: '2026-02-19',
  },
  {
    id: 'camp-s3',
    title: 'Product Launch Video Script',
    type: 'Video Script',
    platform: '-',
    status: 'failed',
    date: '2026-02-17',
  },
]

// ============================================================
// HELPERS
// ============================================================
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function generateId() {
  return 'camp-' + Math.random().toString(36).substring(2, 9)
}

function getSeoScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-500'
}

function getSeoScoreBg(score: number): string {
  if (score >= 80) return 'bg-green-100 border-green-300'
  if (score >= 60) return 'bg-yellow-100 border-yellow-300'
  return 'bg-red-100 border-red-300'
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

function LoadingSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 rounded-lg animate-pulse" style={{ backgroundColor: 'hsl(30, 30%, 90%)', width: i === 0 ? '60%' : i === lines - 1 ? '40%' : '90%' }} />
        </div>
      ))}
    </div>
  )
}

function SeoScoreBadge({ score }: { score: string }) {
  const num = parseInt(score) || 0
  return (
    <div className={`inline-flex items-center justify-center w-14 h-14 rounded-full border-2 font-bold text-lg ${getSeoScoreBg(num)} ${getSeoScoreColor(num)}`}>
      {num}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'published') return <Badge className="bg-green-100 text-green-800 border-green-300 hover:bg-green-100">Published</Badge>
  if (status === 'failed') return <Badge className="bg-red-100 text-red-800 border-red-300 hover:bg-red-100">Failed</Badge>
  return <Badge variant="secondary">Draft</Badge>
}

// ============================================================
// SCREEN: Content Studio
// ============================================================
function ContentStudioScreen({
  generatedContent,
  setGeneratedContent,
  addCampaign,
  setActiveScreen,
  setContentForReview,
  setActiveAgentId,
  showSample,
}: {
  generatedContent: ContentPipelineResponse | null
  setGeneratedContent: (data: ContentPipelineResponse | null) => void
  addCampaign: (c: Campaign) => void
  setActiveScreen: (s: string) => void
  setContentForReview: (data: ContentPipelineResponse | null) => void
  setActiveAgentId: (id: string | null) => void
  showSample: boolean
}) {
  const [topic, setTopic] = useState('')
  const [contentType, setContentType] = useState('blog_post')
  const [keywords, setKeywords] = useState<string[]>([])
  const [keywordInput, setKeywordInput] = useState('')
  const [tone, setTone] = useState('professional')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [seoOpen, setSeoOpen] = useState(false)

  const displayData = showSample ? SAMPLE_CONTENT : generatedContent

  const handleAddKeyword = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && keywordInput.trim()) {
      e.preventDefault()
      if (!keywords.includes(keywordInput.trim())) {
        setKeywords(prev => [...prev, keywordInput.trim()])
      }
      setKeywordInput('')
    }
  }

  const removeKeyword = (kw: string) => {
    setKeywords(prev => prev.filter(k => k !== kw))
  }

  const contentTypeLabel = (val: string) => {
    switch (val) {
      case 'blog_post': return 'Blog Post'
      case 'social_post': return 'Social Post'
      case 'video_script': return 'Video Script'
      default: return val
    }
  }

  const handleGenerate = async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError(null)
    setActiveAgentId(CONTENT_PIPELINE_ID)

    const kwStr = keywords.length > 0 ? keywords.join(', ') : 'auto-detect relevant keywords'
    const message = `Create a ${contentTypeLabel(contentType)} about ${topic}. Target keywords: ${kwStr}. Tone: ${tone}. Please provide comprehensive SEO research and optimized content.`

    try {
      const result = await callAIAgent(message, CONTENT_PIPELINE_ID)
      setActiveAgentId(null)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          data = parseLLMJson(data)
        }

        const parsed: ContentPipelineResponse = {
          seo_research: {
            keywords: Array.isArray(data?.seo_research?.keywords) ? data.seo_research.keywords : [],
            competitor_insights: Array.isArray(data?.seo_research?.competitor_insights) ? data.seo_research.competitor_insights : [],
            recommended_structure: {
              title_tag: data?.seo_research?.recommended_structure?.title_tag ?? '',
              meta_description: data?.seo_research?.recommended_structure?.meta_description ?? '',
              headings: Array.isArray(data?.seo_research?.recommended_structure?.headings) ? data.seo_research.recommended_structure.headings : [],
              content_length: data?.seo_research?.recommended_structure?.content_length ?? '',
            },
            trending_topics: Array.isArray(data?.seo_research?.trending_topics) ? data.seo_research.trending_topics : [],
            seo_score: data?.seo_research?.seo_score ?? '0',
          },
          content: {
            title: data?.content?.title ?? data?.title ?? '',
            meta_description: data?.content?.meta_description ?? data?.meta_description ?? '',
            body: data?.content?.body ?? data?.content?.content ?? data?.body ?? '',
            content_type: data?.content?.content_type ?? contentTypeLabel(contentType),
            word_count: data?.content?.word_count ?? '',
            keywords_used: Array.isArray(data?.content?.keywords_used) ? data.content.keywords_used : [],
            readability_score: data?.content?.readability_score ?? '',
            seo_score: data?.content?.seo_score ?? '0',
            suggestions: Array.isArray(data?.content?.suggestions) ? data.content.suggestions : [],
          },
          overall_seo_score: data?.overall_seo_score ?? '0',
          summary: data?.summary ?? '',
        }

        setGeneratedContent(parsed)
        addCampaign({
          id: generateId(),
          title: parsed.content.title || topic,
          type: contentTypeLabel(contentType),
          platform: '-',
          status: 'draft',
          date: new Date().toISOString().split('T')[0],
          content: parsed,
        })
      } else {
        setError(result?.error ?? 'Failed to generate content. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleCopy = async () => {
    if (!displayData?.content?.body) return
    const fullContent = `# ${displayData.content.title}\n\n${displayData.content.meta_description}\n\n${displayData.content.body}`
    const success = await copyToClipboard(fullContent)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleUseInReview = () => {
    if (displayData) {
      setContentForReview(displayData)
      setActiveScreen('review')
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
      {/* Left: Brief Form */}
      <div className="lg:col-span-2">
        <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><FiEdit3 style={{ color: 'hsl(24, 95%, 53%)' }} /> Content Brief</CardTitle>
            <CardDescription>Describe your content and let AI handle the rest</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="topic" className="mb-1.5 block">Topic *</Label>
              <Input id="topic" placeholder="e.g., Content Marketing Strategy for 2026" value={showSample ? 'Content Marketing Strategy for 2026' : topic} onChange={(e) => setTopic(e.target.value)} disabled={loading} />
            </div>

            <div>
              <Label className="mb-1.5 block">Content Type</Label>
              <Select value={contentType} onValueChange={setContentType} disabled={loading}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="blog_post">Blog Post</SelectItem>
                  <SelectItem value="social_post">Social Post</SelectItem>
                  <SelectItem value="video_script">Video Script</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1.5 block">Target Keywords</Label>
              <Input placeholder="Type keyword and press Enter" value={keywordInput} onChange={(e) => setKeywordInput(e.target.value)} onKeyDown={handleAddKeyword} disabled={loading} />
              {keywords.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {keywords.map(kw => (
                    <Badge key={kw} variant="secondary" className="flex items-center gap-1 pr-1">
                      {kw}
                      <button onClick={() => removeKeyword(kw)} className="ml-0.5 hover:text-destructive"><FiX className="w-3 h-3" /></button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div>
              <Label className="mb-1.5 block">Tone</Label>
              <Select value={tone} onValueChange={setTone} disabled={loading}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="conversational">Conversational</SelectItem>
                  <SelectItem value="persuasive">Persuasive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleGenerate} disabled={loading || (!topic.trim() && !showSample)} className="w-full h-11 text-sm font-semibold" style={{ backgroundColor: 'hsl(24, 95%, 53%)', color: 'white' }}>
              {loading ? (
                <><FiLoader className="w-4 h-4 animate-spin mr-2" /> Generating Content...</>
              ) : (
                <><FiZap className="w-4 h-4 mr-1" /> Generate Content</>
              )}
            </Button>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p>{error}</p>
                  <button onClick={handleGenerate} className="underline text-xs mt-1">Retry</button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right: Results */}
      <div className="lg:col-span-3">
        <ScrollArea className="h-[calc(100vh-10rem)]">
          {loading && (
            <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Generating Your Content...</CardTitle>
                <CardDescription>The Content Pipeline Manager is coordinating SEO research and content writing</CardDescription>
              </CardHeader>
              <CardContent>
                <LoadingSkeleton lines={8} />
              </CardContent>
            </Card>
          )}

          {!loading && !displayData && (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center px-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: 'hsl(24, 95%, 53%, 0.1)' }}>
                <FiFileText className="w-8 h-8" style={{ color: 'hsl(24, 95%, 53%)' }} />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No Content Generated Yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm">Fill in your content brief on the left and click Generate Content to create SEO-optimized content with AI assistance.</p>
            </div>
          )}

          {!loading && displayData && (
            <div className="space-y-4 pr-2">
              {/* Content Output Card */}
              <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-xl leading-tight">{displayData?.content?.title ?? 'Untitled'}</CardTitle>
                      <CardDescription className="mt-1.5">{displayData?.content?.meta_description ?? ''}</CardDescription>
                    </div>
                    <SeoScoreBadge score={displayData?.overall_seo_score ?? '0'} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Metrics Row */}
                  <div className="flex flex-wrap gap-3">
                    <Badge variant="outline" className="flex items-center gap-1"><FiFileText className="w-3 h-3" /> {displayData?.content?.content_type ?? ''}</Badge>
                    <Badge variant="outline" className="flex items-center gap-1"><FiTag className="w-3 h-3" /> {displayData?.content?.word_count ?? '0'} words</Badge>
                    <Badge variant="outline" className="flex items-center gap-1"><FiTarget className="w-3 h-3" /> Readability: {displayData?.content?.readability_score ?? 'N/A'}</Badge>
                    <Badge variant="outline" className="flex items-center gap-1"><FiTrendingUp className="w-3 h-3" /> SEO: {displayData?.content?.seo_score ?? '0'}</Badge>
                  </div>

                  <Separator />

                  {/* Content Body */}
                  <div className="max-w-none">
                    {renderMarkdown(displayData?.content?.body ?? '')}
                  </div>

                  <Separator />

                  {/* Keywords Used */}
                  {(displayData?.content?.keywords_used?.length ?? 0) > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Keywords Used</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {Array.isArray(displayData?.content?.keywords_used) && displayData.content.keywords_used.map((kw, i) => (
                          <Badge key={i} className="text-xs" style={{ backgroundColor: 'hsl(24, 95%, 53%, 0.15)', color: 'hsl(24, 95%, 40%)' }}>{kw}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggestions */}
                  {(displayData?.content?.suggestions?.length ?? 0) > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Improvement Suggestions</h4>
                      <ul className="space-y-1">
                        {Array.isArray(displayData?.content?.suggestions) && displayData.content.suggestions.map((s, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <FiArrowRight className="w-3 h-3 mt-1 flex-shrink-0" style={{ color: 'hsl(24, 95%, 53%)' }} />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Summary */}
                  {displayData?.summary && (
                    <div className="p-3 rounded-xl" style={{ backgroundColor: 'hsl(30, 50%, 97%)' }}>
                      <h4 className="text-sm font-medium mb-1">Summary</h4>
                      <p className="text-sm text-muted-foreground">{displayData.summary}</p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="gap-2 flex-wrap">
                  <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading}>
                    <FiRefreshCw className="w-3.5 h-3.5 mr-1" /> Regenerate
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    {copied ? <><FiCheck className="w-3.5 h-3.5 mr-1" /> Copied</> : <><FiCopy className="w-3.5 h-3.5 mr-1" /> Copy Content</>}
                  </Button>
                  <Button size="sm" onClick={handleUseInReview} style={{ backgroundColor: 'hsl(24, 95%, 53%)', color: 'white' }}>
                    <FiArrowRight className="w-3.5 h-3.5 mr-1" /> Use in Review
                  </Button>
                </CardFooter>
              </Card>

              {/* SEO Research Panel */}
              <Collapsible open={seoOpen} onOpenChange={setSeoOpen}>
                <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-black/5 transition-colors rounded-t-xl">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2"><FiSearch className="w-4 h-4" style={{ color: 'hsl(24, 95%, 53%)' }} /> SEO Research Details</CardTitle>
                        {seoOpen ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="space-y-5 pt-0">
                      {/* Keywords Table */}
                      {Array.isArray(displayData?.seo_research?.keywords) && displayData.seo_research.keywords.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Keyword Research</h4>
                          <div className="border rounded-xl overflow-hidden">
                            <table className="w-full text-sm">
                              <thead className="bg-muted/50">
                                <tr>
                                  <th className="text-left p-2.5 font-medium">Keyword</th>
                                  <th className="text-left p-2.5 font-medium">Volume</th>
                                  <th className="text-left p-2.5 font-medium">Difficulty</th>
                                  <th className="text-left p-2.5 font-medium">Relevance</th>
                                </tr>
                              </thead>
                              <tbody>
                                {displayData.seo_research.keywords.map((kw, i) => (
                                  <tr key={i} className="border-t">
                                    <td className="p-2.5 font-medium">{kw?.keyword ?? ''}</td>
                                    <td className="p-2.5 text-muted-foreground">{kw?.volume ?? ''}</td>
                                    <td className="p-2.5"><Badge variant="outline" className="text-xs">{kw?.difficulty ?? ''}</Badge></td>
                                    <td className="p-2.5"><Badge variant="secondary" className="text-xs">{kw?.relevance ?? ''}</Badge></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Competitor Insights */}
                      {Array.isArray(displayData?.seo_research?.competitor_insights) && displayData.seo_research.competitor_insights.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Competitor Insights</h4>
                          <div className="grid gap-2">
                            {displayData.seo_research.competitor_insights.map((ci, i) => (
                              <div key={i} className="p-3 rounded-xl border bg-white/50">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-sm">{ci?.competitor ?? ''}</span>
                                  <Badge variant="outline" className="text-xs">{ci?.content_type ?? ''}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">{ci?.key_topics ?? ''}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Recommended Structure */}
                      {displayData?.seo_research?.recommended_structure && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Recommended Structure</h4>
                          <div className="p-3 rounded-xl border bg-white/50 space-y-2">
                            <div>
                              <span className="text-xs font-medium text-muted-foreground">Title Tag</span>
                              <p className="text-sm">{displayData.seo_research.recommended_structure?.title_tag ?? ''}</p>
                            </div>
                            <div>
                              <span className="text-xs font-medium text-muted-foreground">Meta Description</span>
                              <p className="text-sm">{displayData.seo_research.recommended_structure?.meta_description ?? ''}</p>
                            </div>
                            {Array.isArray(displayData.seo_research.recommended_structure?.headings) && displayData.seo_research.recommended_structure.headings.length > 0 && (
                              <div>
                                <span className="text-xs font-medium text-muted-foreground">Headings</span>
                                <ul className="mt-1 space-y-0.5">
                                  {displayData.seo_research.recommended_structure.headings.map((h, i) => (
                                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: 'hsl(24, 95%, 53%)' }} />
                                      {h}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            <div>
                              <span className="text-xs font-medium text-muted-foreground">Target Length</span>
                              <p className="text-sm">{displayData.seo_research.recommended_structure?.content_length ?? ''}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Trending Topics */}
                      {Array.isArray(displayData?.seo_research?.trending_topics) && displayData.seo_research.trending_topics.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Trending Topics</h4>
                          <div className="flex flex-wrap gap-1.5">
                            {displayData.seo_research.trending_topics.map((t, i) => (
                              <Badge key={i} variant="outline" className="flex items-center gap-1 text-xs">
                                <FiTrendingUp className="w-3 h-3" /> {t}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}

// ============================================================
// SCREEN: Graphics Studio
// ============================================================
function GraphicsStudioScreen({
  generatedContent,
  generatedGraphics,
  setGeneratedGraphics,
  setActiveAgentId,
  showSample,
}: {
  generatedContent: ContentPipelineResponse | null
  generatedGraphics: GraphicItem[]
  setGeneratedGraphics: (g: GraphicItem[]) => void
  setActiveAgentId: (id: string | null) => void
  showSample: boolean
}) {
  const [description, setDescription] = useState('')
  const [style, setStyle] = useState('banner')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const displayGraphics = showSample ? SAMPLE_GRAPHICS : generatedGraphics

  const handleAutoFill = () => {
    if (generatedContent?.content?.title) {
      setDescription(`Create a professional marketing visual for: ${generatedContent.content.title}. ${generatedContent.content.meta_description ?? ''}`)
    }
  }

  const styleLabel = (val: string) => {
    switch (val) {
      case 'banner': return 'Banner'
      case 'hero': return 'Hero Image'
      case 'infographic': return 'Infographic'
      case 'social': return 'Social Graphic'
      default: return val
    }
  }

  const handleGenerate = async () => {
    if (!description.trim()) return
    setLoading(true)
    setError(null)
    setActiveAgentId(GRAPHICS_GENERATOR_ID)

    const message = `Create a ${styleLabel(style)} graphic: ${description}`

    try {
      const result = await callAIAgent(message, GRAPHICS_GENERATOR_ID)
      setActiveAgentId(null)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          data = parseLLMJson(data)
        }

        const files = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs!.artifact_files : []

        const newGraphics: GraphicItem[] = files.map((f: { file_url?: string }) => ({
          file_url: f?.file_url ?? '',
          description: data?.description ?? description,
          alt_text: data?.alt_text ?? '',
          style: data?.style ?? styleLabel(style),
          prompt_used: data?.prompt_used ?? message,
        }))

        if (newGraphics.length === 0 && data) {
          newGraphics.push({
            file_url: '',
            description: data?.description ?? description,
            alt_text: data?.alt_text ?? '',
            style: data?.style ?? styleLabel(style),
            prompt_used: data?.prompt_used ?? message,
          })
        }

        setGeneratedGraphics([...newGraphics, ...generatedGraphics])
      } else {
        setError(result?.error ?? 'Failed to generate graphics. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Input Area */}
      <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><FiImage className="w-5 h-5" style={{ color: 'hsl(24, 95%, 53%)' }} /> Graphics Studio</CardTitle>
          <CardDescription>Generate marketing visuals with AI-powered image generation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label>Description *</Label>
              {generatedContent?.content?.title && (
                <Button variant="ghost" size="sm" onClick={handleAutoFill} className="text-xs h-7">
                  <FiZap className="w-3 h-3 mr-1" /> Auto-fill from Content
                </Button>
              )}
            </div>
            <Textarea placeholder="Describe the graphic you want to generate..." value={showSample ? 'A modern, professional hero banner for a content marketing strategy blog post. Use warm sunset tones with clean typography.' : description} onChange={(e) => setDescription(e.target.value)} rows={3} disabled={loading} />
          </div>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Label className="mb-1.5 block">Style</Label>
              <Select value={style} onValueChange={setStyle} disabled={loading}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="banner">Banner</SelectItem>
                  <SelectItem value="hero">Hero Image</SelectItem>
                  <SelectItem value="infographic">Infographic</SelectItem>
                  <SelectItem value="social">Social Graphic</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleGenerate} disabled={loading || (!description.trim() && !showSample)} className="h-10" style={{ backgroundColor: 'hsl(24, 95%, 53%)', color: 'white' }}>
              {loading ? <><FiLoader className="w-4 h-4 animate-spin mr-1" /> Generating...</> : <><FiImage className="w-4 h-4 mr-1" /> Generate</>}
            </Button>
          </div>
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div>
                <p>{error}</p>
                <button onClick={handleGenerate} className="underline text-xs mt-1">Retry</button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map(i => (
            <Card key={i} className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md overflow-hidden">
              <div className="h-48 animate-pulse" style={{ backgroundColor: 'hsl(30, 30%, 90%)' }} />
              <CardContent className="pt-3">
                <div className="h-4 w-2/3 rounded animate-pulse mb-2" style={{ backgroundColor: 'hsl(30, 30%, 90%)' }} />
                <div className="h-3 w-1/2 rounded animate-pulse" style={{ backgroundColor: 'hsl(30, 30%, 90%)' }} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Gallery */}
      {!loading && displayGraphics.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayGraphics.map((graphic, i) => (
            <Card key={i} className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md overflow-hidden group">
              {graphic.file_url ? (
                <div className="relative overflow-hidden">
                  <img src={graphic.file_url} alt={graphic.alt_text || graphic.description} className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                    <p className="text-white text-xs">{graphic.description}</p>
                  </div>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center bg-muted">
                  <div className="text-center p-4">
                    <FiImage className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-xs text-muted-foreground">Image generated but URL not available</p>
                  </div>
                </div>
              )}
              <CardContent className="pt-3 space-y-2">
                <p className="text-sm font-medium">{graphic.description}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">{graphic.style}</Badge>
                  {graphic.alt_text && <span className="text-xs text-muted-foreground truncate">{graphic.alt_text}</span>}
                </div>
                {graphic.prompt_used && (
                  <p className="text-xs text-muted-foreground line-clamp-2">Prompt: {graphic.prompt_used}</p>
                )}
              </CardContent>
              <CardFooter className="gap-2">
                {graphic.file_url && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={graphic.file_url} target="_blank" rel="noopener noreferrer"><FiDownload className="w-3 h-3 mr-1" /> Download</a>
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && displayGraphics.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: 'hsl(24, 95%, 53%, 0.1)' }}>
            <FiImage className="w-8 h-8" style={{ color: 'hsl(24, 95%, 53%)' }} />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Graphics Yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm">Describe the visual you need and let AI generate professional marketing graphics for your campaigns.</p>
        </div>
      )}
    </div>
  )
}

// ============================================================
// SCREEN: Review & Publish
// ============================================================
function ReviewPublishScreen({
  contentForReview,
  generatedGraphics,
  addCampaign,
  setActiveAgentId,
  showSample,
  setActiveScreen,
}: {
  contentForReview: ContentPipelineResponse | null
  generatedGraphics: GraphicItem[]
  addCampaign: (c: Campaign) => void
  setActiveAgentId: (id: string | null) => void
  showSample: boolean
  setActiveScreen: (s: string) => void
}) {
  const [tweetText, setTweetText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [publishResult, setPublishResult] = useState<SocialPublisherResponse | null>(null)
  const [initialized, setInitialized] = useState(false)

  const reviewContent = showSample ? SAMPLE_CONTENT : contentForReview
  const reviewGraphics = showSample ? SAMPLE_GRAPHICS : generatedGraphics

  useEffect(() => {
    if (reviewContent?.content?.title && !initialized) {
      const title = reviewContent.content.title
      const desc = reviewContent.content.meta_description ?? ''
      const kws = Array.isArray(reviewContent.content.keywords_used)
        ? reviewContent.content.keywords_used.slice(0, 3).map(k => `#${k.replace(/\s+/g, '')}`)
        : []
      const draft = `${title}\n\n${desc.substring(0, 100)}${desc.length > 100 ? '...' : ''}\n\n${kws.join(' ')}`
      setTweetText(draft.substring(0, 280))
      setInitialized(true)
    }
  }, [reviewContent, initialized])

  const charCount = tweetText.length
  const isOverLimit = charCount > 280

  const handlePublish = async () => {
    if (!tweetText.trim() || isOverLimit) return
    setLoading(true)
    setError(null)
    setPublishResult(null)
    setActiveAgentId(SOCIAL_PUBLISHER_ID)

    const message = `Publish this tweet to Twitter: ${tweetText}`

    try {
      const result = await callAIAgent(message, SOCIAL_PUBLISHER_ID)
      setActiveAgentId(null)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          data = parseLLMJson(data)
        }

        const parsed: SocialPublisherResponse = {
          platform: data?.platform ?? 'Twitter',
          post_text: data?.post_text ?? tweetText,
          post_url: data?.post_url ?? '',
          status: data?.status ?? 'published',
          hashtags: Array.isArray(data?.hashtags) ? data.hashtags : [],
          character_count: data?.character_count ?? String(charCount),
          published_at: data?.published_at ?? new Date().toISOString(),
        }

        setPublishResult(parsed)
        addCampaign({
          id: generateId(),
          title: reviewContent?.content?.title ?? 'Twitter Post',
          type: 'Social Post',
          platform: 'Twitter',
          status: 'published',
          date: new Date().toISOString().split('T')[0],
          content: reviewContent ?? undefined,
          publishResult: parsed,
        })
      } else {
        setError(result?.error ?? 'Failed to publish. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  return (
    <ScrollArea className="h-[calc(100vh-10rem)]">
      <div className="space-y-5 max-w-3xl mx-auto pr-2">
        {/* Content Preview */}
        <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><FiFileText className="w-5 h-5" style={{ color: 'hsl(24, 95%, 53%)' }} /> Content Preview</CardTitle>
          </CardHeader>
          <CardContent>
            {reviewContent ? (
              <div className="space-y-3">
                <h3 className="font-semibold">{reviewContent?.content?.title ?? 'Untitled'}</h3>
                <p className="text-sm text-muted-foreground">{reviewContent?.content?.meta_description ?? ''}</p>
                <div className="p-3 rounded-xl bg-muted/50 max-h-40 overflow-y-auto">
                  {renderMarkdown((reviewContent?.content?.body ?? '').substring(0, 500) + ((reviewContent?.content?.body?.length ?? 0) > 500 ? '...' : ''))}
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-xs">{reviewContent?.content?.word_count ?? '0'} words</Badge>
                  <Badge variant="outline" className="text-xs">SEO: {reviewContent?.overall_seo_score ?? '0'}</Badge>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-sm text-muted-foreground mb-2">No content generated yet.</p>
                <Button variant="link" size="sm" onClick={() => setActiveScreen('content')} style={{ color: 'hsl(24, 95%, 53%)' }}>Go to Content Studio</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Attached Graphics */}
        <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><FiImage className="w-4 h-4" style={{ color: 'hsl(24, 95%, 53%)' }} /> Attached Graphics</CardTitle>
          </CardHeader>
          <CardContent>
            {reviewGraphics.length > 0 ? (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {reviewGraphics.map((g, i) => (
                  <div key={i} className="flex-shrink-0 w-32 rounded-xl overflow-hidden border">
                    {g.file_url ? (
                      <img src={g.file_url} alt={g.alt_text || g.description} className="w-32 h-24 object-cover" />
                    ) : (
                      <div className="w-32 h-24 bg-muted flex items-center justify-center"><FiImage className="text-muted-foreground" /></div>
                    )}
                    <p className="text-xs p-1.5 truncate">{g.style}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-1">No graphics attached.</p>
                <Button variant="link" size="sm" onClick={() => setActiveScreen('graphics')} style={{ color: 'hsl(24, 95%, 53%)' }}>Go to Graphics Studio</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Platform Selection */}
        <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
          <CardHeader>
            <CardTitle className="text-base">Platform</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <div className="flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer" style={{ borderColor: 'hsl(24, 95%, 53%)', backgroundColor: 'hsl(24, 95%, 53%, 0.05)' }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'hsl(24, 95%, 53%)' }}>
                  <FiSend className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium">Twitter</p>
                  <p className="text-xs text-muted-foreground">Active</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-xl border opacity-50 cursor-not-allowed">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                  <FiExternalLink className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">LinkedIn</p>
                  <p className="text-xs text-muted-foreground">Coming Soon</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-xl border opacity-50 cursor-not-allowed">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                  <FiExternalLink className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">Instagram</p>
                  <p className="text-xs text-muted-foreground">Coming Soon</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tweet Editor */}
        <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
          <CardHeader>
            <CardTitle className="text-base">Tweet Editor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea placeholder="Write your tweet..." value={showSample && !tweetText ? 'Content Marketing Strategy: The Complete Guide for 2026\n\nDiscover proven strategies to boost engagement and drive conversions.\n\n#ContentMarketing #DigitalMarketing #SEO' : tweetText} onChange={(e) => setTweetText(e.target.value)} rows={5} disabled={loading} className={isOverLimit ? 'border-red-400 focus-visible:ring-red-400' : ''} />
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5 flex-wrap">
                {reviewContent && Array.isArray(reviewContent?.content?.keywords_used) && reviewContent.content.keywords_used.slice(0, 4).map((kw, i) => (
                  <Badge key={i} variant="outline" className="text-xs cursor-pointer hover:bg-muted transition-colors" onClick={() => {
                    const hashtag = `#${kw.replace(/\s+/g, '')}`
                    if (!tweetText.includes(hashtag)) {
                      setTweetText(prev => `${prev} ${hashtag}`)
                    }
                  }}>
                    #{kw.replace(/\s+/g, '')}
                  </Badge>
                ))}
              </div>
              <span className={`text-sm font-medium flex-shrink-0 ${isOverLimit ? 'text-red-500' : charCount > 250 ? 'text-yellow-600' : 'text-muted-foreground'}`}>
                {charCount}/280
              </span>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p>{error}</p>
                  <button onClick={handlePublish} className="underline text-xs mt-1">Retry</button>
                </div>
              </div>
            )}

            {publishResult && (
              <div className="p-4 rounded-xl border bg-green-50 border-green-200 space-y-2">
                <div className="flex items-center gap-2">
                  <FiCheck className="w-5 h-5 text-green-600" />
                  <h4 className="font-semibold text-green-800">Published Successfully</h4>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground">Platform</span>
                    <p className="font-medium">{publishResult?.platform ?? 'Twitter'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Status</span>
                    <p className="font-medium capitalize">{publishResult?.status ?? 'published'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Character Count</span>
                    <p className="font-medium">{publishResult?.character_count ?? ''}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Published At</span>
                    <p className="font-medium">{publishResult?.published_at ?? ''}</p>
                  </div>
                </div>
                {publishResult?.post_text && (
                  <div>
                    <span className="text-xs text-muted-foreground">Post Text</span>
                    <p className="text-sm mt-0.5">{publishResult.post_text}</p>
                  </div>
                )}
                {Array.isArray(publishResult?.hashtags) && publishResult.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {publishResult.hashtags.map((h, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{h}</Badge>
                    ))}
                  </div>
                )}
                {publishResult?.post_url && (
                  <a href={publishResult.post_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium" style={{ color: 'hsl(24, 95%, 53%)' }}>
                    View Post <FiExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button onClick={handlePublish} disabled={loading || isOverLimit || !tweetText.trim()} className="w-full h-11" style={{ backgroundColor: 'hsl(24, 95%, 53%)', color: 'white' }}>
              {loading ? <><FiLoader className="w-4 h-4 animate-spin mr-2" /> Publishing...</> : <><FiSend className="w-4 h-4 mr-2" /> Publish to Twitter</>}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </ScrollArea>
  )
}

// ============================================================
// SCREEN: Campaign History
// ============================================================
function CampaignHistoryScreen({
  campaigns,
  showSample,
}: {
  campaigns: Campaign[]
  showSample: boolean
}) {
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const displayCampaigns = showSample ? SAMPLE_CAMPAIGNS : campaigns

  const filtered = displayCampaigns.filter(c => {
    if (filterType !== 'all' && c.type !== filterType) return false
    if (filterStatus !== 'all' && c.status !== filterStatus) return false
    return true
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <div className="space-y-5">
      {/* Filters */}
      <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[140px]">
              <Label className="text-xs mb-1 block">Content Type</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Blog Post">Blog Post</SelectItem>
                  <SelectItem value="Social Post">Social Post</SelectItem>
                  <SelectItem value="Video Script">Video Script</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[140px]">
              <Label className="text-xs mb-1 block">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[100px]">
              <Label className="text-xs mb-1 block">Total</Label>
              <p className="text-sm font-semibold h-9 flex items-center">{filtered.length} campaigns</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaign List */}
      <ScrollArea className="h-[calc(100vh-16rem)]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: 'hsl(24, 95%, 53%, 0.1)' }}>
              <FiClock className="w-8 h-8" style={{ color: 'hsl(24, 95%, 53%)' }} />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Campaigns Yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm">Campaigns will appear here as you generate content and publish posts. Start by creating content in the Content Studio.</p>
          </div>
        ) : (
          <div className="space-y-2 pr-2">
            {filtered.map(camp => (
              <Card key={camp.id} className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
                <div className="p-4 cursor-pointer hover:bg-black/[0.02] transition-colors" onClick={() => setExpandedId(expandedId === camp.id ? null : camp.id)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'hsl(24, 95%, 53%, 0.1)' }}>
                        {camp.type === 'Blog Post' && <FiFileText className="w-4 h-4" style={{ color: 'hsl(24, 95%, 53%)' }} />}
                        {camp.type === 'Social Post' && <FiSend className="w-4 h-4" style={{ color: 'hsl(24, 95%, 53%)' }} />}
                        {camp.type === 'Video Script' && <FiEdit3 className="w-4 h-4" style={{ color: 'hsl(24, 95%, 53%)' }} />}
                        {camp.type !== 'Blog Post' && camp.type !== 'Social Post' && camp.type !== 'Video Script' && <FiFileText className="w-4 h-4" style={{ color: 'hsl(24, 95%, 53%)' }} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{camp.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-muted-foreground">{camp.type}</span>
                          {camp.platform !== '-' && <span className="text-xs text-muted-foreground">on {camp.platform}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <StatusBadge status={camp.status} />
                      <span className="text-xs text-muted-foreground">{camp.date}</span>
                      {expandedId === camp.id ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </div>
                  </div>
                </div>
                {expandedId === camp.id && (
                  <div className="px-4 pb-4 border-t">
                    <div className="pt-3 space-y-2">
                      {camp.content?.content?.body && (
                        <div>
                          <h4 className="text-xs font-medium text-muted-foreground mb-1">Content Preview</h4>
                          <div className="text-sm text-muted-foreground p-2 rounded-lg bg-muted/30 max-h-24 overflow-y-auto">
                            {renderMarkdown((camp.content.content.body).substring(0, 300) + ((camp.content.content.body.length) > 300 ? '...' : ''))}
                          </div>
                        </div>
                      )}
                      {camp.publishResult && (
                        <div>
                          <h4 className="text-xs font-medium text-muted-foreground mb-1">Publish Details</h4>
                          <div className="text-sm space-y-1">
                            <p>Platform: {camp.publishResult?.platform ?? ''}</p>
                            <p>Status: {camp.publishResult?.status ?? ''}</p>
                            {camp.publishResult?.post_url && (
                              <a href={camp.publishResult.post_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs" style={{ color: 'hsl(24, 95%, 53%)' }}>
                                View Post <FiExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                      {!camp.content?.content?.body && !camp.publishResult && (
                        <p className="text-sm text-muted-foreground">No additional details available.</p>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function Page() {
  const [activeScreen, setActiveScreen] = useState('content')
  const [showSample, setShowSample] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Shared state
  const [generatedContent, setGeneratedContent] = useState<ContentPipelineResponse | null>(null)
  const [generatedGraphics, setGeneratedGraphics] = useState<GraphicItem[]>([])
  const [contentForReview, setContentForReview] = useState<ContentPipelineResponse | null>(null)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])

  // Load campaigns from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mcc_campaigns')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          setCampaigns(parsed)
        }
      }
    } catch { /* ignore */ }
  }, [])

  // Save campaigns to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('mcc_campaigns', JSON.stringify(campaigns))
    } catch { /* ignore */ }
  }, [campaigns])

  const addCampaign = useCallback((c: Campaign) => {
    setCampaigns(prev => [c, ...prev])
  }, [])

  const AGENTS = [
    { id: CONTENT_PIPELINE_ID, name: 'Content Pipeline Manager', purpose: 'Coordinates SEO research and content writing' },
    { id: GRAPHICS_GENERATOR_ID, name: 'Graphics Generator', purpose: 'Creates marketing visuals and images' },
    { id: SOCIAL_PUBLISHER_ID, name: 'Social Publisher', purpose: 'Publishes content to Twitter' },
  ]

  const navItems = [
    { key: 'content', label: 'Content Studio', icon: FiEdit3 },
    { key: 'graphics', label: 'Graphics Studio', icon: FiImage },
    { key: 'review', label: 'Review & Publish', icon: FiSend },
    { key: 'history', label: 'Campaign History', icon: FiClock },
  ]

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        <div className="flex min-h-screen" style={{ background: 'linear-gradient(135deg, hsl(30, 50%, 97%) 0%, hsl(20, 45%, 95%) 35%, hsl(40, 40%, 96%) 70%, hsl(15, 35%, 97%) 100%)' }}>
          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0 border-r flex flex-col" style={{ backgroundColor: 'hsl(30, 38%, 95%)' }}>
            {/* Brand */}
            <div className="p-5 border-b">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'hsl(24, 95%, 53%)' }}>
                  <FiZap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-sm font-bold tracking-tight leading-tight" style={{ letterSpacing: '-0.01em' }}>Marketing</h1>
                  <h1 className="text-sm font-bold tracking-tight leading-tight" style={{ letterSpacing: '-0.01em' }}>Command Center</h1>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map(item => {
                const Icon = item.icon
                const isActive = activeScreen === item.key
                return (
                  <button key={item.key} onClick={() => setActiveScreen(item.key)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'text-white shadow-md' : 'text-foreground hover:bg-black/5'}`} style={isActive ? { backgroundColor: 'hsl(24, 95%, 53%)' } : undefined}>
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                )
              })}
            </nav>

            {/* Agent Status */}
            <div className="p-3 border-t">
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'hsl(30, 40%, 98%)' }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <FiActivity className="w-3.5 h-3.5" style={{ color: 'hsl(24, 95%, 53%)' }} />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Agents</h4>
                </div>
                <div className="space-y-2">
                  {AGENTS.map(agent => (
                    <div key={agent.id} className="flex items-start gap-2">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-medium leading-tight truncate">{agent.name}</p>
                        <p className="text-[10px] text-muted-foreground leading-tight">{agent.purpose}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col min-w-0">
            {/* Top Bar */}
            <header className="h-14 border-b flex items-center justify-between px-6 flex-shrink-0 backdrop-blur-md bg-white/60">
              <h2 className="text-base font-semibold" style={{ letterSpacing: '-0.01em' }}>
                {navItems.find(n => n.key === activeScreen)?.label ?? 'Content Studio'}
              </h2>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
              </div>
            </header>

            {/* Screen Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              {activeScreen === 'content' && (
                <ContentStudioScreen
                  generatedContent={generatedContent}
                  setGeneratedContent={setGeneratedContent}
                  addCampaign={addCampaign}
                  setActiveScreen={setActiveScreen}
                  setContentForReview={setContentForReview}
                  setActiveAgentId={setActiveAgentId}
                  showSample={showSample}
                />
              )}
              {activeScreen === 'graphics' && (
                <GraphicsStudioScreen
                  generatedContent={generatedContent}
                  generatedGraphics={generatedGraphics}
                  setGeneratedGraphics={setGeneratedGraphics}
                  setActiveAgentId={setActiveAgentId}
                  showSample={showSample}
                />
              )}
              {activeScreen === 'review' && (
                <ReviewPublishScreen
                  contentForReview={contentForReview}
                  generatedGraphics={generatedGraphics}
                  addCampaign={addCampaign}
                  setActiveAgentId={setActiveAgentId}
                  showSample={showSample}
                  setActiveScreen={setActiveScreen}
                />
              )}
              {activeScreen === 'history' && (
                <CampaignHistoryScreen
                  campaigns={campaigns}
                  showSample={showSample}
                />
              )}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}

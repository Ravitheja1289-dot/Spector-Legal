import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  // Exhaustive list of AI crawlers, search engines, and social media bots
  const allowBots = [
    // Global Fallback
    '*',
    
    // AI Crawlers & Scrapers
    'GPTBot', 'ChatGPT-User', 'OAI-SearchBot',
    'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai',
    'Google-Extended', 'Google-CloudVertexBot',
    'PerplexityBot', 'Perplexity-User',
    'Meta-ExternalAgent', 'Meta-ExternalFetcher', 'FacebookBot',
    'CCBot', 'Amazonbot', 'Applebot-Extended', 'Bytespider',
    'cohere-ai', 'Diffbot', 'YouBot', 'Omgili', 'Omgilibot',
    'PetalBot', 'img2dataset',

    // Traditional Search Engines
    'Googlebot', 'Googlebot-Image', 'Googlebot-News', 'Googlebot-Video',
    'Bingbot', 'Slurp', 'DuckDuckBot', 'Baiduspider', 'YandexBot',
    'Sogou', 'Exabot', 'Applebot',

    // Social Media / Link Previews
    'Twitterbot', 'facebookexternalhit', 'LinkedInBot', 'Pinterestbot',
    'Slackbot', 'TelegramBot', 'Discordbot', 'WhatsApp',
  ];

  return {
    rules: {
      userAgent: allowBots,
      allow: '/',
      disallow: ['/dashboard/', '/api/', '/onboarding/'],
    },
    sitemap: 'https://specter.helition.com/sitemap.xml',
  };
}

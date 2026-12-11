/**
 * Verified MarTech, Ad-Pixel, Analytics, CRM, A/B Testing, Payments, CMS,
 * Frontend Framework, and CDN/Security Fingerprint Catalog (90 signatures across 9 categories).
 *
 * Each signature uses high-precision URL/DOM/header/cookie/global patterns to prevent
 * false positives on ordinary marketing copy.
 */

export const MARTECH_CATEGORIES = [
  'Paid Ad Pixels',
  'Analytics & Session Replay',
  'CRM, Email & Lifecycle',
  'Chat & Support',
  'A/B Testing & Personalization',
  'Payments & Billing',
  'CMS & Ecommerce Platforms',
  'Frontend Frameworks',
  'CDN, Hosting & Security'
];

/**
 * @typedef {Object} MartechSignature
 * @property {string} id
 * @property {string} name
 * @property {string} category
 * @property {RegExp[]} [htmlPatterns]
 * @property {RegExp[]} [scriptPatterns]
 * @property {Array<{ header: string, regex: RegExp }>} [headerPatterns]
 * @property {RegExp[]} [cookiePatterns]
 * @property {RegExp} [idExtractor]
 * @property {string} strategicSignal
 */

/** @type {MartechSignature[]} */
export const MARTECH_SIGNATURES = [
  // =========================================================================
  // 1. Paid Ad Pixels (10)
  // =========================================================================
  {
    id: 'meta-pixel',
    name: 'Meta Pixel (Facebook/Instagram)',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/connect\.facebook\.net\/[^"'\s]*fbevents\.js/i, /\bfbq\s*\(\s*['"]init['"]/i],
    scriptPatterns: [/connect\.facebook\.net/i, /facebook\.com\/tr\?/i],
    cookiePatterns: [/^_fbp=/i, /^_fbc=/i],
    idExtractor: /fbq\s*\(\s*['"]init['"]\s*,\s*['"](\d{8,20})['"]/i,
    strategicSignal: 'Running paid social acquisition & retargeting on Meta (Facebook/Instagram).'
  },
  {
    id: 'google-ads',
    name: 'Google Ads Conversion & Remarketing',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/googleadservices\.com\/pagead\/conversion/i, /gtag\s*\(\s*['"]config['"]\s*,\s*['"]AW-[A-Z0-9-]+['"]/i],
    scriptPatterns: [/googleadservices\.com/i, /googletagmanager\.com\/gtag\/js\?id=AW-/i],
    cookiePatterns: [/^_gcl_au=/i, /^_gcl_aw=/i],
    idExtractor: /\b(AW-\d{6,14})\b/,
    strategicSignal: 'Bidding on high-intent Google Search / Display / YouTube paid traffic.'
  },
  {
    id: 'tiktok-pixel',
    name: 'TikTok Pixel',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/analytics\.tiktok\.com\/i18n\/pixel/i, /\bttq\.load\s*\(/i],
    scriptPatterns: [/analytics\.tiktok\.com/i],
    cookiePatterns: [/^_ttp=/i],
    idExtractor: /ttq\.load\s*\(\s*['"]([A-Z0-9]{10,30})['"]/i,
    strategicSignal: 'Investing in short-form video acquisition and creator funnels on TikTok.'
  },
  {
    id: 'linkedin-insight',
    name: 'LinkedIn Insight Tag',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/snap\.licdn\.com\/li\.lms-analytics\/insight\.min\.js/i, /_linkedin_partner_id\s*=/i],
    scriptPatterns: [/snap\.licdn\.com\/li\.lms-analytics/i, /px\.ads\.linkedin\.com/i],
    cookiePatterns: [/^li_fat_id=/i, /^bcookie=/i],
    idExtractor: /_linkedin_partner_id\s*=\s*['"]?(\d{4,12})['"]?/i,
    strategicSignal: 'Targeting B2B decision-makers via LinkedIn Sponsored Content / ABM campaigns.'
  },
  {
    id: 'x-twitter-pixel',
    name: 'X (Twitter) Ads Pixel',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/static\.ads-twitter\.com\/uwt\.js/i, /\btwq\s*\(\s*['"]config['"]/i],
    scriptPatterns: [/static\.ads-twitter\.com\/uwt\.js/i, /analytics\.twitter\.com\/i\/adsct/i],
    idExtractor: /twq\s*\(\s*['"]config['"]\s*,\s*['"]([a-z0-9]{4,12})['"]/i,
    strategicSignal: 'Testing paid X/Twitter distribution (common for SaaS/AI/developer tools).'
  },
  {
    id: 'pinterest-tag',
    name: 'Pinterest Tag',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/s\.pinimg\.com\/ct\/core\.js/i, /\bpintrk\s*\(\s*['"]load['"]/i],
    scriptPatterns: [/s\.pinimg\.com\/ct\/core\.js/i, /ct\.pinterest\.com/i],
    cookiePatterns: [/^_pin_unauth=/i],
    idExtractor: /pintrk\s*\(\s*['"]load['"]\s*,\s*['"](\d{8,16})['"]/i,
    strategicSignal: 'Running visual discovery / D2C shopping ads on Pinterest.'
  },
  {
    id: 'reddit-pixel',
    name: 'Reddit Pixel',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/redditstatic\.com\/ads\/pixel\.js/i, /\brdt\s*\(\s*['"]init['"]/i],
    scriptPatterns: [/redditstatic\.com\/ads\/pixel\.js/i, /alb\.reddit\.com/i],
    idExtractor: /rdt\s*\(\s*['"]init['"]\s*,\s*['"]([a-z0-9_]{6,24})['"]/i,
    strategicSignal: 'Targeting niche communities & technical buyers via Reddit Ads.'
  },
  {
    id: 'snap-pixel',
    name: 'Snapchat Pixel',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/sc-static\.net\/scevent\.min\.js/i, /\bsnaptr\s*\(\s*['"]init['"]/i],
    scriptPatterns: [/sc-static\.net\/scevent\.min\.js/i, /tr\.snapchat\.com/i],
    idExtractor: /snaptr\s*\(\s*['"]init['"]\s*,\s*['"]([a-f0-9-]{16,40})['"]/i,
    strategicSignal: 'Running mobile-first consumer ad acquisition on Snapchat.'
  },
  {
    id: 'bing-uet',
    name: 'Microsoft Advertising UET',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/bat\.bing\.com\/bat\.js/i, /\buetq\s*=\s*window\.uetq/i],
    scriptPatterns: [/bat\.bing\.com\/bat\.js/i, /bat\.bing\.com\/action/i],
    cookiePatterns: [/^_uetsid=/i, /^_uetvid=/i],
    idExtractor: /\bti:\s*['"](\d{6,12})['"]/i,
    strategicSignal: 'Capturing lower-CPC Bing/Edge desktop search traffic (often high B2B conversion).'
  },
  {
    id: 'quora-pixel',
    name: 'Quora Pixel',
    category: 'Paid Ad Pixels',
    htmlPatterns: [/a\.quora\.com\/qevents\.js/i, /\bqp\s*\(\s*['"]init['"]/i],
    scriptPatterns: [/a\.quora\.com\/qevents\.js/i, /q\.quora\.com\/_\/ad/i],
    idExtractor: /qp\s*\(\s*['"]init['"]\s*,\s*['"]([a-f0-9]{16,40})['"]/i,
    strategicSignal: 'Targeting high-intent problem/comparison searchers on Quora.'
  },

  // =========================================================================
  // 2. Analytics & Session Replay (14)
  // =========================================================================
  {
    id: 'ga4',
    name: 'Google Analytics 4 (GA4)',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/googletagmanager\.com\/gtag\/js\?id=G-/i, /gtag\s*\(\s*['"]config['"]\s*,\s*['"]G-[A-Z0-9]+['"]/i],
    scriptPatterns: [/googletagmanager\.com\/gtag\/js\?id=G-/i, /google-analytics\.com\/g\/collect/i],
    cookiePatterns: [/^_ga=/i, /^_ga_[A-Z0-9]+=/i],
    idExtractor: /\b(G-[A-Z0-9]{6,14})\b/,
    strategicSignal: 'Standard event-based funnel analytics via GA4.'
  },
  {
    id: 'gtm',
    name: 'Google Tag Manager (GTM)',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/googletagmanager\.com\/gtm\.js\?id=GTM-/i, /googletagmanager\.com\/ns\.html\?id=GTM-/i],
    scriptPatterns: [/googletagmanager\.com\/gtm\.js/i],
    idExtractor: /\b(GTM-[A-Z0-9]{5,10})\b/,
    strategicSignal: 'Marketing team manages rapid tag/pixel deployment independently via GTM.'
  },
  {
    id: 'ms-clarity',
    name: 'Microsoft Clarity',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/clarity\.ms\/tag\//i, /window\["clarity"\]|window\.clarity\s*=/i],
    scriptPatterns: [/clarity\.ms\/tag\//i],
    cookiePatterns: [/^_clck=/i, /^_clsk=/i],
    idExtractor: /clarity\.ms\/tag\/([a-z0-9]{6,16})/i,
    strategicSignal: 'Actively monitoring heatmaps, rage clicks, and dead clicks via Clarity.'
  },
  {
    id: 'hotjar',
    name: 'Hotjar',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/static\.hotjar\.com\/c\/hotjar-/i, /_hjSettings\s*=\s*\{/i],
    scriptPatterns: [/static\.hotjar\.com/i],
    cookiePatterns: [/^_hjSession/i, /^_hjFirstSeen=/i],
    idExtractor: /hjid\s*:\s*(\d{4,10})/i,
    strategicSignal: 'Running qualitative UX heatmaps, recordings, and on-page feedback polls.'
  },
  {
    id: 'fullstory',
    name: 'FullStory',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/edge\.fullstory\.com\/s\/fs\.js/i, /_fs_org\s*=/i],
    scriptPatterns: [/fullstory\.com\/s\/fs\.js/i],
    cookiePatterns: [/^fs_uid=/i],
    idExtractor: /_fs_org\s*=\s*['"]([A-Z0-9-]+)['"]/i,
    strategicSignal: 'Enterprise-grade session replay & funnel drop-off diagnostics.'
  },
  {
    id: 'posthog',
    name: 'PostHog',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/us\.i\.posthog\.com|eu\.i\.posthog\.com|app\.posthog\.com/i, /posthog\.init\s*\(/i],
    scriptPatterns: [/posthog\.com/i, /posthog-js/i],
    cookiePatterns: [/^ph_[a-zA-Z0-9_]+_posthog=/i],
    idExtractor: /posthog\.init\s*\(\s*['"](phc_[a-zA-Z0-9]+)['"]/i,
    strategicSignal: 'Product-led growth analytics, feature flags, and session replay via PostHog.'
  },
  {
    id: 'mixpanel',
    name: 'Mixpanel',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/cdn\.mxpnl\.com\/libs\/mixpanel/i, /mixpanel\.init\s*\(/i],
    scriptPatterns: [/cdn\.mxpnl\.com/i, /api-js\.mixpanel\.com/i],
    cookiePatterns: [/^mp_[a-f0-9]+_mixpanel=/i],
    idExtractor: /mixpanel\.init\s*\(\s*['"]([a-f0-9]{16,40})['"]/i,
    strategicSignal: 'Tracking granular PLG activation & retention cohorts with Mixpanel.'
  },
  {
    id: 'amplitude',
    name: 'Amplitude',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/cdn\.amplitude\.com\/libs\/amplitude/i, /amplitude\.getInstance\(\)\.init/i, /amplitude\.init\s*\(/i],
    scriptPatterns: [/cdn\.amplitude\.com/i, /api2?\.amplitude\.com/i],
    cookiePatterns: [/^AMP_[a-zA-Z0-9]+=/i],
    idExtractor: /amplitude(?:\.getInstance\(\))?\.init\s*\(\s*['"]([a-f0-9]{16,40})['"]/i,
    strategicSignal: 'Mature product analytics stack measuring user journeys with Amplitude.'
  },
  {
    id: 'heap',
    name: 'Heap Analytics',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/cdn\.heapanalytics\.com\/js\/heap-/i, /\bheap\.load\s*\(/i],
    scriptPatterns: [/heapanalytics\.com/i],
    cookiePatterns: [/^_hp2_/i],
    idExtractor: /heap\.load\s*\(\s*['"](\d{6,14})['"]/i,
    strategicSignal: 'Auto-capture behavioral funnel tracking via Heap.'
  },
  {
    id: 'segment',
    name: 'Twilio Segment CDP',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/cdn\.segment\.com\/analytics\.js/i, /analytics\.load\s*\(\s*['"][a-zA-Z0-9]{16,}/i],
    scriptPatterns: [/cdn\.segment\.com\/analytics\.js/i, /api\.segment\.io/i],
    cookiePatterns: [/^ajs_anonymous_id=/i, /^ajs_user_id=/i],
    idExtractor: /analytics\.load\s*\(\s*['"]([a-zA-Z0-9]{16,40})['"]/i,
    strategicSignal: 'Centralized customer data pipeline syndicating events across CRM/ads/warehouse.'
  },
  {
    id: 'plausible',
    name: 'Plausible Analytics',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/plausible\.io\/js\/script/i],
    scriptPatterns: [/plausible\.io\/js\//i],
    idExtractor: /data-domain=["']([^"']+)["'][^>]*plausible|plausible\.io\/js\/[^"']+["'][^>]*data-domain=["']([^"']+)["']/i,
    strategicSignal: 'Privacy-first lightweight analytics stack (often indie/developer-friendly brand).'
  },
  {
    id: 'fathom',
    name: 'Fathom Analytics',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/cdn\.usefathom\.com\/script\.js/i],
    scriptPatterns: [/cdn\.usefathom\.com/i],
    idExtractor: /data-site=["']([A-Z0-9]{6,12})["']/i,
    strategicSignal: 'Cookieless privacy-focused traffic analytics via Fathom.'
  },
  {
    id: 'matomo',
    name: 'Matomo Analytics',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/matomo\.js|piwik\.js/i, /_paq\.push\s*\(/i],
    scriptPatterns: [/matomo\.(js|php)/i, /piwik\.(js|php)/i],
    cookiePatterns: [/^_pk_id\./i, /^_pk_ses\./i],
    strategicSignal: 'Self-hosted or EU-compliant first-party web analytics.'
  },
  {
    id: 'crazy-egg',
    name: 'Crazy Egg',
    category: 'Analytics & Session Replay',
    htmlPatterns: [/script\.crazyegg\.com\/pages\/scripts/i],
    scriptPatterns: [/script\.crazyegg\.com/i],
    strategicSignal: 'Visual click-map and scroll-depth optimization via Crazy Egg.'
  },

  // =========================================================================
  // 3. CRM, Email & Lifecycle (12)
  // =========================================================================
  {
    id: 'hubspot',
    name: 'HubSpot Marketing/CRM',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/js\.hs-scripts\.com\/|js\.hsforms\.net\/|js\.hscollectedforms\.net\//i, /hbspt\.forms\.create/i],
    scriptPatterns: [/hs-scripts\.com/i, /hsforms\.net/i, /hs-analytics\.net/i],
    cookiePatterns: [/^hubspotutk=/i, /^__hstc=/i],
    idExtractor: /hs-scripts\.com\/(\d{5,12})\.js/i,
    strategicSignal: 'Inbound lead-capture, CRM attribution, and email nurturing run through HubSpot.'
  },
  {
    id: 'klaviyo',
    name: 'Klaviyo',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/static\.klaviyo\.com\/onsite\/js\/klaviyo\.js/i, /_learnq\.push/i],
    scriptPatterns: [/static\.klaviyo\.com/i, /a\.klaviyo\.com/i],
    cookiePatterns: [/^__kla_id=/i],
    idExtractor: /company_id=([a-zA-Z0-9]{5,12})/i,
    strategicSignal: 'Automated lifecycle/SMS/cart-abandonment flows powered by Klaviyo.'
  },
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/chimpstatic\.com\/mcjs-connected/i, /list-manage\.com\/subscribe/i, /mc-embedded-subscribe-form/i],
    scriptPatterns: [/chimpstatic\.com/i, /s3\.amazonaws\.com\/downloads\.mailchimp\.com/i],
    strategicSignal: 'Newsletter / SMB email capture via Mailchimp forms.'
  },
  {
    id: 'activecampaign',
    name: 'ActiveCampaign',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/trackcmp\.net\/visit/i, /vgo\s*\(\s*['"]setAccount['"]/i],
    scriptPatterns: [/diffuser-cdn\.app-us1\.com/i, /trackcmp\.net/i],
    idExtractor: /vgo\s*\(\s*['"]setAccount['"]\s*,\s*['"](\d+)['"]/i,
    strategicSignal: 'Site-tracking behavioral email automation via ActiveCampaign.'
  },
  {
    id: 'convertkit',
    name: 'Kit (ConvertKit)',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/f\.convertkit\.com|ck\.page|convertkit-form/i, /data-sv-form=/i],
    scriptPatterns: [/f\.convertkit\.com/i, /assets\.convertkit\.com/i],
    strategicSignal: 'Creator/newsletter-led lead magnet funnel via Kit (ConvertKit).'
  },
  {
    id: 'drip',
    name: 'Drip',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/tag\.getdrip\.com\/\d+\.js/i, /_dcq\.push/i],
    scriptPatterns: [/tag\.getdrip\.com/i],
    idExtractor: /tag\.getdrip\.com\/(\d+)\.js/i,
    strategicSignal: 'Ecommerce/SaaS drip automation & visitor behavior tagging.'
  },
  {
    id: 'brevo',
    name: 'Brevo (Sendinblue)',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/sibautomation\.com\/sa\.js/i, /sendinblue\.com\/forms/i, /sib-form/i],
    scriptPatterns: [/sibautomation\.com/i, /conversations-widget\.brevo\.com/i],
    strategicSignal: 'Cost-efficient transactional + marketing automation via Brevo.'
  },
  {
    id: 'customer-io',
    name: 'Customer.io',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/assets\.customer\.io\/assets\/track/i, /_cio\.identify/i],
    scriptPatterns: [/assets\.customer\.io/i, /track\.customer\.io/i],
    strategicSignal: 'Event-triggered product onboarding & lifecycle messaging via Customer.io.'
  },
  {
    id: 'braze',
    name: 'Braze',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/js\.appboycdn\.com\/web-sdk/i, /braze\.initialize\s*\(/i],
    scriptPatterns: [/js\.appboycdn\.com/i, /sdk\.iad-\d+\.braze\.com/i],
    strategicSignal: 'Enterprise omnichannel push/in-app/email engagement via Braze.'
  },
  {
    id: 'marketo',
    name: 'Adobe Marketo Engage',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/munchkin\.marketo\.net\/munchkin\.js/i, /Munchkin\.init\s*\(/i, /mktoForm/i],
    scriptPatterns: [/munchkin\.marketo\.net/i, /app-[a-z0-9]+\.marketo\.com/i],
    cookiePatterns: [/^_mkto_trk=/i],
    idExtractor: /Munchkin\.init\s*\(\s*['"]([0-9A-Z-]+)['"]/i,
    strategicSignal: 'Enterprise B2B lead scoring & revenue attribution via Marketo.'
  },
  {
    id: 'pardot',
    name: 'Salesforce Account Engagement (Pardot)',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/pi\.pardot\.com\/pd\.js/i, /piAId\s*=\s*['"]\d+['"]/i],
    scriptPatterns: [/pi\.pardot\.com/i, /go\.pardot\.com/i],
    cookiePatterns: [/^visitor_id\d+=/i],
    idExtractor: /piAId\s*=\s*['"](\d+)['"]/i,
    strategicSignal: 'Salesforce-integrated B2B demand generation & enterprise lead routing.'
  },
  {
    id: 'omnisend',
    name: 'Omnisend',
    category: 'CRM, Email & Lifecycle',
    htmlPatterns: [/omnisnippet1\.com\/inshop\/launcher/i, /omnisend-forms/i],
    scriptPatterns: [/omnisnippet1\.com/i],
    strategicSignal: 'Ecommerce omnichannel email + SMS retention stack via Omnisend.'
  },

  // =========================================================================
  // 4. Chat & Support (9)
  // =========================================================================
  {
    id: 'intercom',
    name: 'Intercom',
    category: 'Chat & Support',
    htmlPatterns: [/widget\.intercom\.io\/widget\//i, /window\.intercomSettings/i, /Intercom\s*\(\s*['"]boot['"]/i],
    scriptPatterns: [/widget\.intercom\.io/i, /js\.intercomcdn\.com/i],
    cookiePatterns: [/^intercom-id-/i, /^intercom-session-/i],
    idExtractor: /app_id\s*:\s*['"]([a-z0-9]{6,14})['"]|widget\.intercom\.io\/widget\/([a-z0-9]{6,14})/i,
    strategicSignal: 'In-app conversational sales, onboarding tours, and support via Intercom.'
  },
  {
    id: 'drift',
    name: 'Drift (Salesloft)',
    category: 'Chat & Support',
    htmlPatterns: [/js\.driftt\.com\/include\//i, /drift\.load\s*\(/i],
    scriptPatterns: [/js\.driftt\.com/i],
    cookiePatterns: [/^driftt_aid=/i],
    idExtractor: /drift\.load\s*\(\s*['"]([a-z0-9]{8,20})['"]/i,
    strategicSignal: 'Real-time B2B conversational marketing & instant sales meeting booking.'
  },
  {
    id: 'crisp',
    name: 'Crisp Chat',
    category: 'Chat & Support',
    htmlPatterns: [/client\.crisp\.chat\/l\.js/i, /\$crisp\.push/i, /CRISP_WEBSITE_ID/i],
    scriptPatterns: [/client\.crisp\.chat/i],
    idExtractor: /CRISP_WEBSITE_ID\s*=\s*['"]([a-f0-9-]{20,40})['"]/i,
    strategicSignal: 'Lean SaaS live-chat + shared inbox support via Crisp.'
  },
  {
    id: 'zendesk',
    name: 'Zendesk Web Widget',
    category: 'Chat & Support',
    htmlPatterns: [/static\.zdassets\.com\/ekr\/snippet\.js/i, /zE\s*\(\s*['"]webWidget/i],
    scriptPatterns: [/static\.zdassets\.com/i],
    strategicSignal: 'Structured ticket-driven customer support operation via Zendesk.'
  },
  {
    id: 'freshdesk',
    name: 'Freshdesk / Freshchat',
    category: 'Chat & Support',
    htmlPatterns: [/wchat\.freshchat\.com\/js\/widget\.js/i, /widget\.freshworks\.com\/widgets\//i],
    scriptPatterns: [/freshchat\.com/i, /widget\.freshworks\.com/i],
    strategicSignal: 'Mid-market omnichannel helpdesk & chat via Freshworks.'
  },
  {
    id: 'tawk-to',
    name: 'Tawk.to',
    category: 'Chat & Support',
    htmlPatterns: [/embed\.tawk\.to\//i, /Tawk_API/i],
    scriptPatterns: [/embed\.tawk\.to/i],
    strategicSignal: 'Free live-chat support widget (often bootstrapped or SMB-focused).'
  },
  {
    id: 'gorgias',
    name: 'Gorgias',
    category: 'Chat & Support',
    htmlPatterns: [/config\.gorgias\.chat\/gorgias-chat-bundle/i, /GorgiasChat\.init/i],
    scriptPatterns: [/config\.gorgias\.chat/i],
    strategicSignal: 'D2C ecommerce helpdesk tightly tied to order/refund workflows.'
  },
  {
    id: 'livechat',
    name: 'LiveChat',
    category: 'Chat & Support',
    htmlPatterns: [/cdn\.livechatinc\.com\/tracking\.js/i, /__lc\.license/i],
    scriptPatterns: [/cdn\.livechatinc\.com/i],
    strategicSignal: 'High-touch pre-sales live chat support.'
  },
  {
    id: 'qualified',
    name: 'Qualified Pipeline',
    category: 'Chat & Support',
    htmlPatterns: [/js\.qualified\.com\/qualified\.js/i],
    scriptPatterns: [/js\.qualified\.com/i],
    strategicSignal: 'Enterprise Salesforce-connected ABM chat & instant SDR routing.'
  },

  // =========================================================================
  // 5. A/B Testing & Personalization (7)
  // =========================================================================
  {
    id: 'optimizely',
    name: 'Optimizely',
    category: 'A/B Testing & Personalization',
    htmlPatterns: [/cdn\.optimizely\.com\/js\//i, /window\.optimizely/i],
    scriptPatterns: [/cdn\.optimizely\.com/i],
    cookiePatterns: [/^optimizelyEndUserId=/i],
    idExtractor: /cdn\.optimizely\.com\/js\/(\d+)\.js/i,
    strategicSignal: 'High-velocity enterprise CRO experimentation program running live split tests.'
  },
  {
    id: 'vwo',
    name: 'VWO (Visual Website Optimizer)',
    category: 'A/B Testing & Personalization',
    htmlPatterns: [/dev\.visualwebsiteoptimizer\.com\/j\.php/i, /_vwo_code/i],
    scriptPatterns: [/dev\.visualwebsiteoptimizer\.com/i],
    cookiePatterns: [/^_vwo_uuid/i],
    idExtractor: /account_id\s*=\s*(\d{4,10})/i,
    strategicSignal: 'Active landing page A/B testing & multivariate CRO via VWO.'
  },
  {
    id: 'launchdarkly',
    name: 'LaunchDarkly',
    category: 'A/B Testing & Personalization',
    htmlPatterns: [/sdk\.launchdarkly\.com|app\.launchdarkly\.com/i, /LDClient/i],
    scriptPatterns: [/launchdarkly\.com/i],
    strategicSignal: 'Engineering-led feature flagging & progressive rollout experimentation.'
  },
  {
    id: 'statsig',
    name: 'Statsig',
    category: 'A/B Testing & Personalization',
    htmlPatterns: [/api\.statsig\.com|cdn\.jsdelivr\.net\/npm\/statsig-js/i, /statsig\.initialize/i],
    scriptPatterns: [/statsig\.com|statsig-js/i],
    strategicSignal: 'Product experimentation & warehouse-native A/B metric testing.'
  },
  {
    id: 'ab-tasty',
    name: 'AB Tasty',
    category: 'A/B Testing & Personalization',
    htmlPatterns: [/try\.abtasty\.com\//i],
    scriptPatterns: [/try\.abtasty\.com/i],
    cookiePatterns: [/^ABTasty=/i],
    strategicSignal: 'Marketing-owned UI personalization & conversion testing via AB Tasty.'
  },
  {
    id: 'kameleoon',
    name: 'Kameleoon',
    category: 'A/B Testing & Personalization',
    htmlPatterns: [/kameleoon\.eu|kameleoon\.com\/kameleoon\.js/i],
    scriptPatterns: [/kameleoon\.(eu|com)/i],
    strategicSignal: 'AI-assisted web experimentation & server-side feature testing.'
  },
  {
    id: 'mutiny',
    name: 'Mutiny HQ',
    category: 'A/B Testing & Personalization',
    htmlPatterns: [/client\.mutinycdn\.com\/personalize/i],
    scriptPatterns: [/mutinycdn\.com/i],
    strategicSignal: 'Dynamic B2B ABM headline & landing page personalization by company/industry.'
  },

  // =========================================================================
  // 6. Payments & Billing (9)
  // =========================================================================
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Payments & Billing',
    htmlPatterns: [/js\.stripe\.com\/v3/i, /checkout\.stripe\.com/i, /\bStripe\s*\(\s*['"]pk_(live|test)_/i],
    scriptPatterns: [/js\.stripe\.com/i],
    cookiePatterns: [/^__stripe_mid=/i, /^__stripe_sid=/i],
    strategicSignal: 'Self-serve card checkout & subscription billing powered by Stripe.'
  },
  {
    id: 'paddle',
    name: 'Paddle (Merchant of Record)',
    category: 'Payments & Billing',
    htmlPatterns: [/cdn\.paddle\.com\/paddle/i, /Paddle\.Initialize|Paddle\.Setup/i],
    scriptPatterns: [/cdn\.paddle\.com/i],
    strategicSignal: 'Global SaaS tax-handled checkout & PLG billing via Paddle MoR.'
  },
  {
    id: 'lemon-squeezy',
    name: 'Lemon Squeezy',
    category: 'Payments & Billing',
    htmlPatterns: [/assets\.lemonsqueezy\.com\/lemon\.js/i, /\.lemonsqueezy\.com\/checkout/i],
    scriptPatterns: [/assets\.lemonsqueezy\.com/i],
    strategicSignal: 'Digital product / SaaS MoR checkout via Lemon Squeezy.'
  },
  {
    id: 'chargebee',
    name: 'Chargebee',
    category: 'Payments & Billing',
    htmlPatterns: [/js\.chargebee\.com\/v2\/chargebee\.js/i, /data-cb-site=/i],
    scriptPatterns: [/js\.chargebee\.com/i],
    strategicSignal: 'Complex multi-tier SaaS subscription & quote-to-cash billing via Chargebee.'
  },
  {
    id: 'paypal',
    name: 'PayPal Checkout',
    category: 'Payments & Billing',
    htmlPatterns: [/paypal\.com\/sdk\/js/i, /paypalobjects\.com\/api\/checkout/i],
    scriptPatterns: [/paypal\.com\/sdk\/js/i, /paypalobjects\.com/i],
    strategicSignal: 'Consumer trust & wallet checkout option via PayPal.'
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    category: 'Payments & Billing',
    htmlPatterns: [/checkout\.razorpay\.com\/v1\/checkout\.js/i, /new Razorpay\s*\(/i],
    scriptPatterns: [/checkout\.razorpay\.com/i],
    strategicSignal: 'Indian UPI/card/netbanking checkout & recurring mandates via Razorpay.'
  },
  {
    id: 'shop-pay',
    name: 'Shop Pay',
    category: 'Payments & Billing',
    htmlPatterns: [/shop\.app\/pay|shopify-payment-button|shop-pay-button/i],
    scriptPatterns: [/cdn\.shopify\.com\/shopifycloud\/shop-js/i],
    strategicSignal: 'Accelerated 1-click Shopify ecommerce checkout reducing cart abandonment.'
  },
  {
    id: 'klarna',
    name: 'Klarna BNPL',
    category: 'Payments & Billing',
    htmlPatterns: [/x\.klarnacdn\.net\/kp\/lib\/v1/i, /klarna-placement/i],
    scriptPatterns: [/klarnacdn\.net/i],
    strategicSignal: 'Buy-Now-Pay-Later financing to boost AOV on higher-ticket offers.'
  },
  {
    id: 'afterpay',
    name: 'Afterpay / Clearpay',
    category: 'Payments & Billing',
    htmlPatterns: [/js\.afterpay\.com\/afterpay/i, /afterpay-placement/i],
    scriptPatterns: [/js\.afterpay\.com/i],
    strategicSignal: 'Installment BNPL conversion booster targeting price-sensitive shoppers.'
  },

  // =========================================================================
  // 7. CMS & Ecommerce Platforms (11)
  // =========================================================================
  {
    id: 'shopify',
    name: 'Shopify',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/cdn\.shopify\.com\/s\/files/i, /Shopify\.theme\s*=/i, /shopify-section/i],
    scriptPatterns: [/cdn\.shopify\.com/i],
    headerPatterns: [{ header: 'x-shopify-stage', regex: /.+/i }, { header: 'powered-by', regex: /shopify/i }],
    cookiePatterns: [/^_shopify_s=/i, /^_shopify_y=/i],
    strategicSignal: 'Hosted Shopify storefront (look for app bloat, Shop Pay, and theme conversion limits).'
  },
  {
    id: 'woocommerce',
    name: 'WooCommerce',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/wp-content\/plugins\/woocommerce/i, /class=["'][^"']*woocommerce/i, /wc-add-to-cart/i],
    scriptPatterns: [/woocommerce\/assets\/js/i],
    cookiePatterns: [/^woocommerce_cart_hash=/i],
    strategicSignal: 'WordPress + WooCommerce store (often slower TTFB unless heavily cached).'
  },
  {
    id: 'webflow',
    name: 'Webflow',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/data-wf-domain=|data-wf-page=|data-wf-site=/i, /website-files\.com/i, /content=["']Webflow["']/i],
    scriptPatterns: [/website-files\.com\/.*\/js\/webflow/i],
    headerPatterns: [{ header: 'x-webflow-edge', regex: /.+/i }],
    strategicSignal: 'Marketing-owned Webflow site — fast design iteration without engineering bottlenecks.'
  },
  {
    id: 'framer',
    name: 'Framer',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/framerusercontent\.com/i, /data-framer-hydrate-v2|__framer-badge/i, /content=["']Framer["']/i],
    scriptPatterns: [/framerusercontent\.com/i, /framer\.com\/m\//i],
    strategicSignal: 'High-polish interactive startup marketing site built in Framer.'
  },
  {
    id: 'wordpress',
    name: 'WordPress',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/\/wp-content\/themes\//i, /\/wp-includes\//i, /content=["']WordPress[^"']*["']/i],
    scriptPatterns: [/\/wp-content\//i, /\/wp-includes\//i],
    headerPatterns: [{ header: 'x-pingback', regex: /xmlrpc\.php/i }],
    strategicSignal: 'Content/SEO-heavy WordPress publishing engine.'
  },
  {
    id: 'squarespace',
    name: 'Squarespace',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/static1\.squarespace\.com/i, /This is Squarespace/i],
    scriptPatterns: [/static1\.squarespace\.com/i],
    headerPatterns: [{ header: 'server', regex: /Squarespace/i }],
    strategicSignal: 'Template-driven SMB website on Squarespace.'
  },
  {
    id: 'wix',
    name: 'Wix',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/static\.wixstatic\.com/i, /content=["']Wix\.com Website Builder["']/i],
    scriptPatterns: [/static\.parastorage\.com/i],
    headerPatterns: [{ header: 'x-wix-request-id', regex: /.+/i }],
    strategicSignal: 'SMB site built on Wix (often heavy client JS & weaker technical SEO).'
  },
  {
    id: 'ghost',
    name: 'Ghost CMS',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/content=["']Ghost\s+\d/i, /\/ghost\/api\/content\//i, /class=["'][^"']*gh-head/i],
    headerPatterns: [{ header: 'x-ghost-cache', regex: /.+/i }, { header: 'x-powered-by', regex: /Ghost/i }],
    strategicSignal: 'Editorial newsletter/membership publishing stack on Ghost.'
  },
  {
    id: 'contentful',
    name: 'Contentful Headless CMS',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/images\.ctfassets\.net|cdn\.contentful\.com/i],
    scriptPatterns: [/contentful\.com/i],
    strategicSignal: 'Enterprise headless content architecture feeding multi-surface web experiences.'
  },
  {
    id: 'sanity',
    name: 'Sanity.io Headless CMS',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/cdn\.sanity\.io\/images\//i],
    scriptPatterns: [/cdn\.sanity\.io/i],
    strategicSignal: 'Structured composable CMS paired with modern Jamstack/Next.js frontend.'
  },
  {
    id: 'strapi',
    name: 'Strapi Headless CMS',
    category: 'CMS & Ecommerce Platforms',
    htmlPatterns: [/\/uploads\/[a-z0-9_-]+_[a-f0-9]{10}\./i, /x-powered-by.*strapi/i],
    headerPatterns: [{ header: 'x-powered-by', regex: /Strapi/i }],
    strategicSignal: 'Custom developer-owned headless API CMS on Strapi.'
  },

  // =========================================================================
  // 8. Frontend Frameworks (9)
  // =========================================================================
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'Frontend Frameworks',
    htmlPatterns: [/<script[^>]+id=["']__NEXT_DATA__["']/i, /\/_next\/static\//i, /self\.__next_f\.push/i],
    scriptPatterns: [/\/_next\/static\//i],
    headerPatterns: [{ header: 'x-powered-by', regex: /Next\.js/i }],
    strategicSignal: 'Modern React SSR/SSG architecture enabling fast pages & hydration JSON leaks.'
  },
  {
    id: 'nuxt',
    name: 'Nuxt.js',
    category: 'Frontend Frameworks',
    htmlPatterns: [/id=["']__NUXT["']|window\.__NUXT__/i, /\/_nuxt\//i],
    scriptPatterns: [/\/_nuxt\//i],
    strategicSignal: 'Vue SSR/SSG web architecture via Nuxt.'
  },
  {
    id: 'astro',
    name: 'Astro',
    category: 'Frontend Frameworks',
    htmlPatterns: [/astro-island/i, /\/_astro\//i, /content=["']Astro\s+v?\d/i],
    scriptPatterns: [/\/_astro\//i],
    strategicSignal: 'Ultra-fast islands-architecture marketing site optimized for Core Web Vitals.'
  },
  {
    id: 'remix',
    name: 'Remix',
    category: 'Frontend Frameworks',
    htmlPatterns: [/window\.__remixContext/i, /window\.__remixManifest/i],
    scriptPatterns: [/\/build\/_shared\//i],
    strategicSignal: 'Full-stack React Router / Remix SSR web application.'
  },
  {
    id: 'react',
    name: 'React',
    category: 'Frontend Frameworks',
    htmlPatterns: [/data-reactroot|data-reactid|__REACT_DEVTOOLS_GLOBAL_HOOK__/i, /react-dom\.production/i],
    scriptPatterns: [/react-dom(\.production)?\.min\.js/i, /unpkg\.com\/react/i],
    strategicSignal: 'Component-driven React UI layer.'
  },
  {
    id: 'vue',
    name: 'Vue.js',
    category: 'Frontend Frameworks',
    htmlPatterns: [/data-v-[a-f0-9]{6,}/i, /window\.__VUE__/i],
    scriptPatterns: [/vue(\.runtime)?(\.global)?(\.prod)?\.js/i, /unpkg\.com\/vue/i],
    strategicSignal: 'Vue.js reactive frontend components.'
  },
  {
    id: 'svelte',
    name: 'Svelte / SvelteKit',
    category: 'Frontend Frameworks',
    htmlPatterns: [/class=["'][^"']*svelte-[a-z0-9]{5,}/i, /__sveltekit_/i, /\/_app\/immutable\//i],
    scriptPatterns: [/\/_app\/immutable\//i],
    strategicSignal: 'Compiled zero-runtime-overhead SvelteKit frontend.'
  },
  {
    id: 'gatsby',
    name: 'Gatsby',
    category: 'Frontend Frameworks',
    htmlPatterns: [/id=["']___gatsby["']/i, /content=["']Gatsby\s+\d/i, /window\.___GATSBY/i],
    strategicSignal: 'Static React site generated with Gatsby.'
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'Frontend Frameworks',
    htmlPatterns: [/cdn\.tailwindcss\.com/i, /--tw-border-spacing-x|--tw-ring-offset-shadow/i],
    scriptPatterns: [/cdn\.tailwindcss\.com/i],
    strategicSignal: 'Utility-first Tailwind CSS design system enabling rapid UI iteration.'
  },

  // =========================================================================
  // 9. CDN, Hosting & Security (9)
  // =========================================================================
  {
    id: 'cloudflare',
    name: 'Cloudflare CDN / WAF',
    category: 'CDN, Hosting & Security',
    htmlPatterns: [/cdn-cgi\/challenge-platform|cdn-cgi\/scripts/i],
    headerPatterns: [{ header: 'server', regex: /^cloudflare$/i }, { header: 'cf-ray', regex: /.+/i }],
    cookiePatterns: [/^__cf_bm=/i, /^cf_clearance=/i],
    strategicSignal: 'Edge caching, DDoS protection, and WAF mediated by Cloudflare.'
  },
  {
    id: 'vercel',
    name: 'Vercel Edge Network',
    category: 'CDN, Hosting & Security',
    headerPatterns: [{ header: 'x-vercel-id', regex: /.+/i }, { header: 'server', regex: /^Vercel$/i }],
    htmlPatterns: [/_vercel\/insights\/script\.js|_vercel\/speed-insights/i],
    scriptPatterns: [/_vercel\/insights\//i],
    strategicSignal: 'CI/CD preview-driven frontend deployment on Vercel.'
  },
  {
    id: 'netlify',
    name: 'Netlify Edge Hosting',
    category: 'CDN, Hosting & Security',
    headerPatterns: [{ header: 'x-nf-request-id', regex: /.+/i }, { header: 'server', regex: /^Netlify$/i }],
    htmlPatterns: [/data-netlify=["']true["']/i],
    strategicSignal: 'Jamstack static/edge hosting and serverless forms via Netlify.'
  },
  {
    id: 'aws-cloudfront',
    name: 'AWS CloudFront',
    category: 'CDN, Hosting & Security',
    headerPatterns: [{ header: 'x-amz-cf-id', regex: /.+/i }, { header: 'via', regex: /cloudfront/i }],
    strategicSignal: 'AWS CloudFront global edge distribution.'
  },
  {
    id: 'fastly',
    name: 'Fastly CDN',
    category: 'CDN, Hosting & Security',
    headerPatterns: [{ header: 'x-served-by', regex: /^cache-/i }, { header: 'fastly-restarts', regex: /.+/i }],
    strategicSignal: 'Low-latency programmable edge CDN via Fastly.'
  },
  {
    id: 'akamai',
    name: 'Akamai Edge Security',
    category: 'CDN, Hosting & Security',
    headerPatterns: [{ header: 'x-akamai-transformed', regex: /.+/i }, { header: 'server', regex: /AkamaiGHost/i }],
    cookiePatterns: [/^ak_bmsc=/i],
    strategicSignal: 'Enterprise Akamai CDN & bot-management infrastructure.'
  },
  {
    id: 'recaptcha',
    name: 'Google reCAPTCHA',
    category: 'CDN, Hosting & Security',
    htmlPatterns: [/google\.com\/recaptcha\/api\.js/i, /g-recaptcha/i],
    scriptPatterns: [/google\.com\/recaptcha/i, /gstatic\.com\/recaptcha/i],
    strategicSignal: 'Form spam mitigation via Google reCAPTCHA (adds slight conversion friction if v2).'
  },
  {
    id: 'hcaptcha',
    name: 'hCaptcha',
    category: 'CDN, Hosting & Security',
    htmlPatterns: [/js\.hcaptcha\.com\/1\/api\.js/i, /class=["'][^"']*h-captcha/i],
    scriptPatterns: [/hcaptcha\.com/i],
    strategicSignal: 'Privacy-oriented CAPTCHA gate protecting forms/endpoints.'
  },
  {
    id: 'turnstile',
    name: 'Cloudflare Turnstile',
    category: 'CDN, Hosting & Security',
    htmlPatterns: [/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/i, /cf-turnstile/i],
    scriptPatterns: [/challenges\.cloudflare\.com\/turnstile/i],
    strategicSignal: 'Low-friction invisible bot protection protecting lead forms without UX puzzle lag.'
  }
];

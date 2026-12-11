import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  parseHtml,
  findByTag,
  getTextContent,
  extractVisibleText,
  resolveUrl
} from '../src/extractors/html-tokenizer.mjs';
import { extractCopy } from '../src/extractors/copy-extractor.mjs';
import { extractConversion } from '../src/extractors/conversion-extractor.mjs';
import { extractPricing } from '../src/extractors/pricing-extractor.mjs';
import { extractSocialProof } from '../src/extractors/social-proof-extractor.mjs';
import { MARTECH_SIGNATURES, MARTECH_CATEGORIES } from '../src/extractors/martech-signatures.mjs';
import { extractMartech } from '../src/extractors/martech-extractor.mjs';
import { extractSeoGeo } from '../src/extractors/seo-geo-extractor.mjs';
import { extractDesignTokens, parseCssTokens } from '../src/extractors/design-token-extractor.mjs';
import { extractHydration } from '../src/extractors/hydration-extractor.mjs';
import { checkPlaywrightAvailability } from '../src/crawler/playwright-bridge.mjs';

describe('HTML Tokenizer & DOM Helpers', () => {
  it('handles malformed HTML, raw script comparisons, unquoted/boolean attributes, and entities', () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <script>if (a < b && c > 0) { const s = "<div>not dom</div>"; }</script>
          <style>.hero { color: #dc2626; }</style>
        </head>
        <body>
          <div id=main-box data-active class='wrap box'>
            <h1>Fast &amp; Reliable &#8212; Zero Bloat</h1>
            <p>First unclosed paragraph
            <p>Second paragraph with <input disabled required type=email name=user_email>
            <a href="/pricing.html#annual">Pricing</a>
            <a href="mailto:hi@example.com">Email</a>
          </div>
        </body>
      </html>
    `;
    const root = parseHtml(html);
    const h1 = findByTag(root, 'h1')[0];
    assert.equal(getTextContent(h1), 'Fast & Reliable — Zero Bloat');

    const input = findByTag(root, 'input')[0];
    assert.equal(input.attrs.type, 'email');
    assert.equal(input.attrs.name, 'user_email');
    assert.ok('disabled' in input.attrs);
    assert.ok('required' in input.attrs);

    const visible = extractVisibleText(html);
    assert.ok(!visible.includes('const s ='));
    assert.ok(!visible.includes('#dc2626'));
    assert.equal(resolveUrl('/pricing.html#annual', 'https://acme.test/docs/intro'), 'https://acme.test/pricing.html');
    assert.equal(resolveUrl('mailto:hi@example.com', 'https://acme.test/'), null);
  });
});

describe('Copywriting & Messaging Extractor', () => {
  it('extracts hero, headings, FAQs, readability, you:we ratio, and banned AI slop hits', () => {
    const html = `
      <html>
        <head>
          <script type="application/ld+json">
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [{
              "@type": "Question",
              "name": "How quickly does migration finish?",
              "acceptedAnswer": { "@type": "Answer", "text": "Teams finish importing CSV history in 10 minutes." }
            }]
          }
          </script>
        </head>
        <body>
          <section class="hero">
            <h1>Revolutionize Your Pipeline Seamlessly</h1>
            <p>Our next-generation platform unlocks growth for your team.</p>
            <a href="/demo" class="btn">Book a Demo</a>
          </section>
          <details>
            <summary>Can I cancel anytime?</summary>
            <p>Yes, cancel online in two clicks with zero fees.</p>
          </details>
        </body>
      </html>
    `;

    const res = extractCopy(html);
    assert.equal(res.hero.h1, 'Revolutionize Your Pipeline Seamlessly');
    assert.equal(res.hero.subheadline, 'Our next-generation platform unlocks growth for your team.');
    assert.equal(res.hero.primaryCtaText, 'Book a Demo');
    assert.equal(res.faqs.length, 2);
    assert.ok(res.metrics.slopHitCount >= 3);
    assert.ok(res.metrics.fleschKincaidGrade >= 1);
    assert.ok(res.metrics.youCount >= 2);
  });
});

describe('Conversion & Friction Extractor', () => {
  it('classifies CTA friction, audits forms with phone/UTMs, and computes Form Friction Index', () => {
    const html = `
      <body>
        <div class="announcement-bar">Save 20% on annual workspaces</div>
        <a href="/trial" class="cta">Start Free 14-Day Trial</a>
        <a href="/demo" class="btn">Book a Demo</a>
        <form action="/lead" method="post">
          <input type="hidden" name="utm_source" value="" />
          <input type="email" name="email" required placeholder="Work email" />
          <input type="tel" name="phone" required placeholder="Phone number" />
          <input type="text" name="company" placeholder="Company name" />
          <input type="text" name="role" placeholder="Job role" />
          <button type="submit">Submit</button>
        </form>
      </body>
    `;
    const res = extractConversion(html, 'https://rival.test/');
    assert.equal(res.announcementBars.length, 1);
    assert.equal(res.ctaSummary.lowFrictionCount >= 1, true);
    assert.equal(res.ctaSummary.highFrictionCount >= 1, true);
    assert.equal(res.forms.length, 1);
    assert.equal(res.forms[0].asksPhone, true);
    assert.equal(res.forms[0].asksCompany, true);
    assert.equal(res.forms[0].asksWorkEmailOnly, true);
    assert.deepEqual(res.forms[0].utmFields, ['utm_source']);
    assert.ok(res.forms[0].formFrictionIndex >= 60);
  });
});

describe('Pricing & Social Proof Extractors', () => {
  it('extracts pricing tiers, annual discounts, trials, guarantees, and social proof signals', () => {
    const html = `
      <body>
        <section class="pricing">
          <p>Start with a 14-day free trial, save 20% annually, backed by a 30-day money-back guarantee.</p>
          <div class="pricing-card">
            <h3>Starter</h3>
            <span>$49/mo</span>
            <ul><li>5 seats</li><li>Email support</li></ul>
            <a href="/signup">Start Free</a>
          </div>
          <div class="pricing-card popular">
            <h3>Growth</h3>
            <span>$149/mo</span>
            <ul><li>Unlimited seats</li><li>API access</li></ul>
            <a href="/signup">Start Growth</a>
          </div>
        </section>
        <section class="logo-strip">
          <img src="/a.png" alt="Linear logo" />
          <img src="/b.png" alt="Vercel" />
        </section>
        <blockquote>
          <p>We reduced reporting lag by 65% in two weeks and achieved 4.9/5 satisfaction on G2.</p>
          <cite>Maya Lin, VP Ops</cite>
        </blockquote>
        <p>SOC 2 Type II and GDPR certified across 5,000+ teams.</p>
      </body>
    `;

    const pr = extractPricing(html, 'https://rival.test/pricing');
    assert.equal(pr.hasTransparentPricing, true);
    assert.equal(pr.tiers.length, 2);
    assert.equal(pr.minPrice, 49);
    assert.equal(pr.maxPrice, 149);
    assert.equal(pr.annualDiscounts[0].discountPercent, 20);
    assert.ok(pr.trials.length >= 1);
    assert.ok(pr.guarantees.length >= 1);

    const sp = extractSocialProof(html);
    assert.deepEqual(sp.customerLogos, ['Linear', 'Vercel']);
    assert.equal(sp.testimonials.length, 1);
    assert.equal(sp.reviewPlatforms[0].platform, 'G2');
    assert.ok(sp.certifications.includes('SOC 2 Type II'));
    assert.ok(sp.certifications.includes('GDPR'));
  });
});

describe('90-Signature MarTech & Ad-Pixel Engine', () => {
  it('contains at least 65 unique verified signatures across all 9 categories', () => {
    assert.ok(MARTECH_SIGNATURES.length >= 65, `Expected >=65 signatures, got ${MARTECH_SIGNATURES.length}`);
    assert.equal(MARTECH_CATEGORIES.length, 9);
    const ids = new Set(MARTECH_SIGNATURES.map((s) => s.id));
    assert.equal(ids.size, MARTECH_SIGNATURES.length);
  });

  it('detects scripts, inline IDs, headers, cookies accurately without false positives on prose', () => {
    const html = `
      <head>
        <script src="https://www.googletagmanager.com/gtm.js?id=GTM-XYZ123"></script>
        <script src="https://connect.facebook.net/en_US/fbevents.js"></script>
        <script src="https://us.i.posthog.com/static/array.js"></script>
        <script>fbq('init', '998877665544'); posthog.init('phc_TestToken999');</script>
      </head>
      <body>
        <p>Our segment of users can react to vue trends while drifting across ghost towns or building a heap of features.</p>
      </body>
    `;

    const res = extractMartech(html, {
      headers: { 'x-vercel-id': 'bom1::abc', 'cf-ray': '888a-SIN' },
      setCookies: ['hubspotutk=abc123; Path=/; HttpOnly']
    });

    const detectedIds = new Set(res.detected.map((d) => d.id));
    assert.ok(detectedIds.has('gtm'));
    assert.ok(detectedIds.has('meta-pixel'));
    assert.ok(detectedIds.has('posthog'));
    assert.ok(detectedIds.has('vercel'));
    assert.ok(detectedIds.has('cloudflare'));
    assert.ok(detectedIds.has('hubspot'));

    // Ensure zero false positives on ordinary prose words ('segment', 'react', 'vue', 'drift', 'ghost', 'heap')
    assert.equal(detectedIds.has('segment'), false);
    assert.equal(detectedIds.has('react'), false);
    assert.equal(detectedIds.has('vue'), false);
    assert.equal(detectedIds.has('drift'), false);
    assert.equal(detectedIds.has('ghost'), false);
    assert.equal(detectedIds.has('heap'), false);

    const gtm = res.detected.find((d) => d.id === 'gtm');
    assert.equal(gtm.extractedId, 'GTM-XYZ123');
  });
});

describe('SEO/GEO, Design Tokens & Safe Hydration Extractors', () => {
  it('scores SEO/GEO readiness and parses CSS tokens + Next/Nuxt JSON state safely', async () => {
    const html = `
      <html class="dark">
        <head>
          <title>Acme SaaS — Automated Cohort Attribution Platform</title>
          <meta name="description" content="Measure true marketing payback across Meta, Google, and Stripe in four minutes with zero engineering setup required." />
          <link rel="canonical" href="https://acme.example/" />
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600&display=swap" />
          <meta property="og:title" content="Acme" />
          <meta property="og:description" content="Attribution" />
          <meta property="og:type" content="website" />
          <style>:root { --accent: #dc2626; } body { background: #09090b; color: #fafafa; }</style>
          <script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"Acme"}</script>
          <script id="__NEXT_DATA__" type="application/json">{"page":"/","buildId":"b1","props":{"pageProps":{"plans":[{"name":"Pro","monthlyPrice":99}]}}}</script>
        </head>
        <body>
          <h1>Cohort Payback Attribution</h1>
          <h2>Why Revenue Teams Switch</h2>
          <h2>Verified Integrations</h2>
          <img src="/dash.png" alt="Dashboard preview" />
        </body>
      </html>
    `;

    const sg = extractSeoGeo(html, 'https://acme.example/', {
      headers: { 'strict-transport-security': 'max-age=31536000' },
      llmsTxtPresent: true
    });
    assert.ok(sg.seoGeoReadinessScore >= 75);
    assert.deepEqual(sg.jsonLd.entityTypes, ['SoftwareApplication']);
    assert.equal(sg.images.altCoveragePct, 100);

    const dt = await extractDesignTokens(html, 'https://acme.example/', { fetchStylesheets: false });
    assert.equal(dt.cssVariables['--accent'], '#dc2626');
    assert.ok(dt.fontFamilies.includes('Space Grotesk'));
    assert.equal(dt.darkModeCues.detected, true);

    const cssParsed = parseCssTokens('.btn { color: #abc; background: rgb(10, 20, 30); }');
    assert.ok(cssParsed.topColors.some((c) => c.color === '#aabbcc'));

    const hy = extractHydration(html);
    assert.equal(hy.hasHydrationState, true);
    assert.equal(hy.nextData.buildId, 'b1');
    assert.ok(hy.discoveredPlans.includes('Pro: 99'));

    const pw = await checkPlaywrightAvailability();
    assert.equal(typeof pw.available, 'boolean');
  });
});

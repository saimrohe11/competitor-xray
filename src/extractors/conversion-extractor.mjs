/**
 * Conversion & Friction Forensic Extractor.
 * Audits CTAs (intent & friction), HTML forms (field inventory, asks phone/company/card,
 * hidden UTMs, 0-100 Form Friction Index), announcement bars, modal triggers, and checkout rails.
 */

import {
  parseHtml,
  findElements,
  findByTag,
  getAttr,
  hasClass,
  getTextContent,
  resolveUrl
} from './html-tokenizer.mjs';

const ACTIONABLE_CTA_RE =
  /\b(start|get|book|request|try|schedule|buy|claim|download|join|create|watch|see pricing|view plans|sign up|talk to|contact|demo|audit|calculate|upgrade|subscribe)\b/i;

const LOW_FRICTION_CTA_RE =
  /\b(free trial|start free|try free|see live|live demo|interactive|calculate|calculator|free audit|no credit card|instant|watch demo|preview|get free|sandbox)\b/i;

const GENERIC_HIGH_FRICTION_CTA_RE =
  /^(submit|contact us|contact sales|request a? ?demo|book a? ?demo|book a? ?call|talk to sales|schedule a? ?call|learn more|sign up|get started)$/i;

/**
 * Classify a CTA label & target URL by funnel intent and friction level.
 * @param {string} text
 * @param {string|null} href
 */
export function classifyCta(text, href) {
  const clean = (text || '').trim();
  const target = (href || '').toLowerCase();

  let intent = 'navigation';
  if (/\b(demo|book a call|schedule|walkthrough|talk to sales|contact sales)\b/i.test(clean) || /\/demo/.test(target)) {
    intent = 'demo';
  } else if (/\b(free trial|start free|try free|try for free|free account|create account)\b/i.test(clean) || /\/(signup|trial|register)/.test(target)) {
    intent = 'free_trial';
  } else if (/\b(buy|checkout|subscribe|upgrade|choose plan|select plan|get started with|start plan)\b/i.test(clean) || /\/(checkout|billing|subscribe)/.test(target)) {
    intent = 'checkout';
  } else if (/\b(download|ebook|whitepaper|report|template|checklist|audit|calculator|webinar|guide)\b/i.test(clean)) {
    intent = 'lead_magnet';
  } else if (/\b(contact|inquire|get in touch|send message|submit)\b/i.test(clean) || /\/contact/.test(target)) {
    intent = 'contact';
  } else if (/\b(pricing|plans|compare)\b/i.test(clean) || /\/pricing/.test(target)) {
    intent = 'pricing';
  }

  let friction = 'neutral';
  if (LOW_FRICTION_CTA_RE.test(clean)) {
    friction = 'low_friction_value';
  } else if (GENERIC_HIGH_FRICTION_CTA_RE.test(clean) || intent === 'demo' || intent === 'contact') {
    friction = 'generic_high_friction';
  } else if (intent === 'free_trial' || intent === 'lead_magnet') {
    friction = 'low_friction_value';
  }

  return { intent, friction };
}

/**
 * Resolve the human-readable label for a form control.
 * @param {any} fieldNode
 * @param {Map<string, string>} labelByFor
 */
function resolveFieldLabel(fieldNode, labelByFor) {
  const id = getAttr(fieldNode, 'id');
  if (id && labelByFor.has(id)) {
    return labelByFor.get(id);
  }
  let curr = fieldNode.parent;
  while (curr && curr.tag !== 'form' && curr.tag !== 'document') {
    if (curr.tag === 'label') {
      const txt = getTextContent(curr);
      if (txt) return txt;
    }
    curr = curr.parent;
  }
  return (
    getAttr(fieldNode, 'aria-label') ||
    getAttr(fieldNode, 'placeholder') ||
    getAttr(fieldNode, 'name') ||
    ''
  ).trim();
}

/**
 * Audit a single <form> node and compute its 0-100 Form Friction Index.
 * @param {any} formNode
 * @param {string} pageUrl
 */
function auditForm(formNode, pageUrl) {
  const labelByFor = new Map();
  for (const labelEl of findByTag(formNode, 'label')) {
    const targetId = getAttr(labelEl, 'for');
    if (targetId) {
      labelByFor.set(targetId, getTextContent(labelEl));
    }
  }

  const controls = findByTag(formNode, ['input', 'select', 'textarea']);
  const fields = [];
  const utmFields = [];

  for (const ctrl of controls) {
    const type = (getAttr(ctrl, 'type') || (ctrl.tag === 'textarea' ? 'textarea' : ctrl.tag === 'select' ? 'select' : 'text')).toLowerCase();
    if (type === 'submit' || type === 'button' || type === 'reset' || type === 'image') {
      continue;
    }

    const name = getAttr(ctrl, 'name') || '';
    const hidden = type === 'hidden';
    const required = getAttr(ctrl, 'required') !== null || getAttr(ctrl, 'aria-required') === 'true';
    const placeholder = getAttr(ctrl, 'placeholder') || '';
    const label = resolveFieldLabel(ctrl, labelByFor);

    if (hidden && /^(utm_|gclid|fbclid|msclkid|ref|source)/i.test(name)) {
      utmFields.push(name);
    }

    fields.push({
      tag: ctrl.tag,
      name: name || null,
      type,
      label: label || null,
      placeholder: placeholder || null,
      required,
      hidden
    });
  }

  const visibleFields = fields.filter((f) => !f.hidden);
  const requiredFields = visibleFields.filter((f) => f.required);

  const fieldDescriptor = (f) => `${f.name || ''} ${f.label || ''} ${f.placeholder || ''} ${f.type}`.toLowerCase();

  const asksPhone = visibleFields.some((f) => f.type === 'tel' || /\b(phone|mobile|tel|whatsapp)\b/.test(fieldDescriptor(f)));
  const asksCompany = visibleFields.some((f) => /\b(company|organization|organisation|business name|team size|employees)\b/.test(fieldDescriptor(f)));
  const asksCreditCard = visibleFields.some((f) => /\b(card|cvv|cvc|cc-number|credit card|expir)\b/.test(fieldDescriptor(f)));
  const asksWorkEmailOnly = visibleFields.some((f) => /\b(work email|business email|company email)\b/.test(fieldDescriptor(f)));

  const submitBtn = findElements(
    formNode,
    (el) => el.tag === 'button' || (el.tag === 'input' && ['submit', 'button'].includes((getAttr(el, 'type') || '').toLowerCase()))
  )[0];
  const submitText = submitBtn
    ? submitBtn.tag === 'input'
      ? getAttr(submitBtn, 'value') || 'Submit'
      : getTextContent(submitBtn) || 'Submit'
    : 'Submit';

  const genericSubmit = GENERIC_HIGH_FRICTION_CTA_RE.test(submitText.trim());

  let frictionScore = 0;
  frictionScore += Math.min(50, visibleFields.length * 9);
  frictionScore += Math.min(20, requiredFields.length * 4);
  if (asksPhone) frictionScore += 15;
  if (asksCompany) frictionScore += 8;
  if (asksCreditCard) frictionScore += 20;
  if (asksWorkEmailOnly) frictionScore += 5;
  if (genericSubmit) frictionScore += 7;
  frictionScore = Math.max(0, Math.min(100, frictionScore));

  return {
    id: getAttr(formNode, 'id') || null,
    action: resolveUrl(getAttr(formNode, 'action') || '', pageUrl),
    method: (getAttr(formNode, 'method') || 'get').toUpperCase(),
    visibleFieldCount: visibleFields.length,
    requiredFieldCount: requiredFields.length,
    asksPhone,
    asksCompany,
    asksCreditCard,
    asksWorkEmailOnly,
    utmFields,
    submitText: submitText.trim(),
    formFrictionIndex: frictionScore,
    fields
  };
}

/**
 * Extract conversion architecture signals (CTAs, forms, announcement bars, modals, checkout rails).
 * @param {string|any} htmlOrRoot
 * @param {string} [pageUrl='https://example.com/']
 */
export function extractConversion(htmlOrRoot, pageUrl = 'https://example.com/') {
  const root = typeof htmlOrRoot === 'string' ? parseHtml(htmlOrRoot) : htmlOrRoot;
  const body = findByTag(root, 'body')[0] || root;

  const ctas = [];
  const seenCtaKeys = new Set();

  const ctaCandidates = findElements(body, (el) => {
    if (el.tag === 'button') return true;
    if (el.tag === 'input') {
      const t = (getAttr(el, 'type') || '').toLowerCase();
      return t === 'submit' || t === 'button';
    }
    if (el.tag === 'a') {
      const isStyled = hasClass(el, /btn|button|cta|primary|action|demo|trial|signup/);
      if (isStyled) return true;
      const txt = getTextContent(el);
      return ACTIONABLE_CTA_RE.test(txt) && txt.length <= 60;
    }
    return false;
  });

  for (const el of ctaCandidates) {
    const text =
      el.tag === 'input'
        ? (getAttr(el, 'value') || '').trim()
        : (getTextContent(el) || getAttr(el, 'aria-label') || '').trim();
    if (!text || text.length > 90) continue;

    const rawHref = el.tag === 'a' ? getAttr(el, 'href') : null;
    const href = rawHref ? resolveUrl(rawHref, pageUrl) || rawHref : null;
    const key = `${text.toLowerCase()}::${href || 'button'}`;
    if (seenCtaKeys.has(key)) continue;
    seenCtaKeys.add(key);

    const { intent, friction } = classifyCta(text, href);
    ctas.push({
      tag: el.tag,
      text,
      href,
      intent,
      friction
    });
  }

  const forms = findByTag(body, 'form').map((f) => auditForm(f, pageUrl));

  const announcementBars = findElements(
    body,
    (el) =>
      hasClass(el, /announcement|promo-bar|top-bar|topbar|notice-bar|banner/) ||
      getAttr(el, 'role') === 'banner'
  )
    .map((el) => getTextContent(el))
    .filter((t) => t.length >= 10 && t.length <= 220);

  const modalTriggers = findElements(
    body,
    (el) =>
      getAttr(el, 'data-modal') !== null ||
      getAttr(el, 'data-popup') !== null ||
      hasClass(el, /modal|exit-intent|popup/)
  ).length;

  const htmlLower = getTextContent(body).toLowerCase();
  const rawHtmlCues = findElements(
    body,
    (el) => el.tag === 'a' || el.tag === 'form' || el.tag === 'button'
  )
    .map((el) => `${getAttr(el, 'href') || ''} ${getAttr(el, 'action') || ''} ${getTextContent(el)}`.toLowerCase())
    .join(' ');

  const checkoutSignals = [];
  if (/stripe\.com|checkout\.stripe/.test(rawHtmlCues)) checkoutSignals.push('stripe_checkout');
  if (/paddle\.com/.test(rawHtmlCues)) checkoutSignals.push('paddle_checkout');
  if (/shop\.app|\/cart|\/checkout/.test(rawHtmlCues)) checkoutSignals.push('cart_or_checkout_route');
  if (/no credit card/.test(htmlLower)) checkoutSignals.push('no_credit_card_cue');
  if (/self-serve|instant setup/.test(htmlLower)) checkoutSignals.push('self_serve_onboarding');

  const avgFormFriction =
    forms.length > 0
      ? Math.round(forms.reduce((sum, f) => sum + f.formFrictionIndex, 0) / forms.length)
      : 0;

  return {
    ctas,
    ctaSummary: {
      total: ctas.length,
      lowFrictionCount: ctas.filter((c) => c.friction === 'low_friction_value').length,
      highFrictionCount: ctas.filter((c) => c.friction === 'generic_high_friction').length,
      primaryIntents: [...new Set(ctas.map((c) => c.intent).filter((i) => i !== 'navigation'))]
    },
    forms,
    avgFormFriction,
    announcementBars: [...new Set(announcementBars)].slice(0, 5),
    modalTriggerCount: modalTriggers,
    checkoutSignals: [...new Set(checkoutSignals)]
  };
}

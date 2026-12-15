import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStandaloneHtml,
  escapeHtml,
  extractClassCandidates,
  mimeTypeForPath,
} from './standaloneHtml';
import {
  CINEMA_POSTERS,
  DEFAULT_PLANS,
  DEFAULT_SITE_CONTENT,
  TESTIMONIALS,
} from '../data/defaults';
import { TRANSLATIONS } from '../i18n/translations';

test('escapeHtml escapes HTML special characters', () => {
  assert.equal(
    escapeHtml('<script>"test" & \'more\'</script>'),
    '&lt;script&gt;&quot;test&quot; &amp; &#39;more&#39;&lt;/script&gt;',
  );
});

test('mimeTypeForPath resolves common asset extensions', () => {
  assert.equal(mimeTypeForPath('photo.png'), 'image/png');
  assert.equal(mimeTypeForPath('poster.jfif'), 'image/jpeg');
  assert.equal(mimeTypeForPath('hero.jpg'), 'image/jpeg');
  assert.equal(mimeTypeForPath('icon.svg'), 'image/svg+xml');
});

test('extractClassCandidates collects unique Tailwind utility tokens', () => {
  const html = '<div class="bg-[#080B14] text-white"><span class="text-white p-4">x</span></div>';
  const classes = extractClassCandidates(html);
  assert.deepEqual(classes.sort(), ['bg-[#080B14]', 'p-4', 'text-white'].sort());
});

test('buildStandaloneHtml embeds assets, translations, plans, and interactive script', () => {
  const posterSources: Record<string, string> = {};
  for (const poster of CINEMA_POSTERS) {
    posterSources[poster.id] = `data:image/jpeg;base64,${poster.id}`;
  }

  const html = buildStandaloneHtml({
    css: 'body { background: #080B14; }',
    assets: {
      heroCinema: 'data:image/jpeg;base64,HERO',
      devicesShowcase: 'data:image/jpeg;base64,DEVICES',
      contentCinema: 'data:image/png;base64,AVANTAGES',
      avatar1: 'data:image/jpeg;base64,AV1',
      avatar2: 'data:image/jpeg;base64,AV2',
      avatar3: 'data:image/jpeg;base64,AV3',
      channelsGrid: 'data:image/jpeg;base64,CHANNELS',
    },
    posterSources,
    plans: DEFAULT_PLANS,
    siteContent: DEFAULT_SITE_CONTENT,
    translations: TRANSLATIONS,
    cinemaPosters: CINEMA_POSTERS,
    testimonials: TESTIMONIALS,
  });

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('AMINE NOVA'));
  assert.ok(html.includes('data:image/png;base64,AVANTAGES'));
  assert.ok(html.includes('data:image/jpeg;base64,HERO'));
  assert.ok(html.includes('0032466151535'));
  assert.ok(!html.includes('/src/assets/images/'));
  assert.ok(!html.includes('/assets/aistudio/'));
  assert.ok(html.includes('id="checkoutModal"'));
  assert.ok(html.includes('id="nova-data"'));
});

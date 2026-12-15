import fs from 'node:fs';
import path from 'node:path';
import { compile } from 'tailwindcss';
import {
  ASSETS,
  CINEMA_POSTERS,
  DEFAULT_PLANS,
  DEFAULT_SITE_CONTENT,
  TESTIMONIALS,
} from '../src/data/defaults';
import { TRANSLATIONS } from '../src/i18n/translations';
import {
  buildStandaloneHtml,
  extractClassCandidates,
  mimeTypeForPath,
} from '../src/utils/standaloneHtml';

const ROOT_DIR = process.cwd();

function encodeLocalAsset(urlPath: string): string {
  const cleanRel = urlPath.replace(/^\/+/, '');
  const candidate = urlPath.startsWith('/assets/')
    ? path.resolve(ROOT_DIR, 'public', cleanRel)
    : path.resolve(ROOT_DIR, cleanRel);

  if (!fs.existsSync(candidate)) {
    throw new Error(`Missing local asset file: ${candidate}`);
  }
  const buf = fs.readFileSync(candidate);
  const mime = mimeTypeForPath(candidate);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

async function main(): Promise<void> {
  const encodedAssets = {
    heroCinema: encodeLocalAsset(ASSETS.heroCinema),
    devicesShowcase: encodeLocalAsset(ASSETS.devicesShowcase),
    contentCinema: encodeLocalAsset(ASSETS.contentCinema),
    avatar1: encodeLocalAsset(ASSETS.avatar1),
    avatar2: encodeLocalAsset(ASSETS.avatar2),
    avatar3: encodeLocalAsset(ASSETS.avatar3),
    channelsGrid: encodeLocalAsset(ASSETS.channelsGrid),
  };

  const posterSources: Record<string, string> = {};
  for (const poster of CINEMA_POSTERS) {
    posterSources[poster.id] = encodeLocalAsset(poster.src);
  }

  const baseInput = {
    css: '',
    assets: encodedAssets,
    posterSources,
    plans: DEFAULT_PLANS,
    siteContent: DEFAULT_SITE_CONTENT,
    translations: TRANSLATIONS,
    cinemaPosters: CINEMA_POSTERS,
    testimonials: TESTIMONIALS,
  };

  // First pass to collect all class candidates (including JS template classes)
  const draftHtml = buildStandaloneHtml(baseInput);
  const candidates = extractClassCandidates(draftHtml);

  const indexCssPath = path.resolve(ROOT_DIR, 'src/index.css');
  const indexCss = fs.readFileSync(indexCssPath, 'utf8');
  const compiler = await compile(indexCss, {
    loadStylesheet: async (id: string, base: string) => {
      const target =
        id === 'tailwindcss'
          ? path.resolve(ROOT_DIR, 'node_modules/tailwindcss/index.css')
          : path.resolve(base || ROOT_DIR, id);
      return {
        path: target,
        base: path.dirname(target),
        content: fs.readFileSync(target, 'utf8'),
      };
    },
  });

  const compiledCss = compiler.build(candidates);
  const finalHtml = buildStandaloneHtml({
    ...baseInput,
    css: compiledCss,
  });

  const outPath = path.resolve(ROOT_DIR, 'public/amine-nova.html');
  const rootOutPath = path.resolve(ROOT_DIR, 'amine-nova.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, finalHtml, 'utf8');
  fs.writeFileSync(rootOutPath, finalHtml, 'utf8');
  console.log(`Generated ${outPath} and ${rootOutPath} (${(Buffer.byteLength(finalHtml, 'utf8') / 1024 / 1024).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog, topicSlug, trackSlug } from './catalog-lib.mjs';
import { assertChosenThumbnails, chosenThumbnailFile, thumbnailUrlFor } from './thumbnails.mjs';
import { canonicalStatLabel, lessonCountText, statModuleCoverId, summarizeLessons } from './lessons.mjs';
import { collectionCardCopy, readerIntro } from './reader-copy.mjs';
import { parseLessonNumber } from './stat-map.mjs';
import './check-lessons.mjs';
import { assertPreviewMarkup } from './check-preview.mjs';
import { assertContrast } from './check-contrast.mjs';
import './check-stat-lessons.mjs';
import './check-youtube-descriptions.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const catalog = loadCatalog(path.join(root, 'catalog', 'allowlist.json'));
const statLessons = JSON.parse(fs.readFileSync(path.join(root, 'catalog', 'stat-lessons.json'), 'utf8'));
const errors = [];

function fail(message) {
  errors.push(message);
}

function read(rel) {
  const file = path.join(dist, rel);
  if (!fs.existsSync(file)) {
    fail(`Missing ${rel}`);
    return '';
  }
  return fs.readFileSync(file, 'utf8');
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

function decode(value) {
  return value
    .replace(/&#(\d+);/g, (_, digits) => String.fromCodePoint(Number(digits)))
    .replace(/&#x([0-9a-f]+);/gi, (_, digits) => String.fromCodePoint(parseInt(digits, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}

function shownTitle(video) {
  if (video.collection_slug !== 'stat-lessons') return video.title;
  const official = statLessons.videos?.[video.youtube_id]?.youtube_title;
  return typeof official === 'string' && official.trim() ? official : video.title;
}

function appears(html, text) {
  if (!text) return true;
  return html.includes(text) || decode(html).includes(text);
}

function iframes(html) {
  const tags = html.match(/<iframe\b[^>]*>/gi) ?? [];
  return tags.map((tag) => {
    const src = /src="([^"]*)"/.exec(tag)?.[1] ?? '';
    const title = decode(/title="([^"]*)"/.exec(tag)?.[1] ?? '');
    return { src, title };
  });
}

if (!fs.existsSync(dist)) {
  console.error('dist/ is missing. Run npm run build first.');
  process.exit(1);
}

const htmlFiles = walk(dist);
const byRel = new Map(
  htmlFiles.map((file) => [path.relative(dist, file).split(path.sep).join('/'), fs.readFileSync(file, 'utf8')]),
);

const expected = new Set(['index.html', '404.html', 'search/index.html', 'tracks/index.html']);
for (const collection of catalog.collections) {
  expected.add(`collections/${collection.slug}/index.html`);
}

const moduleIds = new Set();
const topicKeys = new Set();
for (const video of catalog.videos) {
  expected.add(`videos/${video.youtube_id}/index.html`);
  if (video.collection_slug === 'stat-lessons' && video.module) {
    moduleIds.add(video.module.toLowerCase());
    const label = canonicalStatLabel(video);
    if (label) topicKeys.add(`${video.module.toLowerCase()}/t${label.split('.')[1]}`);
  }
}
for (const moduleId of moduleIds) expected.add(`stat-lessons/${moduleId}/index.html`);
for (const topicKey of topicKeys) expected.add(`stat-lessons/${topicKey}/index.html`);
const econTopics = new Set(
  catalog.videos.filter((video) => video.collection_slug === 'economics-shorts').map((video) => video.topic),
);
for (const topic of econTopics) expected.add(`economics-shorts/${topicSlug(topic)}/index.html`);
const laeWhatTopics = new Set(
  catalog.videos.filter((video) => video.collection_slug === 'lae-what-is').map((video) => video.topic),
);
for (const topic of laeWhatTopics) expected.add(`lae-what-is/${topicSlug(topic)}/index.html`);
const microTopics = new Set(
  catalog.videos.filter((video) => video.collection_slug === 'micro-cases').map((video) => video.topic),
);
for (const topic of microTopics) expected.add(`micro-cases/${topicSlug(topic)}/index.html`);
const teaTopics = new Set(
  catalog.videos.filter((video) => video.collection_slug === 'tea-shorts').map((video) => video.topic),
);
for (const topic of teaTopics) expected.add(`tea-shorts/${topicSlug(topic)}/index.html`);
const statLanguageIds = new Set(['en+zh', 'zh+en', 'hk+en', 'zh']);
for (const language of catalog.languages) {
  if (statLanguageIds.has(language.id)) expected.add(`tracks/${trackSlug(language.id)}/index.html`);
}

for (const rel of expected) {
  if (!byRel.has(rel)) fail(`Missing expected page ${rel}`);
}

const allowlisted = new Map(catalog.videos.map((video) => [video.youtube_id, video]));
const embedSrcs = [];

for (const [rel, html] of byRel) {
  if (!html.includes('<html lang="en">')) fail(`${rel} missing <html lang="en">`);
  if (!html.includes('href="#content"')) fail(`${rel} missing skip link`);
  const h1s = html.match(/<h1\b/g) ?? [];
  if (h1s.length !== 1) fail(`${rel} has ${h1s.length} h1 elements`);
  if (/>null</.test(html) || />undefined</.test(html)) fail(`${rel} renders null or undefined`);
  if (/public_progress|videos\.qmd|series-retitle|HeyGen|DSME2021/i.test(html)) {
    fail(`${rel} leaks excluded or internal source text`);
  }
  if (html.includes('/workspace/') || html.includes('acc-01-youtube') || html.includes('_studio.png')) {
    fail(`${rel} includes a private local path`);
  }
  // A description may link the playlist URL it already quotes. Playback links may not.
  const playlistAttrs = html.match(/(?:href|src)="[^"]*(?:playlist\?|[?&]list=)[^"]*"/g) ?? [];
  for (const attr of playlistAttrs) {
    const value = decode(attr.slice(attr.indexOf('"') + 1, -1));
    const ownerId = rel.startsWith('videos/') ? rel.split('/')[1] : '';
    const owner = allowlisted.get(ownerId);
    if (value.startsWith('https://www.youtube.com/embed/') || value === owner?.youtube_url) {
      fail(`${rel} uses a playlist URL for playback`);
    } else if (!owner?.description?.includes(value)) {
      fail(`${rel} links to a playlist URL that is not in that video's description`);
    }
  }
  if (/href="\/(?!educational-videos\/)/.test(html)) {
    fail(`${rel} has a root link that skips the /educational-videos/ base path`);
  }
  if (/src="\/_astro|src="\/favicon|href="\/favicon/.test(html)) {
    fail(`${rel} has an asset URL that skips the base path`);
  }

  const frames = iframes(html);
  const isVideo = rel.startsWith('videos/') && rel.endsWith('/index.html');
  if (isVideo && frames.length !== 1) fail(`${rel} should have exactly one iframe, found ${frames.length}`);
  if (!isVideo && frames.length !== 0) fail(`${rel} should not embed a video`);
  for (const frame of frames) {
    embedSrcs.push(frame.src);
    const id = frame.src.replace('https://www.youtube.com/embed/', '');
    if (frame.src !== `https://www.youtube.com/embed/${id}`) {
      fail(`${rel} iframe src is not a standard embed: ${frame.src}`);
    }
    const video = allowlisted.get(id);
    if (!video) fail(`${rel} embeds unknown id ${id}`);
    else if (frame.title !== shownTitle(video)) {
      fail(`${rel} iframe title does not match the official title`);
    }
  }
}

for (const video of catalog.videos) {
  const rel = `videos/${video.youtube_id}/index.html`;
  const html = byRel.get(rel) ?? '';
  if (!html) continue;
  if (!appears(html, shownTitle(video))) fail(`${rel} is missing the official title`);
  const expectedSrc = `https://www.youtube.com/embed/${video.youtube_id}`;
  if (!html.includes(`src="${expectedSrc}"`)) fail(`${rel} is missing ${expectedSrc}`);
  if (!html.includes(`href="${video.youtube_url}"`)) fail(`${rel} is missing the watch URL`);
  const h1At = html.indexOf('<h1');
  const iframeAt = html.indexOf('<iframe');
  const asideAt = html.indexOf('<aside');
  const watchAt = html.indexOf('Watch this video on YouTube');
  if (h1At < 0 || iframeAt < 0 || h1At > iframeAt) fail(`${rel} does not place the title above the player`);
  if (asideAt < 0 || watchAt < asideAt) fail(`${rel} does not keep the watch link in the sidebar`);
  if (html.includes('Same catalog topic code')) fail(`${rel} still groups STAT videos by catalog topic code`);
  const hasDescription = Boolean(video.description);
  const showsDescription = html.includes('id="description-heading"');
  if (hasDescription !== showsDescription) {
    fail(`${rel} description heading presence is ${showsDescription}, catalog has description: ${hasDescription}`);
  }
  if (hasDescription) {
    const firstLine = video.description.split('\n').find((line) => line.trim());
    if (firstLine && !appears(html, firstLine.trim())) {
      fail(`${rel} is missing the start of the verified description`);
    }
  }
  const showsDuration = html.includes('<dt>Duration</dt>');
  if (Boolean(video.duration) !== showsDuration) {
    fail(`${rel} duration fact presence does not match the catalog`);
  }
  if (video.module_title && !appears(html, video.module_title)) {
    fail(`${rel} is missing module_title`);
  }
  if (!video.module_title && html.includes('<dt>Module title</dt>')) {
    fail(`${rel} invents a module title`);
  }
  const lesson = statLessons.videos?.[video.youtube_id];
  const quiz = video.collection_slug === 'stat-lessons' && Array.isArray(lesson?.quiz) ? lesson.quiz : [];
  const showsQuiz = html.includes('id="quiz-heading"');
  if ((quiz.length > 0) !== showsQuiz) {
    fail(`${rel} quiz heading presence is ${showsQuiz}, derived quiz items: ${quiz.length}`);
  }
  if (quiz.length > 0) {
    const decoded = decode(html);
    for (const item of quiz) {
      if (!decoded.includes(item.question)) fail(`${rel} is missing a quiz question`);
      if (!decoded.includes(`lang="${item.lang}"`)) fail(`${rel} is missing lang="${item.lang}"`);
      for (const option of item.options) {
        if (!decoded.includes(option)) fail(`${rel} is missing a quiz option`);
      }
      const questionAt = decoded.indexOf(item.question);
      const detailsAt = decoded.indexOf('<details>', questionAt);
      const detailsEnd = decoded.indexOf('</details>', detailsAt);
      const block = detailsAt >= 0 && detailsEnd > detailsAt ? decoded.slice(detailsAt, detailsEnd) : '';
      if (!block.includes(item.answer) || !block.includes(item.explanation)) {
        fail(`${rel} does not keep the answer and explanation inside the disclosure`);
      }
      if (!block.includes('Show the answer') && !decoded.includes('Show the answer')) {
        fail(`${rel} is missing the answer disclosure`);
      }
    }
  }
}

function relatedIds(html) {
  const at = html.indexOf('id="related-heading"');
  if (at < 0) return [];
  const end = html.indexOf('</section>', at);
  const slice = html.slice(at, end === -1 ? html.length : end);
  return [...new Set([...slice.matchAll(/\/videos\/([\w-]{11})\//g)].map((match) => match[1]))];
}

function sameIds(actual, expected) {
  const left = [...actual].sort();
  const right = [...expected].sort();
  return left.length === right.length && left.every((id, index) => id === right[index]);
}

for (const video of catalog.videos) {
  const rel = `videos/${video.youtube_id}/index.html`;
  const html = byRel.get(rel) ?? '';
  if (!html) continue;
  const ids = relatedIds(html);
  if (video.collection_slug === 'stat-lessons') {
    const parsed = parseLessonNumber(statLessons.videos?.[video.youtube_id]?.youtube_title ?? '');
    if (!parsed) {
      if (html.includes('Same lesson in other languages.') || ids.length > 0) {
        fail(`${rel} groups related videos without a parsed lesson number`);
      }
      continue;
    }
    const expected = catalog.videos
      .filter((other) => {
        if (other.collection_slug !== 'stat-lessons' || other.youtube_id === video.youtube_id) return false;
        const otherNumber = parseLessonNumber(statLessons.videos?.[other.youtube_id]?.youtube_title ?? '');
        return otherNumber?.label === parsed.label;
      })
      .map((other) => other.youtube_id);
    if (!html.includes('Same lesson in other languages.')) {
      fail(`${rel} is missing the same-lesson heading`);
    }
    if (!sameIds(ids, expected)) {
      fail(`${rel} related videos are not the other ${parsed.label} language versions`);
    }
  } else if (video.collection_slug === 'micro-cases') {
    const expected = catalog.videos
      .filter(
        (other) =>
          other.youtube_id !== video.youtube_id &&
          other.collection_slug === 'micro-cases' &&
          other.id === video.id,
      )
      .map((other) => other.youtube_id);
    if (html.includes('Same lesson in other languages.')) {
      fail(`${rel} uses a STAT lesson group`);
    }
    if (!html.includes('Same case in other languages.')) {
      fail(`${rel} is missing the same-case heading`);
    }
    if (!sameIds(ids, expected)) fail(`${rel} related videos are not the other languages of this case`);
    if (html.includes('<dt>Duration</dt>')) fail(`${rel} shows a duration that was not verified on YouTube`);
    if (html.includes('video-card portrait') || html.includes('data-portrait="true"')) {
      fail(`${rel} presents a landscape case as a Short`);
    }
    const casePages = {
      F1WY_3jXYQw: 'https://kochiuyu.github.io/micro-cases/tarts.html',
      uetO9tibCEA: 'https://kochiuyu.github.io/micro-cases/zh-cn/tarts.html',
      EFakphvV2qE: 'https://kochiuyu.github.io/micro-cases/zh-hk/tarts.html',
      '1Qik16ZYE14': 'https://kochiuyu.github.io/micro-cases/branch-loss.html',
      WjCDkMI3uZc: 'https://kochiuyu.github.io/micro-cases/zh-cn/branch-loss.html',
      LADYnu4OCug: 'https://kochiuyu.github.io/micro-cases/zh-hk/branch-loss.html',
      'kc97t9pCO-I': 'https://kochiuyu.github.io/micro-cases/returns-target.html',
      heYTMobTncY: 'https://kochiuyu.github.io/micro-cases/zh-cn/returns-target.html',
      'l5ug7pz-ZrM': 'https://kochiuyu.github.io/micro-cases/zh-hk/returns-target.html',
      j1Mqyo9azI0: 'https://kochiuyu.github.io/micro-cases/count-and-value.html',
      clafASuRNBg: 'https://kochiuyu.github.io/micro-cases/zh-cn/count-and-value.html',
      p98piMHwA8Y: 'https://kochiuyu.github.io/micro-cases/zh-hk/count-and-value.html',
      KuanXS7qYhg: 'https://kochiuyu.github.io/micro-cases/over-budget.html',
      iz9uH4qyyWo: 'https://kochiuyu.github.io/micro-cases/zh-cn/over-budget.html',
      'ZH-VWdEsvjY': 'https://kochiuyu.github.io/micro-cases/zh-hk/over-budget.html',
      BygMGGkvR68: 'https://kochiuyu.github.io/micro-cases/paid-earned.html',
      unzfNs99GvQ: 'https://kochiuyu.github.io/micro-cases/zh-cn/paid-earned.html',
      WmUVloqhdR4: 'https://kochiuyu.github.io/micro-cases/zh-hk/paid-earned.html',
      '836txUdAYk0': 'https://kochiuyu.github.io/micro-cases/machine-cost.html',
      x0Plb73Qps0: 'https://kochiuyu.github.io/micro-cases/zh-cn/machine-cost.html',
      REG4dYnymhY: 'https://kochiuyu.github.io/micro-cases/zh-hk/machine-cost.html',
      jPho32GIRtU: 'https://kochiuyu.github.io/micro-cases/machine-hours.html',
      agT5O7_fLvk: 'https://kochiuyu.github.io/micro-cases/zh-cn/machine-hours.html',
      BihWYLiPDtc: 'https://kochiuyu.github.io/micro-cases/zh-hk/machine-hours.html',
      _eGzwAtDmj8: 'https://kochiuyu.github.io/micro-cases/two-balances-one-payment.html',
      '37flgQggt_0': 'https://kochiuyu.github.io/micro-cases/zh-cn/two-balances-one-payment.html',
      tGxtwlHpzkM: 'https://kochiuyu.github.io/micro-cases/zh-hk/two-balances-one-payment.html',
      RFH0UfoozFg: 'https://kochiuyu.github.io/micro-cases/through-our-till.html',
      '0VzNLUK4gWQ': 'https://kochiuyu.github.io/micro-cases/zh-cn/through-our-till.html',
      klNPdKA18Vk: 'https://kochiuyu.github.io/micro-cases/zh-hk/through-our-till.html',
      F5JKBVSgNik: 'https://kochiuyu.github.io/micro-cases/same-units-different-setups.html',
      JtYyGW816pM: 'https://kochiuyu.github.io/micro-cases/zh-cn/same-units-different-setups.html',
      fJlIN7cHw9w: 'https://kochiuyu.github.io/micro-cases/zh-hk/same-units-different-setups.html',
      dKcS6phCYjk: 'https://kochiuyu.github.io/micro-cases/margin-per-minute.html',
      e4l72B3pvrM: 'https://kochiuyu.github.io/micro-cases/zh-cn/margin-per-minute.html',
      pooKZR64oYk: 'https://kochiuyu.github.io/micro-cases/zh-hk/margin-per-minute.html',
      GX6EImJKFg4: 'https://kochiuyu.github.io/micro-cases/cheaper-material-dearer-batch.html',
      c7c0xpKGmlk: 'https://kochiuyu.github.io/micro-cases/zh-cn/cheaper-material-dearer-batch.html',
      'N6u-3Z8e2rI': 'https://kochiuyu.github.io/micro-cases/zh-hk/cheaper-material-dearer-batch.html',
      '0hhMFjvS-Gw': 'https://kochiuyu.github.io/micro-cases/an-invoice-not-a-receipt.html',
      '4_Pgoj9pp2w': 'https://kochiuyu.github.io/micro-cases/zh-cn/an-invoice-not-a-receipt.html',
      'zZKMWGs-Jjk': 'https://kochiuyu.github.io/micro-cases/zh-hk/an-invoice-not-a-receipt.html',
      uo2rHe_bhVA: 'https://kochiuyu.github.io/micro-cases/profit-not-cash.html',
      aXCDWeyfSLQ: 'https://kochiuyu.github.io/micro-cases/zh-cn/profit-not-cash.html',
      _ayoNtJg4h4: 'https://kochiuyu.github.io/micro-cases/zh-hk/profit-not-cash.html',
      rwm7ZNMBrLU: 'https://kochiuyu.github.io/micro-cases/small-but-in-the-note.html',
      'irO-CCyPiVw': 'https://kochiuyu.github.io/micro-cases/zh-cn/small-but-in-the-note.html',
      A9iS3ILI77o: 'https://kochiuyu.github.io/micro-cases/zh-hk/small-but-in-the-note.html',
      'PuV-iRdb0o0': 'https://kochiuyu.github.io/micro-cases/coverage-is-not-a-population.html',
      '478QCGxI_xw': 'https://kochiuyu.github.io/micro-cases/zh-cn/coverage-is-not-a-population.html',
      vlQKNFvAwXo: 'https://kochiuyu.github.io/micro-cases/zh-hk/coverage-is-not-a-population.html',
      'Ro-2-CrzNls': 'https://kochiuyu.github.io/micro-cases/one-target-two-views.html',
      dv1N5ei3Enk: 'https://kochiuyu.github.io/micro-cases/zh-cn/one-target-two-views.html',
      alwetlMcdLw: 'https://kochiuyu.github.io/micro-cases/zh-hk/one-target-two-views.html',
      SsH2jtuN9x4: 'https://kochiuyu.github.io/micro-cases/lower-return-better-investment.html',
      'BM_7Ds-lNyE': 'https://kochiuyu.github.io/micro-cases/zh-cn/lower-return-better-investment.html',
      qq_oMz8gZF0: 'https://kochiuyu.github.io/micro-cases/zh-hk/lower-return-better-investment.html',
      'qi3zwiYy-Us': 'https://kochiuyu.github.io/micro-cases/internal-price-two-refusals.html',
      q6QQJCM4DmE: 'https://kochiuyu.github.io/micro-cases/zh-cn/internal-price-two-refusals.html',
      'KZ2yXmrs-Ig': 'https://kochiuyu.github.io/micro-cases/zh-hk/internal-price-two-refusals.html',
      ip8q6i0XtIw: 'https://kochiuyu.github.io/micro-cases/two-products-which-cost-changes.html',
      'rmPa-WrgLDs': 'https://kochiuyu.github.io/micro-cases/zh-cn/two-products-which-cost-changes.html',
      NfZBeRcRfP4: 'https://kochiuyu.github.io/micro-cases/zh-hk/two-products-which-cost-changes.html',
      MEgPMztxxDY: 'https://kochiuyu.github.io/micro-cases/more-production-more-profit.html',
      f7tKZH6Fqx0: 'https://kochiuyu.github.io/micro-cases/zh-cn/more-production-more-profit.html',
      dc5o05UHSnY: 'https://kochiuyu.github.io/micro-cases/zh-hk/more-production-more-profit.html',
      OUAGeonJy4U: 'https://kochiuyu.github.io/micro-cases/on-the-truck-in-whose-stock.html',
      mVH0uHq_VKo: 'https://kochiuyu.github.io/micro-cases/zh-cn/on-the-truck-in-whose-stock.html',
      qMtpJ4oH1ys: 'https://kochiuyu.github.io/micro-cases/zh-hk/on-the-truck-in-whose-stock.html',
      c_wx2W7hQ_4: 'https://kochiuyu.github.io/micro-cases/expected-repairs-already-liability.html',
      'Oh1c62-_PXo': 'https://kochiuyu.github.io/micro-cases/zh-cn/expected-repairs-already-liability.html',
      Ffag2pvjlKg: 'https://kochiuyu.github.io/micro-cases/zh-hk/expected-repairs-already-liability.html',
      xqhd8Xcptds: 'https://kochiuyu.github.io/micro-cases/depreciated-schedule-worth-carrying.html',
      JsH0kmoZS8A: 'https://kochiuyu.github.io/micro-cases/zh-cn/depreciated-schedule-worth-carrying.html',
      '-vgZPkCc3Lw': 'https://kochiuyu.github.io/micro-cases/zh-hk/depreciated-schedule-worth-carrying.html',
      mziuQ6xXCNU: 'https://kochiuyu.github.io/micro-cases/a-group-sale-a-group-profit.html',
      LUvNshhMb8g: 'https://kochiuyu.github.io/micro-cases/zh-cn/a-group-sale-a-group-profit.html',
      b_m0vRIwFRQ: 'https://kochiuyu.github.io/micro-cases/zh-hk/a-group-sale-a-group-profit.html',
      '71JHcJ635P8': 'https://kochiuyu.github.io/micro-cases/result-improved-warning-missed.html',
      'JU-xCtxJkg8': 'https://kochiuyu.github.io/micro-cases/zh-cn/result-improved-warning-missed.html',
      GGtpZXm445c: 'https://kochiuyu.github.io/micro-cases/zh-hk/result-improved-warning-missed.html',
      '4uBfaidourg': 'https://kochiuyu.github.io/micro-cases/market-price-design-cost-gap.html',
      aqistPWBxmg: 'https://kochiuyu.github.io/micro-cases/zh-cn/market-price-design-cost-gap.html',
      'B-bPp5p34UI': 'https://kochiuyu.github.io/micro-cases/zh-hk/market-price-design-cost-gap.html',
      _axLPSvqzCA: 'https://kochiuyu.github.io/micro-cases/one-package-three-promises.html',
      ZzKJWjofvNk: 'https://kochiuyu.github.io/micro-cases/zh-cn/one-package-three-promises.html',
      rEt5XvPFTpw: 'https://kochiuyu.github.io/micro-cases/zh-hk/one-package-three-promises.html',
      L3YLtopnBxU: 'https://kochiuyu.github.io/micro-cases/ratio-rises-cash-falls.html',
      UFyZ7wxUeJc: 'https://kochiuyu.github.io/micro-cases/zh-cn/ratio-rises-cash-falls.html',
      ur_FntUfw1g: 'https://kochiuyu.github.io/micro-cases/zh-hk/ratio-rises-cash-falls.html',
      NoBx6yX3pRc: 'https://kochiuyu.github.io/micro-cases/half-finished-units-of-work.html',
      'ncy6Qk-DzUQ': 'https://kochiuyu.github.io/micro-cases/zh-cn/half-finished-units-of-work.html',
      '2saWgrWRCBY': 'https://kochiuyu.github.io/micro-cases/zh-hk/half-finished-units-of-work.html',
      v3rWXHbWZUo: 'https://kochiuyu.github.io/micro-cases/rejects-which-loss-belongs-in-stock.html',
      zTUvVzlRwgw: 'https://kochiuyu.github.io/micro-cases/zh-cn/rejects-which-loss-belongs-in-stock.html',
      wyYEZzMUBNU: 'https://kochiuyu.github.io/micro-cases/zh-hk/rejects-which-loss-belongs-in-stock.html',
      'GA8-62W4ptQ': 'https://kochiuyu.github.io/micro-cases/match.html',
      'r8poa-aQMtc': 'https://kochiuyu.github.io/micro-cases/zh-cn/match.html',
      xqgkTiDSTv4: 'https://kochiuyu.github.io/micro-cases/zh-hk/match.html',
      VGywQb1zanU: 'https://kochiuyu.github.io/micro-cases/minibus.html',
      EtDwBboVmtI: 'https://kochiuyu.github.io/micro-cases/zh-cn/minibus.html',
      PHgat2vIRbc: 'https://kochiuyu.github.io/micro-cases/zh-hk/minibus.html',
      'OeiP-qAIIDc': 'https://kochiuyu.github.io/micro-cases/cash-flow.html',
      qOKn14OPQgI: 'https://kochiuyu.github.io/micro-cases/zh-cn/cash-flow.html',
      CNkL1dHjnZo: 'https://kochiuyu.github.io/micro-cases/zh-hk/cash-flow.html',
      EAcNlzMLh7I: 'https://kochiuyu.github.io/micro-cases/invoice-exposure.html',
      v4YfvgdcDAE: 'https://kochiuyu.github.io/micro-cases/zh-cn/invoice-exposure.html',
      nUgtZfLaoGU: 'https://kochiuyu.github.io/micro-cases/zh-hk/invoice-exposure.html',
      'Qau-HM-85-E': 'https://kochiuyu.github.io/micro-cases/same-gap.html',
      tbI7P8_zoAM: 'https://kochiuyu.github.io/micro-cases/zh-cn/same-gap.html',
      '440x4VRAgz0': 'https://kochiuyu.github.io/micro-cases/zh-hk/same-gap.html',
      kzGc6WQohFg: 'https://kochiuyu.github.io/micro-cases/smaller-payments.html',
      '3EOWmBLrDVQ': 'https://kochiuyu.github.io/micro-cases/zh-cn/smaller-payments.html',
      '2OG1VTp9KSI': 'https://kochiuyu.github.io/micro-cases/zh-hk/smaller-payments.html',
      'V4QeDVOF-2M': 'https://kochiuyu.github.io/micro-cases/sooner-than-what.html',
      '8OyobFAT6v0': 'https://kochiuyu.github.io/micro-cases/zh-cn/sooner-than-what.html',
      aflFEPkATd0: 'https://kochiuyu.github.io/micro-cases/zh-hk/sooner-than-what.html',
      'QNdl2tdO-lw': 'https://kochiuyu.github.io/micro-cases/back-sooner.html',
      '7eWqEtRlSSs': 'https://kochiuyu.github.io/micro-cases/zh-cn/back-sooner.html',
      C_zTgU6kyys: 'https://kochiuyu.github.io/micro-cases/zh-hk/back-sooner.html',
      oE09NSa8aoA: 'https://kochiuyu.github.io/micro-cases/protected-and-available.html',
      cVfpsOE_0I8: 'https://kochiuyu.github.io/micro-cases/zh-cn/protected-and-available.html',
      CYp8xEb9GSE: 'https://kochiuyu.github.io/micro-cases/zh-hk/protected-and-available.html',
      _lcD6lRqFn8: 'https://kochiuyu.github.io/micro-cases/only-once.html',
      Z37KkN1cFEE: 'https://kochiuyu.github.io/micro-cases/zh-cn/only-once.html',
      '-GfgYAgPkn4': 'https://kochiuyu.github.io/micro-cases/zh-hk/only-once.html',
    };
    const ownCase = casePages[video.youtube_id];
    if (!ownCase || !html.includes(`href="${ownCase}"`)) {
      fail(`${rel} is missing its localized case page`);
    }
    for (const [id, url] of Object.entries(casePages)) {
      if (id !== video.youtube_id && html.includes(url)) {
        fail(`${rel} links another language's case page`);
      }
    }
    const watchLinks = html.match(new RegExp(`href="${video.youtube_url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g')) ?? [];
    if (watchLinks.length !== 1) fail(`${rel} should have one canonical watch link, found ${watchLinks.length}`);
  } else if (video.collection_slug === 'tea-shorts') {
    const expected = catalog.videos
      .filter(
        (other) =>
          other.youtube_id !== video.youtube_id &&
          other.collection_slug === 'tea-shorts' &&
          other.id === video.id,
      )
      .map((other) => other.youtube_id);
    if (!html.includes('Same topic in other languages.')) fail(`${rel} is missing the other Tea Shorts languages`);
    if (!sameIds(ids, expected)) fail(`${rel} related videos are not the other languages of this topic`);
    if (!html.includes('class="player portrait"')) fail(`${rel} player is not a 9:16 Short`);
    if (!html.includes('width="315"') || !html.includes('height="560"')) {
      fail(`${rel} embed is not a 9:16 player`);
    }
    if (!html.includes('data-portrait="true"') || html.includes('data-portrait="false"')) {
      fail(`${rel} Quick preview is not portrait`);
    }
    if (html.includes('<dt>Duration</dt>') || html.includes('id="quiz-heading"')) {
      fail(`${rel} shows a duration or a quiz`);
    }
    const relatedVideos = catalog.videos.filter(
      (other) =>
        other.youtube_id !== video.youtube_id &&
        other.collection_slug === 'tea-shorts' &&
        other.id === video.id,
    );
    for (const other of relatedVideos) {
      const cover = thumbnailUrlFor(other.youtube_id, chosenThumbnailFile(other));
      if (!html.includes(cover)) fail(`${rel} is missing the Shorts thumbnail ${cover}`);
    }
    const sources = {
      PXyUCfLHOf8: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#type-map',
      EZk3qvma1aU: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#type-map',
      DaQ19k9U6To: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#type-map',
      '0IUvlR4wEeY': 'https://kochiuyu.github.io/tea-companion/tea-basics.html',
      '7wqlXKwPN5c': 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-basics.html',
      XqEDrAEpoKM: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-basics.html',
      SlbhVTvJZiE: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#type-map',
      F4K7oFns_ac: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#type-map',
      '27uXuCviBz4': 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#type-map',
      fPrJK_iyzRw: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#japanese-names-you-will-see',
      Nfp_ROBqnbU: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#常见日文名',
      TwdVAeKZWA4: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#常見日文名',
      bbhWvGYwE8E: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#grades',
      '24BkM_rgxcU': 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#grades',
      CWaDeud1LPI: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#grades',
      ikVUoSm1cxY: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#how-to-read-a-tea-label',
      yuhJjscVLB0: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#怎样读一张茶标签',
      '-5BxARc20rY': 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#怎樣讀一張茶標籤',
      '2Y2wDy8XKw8': 'https://kochiuyu.github.io/tea-companion/tea-labels.html#japanese-names-you-will-see',
      nVXjKbugI8U: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#常见日文名',
      'EMSaGbmz-9Q': 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#常見日文名',
    };
    const ownSource = sources[video.youtube_id];
    if (!ownSource || !html.includes(`href="${ownSource}"`)) fail(`${rel} is missing its source page`);
    for (const [id, url] of Object.entries(sources)) {
      if (id !== video.youtube_id && url !== ownSource && html.includes(url)) {
        fail(`${rel} links another language's source page`);
      }
    }
  } else if (video.collection_slug === 'lae-what-is' || video.collection_slug === 'economics-shorts') {
    const expected = catalog.videos
      .filter(
        (other) =>
          other.youtube_id !== video.youtube_id &&
          other.collection_slug === video.collection_slug &&
          other.topic === video.topic,
      )
      .map((other) => other.youtube_id);
    if (html.includes('Same lesson in other languages.')) {
      fail(`${rel} uses a STAT lesson group`);
    }
    if (!sameIds(ids, expected)) fail(`${rel} related videos are not the other recordings of this topic`);
  }
}

const skew = byRel.get('videos/dgh99RbB43s/index.html') ?? '';
const skewRelated = relatedIds(skew);
for (const id of ['IfZSkxjGnIo', 'ktDsOsvrqgA', 'd6uiWh4pnyc']) {
  if (!skewRelated.includes(id)) fail(`skewness page is missing the other 1.11 recording ${id}`);
}
for (const id of ['t42YutwalcM', 'f8_qd5CERLA']) {
  if (skewRelated.includes(id)) fail(`skewness page still lists ${id}, which is not STAT 1.11`);
}

function lessonSections(html) {
  return html.split('data-lesson="').slice(1).map((part) => {
    const label = part.slice(0, part.indexOf('"'));
    const end = part.search(/data-lesson="|<\/main>/);
    const slice = end === -1 ? part : part.slice(0, end);
    const ids = [...new Set([...slice.matchAll(/\/videos\/([\w-]{11})\//g)].map((match) => match[1]))];
    return { label, ids };
  });
}

const byLesson = new Map();
for (const video of catalog.videos) {
  if (video.collection_slug !== 'stat-lessons') continue;
  const label = canonicalStatLabel(video);
  if (!label) {
    fail(`${video.youtube_id} has no canonical lesson for the module pages`);
    continue;
  }
  const group = byLesson.get(label) ?? [];
  group.push(video.youtube_id);
  byLesson.set(label, group);
}

for (const moduleId of ['m01', 'm02', 'm03', 'm04', 'm05', 'm06']) {
  const html = byRel.get(`stat-lessons/${moduleId}/index.html`) ?? '';
  const sections = lessonSections(html);
  const labels = sections.map((section) => section.label);
  const expectedLabels = [...byLesson.keys()]
    .filter((label) => label.startsWith(String(Number(moduleId.slice(1))) + '.'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (labels.join(',') !== expectedLabels.join(',')) {
    fail(`${moduleId} lesson order is ${labels.join(', ')}`);
  }
  for (const section of sections) {
    const expected = new Set(byLesson.get(section.label) ?? []);
    if (!sameIds(section.ids, [...expected])) {
      fail(`${moduleId} section ${section.label} does not list only that lesson`);
    }
  }
  if (html.includes('>Topic T')) fail(`${moduleId} still heads a group with a catalog topic code`);
}

for (const [label, ids] of byLesson) {
  const [moduleNumber, topic] = label.split('.');
  const rel = `stat-lessons/m${moduleNumber.padStart(2, '0')}/t${topic}/index.html`;
  const html = byRel.get(rel) ?? '';
  const sections = lessonSections(html);
  if (sections.length !== 1 || sections[0].label !== label || !sameIds(sections[0].ids, ids)) {
    fail(`${rel} does not contain only lesson ${label}`);
  }
  if (!html.includes(`<h1>STAT ${label}</h1>`)) fail(`${rel} does not title the official lesson`);
}

const lessonPages = {
  'stat-lessons/m01/t01/index.html': {
    present: ['VS7Qbq07ATM', 'f8_qd5CERLA'],
    absent: ['dgh99RbB43s', 'IfZSkxjGnIo', 't42YutwalcM', 'Yb4eqJPlp5g'],
  },
  'stat-lessons/m01/t02/index.html': {
    present: ['Yb4eqJPlp5g'],
    absent: ['VS7Qbq07ATM', 'dgh99RbB43s', 't42YutwalcM'],
  },
  'stat-lessons/m01/t11/index.html': {
    present: ['dgh99RbB43s', 'IfZSkxjGnIo'],
    absent: ['VS7Qbq07ATM', 'f8_qd5CERLA', 't42YutwalcM', 'Yb4eqJPlp5g'],
  },
  'stat-lessons/m01/t13/index.html': {
    present: ['t42YutwalcM'],
    absent: ['dgh99RbB43s', 'VS7Qbq07ATM', 'f8_qd5CERLA', 'Yb4eqJPlp5g'],
  },
};
for (const [rel, rule] of Object.entries(lessonPages)) {
  const ids = lessonSections(byRel.get(rel) ?? '').flatMap((section) => section.ids);
  for (const id of rule.present) if (!ids.includes(id)) fail(`${rel} is missing ${id}`);
  for (const id of rule.absent) if (ids.includes(id)) fail(`${rel} still includes ${id}`);
}

const search = byRel.get('search/index.html') ?? '';
for (const id of ['q', 'collection', 'module', 'topic', 'language']) {
  if (!search.includes(`for="${id}"`) || !search.includes(`id="${id}"`)) {
    fail(`search page is missing a labeled control #${id}`);
  }
}
if (!search.includes('aria-live="polite"')) fail('search page is missing a live result count');

function assertLanguageFilter(rel, html) {
  if (!html.includes('id="site-lang"') || !html.includes('for="site-lang"')) {
    fail(`${rel} is missing the labeled language control`);
  }
  for (const value of ['en', 'zh-hans', 'zh-hk', 'all']) {
    if (!html.includes(`value="${value}"`)) fail(`${rel} is missing language option ${value}`);
  }
  if (!html.includes('id="lang-status"') || !html.includes('aria-live="polite"')) {
    fail(`${rel} is missing the live language status`);
  }
  if (!html.includes('lang-filter.js')) fail(`${rel} is missing the language filter script`);
  if (!html.includes(`data-lessons="${lessonSummary.lessons}"`) || !html.includes(`data-recordings="${catalog.videos.length}"`)) {
    fail(`${rel} dropped the catalog totals from the language status`);
  }
}

const accountingHtml = byRel.get('micro-cases/accounting/index.html') ?? '';
const accountingRows = [...accountingHtml.matchAll(/<li\b[^>]*\bdata-lang-group="[^"]*"[^>]*>/g)];
if (accountingRows.length !== 96) {
  fail(`Accounting page lists ${accountingRows.length} recordings in static HTML; expected 96`);
}
for (const row of accountingRows) {
  if (/\shidden(?:="[^"]*")?(?=[\s>])/.test(row[0])) {
    fail('Accounting page hides a recording before JavaScript runs');
  }
}
for (const id of ['F1WY_3jXYQw', 'uetO9tibCEA', 'EFakphvV2qE', 'KuanXS7qYhg', 'iz9uH4qyyWo', 'ZH-VWdEsvjY', 'BygMGGkvR68', 'unzfNs99GvQ', 'WmUVloqhdR4', '836txUdAYk0', 'x0Plb73Qps0', 'REG4dYnymhY', 'jPho32GIRtU', 'agT5O7_fLvk', 'BihWYLiPDtc', '_eGzwAtDmj8', '37flgQggt_0', 'tGxtwlHpzkM', 'RFH0UfoozFg', '0VzNLUK4gWQ', 'klNPdKA18Vk', 'F5JKBVSgNik', 'JtYyGW816pM', 'fJlIN7cHw9w', 'dKcS6phCYjk', 'e4l72B3pvrM', 'pooKZR64oYk', 'GX6EImJKFg4', 'c7c0xpKGmlk', 'N6u-3Z8e2rI', '0hhMFjvS-Gw', '4_Pgoj9pp2w', 'zZKMWGs-Jjk', 'uo2rHe_bhVA', 'aXCDWeyfSLQ', '_ayoNtJg4h4', 'rwm7ZNMBrLU', 'irO-CCyPiVw', 'A9iS3ILI77o', 'PuV-iRdb0o0', '478QCGxI_xw', 'vlQKNFvAwXo', 'Ro-2-CrzNls', 'dv1N5ei3Enk', 'alwetlMcdLw', 'SsH2jtuN9x4', 'BM_7Ds-lNyE', 'qq_oMz8gZF0', 'qi3zwiYy-Us', 'q6QQJCM4DmE', 'KZ2yXmrs-Ig', 'ip8q6i0XtIw', 'rmPa-WrgLDs', 'NfZBeRcRfP4', 'MEgPMztxxDY', 'f7tKZH6Fqx0', 'dc5o05UHSnY', 'OUAGeonJy4U', 'mVH0uHq_VKo', 'qMtpJ4oH1ys', 'c_wx2W7hQ_4', 'Oh1c62-_PXo', 'Ffag2pvjlKg', 'xqhd8Xcptds', 'JsH0kmoZS8A', '-vgZPkCc3Lw', 'mziuQ6xXCNU', 'LUvNshhMb8g', 'b_m0vRIwFRQ', '71JHcJ635P8', 'JU-xCtxJkg8', 'GGtpZXm445c', '4uBfaidourg', 'aqistPWBxmg', 'B-bPp5p34UI', '_axLPSvqzCA', 'ZzKJWjofvNk', 'rEt5XvPFTpw', 'L3YLtopnBxU', 'UFyZ7wxUeJc', 'ur_FntUfw1g', 'NoBx6yX3pRc', 'ncy6Qk-DzUQ', '2saWgrWRCBY', 'v3rWXHbWZUo', 'zTUvVzlRwgw', 'wyYEZzMUBNU']) {
  if (!accountingHtml.includes(`data-preview="${id}"`)) {
    fail(`Accounting static HTML is missing ${id}`);
  }
}
const acc05 = byRel.get('videos/KuanXS7qYhg/index.html') ?? '';
if (!acc05.includes('class="section lang-switch"') || !acc05.includes('Same case in other languages.')) {
  fail('ACC-05 lesson page is missing the language switcher');
}
if (!acc05.includes('/videos/iz9uH4qyyWo/') || !acc05.includes('/videos/ZH-VWdEsvjY/')) {
  fail('ACC-05 language switcher dropped another recording');
}

const lessonSummary = summarizeLessons(catalog.videos);
const languagePages = [
  'index.html',
  'collections/micro-cases/index.html',
  'micro-cases/accounting/index.html',
  'search/index.html',
  'videos/KuanXS7qYhg/index.html',
];
for (const rel of languagePages) assertLanguageFilter(rel, byRel.get(rel) ?? '');
const home = byRel.get('index.html') ?? '';
const homeHeading = /<h1>([^<]*)<\/h1>/.exec(home)?.[1] ?? '';
if (homeHeading !== 'Lesson catalog') fail(`home heading is "${homeHeading}"`);
if (!home.includes(`${lessonSummary.lessons} distinct lessons`)) {
  fail('home page is missing the distinct lesson count');
}
if (!home.includes(`${catalog.videos.length} recordings, including language versions`)) {
  fail('home page does not explain that recordings include language versions');
}
if (home.includes('public videos') || home.includes('public teaching videos')) {
  fail('home page calls the catalog public videos');
}
if (home.includes('video-factory') || home.includes('VF-Revise')) {
  fail('home page still shows production jargon');
}
if (home.includes('kochiuyu.github.io/lae-companion')) {
  fail('home page still shows the raw companion URL');
}
if (home.includes('dgh99RbB43s')) {
  fail('home page still uses the skewness recording as a cover');
}
if (!home.includes('Teaching Development and Language Enhancement Grant')) {
  fail('home page is missing the TDLEG credit');
}
const coverModules = [...new Set(catalog.videos.filter((video) => video.module).map((video) => video.module))].sort();
for (const moduleId of coverModules) {
  const coverId = statModuleCoverId(catalog.videos, moduleId);
  if (!coverId || !home.includes(`/vi/${coverId}/`)) {
    fail(`home page is missing the first-lesson cover for ${moduleId}`);
  }
  const cover = catalog.videos.find((video) => video.youtube_id === coverId);
  const label = cover ? canonicalStatLabel(cover) : null;
  if (!label || !label.endsWith('.01')) fail(`${moduleId} cover ${coverId} is not lesson .01`);
  if (cover?.language !== 'en+zh') fail(`${moduleId} cover is not the English narration`);
}
for (const title of ['STAT M04 · 咖啡连锁的抽样与区间估计', 'STAT M05 · 咖啡连锁的假设检验', 'STAT M06 · 咖啡连锁的回归诊断与建模']) {
  if (!appears(home, title)) fail(`home page is missing the verified module title ${title}`);
}
for (const collection of catalog.collections) {
  const card = collectionCardCopy(collection);
  if (!appears(home, collection.name) || !appears(home, card)) {
    fail(`home page is missing collection copy for ${collection.slug}`);
  }
  if (collection.slug === 'lae-what-is') {
    for (const phrase of ['DOTE5891', 'Business Analysis of Low-Altitude Economy']) {
      if (!collection.description.includes(phrase) || !card.includes(phrase)) {
        fail(`LAE What-is card dropped the verified phrase ${phrase}`);
      }
    }
  }
  if (collection.slug === 'economics-shorts') {
    for (const phrase of ['Experimental Economics', 'Game Theory in daily life']) {
      if (!collection.description.includes(phrase) || !card.includes(phrase)) {
        fail(`Economics Shorts card dropped the verified phrase ${phrase}`);
      }
    }
  }
  const row = lessonSummary.byCollection[collection.slug];
  const label = lessonCountText(row.lessons, row.versions);
  if (!appears(home, label)) fail(`home page is missing ${label} for ${collection.slug}`);
}
if (!home.includes('id="home-q"') || !home.includes('for="home-q"')) {
  fail('home page is missing a labeled search field');
}
if (!home.includes('STAT language tracks') || !home.includes('not listed here')) {
  fail('home page no longer limits language tracks to STAT');
}
const searchPage = byRel.get('search/index.html') ?? '';
if (!searchPage.includes('STAT language track')) {
  fail('search page does not label the language filter as STAT only');
}
for (const collection of catalog.collections) {
  const page = byRel.get(`collections/${collection.slug}/index.html`) ?? '';
  const intro = readerIntro(collection.description);
  if (!appears(page, intro)) fail(`${collection.slug} page is missing its reader intro`);
  if (page.includes('video-factory') || page.includes('VF-Revise')) {
    fail(`${collection.slug} page still shows production jargon`);
  }
  if (page.includes('Companion site: https://')) {
    fail(`${collection.slug} page still prints the raw companion URL`);
  }
}
const laePage = byRel.get('collections/lae-what-is/index.html') ?? '';
if (!laePage.includes('>Companion site<')) fail('LAE collection page dropped the companion link');
for (const [topic, slug] of [
  ['What is VLOS?', 'what-is-vlos'],
  ['What is BVLOS?', 'what-is-bvlos'],
  ['What is a vertiport?', 'what-is-a-vertiport'],
  ['What is UTM?', 'what-is-utm'],
]) {
  if (!home.includes(`lae-what-is/${slug}/`)) fail(`home page is missing ${topic}`);
  if (!searchPage.includes(`>${topic}</option>`)) fail(`search topic filter is missing ${topic}`);
  if (!laePage.includes(topic)) fail(`LAE What-is page dropped ${topic}`);
}
const microPage = byRel.get('collections/micro-cases/index.html') ?? '';
if (!microPage.includes('>Micro Cases collection<')) fail('Micro Cases page dropped the collection link');
if (!home.includes('micro-cases/accounting/')) fail('home page is missing the Accounting case group');
if (!home.includes('micro-cases/finance/')) fail('home page is missing the Finance case group');
if (!home.includes('/vi/F1WY_3jXYQw/hq720.jpg')) fail('home page is missing the landscape ACC-01 cover');
if (home.includes('/vi/F1WY_3jXYQw/oardefault.jpg')) fail('ACC-01 cover uses a Shorts thumbnail');
const languageSelectStart = searchPage.indexOf('id="language"');
const languageSelectEnd = searchPage.indexOf('</select>', languageSelectStart);
const languageSelect = languageSelectStart >= 0 ? searchPage.slice(languageSelectStart, languageSelectEnd) : '';
for (const id of ['mc-en', 'mc-cmn', 'mc-yue', 'tea-en', 'tea-cmn', 'tea-yue']) {
  if (languageSelect.includes(id)) fail(`STAT language filter includes ${id}`);
}
if (!searchPage.includes('>T01</option>')) fail('search topic filter is missing Tea Shorts T01');
if (!searchPage.includes('>T02</option>')) fail('search topic filter is missing Tea Shorts T02');
if (!searchPage.includes('>T03</option>')) fail('search topic filter is missing Tea Shorts T03');
if (!searchPage.includes('>T04</option>')) fail('search topic filter is missing Tea Shorts T04');
if (!searchPage.includes('>T05</option>')) fail('search topic filter is missing Tea Shorts T05');
if (!searchPage.includes('>T06</option>')) fail('search topic filter is missing Tea Shorts T06');
if (!searchPage.includes('>T07</option>')) fail('search topic filter is missing Tea Shorts T07');
const teaCollection = byRel.get('collections/tea-shorts/index.html') ?? '';
if (!teaCollection.includes('>Tea Companion<')) fail('Tea Shorts page dropped the companion link');
if (!teaCollection.includes('class="video-grid shorts"') || !teaCollection.includes('video-card portrait')) {
  fail('Tea Shorts collection is not a portrait Shorts grid');
}
if (!home.includes('tea-shorts/t01/')) fail('home page is missing the Tea Shorts T01 topic');
if (!home.includes('tea-shorts/t02/')) fail('home page is missing the Tea Shorts T02 topic');
if (!home.includes('tea-shorts/t03/')) fail('home page is missing the Tea Shorts T03 topic');
if (!home.includes('tea-shorts/t04/')) fail('home page is missing the Tea Shorts T04 topic');
if (!home.includes('tea-shorts/t05/')) fail('home page is missing the Tea Shorts T05 topic');
if (!home.includes('tea-shorts/t06/')) fail('home page is missing the Tea Shorts T06 topic');
if (!home.includes('tea-shorts/t07/')) fail('home page is missing the Tea Shorts T07 topic');
if (!home.includes('/vi/PXyUCfLHOf8/oardefault.jpg')) fail('home page is missing the Tea Shorts cover');
if (home.includes('/vi/PXyUCfLHOf8/hq720.jpg')) fail('home page changed the T01 Shorts cover');
if (!home.includes('/vi/0IUvlR4wEeY/hq720.jpg')) fail('home page T02 cover is not hq720.jpg');
if (home.includes('/vi/0IUvlR4wEeY/oardefault.jpg')) fail('home page T02 cover still uses oardefault.jpg');
if (!home.includes('/vi/SlbhVTvJZiE/hq720.jpg')) fail('home page T03 cover is not hq720.jpg');
if (home.includes('/vi/SlbhVTvJZiE/oardefault.jpg')) fail('home page T03 cover still uses oardefault.jpg');
if (!home.includes('/vi/fPrJK_iyzRw/hq720.jpg')) fail('home page T04 cover is not hq720.jpg');
if (home.includes('/vi/fPrJK_iyzRw/oardefault.jpg')) fail('home page T04 cover still uses oardefault.jpg');
if (!home.includes('/vi/bbhWvGYwE8E/hq720.jpg')) fail('home page T05 cover is not hq720.jpg');
if (home.includes('/vi/bbhWvGYwE8E/oardefault.jpg')) fail('home page T05 cover still uses oardefault.jpg');
if (!home.includes('/vi/ikVUoSm1cxY/oardefault.jpg')) fail('home page T06 cover is not oardefault.jpg');
if (home.includes('/vi/ikVUoSm1cxY/hq720.jpg')) fail('home page T06 cover uses hq720.jpg');
if (!home.includes('/vi/2Y2wDy8XKw8/hq720.jpg')) fail('home page T07 cover is not hq720.jpg');
if (home.includes('/vi/2Y2wDy8XKw8/oardefault.jpg')) fail('home page T07 cover still uses oardefault.jpg');
for (const id of ['PXyUCfLHOf8', 'EZk3qvma1aU', 'DaQ19k9U6To']) {
  if (!teaCollection.includes(`/vi/${id}/oardefault.jpg`)) fail(`Tea Shorts page dropped the T01 cover ${id}`);
}
for (const id of ['ikVUoSm1cxY', 'yuhJjscVLB0', '-5BxARc20rY']) {
  if (!teaCollection.includes(`/vi/${id}/oardefault.jpg`)) fail(`Tea Shorts page dropped the T06 cover ${id}`);
}
for (const id of ['0IUvlR4wEeY', '7wqlXKwPN5c', 'XqEDrAEpoKM', 'SlbhVTvJZiE', 'F4K7oFns_ac', '27uXuCviBz4', 'fPrJK_iyzRw', 'Nfp_ROBqnbU', 'TwdVAeKZWA4', 'bbhWvGYwE8E', '24BkM_rgxcU', 'CWaDeud1LPI', '2Y2wDy8XKw8', 'nVXjKbugI8U', 'EMSaGbmz-9Q']) {
  if (!teaCollection.includes(`/vi/${id}/hq720.jpg`)) fail(`Tea Shorts page is missing hq720.jpg for ${id}`);
  if (teaCollection.includes(`/vi/${id}/oardefault.jpg`)) {
    fail(`Tea Shorts page still uses oardefault.jpg for ${id}`);
  }
}
const economicsPage = read('collections/economics-shorts/index.html');
for (const video of catalog.videos.filter((item) => item.collection_slug === 'economics-shorts')) {
  const cover = `/vi/${video.youtube_id}/oardefault.jpg`;
  if (!economicsPage.includes(cover)) fail(`Economics Shorts page dropped ${cover}`);
}
if (!searchPage.includes('>Accounting</option>')) fail('search topic filter is missing Accounting');
if (!searchPage.includes('>Finance</option>')) fail('search topic filter is missing Finance');

for (const problem of assertContrast()) fail(problem);
const builtCss = fs
  .readdirSync(path.join(dist, '_astro'))
  .filter((name) => name.endsWith('.css'))
  .map((name) => fs.readFileSync(path.join(dist, '_astro', name), 'utf8'))
  .join('\n');
if (!builtCss.includes('prefers-color-scheme:dark') && !builtCss.includes('prefers-color-scheme: dark')) {
  fail('built stylesheet dropped the dark color scheme');
}
for (const problem of assertPreviewMarkup(byRel, catalog)) fail(problem);
for (const problem of await assertChosenThumbnails(catalog.videos)) fail(problem);

const uniqueEmbeds = new Set(embedSrcs);
if (uniqueEmbeds.size !== catalog.videos.length) {
  fail(`Expected ${catalog.videos.length} embeds, found ${uniqueEmbeds.size}`);
}

if (errors.length) {
  console.error(`dist check failed (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const byCollection = new Map();
const byModule = new Map();
for (const video of catalog.videos) {
  byCollection.set(video.collection, (byCollection.get(video.collection) ?? 0) + 1);
  if (video.module) byModule.set(video.module, (byModule.get(video.module) ?? 0) + 1);
}
console.log(`dist OK: ${byRel.size} HTML pages, ${uniqueEmbeds.size} YouTube embeds.`);
for (const [name, count] of byCollection) console.log(`  ${name}: ${count}`);
for (const [moduleId, count] of [...byModule.entries()].sort()) console.log(`  ${moduleId}: ${count}`);

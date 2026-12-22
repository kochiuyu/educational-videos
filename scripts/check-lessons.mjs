import { canonicalStatLabel, lessonKey, statModuleCoverId, summarizeLessons, tally } from './lessons.mjs';
import { loadCatalog } from './catalog-lib.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const errors = [];
function fail(message) {
  errors.push(message);
}

function video(partial) {
  return {
    id: 'id',
    collection_slug: 'stat-lessons',
    module: 'M01',
    topic: 'T01',
    language: 'en+zh',
    title: 'Same title must not merge lessons',
    youtube_id: 'aaaaaaaaaaa',
    ...partial,
  };
}

const statSameLesson = [
  video({ topic: 'T01', language: 'en+zh', id: 'A', youtube_id: 'aaaaaaaaaaa', youtube_title: 'STAT 1.11 · skewness' }),
  video({ topic: 'T08', language: 'zh+en', id: 'B', youtube_id: 'bbbbbbbbbbb', youtube_title: '统计 1.11 · 偏度' }),
  video({ topic: 'T03', language: 'hk+en', id: 'C', youtube_id: 'ccccccccccc', youtube_title: '統計 1.11 · 偏度' }),
  video({ topic: 'T11', language: 'zh', id: 'D', youtube_id: 'ddddddddddd', youtube_title: '统计 1.11 · 偏度' }),
];
if (tally(statSameLesson).lessons !== 1 || tally(statSameLesson).versions !== 4) {
  fail('The same official STAT lesson number must be one lesson across catalog topic codes.');
}

const statSameCatalogCode = [
  video({ topic: 'T01', id: 'shared', youtube_id: 'aaaaaaaaaaa', youtube_title: 'STAT 1.01 · intro' }),
  video({ topic: 'T01', id: 'shared', youtube_id: 'bbbbbbbbbbb', youtube_title: '統計 1.13 · covariance' }),
];
if (tally(statSameCatalogCode).lessons !== 2) {
  fail('A shared catalog topic code must not merge different official lesson numbers.');
}

const shorts = [
  video({
    collection_slug: 'economics-shorts',
    module: null,
    topic: 'Experimental Economics',
    id: 'econ-1',
    language: null,
    youtube_id: 'aaaaaaaaaaa',
    title: 'Shared short title',
  }),
  video({
    collection_slug: 'economics-shorts',
    module: null,
    topic: 'Experimental Economics',
    id: 'econ-2',
    language: null,
    youtube_id: 'bbbbbbbbbbb',
    title: 'Shared short title',
  }),
];
if (tally(shorts).lessons !== 2) {
  fail('Economics Shorts that share a topic or title must stay separate lessons.');
}

const whatIs = [
  video({
    collection_slug: 'lae-what-is',
    module: null,
    topic: 'What is LAE?',
    id: 'LAE-WHAT-T01',
    language: 'en',
    youtube_id: 'aaaaaaaaaaa',
  }),
  video({
    collection_slug: 'lae-what-is',
    module: null,
    topic: 'What is LAE?',
    id: 'LAE-WHAT-T01',
    language: 'cmn',
    youtube_id: 'bbbbbbbbbbb',
    title: 'Different published title',
  }),
];
if (tally(whatIs).lessons !== 1) {
  fail('LAE What-is language versions that share a catalog id must be one lesson.');
}

const separateCollections = [
  video({ collection_slug: 'lae-101', id: 'SAME', module: null, topic: '01', youtube_id: 'aaaaaaaaaaa' }),
  video({ collection_slug: 'lae-what-is', id: 'SAME', module: null, topic: 'What is LAE?', youtube_id: 'bbbbbbbbbbb' }),
];
if (tally(separateCollections).lessons !== 2) {
  fail('The same catalog id in two collections must remain two lessons.');
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = loadCatalog(path.join(root, 'catalog', 'allowlist.json'));
const summary = summarizeLessons(catalog.videos);

if (summary.versions !== catalog.videos.length) {
  fail(`Version count ${summary.versions} is not the recording count ${catalog.videos.length}.`);
}
const lessonSum = Object.values(summary.byCollection).reduce((sum, row) => sum + row.lessons, 0);
const versionSum = Object.values(summary.byCollection).reduce((sum, row) => sum + row.versions, 0);
if (lessonSum !== summary.lessons) fail('Per-collection lesson counts do not add up.');
if (versionSum !== summary.versions) fail('Per-collection version counts do not add up.');

const stat = catalog.videos.filter((video) => video.collection_slug === 'stat-lessons');
const statByLesson = new Map();
for (const video of stat) {
  const label = canonicalStatLabel(video);
  if (!label) {
    fail(`${video.youtube_id} has no single official lesson number.`);
    continue;
  }
  if (lessonKey(video) !== `stat-lessons\n${label}`) {
    fail(`${video.youtube_id} was grouped by its catalog topic instead of ${label}.`);
  }
  const group = statByLesson.get(label) ?? [];
  group.push(video);
  statByLesson.set(label, group);
}
if (summary.byCollection['stat-lessons'].lessons !== statByLesson.size) {
  fail('STAT lesson count must equal official YouTube lesson numbers, not catalog topic codes.');
}
const expectedLanguages = ['en+zh', 'zh+en', 'hk+en', 'zh'];
for (const [label, group] of statByLesson) {
  const labels = new Set(group.map((video) => canonicalStatLabel(video)));
  const languages = new Set(group.map((video) => video.language));
  if (labels.size !== 1) fail(`STAT ${label} mixes official lesson numbers.`);
  if (group.length !== 4 || languages.size !== 4 || expectedLanguages.some((id) => !languages.has(id))) {
    fail(`STAT ${label} is not one recording for each language track.`);
  }
}
const mixedCatalogCode = stat.filter((video) => video.module === 'M01' && video.topic === 'T01');
const mixedLabels = new Set(mixedCatalogCode.map((video) => canonicalStatLabel(video)));
if (mixedLabels.size < 2) {
  fail('M01 catalog T01 must not be treated as one lesson; its recordings have different official numbers.');
}
const known = {
  dgh99RbB43s: '1.11',
  VS7Qbq07ATM: '1.01',
  IfZSkxjGnIo: '1.11',
  Yb4eqJPlp5g: '1.02',
  t42YutwalcM: '1.13',
  f8_qd5CERLA: '1.01',
};
for (const [id, label] of Object.entries(known)) {
  const video = stat.find((item) => item.youtube_id === id);
  if (!video || canonicalStatLabel(video) !== label) fail(`${id} must be official lesson ${label}.`);
}
const shortsLive = catalog.videos.filter((video) => video.collection_slug === 'economics-shorts');
const shortTopics = new Set(shortsLive.map((video) => video.topic));
if (summary.byCollection['economics-shorts'].lessons !== shortsLive.length) {
  fail('Each Economics Short must be its own lesson.');
}
if (shortTopics.size >= shortsLive.length) {
  fail('Economics topic groups must not be treated as the only lessons.');
}

const what = catalog.videos.filter((video) => video.collection_slug === 'lae-what-is');
const whatIds = new Map();
for (const video of what) {
  const group = whatIds.get(video.id) ?? [];
  group.push(video);
  whatIds.set(video.id, group);
}
if (summary.byCollection['lae-what-is'].lessons !== whatIds.size) {
  fail('Each LAE What-is catalog id must be one lesson.');
}
for (const [id, group] of whatIds) {
  const topics = new Set(group.map((video) => video.topic));
  const languages = new Set(group.map((video) => video.language));
  if (topics.size !== 1) fail(`LAE What-is id ${id} spans more than one topic.`);
  if (languages.size !== group.length) fail(`LAE What-is id ${id} repeats a language.`);
}
const whatLaterExpected = [
  ['LAE-WHAT-T06', 'What is VLOS?', 'en', 'English', '-aF6qmYkNRY', 'LAE What-is 06 · What is VLOS? (English)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T06', 'What is VLOS?', 'cmn', '普通话', 'ca28u2HeYUk', 'LAE What-is 06 · 什么是 VLOS？（普通话）', 'aad62a6f9f07214319c7d9411643beca5476a30017980738c055b5745a2e396a'],
  ['LAE-WHAT-T06', 'What is VLOS?', 'yue', '粵語', 'kyr79i-SIHs', 'LAE What-is 06 · 咩係 VLOS？（粵語）', 'da48c9283e413fbcb349827b8e58e07e386c7c94266d397e29facda7440c7660'],
  ['LAE-WHAT-T06', 'What is VLOS?', 'en-bi-hans', 'English narration · bilingual slides 中英 · 简体', 'PrlRtErUMII', 'LAE What-is 06 · What is VLOS? (English narration · bilingual slides 中英 · 简体)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T06', 'What is VLOS?', 'en-bi-hant', 'English narration · bilingual slides 中英 · 繁體', 'r0vAlj3Zglg', 'LAE What-is 06 · What is VLOS? (English narration · bilingual slides 中英 · 繁體)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T07', 'What is BVLOS?', 'en', 'English', 'Nx0gEoqzLaQ', 'LAE What-is 07 · What is BVLOS? (English)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T07', 'What is BVLOS?', 'cmn', '普通话', '_JJs7Uwg2p0', 'LAE What-is 07 · 什么是 BVLOS？（普通话）', 'aad62a6f9f07214319c7d9411643beca5476a30017980738c055b5745a2e396a'],
  ['LAE-WHAT-T07', 'What is BVLOS?', 'yue', '粵語', 'IL1SgQ8Gga4', 'LAE What-is 07 · 咩係 BVLOS？（粵語）', 'da48c9283e413fbcb349827b8e58e07e386c7c94266d397e29facda7440c7660'],
  ['LAE-WHAT-T07', 'What is BVLOS?', 'en-bi-hans', 'English narration · bilingual slides 中英 · 简体', 'W3P5YxE2_yk', 'LAE What-is 07 · What is BVLOS? (English narration · bilingual slides 中英 · 简体)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T07', 'What is BVLOS?', 'en-bi-hant', 'English narration · bilingual slides 中英 · 繁體', 'rqXaXBDKAv8', 'LAE What-is 07 · What is BVLOS? (English narration · bilingual slides 中英 · 繁體)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T08', 'What is a vertiport?', 'en', 'English', 'oxncNq1XzQk', 'LAE What-is 08 · What is a vertiport? (English)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T08', 'What is a vertiport?', 'cmn', '普通话', 'WM0BJdXehVA', 'LAE What-is 08 · 什么是 vertiport？（普通话）', 'aad62a6f9f07214319c7d9411643beca5476a30017980738c055b5745a2e396a'],
  ['LAE-WHAT-T08', 'What is a vertiport?', 'yue', '粵語', 'S18Wfme7dEA', 'LAE What-is 08 · 咩係 vertiport？（粵語）', 'da48c9283e413fbcb349827b8e58e07e386c7c94266d397e29facda7440c7660'],
  ['LAE-WHAT-T08', 'What is a vertiport?', 'en-bi-hans', 'English narration · bilingual slides 中英 · 简体', 'UIYJfUe4-PE', 'LAE What-is 08 · What is a vertiport? (English narration · bilingual slides 中英 · 简体)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T08', 'What is a vertiport?', 'en-bi-hant', 'English narration · bilingual slides 中英 · 繁體', 'JaDc20_5eec', 'LAE What-is 08 · What is a vertiport? (English narration · bilingual slides 中英 · 繁體)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T09', 'What is UTM?', 'en', 'English', '_bF_2tSWIeU', 'LAE What-is 09 · What is UTM? (English)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T09', 'What is UTM?', 'cmn', '普通话', 'LXW6APB-PRE', 'LAE What-is 09 · 什么是 UTM？（普通话）', 'aad62a6f9f07214319c7d9411643beca5476a30017980738c055b5745a2e396a'],
  ['LAE-WHAT-T09', 'What is UTM?', 'yue', '粵語', 'BiRysSrARHw', 'LAE What-is 09 · 咩係 UTM？（粵語）', 'da48c9283e413fbcb349827b8e58e07e386c7c94266d397e29facda7440c7660'],
  ['LAE-WHAT-T09', 'What is UTM?', 'en-bi-hans', 'English narration · bilingual slides 中英 · 简体', 'wqDLVZtt-ZU', 'LAE What-is 09 · What is UTM? (English narration · bilingual slides 中英 · 简体)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
  ['LAE-WHAT-T09', 'What is UTM?', 'en-bi-hant', 'English narration · bilingual slides 中英 · 繁體', 'DGa4MiMWf9U', 'LAE What-is 09 · What is UTM? (English narration · bilingual slides 中英 · 繁體)', 'f4187f9547a9a5814f90f490140552ff3c7d73b01f4895fe558dc9a65b1b35f9'],
];
const whatById = new Map(what.map((video) => [video.youtube_id, video]));
for (const [id, topic, language, label, youtubeId, title, digest] of whatLaterExpected) {
  const video = whatById.get(youtubeId);
  if (!video) fail(`LAE What-is recording ${youtubeId} is missing.`);
  else if (
    video.id !== id ||
    video.topic !== topic ||
    video.language !== language ||
    video.language_label !== label ||
    video.title !== title ||
    video.duration !== null ||
    video.thumbnail != null ||
    crypto.createHash('sha256').update(video.description ?? '').digest('hex') !== digest
  ) {
    fail(`LAE What-is recording ${youtubeId} does not match the official T06–T09 catalog row.`);
  }
}

const lae = catalog.videos.filter((video) => video.collection_slug === 'lae-101');
if (summary.byCollection['lae-101'].lessons !== lae.length) {
  fail('Each LAE 101 recording must be its own lesson.');
}
if (lae.some((video) => video.language != null)) {
  fail('LAE 101 lessons are not language tracks.');
}

const globalIds = new Map();
for (const video of catalog.videos) {
  const collections = globalIds.get(video.id) ?? new Set();
  collections.add(video.collection_slug);
  globalIds.set(video.id, collections);
}
for (const [id, collections] of globalIds) {
  if (collections.size > 1) fail(`Catalog id ${id} appears in more than one collection.`);
}

const keys = catalog.videos.map((video) => lessonKey(video));
if (new Set(keys).size !== summary.lessons) fail('Lesson keys and the summary disagree.');

const expectedCovers = {
  M01: 'VS7Qbq07ATM',
  M02: 'iFxLhMzkpko',
  M03: 'mW92Uy97xn0',
  M04: 'D7cTzUxnWuE',
  M05: 'kxuYPToB6iw',
  M06: 'ud3n4q9ul4Y',
};
for (const [moduleId, youtubeId] of Object.entries(expectedCovers)) {
  const coverId = statModuleCoverId(catalog.videos, moduleId);
  const cover = stat.find((video) => video.youtube_id === coverId);
  if (coverId !== youtubeId) fail(`${moduleId} cover is ${coverId}, expected ${youtubeId}.`);
  if (!cover || canonicalStatLabel(cover) !== `${Number(moduleId.slice(1))}.01`) {
    fail(`${moduleId} cover is not the first official lesson.`);
  }
  if (cover?.language !== 'en+zh') fail(`${moduleId} cover is not the English narration.`);
}
if (statModuleCoverId(catalog.videos, 'M01') === 'dgh99RbB43s') {
  fail('M01 cover must not be the skewness recording.');
}

const sameCase = [
  video({
    collection_slug: 'micro-cases',
    module: null,
    topic: 'Accounting',
    id: 'ACC-01',
    language: 'mc-en',
    youtube_id: 'aaaaaaaaaaa',
  }),
  video({
    collection_slug: 'micro-cases',
    module: null,
    topic: 'Accounting',
    id: 'ACC-01',
    language: 'mc-cmn',
    youtube_id: 'bbbbbbbbbbb',
    title: 'A translated title stays in the same case',
  }),
];
if (tally(sameCase).lessons !== 1 || tally(sameCase).versions !== 2) {
  fail('Micro Case language recordings that share a catalog id must be one lesson.');
}
const separateCases = [
  ...sameCase,
  video({
    collection_slug: 'micro-cases',
    module: null,
    topic: 'Accounting',
    id: 'ACC-02',
    language: 'mc-en',
    youtube_id: 'ccccccccccc',
  }),
];
if (tally(separateCases).lessons !== 2) {
  fail('A shared Accounting topic must not merge different Micro Case ids.');
}

const accExpected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'F1WY_3jXYQw',
    title: 'ACC-01 · The last tray of egg tarts (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/tarts.html',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'uetO9tibCEA',
    title: 'ACC-01 · 最后一盘蛋挞（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/tarts.html',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'EFakphvV2qE',
    title: 'ACC-01 · 最後一盤蛋撻（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/tarts.html',
  },
];
const acc = catalog.videos.filter((item) => item.id === 'ACC-01');
if (acc.length !== 3) fail('ACC-01 must stay one lesson with three recordings.');
if (summary.byCollection['micro-cases']?.lessons !== 42 || summary.byCollection['micro-cases']?.versions !== 126) {
  fail('Micro Cases must be forty-two lessons and one hundred twenty-six recordings.');
}
const accountingLessonIds = new Set(
  catalog.videos.filter((item) => item.collection_slug === 'micro-cases' && item.topic === 'Accounting').map((item) => item.id),
);
const financeLessonIds = new Set(
  catalog.videos.filter((item) => item.collection_slug === 'micro-cases' && item.topic === 'Finance').map((item) => item.id),
);
if (accountingLessonIds.size !== 32 || financeLessonIds.size !== 10) {
  fail('Micro Cases must stay at thirty-two Accounting lessons and ten Finance lessons.');
}
if (summary.lessons !== 171 || summary.versions !== 539) {
  fail(`Catalog is ${summary.lessons} lessons and ${summary.versions} recordings; expected 171 and 539.`);
}
if (summary.byCollection['stat-lessons'].lessons !== 78 || summary.byCollection['stat-lessons'].versions !== 312) {
  fail('STAT must be 78 lessons and 312 recordings.');
}
for (const [slug, lessons, versions] of [
  ['lae-101', 10, 10],
  ['economics-shorts', 25, 25],
  ['lae-what-is', 9, 45],
  ['micro-cases', 42, 126],
]) {
  const row = summary.byCollection[slug];
  if (row?.lessons !== lessons || row?.versions !== versions) {
    fail(`${slug} must stay ${lessons} lessons and ${versions} recordings.`);
  }
}
if (summary.byCollection['tea-shorts']?.lessons !== 7 || summary.byCollection['tea-shorts']?.versions !== 21) {
  fail('Tea Shorts must be seven lessons and twenty-one recordings.');
}
const statLanguageIds = new Set(['en+zh', 'zh+en', 'hk+en', 'zh']);
const teaExpected = [
  {
    language: 'tea-en',
    label: 'English',
    youtube_id: 'PXyUCfLHOf8',
    title: 'One plant, six families of tea',
    source: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#type-map',
    sha256: 'b70ad0e6f1e67b6ef7352a26361b5ad030c2330fa7ece7e8a8cf925c975fba3e',
  },
  {
    language: 'tea-cmn',
    label: '普通话',
    youtube_id: 'EZk3qvma1aU',
    title: '同一种茶树，六类茶',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#type-map',
    sha256: 'a1171c434c06c07bbaef1f8fa9e7b180cf467372b664b3cff67d391efd2c608f',
  },
  {
    language: 'tea-yue',
    label: '粵語',
    youtube_id: 'DaQ19k9U6To',
    title: '同一種茶樹，六類茶',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#type-map',
    sha256: '8fb44d06cf30b49be6485cdcba907bd7258734acbfd30079131a1e81cfd2cded',
  },
];
const tea02Expected = [
  {
    language: 'tea-en',
    label: 'English',
    youtube_id: '0IUvlR4wEeY',
    title: 'Is chamomile tea?',
    source: 'https://kochiuyu.github.io/tea-companion/tea-basics.html',
    sha256: '48cc1f5034bdd5e94279fec4c6982c4f10b21b1eeb33972776c40711d8e2679b',
  },
  {
    language: 'tea-cmn',
    label: '普通话',
    youtube_id: '7wqlXKwPN5c',
    title: '洋甘菊是茶吗？',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-basics.html',
    sha256: '9b1c5ee80c8524df67ae14419643d47e507e0df2b827596ee105867a1013668e',
  },
  {
    language: 'tea-yue',
    label: '粵語',
    youtube_id: 'XqEDrAEpoKM',
    title: '洋甘菊是茶嗎？',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-basics.html',
    sha256: '05db180217051a6b63e98afb9e81279aed0d42e2c08f396ede101a4f7eb9e1af',
  },
];
const tea03Expected = [
  {
    language: 'tea-en',
    label: 'English',
    youtube_id: 'SlbhVTvJZiE',
    title: 'Black tea is 紅茶, not 黑茶',
    source: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#type-map',
    sha256: 'f91487c95947c89b46dd8053f6a6e5b19e84aea9638b2db1df9f5d0104acd376',
  },
  {
    language: 'tea-cmn',
    label: '普通话',
    youtube_id: 'F4K7oFns_ac',
    title: '红茶不是黑茶',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#type-map',
    sha256: '55f81603ba1eb617dc2528e12a5c76e12f6a396f75fb233c12c276911fec00d7',
  },
  {
    language: 'tea-yue',
    label: '粵語',
    youtube_id: '27uXuCviBz4',
    title: '紅茶不是黑茶',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#type-map',
    sha256: '07ed56c86f29d8212c7b7e9c46795db5ee3534d229b729c2ea774178756bc462',
  },
];
const tea04Expected = [
  {
    language: 'tea-en',
    label: 'English',
    youtube_id: 'fPrJK_iyzRw',
    title: 'Is Houjicha black tea?',
    source: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#japanese-names-you-will-see',
    sha256: 'e12f69cbf67c42f5d4d9a7a77c84b4d05035d38bc6701196cd1e5f24c9f5cfc1',
  },
  {
    language: 'tea-cmn',
    label: '普通话',
    youtube_id: 'Nfp_ROBqnbU',
    title: '焙茶是红茶吗？',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#常见日文名',
    sha256: 'eb568d5f4191e086a8bde5faf97a17e390c1ccff0cfb94e52837e29da5b83a8e',
  },
  {
    language: 'tea-yue',
    label: '粵語',
    youtube_id: 'TwdVAeKZWA4',
    title: '焙茶是紅茶嗎？',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#常見日文名',
    sha256: '4f2877cda146c449812bbdee558197b4c1bd00fa59757a1edfb3bbbab9d23855',
  },
];
const tea05Expected = [
  {
    language: 'tea-en',
    label: 'English',
    youtube_id: 'bbhWvGYwE8E',
    title: 'Orange Pekoe is a size word',
    source: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#grades',
    sha256: '199e86814025447cd9b9c51f39e53cbdd56761c406d4e7784c09fb620d778cde',
  },
  {
    language: 'tea-cmn',
    label: '普通话',
    youtube_id: '24BkM_rgxcU',
    title: '橙白毫是大小等级词',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#grades',
    sha256: '65279321275be710d4e5e446323f9ca72edffb9a4f884ecc058729cc0bdc843d',
  },
  {
    language: 'tea-yue',
    label: '粵語',
    youtube_id: 'CWaDeud1LPI',
    title: '橙白毫是大小等級詞',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#grades',
    sha256: '682f10b4e7993015c7cf49bb237031b71bb17c44005c88ef2bf0e9c5cf3f3371',
  },
];
const tea06Expected = [
  {
    language: 'tea-en',
    label: 'English',
    youtube_id: 'ikVUoSm1cxY',
    title: 'Assam, Earl Grey, and Orange Pekoe are different kinds of words',
    source: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#how-to-read-a-tea-label',
    sha256: '9d4736dac4909ae52465302e95de6cfa5511a53d6329cdec2a387ef563b91d56',
  },
  {
    language: 'tea-cmn',
    label: '普通话',
    youtube_id: 'yuhJjscVLB0',
    title: '阿萨姆、伯爵茶、橙白毫是三种不同的词',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#怎样读一张茶标签',
    sha256: '200c640cc022d94ad1731745b912484ecfff68adadbf0c7b5d07c9d549564e2b',
  },
  {
    language: 'tea-yue',
    label: '粵語',
    youtube_id: '-5BxARc20rY',
    title: '阿薩姆、伯爵茶、橙白毫是三種不同的詞',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#怎樣讀一張茶標籤',
    sha256: '7804f9acb4fd96f01e65aec9cec62fd141bb504f4187ab31f1d3adc045ad50dd',
  },
];
const tea07Expected = [
  {
    language: 'tea-en',
    label: 'English',
    youtube_id: '2Y2wDy8XKw8',
    title: 'In matcha, you drink the leaf',
    source: 'https://kochiuyu.github.io/tea-companion/tea-labels.html#japanese-names-you-will-see',
    sha256: '8489fee07a45f67cf9f58724f025f2993de7b8aa6268513f8ee06ec8980b3a12',
  },
  {
    language: 'tea-cmn',
    label: '普通话',
    youtube_id: 'nVXjKbugI8U',
    title: '抹茶是连叶子一起喝的',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#常见日文名',
    sha256: '75a255134f25a9802cd2cd6015ad4ea1dc6b041b537b096d806ea288419f139c',
  },
  {
    language: 'tea-yue',
    label: '粵語',
    youtube_id: 'EMSaGbmz-9Q',
    title: '抹茶是連葉子一起喝的',
    source: 'https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#常見日文名',
    sha256: '7a38ada3256f960f98a2f425011ffbf71a8ef429776fd8946eb553c052ce69cd',
  },
];
const tea = catalog.videos.filter((item) => item.collection_slug === 'tea-shorts');
const teaIds = new Set(tea.map((item) => item.id));
if (
  tea.length !== 21 ||
  teaIds.size !== 7 ||
  !teaIds.has('TEA-T01') ||
  !teaIds.has('TEA-T02') ||
  !teaIds.has('TEA-T03') ||
  !teaIds.has('TEA-T04') ||
  !teaIds.has('TEA-T05') ||
  !teaIds.has('TEA-T06') ||
  !teaIds.has('TEA-T07')
) {
  fail('Tea Shorts must be T01 through T07, each with three recordings.');
}
for (const topic of ['T08']) {
  if (tea.some((item) => item.topic === topic)) fail(`${topic} is not part of this catalog.`);
}
for (const id of ['EvkN-c9pn2g', 'QztZN6gktzg', 'f_ANwlY4r2k', 'u2FaZG1MGhc']) {
  if (catalog.videos.some((item) => item.youtube_id === id)) fail(`${id} is not part of this catalog.`);
}
for (const expected of teaExpected) {
  const item = tea.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`Tea Shorts is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.id !== 'TEA-T01' || item.topic !== 'T01' || item.module != null) {
    fail(`${expected.youtube_id} is not T01.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the public title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.source)) fail(`${expected.youtube_id} description dropped its source page.`);
  if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
    fail(`${expected.youtube_id} description is not the public shortDescription.`);
  }
  if (item.description?.endsWith('\n')) fail(`${expected.youtube_id} description must not have a trailing newline.`);
  if (lessonKey(item) !== 'tea-shorts\nTEA-T01') fail(`${expected.youtube_id} is not grouped as one Tea Shorts lesson.`);
  if (item.thumbnail != null) fail(`${expected.youtube_id} must keep the oardefault.jpg Shorts cover.`);
}
for (const expected of tea02Expected) {
  const item = tea.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`Tea Shorts is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.id !== 'TEA-T02' || item.topic !== 'T02' || item.module != null) {
    fail(`${expected.youtube_id} is not T02.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the public title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.source)) fail(`${expected.youtube_id} description dropped its source page.`);
  if (item.description?.endsWith('\n')) fail(`${expected.youtube_id} description must not have a trailing newline.`);
  if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
    fail(`${expected.youtube_id} description is not the public player text.`);
  }
  if (lessonKey(item) !== 'tea-shorts\nTEA-T02') fail(`${expected.youtube_id} is not grouped as Tea Shorts T02.`);
  if (item.thumbnail !== 'hq720.jpg') {
    fail(`${expected.youtube_id} must use hq720.jpg because oardefault.jpg is not on i.ytimg.`);
  }
}
for (const expected of tea03Expected) {
  const item = tea.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`Tea Shorts is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.id !== 'TEA-T03' || item.topic !== 'T03' || item.module != null) {
    fail(`${expected.youtube_id} is not T03.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the public title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.source)) fail(`${expected.youtube_id} description dropped its source page.`);
  if (item.description?.endsWith('\n')) fail(`${expected.youtube_id} description must not have a trailing newline.`);
  if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
    fail(`${expected.youtube_id} description is not the public player text.`);
  }
  if (lessonKey(item) !== 'tea-shorts\nTEA-T03') fail(`${expected.youtube_id} is not grouped as Tea Shorts T03.`);
  if (item.thumbnail !== 'hq720.jpg') {
    fail(`${expected.youtube_id} must use hq720.jpg because oardefault.jpg is not on i.ytimg.`);
  }
}
for (const expected of tea04Expected) {
  const item = tea.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`Tea Shorts is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.id !== 'TEA-T04' || item.topic !== 'T04' || item.module != null) {
    fail(`${expected.youtube_id} is not T04.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the public title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.source)) fail(`${expected.youtube_id} description dropped its source page.`);
  if (item.description?.endsWith('\n')) fail(`${expected.youtube_id} description must not have a trailing newline.`);
  if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
    fail(`${expected.youtube_id} description is not the public player text.`);
  }
  if (lessonKey(item) !== 'tea-shorts\nTEA-T04') fail(`${expected.youtube_id} is not grouped as Tea Shorts T04.`);
  if (item.thumbnail !== 'hq720.jpg') {
    fail(`${expected.youtube_id} must use hq720.jpg because oardefault.jpg is not on i.ytimg.`);
  }
}
for (const expected of tea05Expected) {
  const item = tea.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`Tea Shorts is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.id !== 'TEA-T05' || item.topic !== 'T05' || item.module != null) {
    fail(`${expected.youtube_id} is not T05.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the public title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.source)) fail(`${expected.youtube_id} description dropped its source page.`);
  if (item.description?.endsWith('\n')) fail(`${expected.youtube_id} description must not have a trailing newline.`);
  if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
    fail(`${expected.youtube_id} description is not the public player text.`);
  }
  if (lessonKey(item) !== 'tea-shorts\nTEA-T05') fail(`${expected.youtube_id} is not grouped as Tea Shorts T05.`);
  if (item.thumbnail !== 'hq720.jpg') {
    fail(`${expected.youtube_id} must use hq720.jpg so the lesson covers match.`);
  }
}
for (const expected of tea06Expected) {
  const item = tea.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`Tea Shorts is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.id !== 'TEA-T06' || item.topic !== 'T06' || item.module != null) {
    fail(`${expected.youtube_id} is not T06.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the public title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.source)) fail(`${expected.youtube_id} description dropped its source page.`);
  if (item.description?.endsWith('\n')) fail(`${expected.youtube_id} description must not have a trailing newline.`);
  if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
    fail(`${expected.youtube_id} description is not the public player text.`);
  }
  if (lessonKey(item) !== 'tea-shorts\nTEA-T06') fail(`${expected.youtube_id} is not grouped as Tea Shorts T06.`);
  if (item.thumbnail != null) fail(`${expected.youtube_id} must keep the oardefault.jpg Shorts cover.`);
}
for (const expected of tea07Expected) {
  const item = tea.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`Tea Shorts is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.id !== 'TEA-T07' || item.topic !== 'T07' || item.module != null) {
    fail(`${expected.youtube_id} is not T07.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the public title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.source)) fail(`${expected.youtube_id} description dropped its source page.`);
  if (item.description?.endsWith('\n')) fail(`${expected.youtube_id} description must not have a trailing newline.`);
  if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
    fail(`${expected.youtube_id} description is not the public player text.`);
  }
  if (lessonKey(item) !== 'tea-shorts\nTEA-T07') fail(`${expected.youtube_id} is not grouped as Tea Shorts T07.`);
  if (item.thumbnail !== 'hq720.jpg') {
    fail(`${expected.youtube_id} must use hq720.jpg so the lesson covers match.`);
  }
}
const thumbnailOverrides = catalog.videos.filter((item) => item.thumbnail != null);
const overrideIds = new Set([...tea02Expected, ...tea03Expected, ...tea04Expected, ...tea05Expected, ...tea07Expected].map((item) => item.youtube_id));
if (thumbnailOverrides.length !== 15 || thumbnailOverrides.some((item) => !overrideIds.has(item.youtube_id))) {
  fail('Only the T02, T03, T04, T05, and T07 recordings may set a thumbnail override.');
}
for (const expected of accExpected) {
  const item = acc.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`ACC-01 is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.collection_slug !== 'micro-cases' || item.topic !== 'Accounting' || item.module != null) {
    fail(`${expected.youtube_id} is not grouped as an Accounting micro-case.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language label does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the approved title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null until a YouTube duration is verified.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.casePage) || !item.description.includes('https://kochiuyu.github.io/micro-cases/')) {
    fail(`${expected.youtube_id} description is missing its localized case page.`);
  }
  if (lessonKey(item) !== 'micro-cases\nACC-01') fail(`${expected.youtube_id} is not grouped as case ACC-01.`);
}
const acc02Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: '1Qik16ZYE14',
    title: 'ACC-02 · Close the loss-making branch? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/branch-loss.html',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'WjCDkMI3uZc',
    title: 'ACC-02 · 亏损的门店，要不要关？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/branch-loss.html',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'LADYnu4OCug',
    title: 'ACC-02 · 虧損的分店，應該結業嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/branch-loss.html',
  },
];
const acc02 = catalog.videos.filter((item) => item.id === 'ACC-02');
if (acc02.length !== 3) fail('ACC-02 must be one lesson with three recordings.');
for (const expected of acc02Expected) {
  const item = acc02.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`ACC-02 is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.collection_slug !== 'micro-cases' || item.topic !== 'Accounting' || item.module != null) {
    fail(`${expected.youtube_id} is not grouped as an Accounting micro-case.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language label does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the approved title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null until a YouTube duration is verified.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.casePage) || !item.description.includes('pause, vote, and reveal') && !item.description.includes('先暂停、再投票、再讲评') && !item.description.includes('先暫停、再投票、再講評')) {
    fail(`${expected.youtube_id} description dropped the approved case page or classroom wording.`);
  }
  if (lessonKey(item) !== 'micro-cases\nACC-02') fail(`${expected.youtube_id} is not grouped as case ACC-02.`);
}
const acc03Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'kc97t9pCO-I',
    title: 'ACC-03 · Target reached. Returns still coming? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/returns-target.html',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'heYTMobTncY',
    title: 'ACC-03 · 销售达标了？退货期还没结束（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/returns-target.html',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'l5ug7pz-ZrM',
    title: 'ACC-03 · 銷售達標了？退貨期還未完（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/returns-target.html',
  },
];
const microIds = catalog.videos.filter((item) => item.collection_slug === 'micro-cases').map((item) => item.youtube_id);
const acc03 = catalog.videos.filter((item) => item.id === 'ACC-03');
if (acc03.length !== 3) fail('ACC-03 must be one lesson with three recordings.');
for (const expected of acc03Expected) {
  const item = acc03.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`ACC-03 is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.collection_slug !== 'micro-cases' || item.topic !== 'Accounting' || item.module != null) {
    fail(`${expected.youtube_id} is not grouped as an Accounting micro-case.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language label does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the approved title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null until a hosted YouTube duration is verified.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.casePage) || !item.description.includes('Prof. Chiu Yu KO')) {
    fail(`${expected.youtube_id} description dropped the case page or attribution.`);
  }
  if (lessonKey(item) !== 'micro-cases\nACC-03') fail(`${expected.youtube_id} is not grouped as case ACC-03.`);
}
const acc04Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'j1Mqyo9azI0',
    title: 'ACC-04 · The stock is all there. Is it worth the same? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/count-and-value.html',
    sha256: '60cfad1869550a75c02c212ac7eae555f9865d03a95586de6825eb82c277fd72',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'clafASuRNBg',
    title: 'ACC-04 · 货一件不少，价值就没变吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/count-and-value.html',
    sha256: 'eb4e43b4840d9fdfb91668a340fd952034a85c559ae9b5ec4b9bf0b6ba68591c',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'p98piMHwA8Y',
    title: 'ACC-04 · 貨全在，還值原本的金額嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/count-and-value.html',
    sha256: '9c57b1c41fc03f811b202c44eebbc9b311abc2df18303f42f21f9e07d07d0b20',
  },
];
const fin01Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'GA8-62W4ptQ',
    title: 'FIN-01 · When the star sits out (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/match.html',
    sha256: '002d1517f94d463e32c9bece4713dada3d175e3bd71aac0e4d2406357682339a',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'r8poa-aQMtc',
    title: 'FIN-01 · 球星没有上场，由谁承担？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/match.html',
    sha256: '776add6345bd385572143e8a43dbd745dffabec3d553fa61d23f21a6cad0fa93',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'xqgkTiDSTv4',
    title: 'FIN-01 · 球星沒有上場，由誰承擔？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/match.html',
    sha256: '1a11fe010dd7f4f9ea19bb5a135f6a458fea10a7f25fac54f6a4364d32cf02ed',
  },
];
const fin02Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'VGywQb1zanU',
    title: 'FIN-02 · The red minibus bid (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/minibus.html',
    sha256: 'ee5d378e8bc289532d8f56eab229796d967ee48fe387e07378bd51d19709f6f0',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'EtDwBboVmtI',
    title: 'FIN-02 · 这辆红色小巴，你出多少？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/minibus.html',
    sha256: 'afe7c2ffc7004b354d86733b611319b04b5253e70db4b93c98d4dedd5bb9a996',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'PHgat2vIRbc',
    title: 'FIN-02 · 這輛紅色小巴，你出多少？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/minibus.html',
    sha256: '23676967185d4dfb31834ec010f09fb0fe2cadd05a4fdedc294ed0f9f16ac73f',
  },
];
const fin03Expected = [
  {
    language: "mc-en",
    label: "English",
    youtube_id: "OeiP-qAIIDc",
    title: "FIN-03 · The biggest order, the smallest cash balance (English)",
    casePage: "https://kochiuyu.github.io/micro-cases/cash-flow.html",
    sha256: "2048fe63114ce13cbac2bbb571b79e1656139cc19a6202efa14e517ee98ed73c",
  },
  {
    language: "mc-cmn",
    label: "普通话",
    youtube_id: "qOKn14OPQgI",
    title: "FIN-03 · 最大的订单，最紧的现金（普通话）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-cn/cash-flow.html",
    sha256: "d22d0d6e8e6ab8aabb3f4957a9bbc3bd34d077bfca91d383048127b5a4683ada",
  },
  {
    language: "mc-yue",
    label: "廣東話",
    youtube_id: "CNkL1dHjnZo",
    title: "FIN-03 · 最大的訂單，最緊的現金（廣東話）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-hk/cash-flow.html",
    sha256: "1d1196654b3829213c0cfb916c111943106e2c0657473c1535addacf76182ccb",
  },
];
const fin04Expected = [
  {
    language: "mc-en",
    label: "English",
    youtube_id: "EAcNlzMLh7I",
    title: "FIN-04 · The invoice is not the exposure (English)",
    casePage: "https://kochiuyu.github.io/micro-cases/invoice-exposure.html",
    sha256: "0041817b6d4166f843995f3a30f11c990555345bce38466bea28407468558765",
  },
  {
    language: "mc-cmn",
    label: "普通话",
    youtube_id: "v4YfvgdcDAE",
    title: "FIN-04 · 发票金额，不是风险敞口（普通话）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-cn/invoice-exposure.html",
    sha256: "d19659cf22bd6ae9fed2947e17795dde6a02adb03aa24509b9a35db60affbb77",
  },
  {
    language: "mc-yue",
    label: "廣東話",
    youtube_id: "nUgtZfLaoGU",
    title: "FIN-04 · 發票金額，並非外匯風險（廣東話）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-hk/invoice-exposure.html",
    sha256: "5d09e0da5dd167be9995d59c5b380096ce66bd38fe931275e09e87866bc14554",
  },
];
const fin05Expected = [
  {
    language: "mc-en",
    label: "English",
    youtube_id: "Qau-HM-85-E",
    title: "FIN-05 · A larger limit. The same gap? (English)",
    casePage: "https://kochiuyu.github.io/micro-cases/same-gap.html",
    sha256: "f9fb3f9ed2da69d0981945387b39694bccc67bccb6b09fa488f4c612c1758ad5",
  },
  {
    language: "mc-cmn",
    label: "普通话",
    youtube_id: "tbI7P8_zoAM",
    title: "FIN-05 · 上限提高了，缺口还在吗？（普通话）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-cn/same-gap.html",
    sha256: "4974510252fee32aca17373199f68f4fa2d03ef0984b2297d42007077471ec91",
  },
  {
    language: "mc-yue",
    label: "廣東話",
    youtube_id: "440x4VRAgz0",
    title: "FIN-05 · 上限提高了，缺口是否依舊？（廣東話）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-hk/same-gap.html",
    sha256: "662b531db5525ba821e1d3f5b5a9e776947924afd62ca1ed634dd7f6b3c0364d",
  },
];
const fin06Expected = [
  {
    language: "mc-en",
    label: "English",
    youtube_id: "kzGc6WQohFg",
    title: "FIN-06 · Smaller payments. Cheaper loan? (English)",
    casePage: "https://kochiuyu.github.io/micro-cases/smaller-payments.html",
    sha256: "7a79123e9561f6ca597ecc5d83716958b2c92fb06b9b7df056ad34dbf7f4c7d8",
  },
  {
    language: "mc-cmn",
    label: "普通话",
    youtube_id: "3EOWmBLrDVQ",
    title: "FIN-06 · 月供更少，贷款就更便宜吗？（普通话）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-cn/smaller-payments.html",
    sha256: "37fcfb7bb83b6fe179a8443e35afe317a4ea16597c3faccdf3cdc94ed7f3ebbf",
  },
  {
    language: "mc-yue",
    label: "廣東話",
    youtube_id: "2OG1VTp9KSI",
    title: "FIN-06 · 供款少了，這筆貸款就更平嗎？（廣東話）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-hk/smaller-payments.html",
    sha256: "69343cc50039f379eff37b8b48ccb84214aa89d4b38c6f2a655959e92813285d",
  },
];
const fin07Expected = [
  {
    language: "mc-en",
    label: "English",
    youtube_id: "V4QeDVOF-2M",
    title: "FIN-07 · A discount for paying sooner. Sooner than what? (English)",
    casePage: "https://kochiuyu.github.io/micro-cases/sooner-than-what.html",
    sha256: "39043c92492a58a7d6d5b52c90ec8722d68b1a69249efbcbbae1f4090c2957a8",
  },
  {
    language: "mc-cmn",
    label: "普通话",
    youtube_id: "8OyobFAT6v0",
    title: "FIN-07 · 提早付款有折扣。比什么更早？（普通话）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-cn/sooner-than-what.html",
    sha256: "fa10352af5570d63453cc45ba961b8516c5591f51c8b253ac73a020e35891035",
  },
  {
    language: "mc-yue",
    label: "廣東話",
    youtube_id: "aflFEPkATd0",
    title: "FIN-07 · 提早付款有折扣。早過甚麼？（廣東話）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-hk/sooner-than-what.html",
    sha256: "0146ef5624ce047a23af90050e8c7af9811ac19f276dbda2effe16996b3804cd",
  },
];
const fin08Expected = [
  {
    language: "mc-en",
    label: "English",
    youtube_id: "QNdl2tdO-lw",
    title: "FIN-08 · Back sooner. Worth more? (English)",
    casePage: "https://kochiuyu.github.io/micro-cases/back-sooner.html",
    sha256: "2ad3f9e7226ffeae241257d35d31cfc8fe18b0dcb515b3934e584747bcad3c10",
  },
  {
    language: "mc-cmn",
    label: "普通话",
    youtube_id: "7eWqEtRlSSs",
    title: "FIN-08 · 回来得更早，就更值钱吗？（普通话）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-cn/back-sooner.html",
    sha256: "cd06bb3a07084f38632b63d94d1e09363413faebddd1b6c6d16a9c1a2b66d12d",
  },
  {
    language: "mc-yue",
    label: "廣東話",
    youtube_id: "C_zTgU6kyys",
    title: "FIN-08 · 回來得早，是否更有價值？（廣東話）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-hk/back-sooner.html",
    sha256: "55959974bce3f278068e85d7fe7014de584baf67fd1d854cb9aa36b54bd24c32",
  },
];
const fin09Expected = [
  {
    language: "mc-en",
    label: "English",
    youtube_id: "oE09NSa8aoA",
    title: "FIN-09 · One bank. Two kinds of safety. (English)",
    casePage: "https://kochiuyu.github.io/micro-cases/protected-and-available.html",
    sha256: "40ed29a9b8b8a9e8a0b606623503551770398933c0e85781a4f50b635f57b0cc",
  },
  {
    language: "mc-cmn",
    label: "普通话",
    youtube_id: "cVfpsOE_0I8",
    title: "FIN-09 · 同一家银行，两种安全（普通话）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-cn/protected-and-available.html",
    sha256: "5da29f7e79612e77e1f3712ca5dbd1400ed14808af962e02fabdfde683f1b07e",
  },
  {
    language: "mc-yue",
    label: "廣東話",
    youtube_id: "CYp8xEb9GSE",
    title: "FIN-09 · 同一間銀行，兩種安全（廣東話）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-hk/protected-and-available.html",
    sha256: "b5269b407e5ba077629c153e179b8d206a6d92965668f15b5dfbf1b438e92874",
  },
];
const fin10Expected = [
  {
    language: "mc-en",
    label: "English",
    youtube_id: "_lcD6lRqFn8",
    title: "FIN-10 · Twenty per cent. Only once? (English)",
    casePage: "https://kochiuyu.github.io/micro-cases/only-once.html",
    sha256: "3520212382c9ab01100fb5d74cfd45384a8975c337b4fe6c206edab177d47385",
  },
  {
    language: "mc-cmn",
    label: "普通话",
    youtube_id: "Z37KkN1cFEE",
    title: "FIN-10 · 百分之二十，只发生一次吗？（普通话）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-cn/only-once.html",
    sha256: "db54518c81c7831ee48a3162283c198f14633c6a1cd093eccd1b752f80b92579",
  },
  {
    language: "mc-yue",
    label: "廣東話",
    youtube_id: "-GfgYAgPkn4",
    title: "FIN-10 · 百分之二十，只發生一次嗎？（廣東話）",
    casePage: "https://kochiuyu.github.io/micro-cases/zh-hk/only-once.html",
    sha256: "faa4a9fe262a57337f1dc0cf50d7089be4571242396838891675604a75cc537b",
  },
];
const acc05Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'KuanXS7qYhg',
    title: 'ACC-05 · Over budget. Out of control? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/over-budget.html',
    sha256: '5e5794997ae6269896a6d077d749f79c61ba44467e669bc10b043f1843344a82',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'iz9uH4qyyWo',
    title: 'ACC-05 · 支出超预算，就说明成本失控吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/over-budget.html',
    sha256: 'aca00e00381dad9d10d4dd8f93296d6c0ca93b430a19d4582e9288d74dff0ca9',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'ZH-VWdEsvjY',
    title: 'ACC-05 · 成本超支，是否已經失控？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/over-budget.html',
    sha256: '44cb190f614bc10c8e1e062dc36381d660adb900c8d4140eb99aa72b7ca7eae8',
  },
];
const acc06Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'BygMGGkvR68',
    title: 'ACC-06 · Paid today. Earned today? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/paid-earned.html',
    sha256: '64f40302c3dad2fbbc7c4b43d8e62f63511d9d415dca48a31be206984c83090d',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'unzfNs99GvQ',
    title: 'ACC-06 · 今天收到钱，就能确认收入吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/paid-earned.html',
    sha256: 'dbb78834f62004869a94bb4a6712f91decb51d2e0c19c19a8d6aca5f4ac8a666',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'WmUVloqhdR4',
    title: 'ACC-06 · 今日收款，就算今日賺取收入？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/paid-earned.html',
    sha256: '8a54cb2fb194f951e190c2318651c9a81aeef463379be26a9a6390c278f5c2c8',
  },
];
const acc07Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: '836txUdAYk0',
    title: 'ACC-07 · One machine invoice. One asset cost? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/machine-cost.html',
    sha256: '0ba00b6afb57f01db926bd055b4329e929b8f110f00b2005b944260cbad99913',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'x0Plb73Qps0',
    title: 'ACC-07 · 一张机器发票，全部都计入设备成本吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/machine-cost.html',
    sha256: '1010c4ec2f6cf3b75aa8b063b9d707d1a414e7c9493b0bbb9854c673d6442af7',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'REG4dYnymhY',
    title: 'ACC-07 · 一張機器發票，就是一項設備成本？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/machine-cost.html',
    sha256: '5e507da5bdc0bd8e375bba08d5579ad4af2117f90c1b0aeb3c521e5a55b9c3b1',
  },
];
const acc08Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'jPho32GIRtU',
    title: 'ACC-08 · A quiet year. Less machine used? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/machine-hours.html',
    sha256: 'b610f6596c9ec931ab07626e4545c449ac8dc0980293cf5e515439dba0382e61',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'agT5O7_fLvk',
    title: 'ACC-08 · 首年业务淡，机器的消耗就一定更少吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/machine-hours.html',
    sha256: '0db2a2285f9d628d46a89eb80e735bde504b7966d21129771c01b149eef0e95f',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'BihWYLiPDtc',
    title: 'ACC-08 · 淡季少開工，機器就耗用得少嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/machine-hours.html',
    sha256: '2cfcb33c6e51dc775aa1ef1b18af4b2b999c0f9f2ea9390a71fdfd4ea0791423',
  },
];
const acc09Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: '_eGzwAtDmj8',
    title: 'ACC-09 · Two balances. One payment. (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/two-balances-one-payment.html',
    sha256: 'f4909b31144756d9109e8fe480b2597f7b14567c93a7730f0e28217e8c52c244',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: '37flgQggt_0',
    title: 'ACC-09 · 两个余额，一笔付款（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/two-balances-one-payment.html',
    sha256: '9aa4c861eb382dd2ab48c97d657b2114ef7cd410ab261222a74dd2134f23dc94',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'tGxtwlHpzkM',
    title: 'ACC-09 · 兩個結餘，一筆付款（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/two-balances-one-payment.html',
    sha256: '579120f062652d347d557a444b00671a60bd6b433c8897c1955fee1d0e09187c',
  },
];
const acc10Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'RFH0UfoozFg',
    title: 'ACC-10 · Through our till. All our revenue? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/through-our-till.html',
    sha256: '8c73c439a2ace725f636383db141a166fb28f9f6c032795c81e7ec8b8e338d3d',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: '0VzNLUK4gWQ',
    title: 'ACC-10 · 钱都从我们这里收，都是我们的收入吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/through-our-till.html',
    sha256: 'c12cd20818a3b1bd204b3289906e6fc2b6f64feaae580f2a5dfaaab350ddef3c',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'klNPdKA18Vk',
    title: 'ACC-10 · 經我們收款，全數都是我們的收入？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/through-our-till.html',
    sha256: '2ca69719b220cfcf9e6d50c8bf3c4aab4ad276fcd1447815aad1e9303649e7d4',
  },
];
const acc11Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'F5JKBVSgNik',
    title: 'ACC-11 · Same units. Same overhead? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/same-units-different-setups.html',
    sha256: '2c93a9a4661b52d7a70fa2620fb864cc57142adb2206b0b8cee5ac554599b15e',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'JtYyGW816pM',
    title: 'ACC-11 · 件数一样，间接成本也一样吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/same-units-different-setups.html',
    sha256: 'e5ca25f31221b440ace40dbae335d668bd785617ffa41137d70d20b29bb4ebf0',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'fJlIN7cHw9w',
    title: 'ACC-11 · 數量相同，間接成本也一樣？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/same-units-different-setups.html',
    sha256: 'f3c92ec3c8c8c925d21b16350c71d9cdfc18b41a134312903f11a5caea3a23e8',
  },
];
const acc12Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'dKcS6phCYjk',
    title: 'ACC-12 · The best margin. Per what? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/margin-per-minute.html',
    sha256: 'db044dc379d86452a750d48e9213e95add3d2088dd59dc6aaa2a4f69e8d52a6a',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'e4l72B3pvrM',
    title: 'ACC-12 · 哪种订单贡献更高？先看按什么算（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/margin-per-minute.html',
    sha256: 'b3c83c299272568066f64c24ec2e880e6bc6f3d140bbcf6d3c83c8685929c77c',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'pooKZR64oYk',
    title: 'ACC-12 · 哪張單貢獻最大？先問按甚麼計（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/margin-per-minute.html',
    sha256: '32c013f9629bee3c15411230907c207b04d93dafe5d973b75cd990536babfdc3',
  },
];
const acc13Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'GX6EImJKFg4',
    title: 'ACC-13 · Cheaper material. A dearer batch? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/cheaper-material-dearer-batch.html',
    sha256: '25c8cd3c80f487f4560c1749499d6dbe875cd8bd94b06de436f390ee6f2d8de4',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'c7c0xpKGmlk',
    title: 'ACC-13 · 材料单价降了，整批成本反而更高？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/cheaper-material-dearer-batch.html',
    sha256: '3f804bc1a2b820f7c9b6c7ea96e84504d396350fdcbe171de099b2c3c02b7442',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'N6u-3Z8e2rI',
    title: 'ACC-13 · 材料買平了，這批貨反而更貴？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/cheaper-material-dearer-batch.html',
    sha256: '7daa2c5c9282355879f4b6be1626e1dadba1ef002d4eff1634c7815011269924',
  },
];
const acc14Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: '0hhMFjvS-Gw',
    title: 'ACC-14 · An invoice issued. Cash likely? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/an-invoice-not-a-receipt.html',
    sha256: '5882fe144d6ebfa16263386db7a82ea9979f14678907cfa1ca12f30db453bf92',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: '4_Pgoj9pp2w',
    title: 'ACC-14 · 发票开出了，款项能收回吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/an-invoice-not-a-receipt.html',
    sha256: 'fb42186537dbff5418bba527006f5b4e3fd244af448ad4972670a97abdb931a0',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'zZKMWGs-Jjk',
    title: 'ACC-14 · 發票已開，貨款收得回嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/an-invoice-not-a-receipt.html',
    sha256: '2b776f16d02d6ea9503430a5adb2079e8c9d563800feb290cf5ce2db4bbdecd0',
  },
];
const acc15Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'uo2rHe_bhVA',
    title: 'ACC-15 · A profit. Where did the cash go? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/profit-not-cash.html',
    sha256: '600861dac90f577baf2cffd25232a7e8b520836ab5b5e51165608e76661c81bb',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'aXCDWeyfSLQ',
    title: 'ACC-15 · 账上有利润，现金去了哪里？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/profit-not-cash.html',
    sha256: '4c39d65010baf417b090adc678205f8e113718737edf7edc1d6770c6c94dba4d',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: '_ayoNtJg4h4',
    title: 'ACC-15 · 有利潤，現金去了哪裏？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/profit-not-cash.html',
    sha256: 'eac392b08671ead03027d91d969c5495b69af227f84445635738c51b22bfc79c',
  },
];
const acc16Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'rwm7ZNMBrLU',
    title: 'ACC-16 · A small payment. An important correction? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/small-but-in-the-note.html',
    sha256: '0ed9e9fc71ddef352a021398e5635248492c2b31180a9eacca1d5e3aae102eab',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'irO-CCyPiVw',
    title: 'ACC-16 · 付款金额不大，还需要更正吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/small-but-in-the-note.html',
    sha256: '683254fe7c7a7e6fe1593781291c7b0c149b7741409bdce021a995396af9126c',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'A9iS3ILI77o',
    title: 'ACC-16 · 款項小，更正也不重要嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/small-but-in-the-note.html',
    sha256: 'c957975e4a791136f99f5af6fe5e2cffa32075fb3b4acf53a4bcd198a2f3de81',
  },
];
const acc17Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'PuV-iRdb0o0',
    title: 'ACC-17 · Most of the value. Enough of the evidence? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/coverage-is-not-a-population.html',
    sha256: '58efdb3deb6ae937c02293492d05c276eb53fb1ef75dba7714cf8d05a2f22726',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: '478QCGxI_xw',
    title: 'ACC-17 · 账面金额查了大半，审计证据够吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/coverage-is-not-a-population.html',
    sha256: '850bb7762970589d8080ff06a482d3887f64f8130baf0361b27ab53743278197',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'vlQKNFvAwXo',
    title: 'ACC-17 · 查到大部分金額，證據就夠了嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/coverage-is-not-a-population.html',
    sha256: '6d996c2326adaf33d0a62c3533e668a3918277fc81201fc9930aa8f28682aee0',
  },
];
const acc18Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'Ro-2-CrzNls',
    title: 'ACC-18 · Keep the budget. Update the forecast? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/one-target-two-views.html',
    sha256: 'eb39343478dd1cf901a7cb71e34160694bfd52e1bbc8d2f4c05f6ba0c193a22e',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'dv1N5ei3Enk',
    title: 'ACC-18 · 预算不变，要不要更新预测？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/one-target-two-views.html',
    sha256: '63d1b340e25530a8d2769f14939db635d994208ddd8eb26485c40a7d8766a414',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'alwetlMcdLw',
    title: 'ACC-18 · 預算不改，預測要更新嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/one-target-two-views.html',
    sha256: 'fc69f8bf6d03d053e068d048dbcdac49df2be7cec3c5728087459884adf4eba4',
  },
];
const acc19Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'SsH2jtuN9x4',
    title: 'ACC-19 · A lower return. A better investment? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/lower-return-better-investment.html',
    sha256: 'd8f9114aafcddcd69931a82481a592b50b6b4bcc7a3cd1c7dc9e8425ea225a5e',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'BM_7Ds-lNyE',
    title: 'ACC-19 · 报酬率下降，这项投资反而值得做？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/lower-return-better-investment.html',
    sha256: '7e70586f170005fd67d09af19fa0ba423281c1b44c94b73d155106b3afe00087',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'qq_oMz8gZF0',
    title: 'ACC-19 · 回報率跌了，投資反而更值得做？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/lower-return-better-investment.html',
    sha256: '1ac7d8bca269a3092a0d7f37097034d5a6d6fec2be389009dd23c9e1dc9232ff',
  },
];
const acc20Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'qi3zwiYy-Us',
    title: 'ACC-20 · An internal price. Two sensible refusals? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/internal-price-two-refusals.html',
    sha256: '49ef45e42ad8263c9aee9f7243a4712d948767e2897b2011b756df65a2a3bef0',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'q6QQJCM4DmE',
    title: 'ACC-20 · 一个内部价格，双方拒绝都可能有道理？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/internal-price-two-refusals.html',
    sha256: '52f0b13c40c97b8c52f8fc5239109c29978474b1073875fde43b8576f011bd01',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'KZ2yXmrs-Ig',
    title: 'ACC-20 · 同一個內部價，兩邊都可以有理由拒絕？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/internal-price-two-refusals.html',
    sha256: '4cba1451eb1b04fbd267984fdb776514ef1a3296521c3558deec82ca56529ceb',
  },
];
const acc21Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'ip8q6i0XtIw',
    title: 'ACC-21 · Two products. Which cost changes? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/two-products-which-cost-changes.html',
    sha256: 'a209622664d314b3f4badea578a10282879e78211702cb92b5b5d790b93903c3',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'rmPa-WrgLDs',
    title: 'ACC-21 · 同一道工序、两种产品：决策会改变哪些成本？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/two-products-which-cost-changes.html',
    sha256: '14a6721c6dd17a58ad9173f7dc2482e113f91c55a44b3a4ee10651d55c427802',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'NfZBeRcRfP4',
    title: 'ACC-21 · 同一工序，兩種產品：哪筆成本會改變？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/two-products-which-cost-changes.html',
    sha256: '3d4df204b085321d00830e28973063051e467909795ff0cfc8d6ed68b2dc3fee',
  },
];
const acc22Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'MEgPMztxxDY',
    title: 'ACC-22 · More production. More profit? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/more-production-more-profit.html',
    sha256: 'e077dc57f3168f39d5bfcca78c31fcec14cdd5b9dfd2f5c02f279493480dc487',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'f7tKZH6Fqx0',
    title: 'ACC-22 · 产量提高，就真的多赚了吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/more-production-more-profit.html',
    sha256: '8d5caabe77e2c1da914e5fff2fc5b65d20d09eb8761152493723a2b62f9bd0ea',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'dc5o05UHSnY',
    title: 'ACC-22 · 多生產，就多賺了嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/more-production-more-profit.html',
    sha256: '0fa8f46d91d5113e24a8ab98bc170c82338a31985109e88744e3160ee7b3485e',
  },
];
const acc23Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'OUAGeonJy4U',
    title: 'ACC-23 · On the truck. In whose year-end stock? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/on-the-truck-in-whose-stock.html',
    sha256: '577330bd3b67bea8bd9663b51485bdea43a76c8b481df63a1e5af40c280c7157',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'mVH0uHq_VKo',
    title: 'ACC-23 · 货在途中，年末算谁的存货？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/on-the-truck-in-whose-stock.html',
    sha256: 'bd201628c70077c527a535110dc24d98fc1b5da5b2a2fbc1637c144dd5ccaf9b',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'qMtpJ4oH1ys',
    title: 'ACC-23 · 貨在車上，算誰的年末存貨？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/on-the-truck-in-whose-stock.html',
    sha256: '22bea33dc165d3bea1a29282d955459055809f5c9f73b7422c4173b8bc9d091d',
  },
];
const acc24Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'c_wx2W7hQ_4',
    title: 'ACC-24 · Expected repairs. Already a liability? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/expected-repairs-already-liability.html',
    sha256: '34595319c08e45ea30b3e7da45f27715da9ab438da6a63d4a2c46e5e53922ace',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'Oh1c62-_PXo',
    title: 'ACC-24 · 预计要维修，现在就应确认负债吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/expected-repairs-already-liability.html',
    sha256: '2479cb3c51ec7d36138d2f350c7b408e9273347052feb0758d1b71ec68371a4b',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'Ffag2pvjlKg',
    title: 'ACC-24 · 預計會有維修，現在已有負債嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/expected-repairs-already-liability.html',
    sha256: '2fc0f7a9991f892233328b46a34aa1d9c0f01fc78a05d0726659bcf34d43b790',
  },
];
const acc25Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'xqhd8Xcptds',
    title: 'ACC-25 · Depreciated on schedule. Still worth carrying? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/depreciated-schedule-worth-carrying.html',
    sha256: '3edf2bc0fddd40288dff46c8a664a3620904555430e3dc4f1ef87dcb504fe7c2',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'JsH0kmoZS8A',
    title: 'ACC-25 · 折旧按计划计提了，账面价值还能收回吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/depreciated-schedule-worth-carrying.html',
    sha256: '1107cacaa0d94a14d11671cf1b565292281b1dfafc9c5c99a83df2a4b2c32303',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: '-vgZPkCc3Lw',
    title: 'ACC-25 · 折舊已照表入賬，賬面值還收得回嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/depreciated-schedule-worth-carrying.html',
    sha256: 'f9bd94b68367eddff04ae436681140cdfd0c27c2fe09267f824041b735728cff',
  },
];
const acc26Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'mziuQ6xXCNU',
    title: 'ACC-26 · A group sale. A group profit? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/a-group-sale-a-group-profit.html',
    sha256: '19e23650032c20fb6df9b7f4657158204f4b16e34f18e8b06b932b7d9ada6083',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'LUvNshhMb8g',
    title: 'ACC-26 · 内部销售已经完成，集团实现利润了吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/a-group-sale-a-group-profit.html',
    sha256: 'b97ea3c23b2c8a1bca0690d13dc74198e1fe92b2c8c01ca205e762337c2b717b',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'b_m0vRIwFRQ',
    title: 'ACC-26 · 集團內有銷售，集團就有毛利嗎？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/a-group-sale-a-group-profit.html',
    sha256: '543331d932340dd3afaa5084f990b6f8196323c5ae43028e3e4a77b1abd3f887',
  },
];
const acc27Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: '71JHcJ635P8',
    title: 'ACC-27 · The result improved. Which warning was missed? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/result-improved-warning-missed.html',
    sha256: 'b2898f264e307ce6782059d129ce7b80f05bbfe8e4e0269055a2cc371c778f4f',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'JU-xCtxJkg8',
    title: 'ACC-27 · 业绩好转，哪项预警被忽略了？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/result-improved-warning-missed.html',
    sha256: 'ce0098ea3de9a470438cb9681cda660e5b5c5b051253c48eb8c7c4a8ac5b346f',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'GGtpZXm445c',
    title: 'ACC-27 · 業績好轉，漏看了哪個警號？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/result-improved-warning-missed.html',
    sha256: '56585092ad4e4a1c6d6053daabad67b6c94bba0862485e8878b3017a5f566830',
  },
];
const acc28Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: '4uBfaidourg',
    title: 'ACC-28 · A market price. A design cost gap? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/market-price-design-cost-gap.html',
    sha256: '6f14a2b8a3d3b74e4065772e9da8a10dc16f5fd72d46599db6d1923a2d1239f6',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'aqistPWBxmg',
    title: 'ACC-28 · 售价区间已定，设计成本还要降多少？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/market-price-design-cost-gap.html',
    sha256: 'c98295ab34c32b9aee58b7e2c95a87450c74a8c8ed3ad2802441c07a93b159ef',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'B-bPp5p34UI',
    title: 'ACC-28 · 市價定了，設計成本還差多少？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/market-price-design-cost-gap.html',
    sha256: '9a74707924c3368b5011012221aede1302be941c3cbbad28f59b69f2210df9e3',
  },
];
const acc29Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: '_axLPSvqzCA',
    title: 'ACC-29 · One package price. Three promises? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/one-package-three-promises.html',
    sha256: 'b74657e56bfa2510173c32853d90388b44ceb9a935691f92e87451f968250611',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'ZzKJWjofvNk',
    title: 'ACC-29 · 一个套餐价，三项履约义务？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/one-package-three-promises.html',
    sha256: 'fc09afb939fb9ae3ac09c7b670ceec60da1f86f248a2f0bd98464c0db3d96be3',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'rEt5XvPFTpw',
    title: 'ACC-29 · 一個套裝價，三項履約責任？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/one-package-three-promises.html',
    sha256: '7ac0e58d27ade753f65186627bad1c78a8f09ca2c667900bd099bbae7b285800',
  },
];
const acc30Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'L3YLtopnBxU',
    title: 'ACC-30 · A healthier ratio. A healthier business? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/ratio-rises-cash-falls.html',
    sha256: 'd7dd83621c1ed22e54410c6ff76708f2a79b0b41dc5fe5a22f4f94f175bd515c',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'UFyZ7wxUeJc',
    title: 'ACC-30 · 流动比率提高，公司的财务就更健康吗？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/ratio-rises-cash-falls.html',
    sha256: '50353dc24a0e63d77dc3bb187ecf792e1f4451afaa2895fd29684be11caa0d22',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'ur_FntUfw1g',
    title: 'ACC-30 · 流動比率較高，公司的財務就更穩健？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/ratio-rises-cash-falls.html',
    sha256: '9d1bbafd706503eb8f5603924fe3017a2a030821dbe419709f62b8df3f365e10',
  },
];
const acc31Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'NoBx6yX3pRc',
    title: 'ACC-31 · Half finished. How many units of work? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/half-finished-units-of-work.html',
    sha256: '794a6c2fe1f910791e8eff2a427d2d5a309bd313f916c101dc6f6a4e1d08faf1',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'ncy6Qk-DzUQ',
    title: 'ACC-31 · 在产品完成了多少工作量？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/half-finished-units-of-work.html',
    sha256: '6699a66634477d3af401865752677f108db131d704e797d43bf2a03f218b2ff5',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: '2saWgrWRCBY',
    title: 'ACC-31 · 未做完的產品，應當作多少產量？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/half-finished-units-of-work.html',
    sha256: 'fbe056e4914a6dd8c7499cf39e7267dcb79c2cf59397fcadad02d794286e33b8',
  },
];
const acc32Expected = [
  {
    language: 'mc-en',
    label: 'English',
    youtube_id: 'v3rWXHbWZUo',
    title: 'ACC-32 · Rejects. Which loss belongs in stock? (English)',
    casePage: 'https://kochiuyu.github.io/micro-cases/rejects-which-loss-belongs-in-stock.html',
    sha256: 'ad4b5403f24541d3c9ab07f9469defaebf7c8688f1f0795addd24ef25b0d2488',
  },
  {
    language: 'mc-cmn',
    label: '普通话',
    youtube_id: 'zTUvVzlRwgw',
    title: 'ACC-32 · 不合格品的成本，哪些应留在存货中？（普通话）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-cn/rejects-which-loss-belongs-in-stock.html',
    sha256: 'e167c86fa01509cddbcd3e1245acda566d340972f6e12e844011f9a79c572923',
  },
  {
    language: 'mc-yue',
    label: '廣東話',
    youtube_id: 'wyYEZzMUBNU',
    title: 'ACC-32 · 不合格品的損耗，哪些應計入存貨？（廣東話）',
    casePage: 'https://kochiuyu.github.io/micro-cases/zh-hk/rejects-which-loss-belongs-in-stock.html',
    sha256: 'bb1b4b60b294a97022be0ceb52420107129b73c4fda47fb1c64a244f0985af6e',
  },
];
const acc04 = catalog.videos.filter((item) => item.id === 'ACC-04');
if (acc04.length !== 3) fail('ACC-04 must be one lesson with three recordings.');
if (
  microIds.join(',') !==
  [...accExpected, ...acc02Expected, ...acc03Expected, ...acc04Expected, ...acc05Expected, ...acc06Expected, ...acc07Expected, ...acc08Expected, ...acc09Expected, ...acc10Expected, ...acc11Expected, ...acc12Expected, ...acc13Expected, ...acc14Expected, ...acc15Expected, ...acc16Expected, ...acc17Expected, ...acc18Expected, ...acc19Expected, ...acc20Expected, ...acc21Expected, ...acc22Expected, ...acc23Expected, ...acc24Expected, ...acc25Expected, ...acc26Expected, ...acc27Expected, ...acc28Expected, ...acc29Expected, ...acc30Expected, ...acc31Expected, ...acc32Expected, ...fin01Expected, ...fin02Expected, ...fin03Expected, ...fin04Expected, ...fin05Expected, ...fin06Expected, ...fin07Expected, ...fin08Expected, ...fin09Expected, ...fin10Expected]
    .map((item) => item.youtube_id)
    .join(',')
) {
  fail('Micro Cases recordings changed order or identity.');
}
for (const expected of acc04Expected) {
  const item = acc04.find((video) => video.youtube_id === expected.youtube_id);
  if (!item) {
    fail(`ACC-04 is missing ${expected.youtube_id}.`);
    continue;
  }
  if (item.collection_slug !== 'micro-cases' || item.topic !== 'Accounting' || item.module != null) {
    fail(`${expected.youtube_id} is not grouped as an Accounting micro-case.`);
  }
  if (item.language !== expected.language || item.language_label !== expected.label) {
    fail(`${expected.youtube_id} language label does not match its recording.`);
  }
  if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
  if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the approved title.`);
  if (item.duration != null) fail(`${expected.youtube_id} duration must stay null until a hosted YouTube duration is verified.`);
  if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
    fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
  }
  if (!item.description?.includes(expected.casePage) || !item.description.endsWith('\n')) {
    fail(`${expected.youtube_id} description dropped the case page or its trailing newline.`);
  }
  if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
    fail(`${expected.youtube_id} description is not the official source text.`);
  }
  if (lessonKey(item) !== 'micro-cases\nACC-04') fail(`${expected.youtube_id} is not grouped as case ACC-04.`);
}
for (const [caseId, expectedRows] of [
  ['FIN-01', fin01Expected],
  ['FIN-02', fin02Expected],
  ['FIN-03', fin03Expected],
  ['FIN-04', fin04Expected],
  ['FIN-05', fin05Expected],
  ['FIN-06', fin06Expected],
  ['FIN-07', fin07Expected],
  ['FIN-08', fin08Expected],
  ['FIN-09', fin09Expected],
  ['FIN-10', fin10Expected],
]) {
  const rows = catalog.videos.filter((item) => item.id === caseId);
  if (rows.length !== 3) fail(`${caseId} must be one lesson with three recordings.`);
  for (const expected of expectedRows) {
    const item = rows.find((video) => video.youtube_id === expected.youtube_id);
    if (!item) {
      fail(`${caseId} is missing ${expected.youtube_id}.`);
      continue;
    }
    if (item.collection_slug !== 'micro-cases' || item.topic !== 'Finance' || item.module != null) {
      fail(`${expected.youtube_id} is not grouped as a Finance micro-case.`);
    }
    if (item.language !== expected.language || item.language_label !== expected.label) {
      fail(`${expected.youtube_id} language label does not match its recording.`);
    }
    if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
    if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the oEmbed title.`);
    if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
    if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
      fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
    }
    if (!item.description?.includes(expected.casePage) || !item.description.endsWith('\n')) {
      fail(`${expected.youtube_id} description dropped the case page or its trailing newline.`);
    }
    if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
      fail(`${expected.youtube_id} description is not the official source text.`);
    }
    if (lessonKey(item) !== `micro-cases\n${caseId}`) fail(`${expected.youtube_id} is not grouped as case ${caseId}.`);
  }
}
for (const [caseId, expectedRows] of [['ACC-05', acc05Expected], ['ACC-06', acc06Expected], ['ACC-07', acc07Expected], ['ACC-08', acc08Expected], ['ACC-09', acc09Expected], ['ACC-10', acc10Expected], ['ACC-11', acc11Expected], ['ACC-12', acc12Expected], ['ACC-13', acc13Expected], ['ACC-14', acc14Expected], ['ACC-15', acc15Expected], ['ACC-16', acc16Expected], ['ACC-17', acc17Expected], ['ACC-18', acc18Expected], ['ACC-19', acc19Expected], ['ACC-20', acc20Expected], ['ACC-21', acc21Expected], ['ACC-22', acc22Expected], ['ACC-23', acc23Expected], ['ACC-24', acc24Expected], ['ACC-25', acc25Expected], ['ACC-26', acc26Expected], ['ACC-27', acc27Expected], ['ACC-28', acc28Expected], ['ACC-29', acc29Expected], ['ACC-30', acc30Expected], ['ACC-31', acc31Expected], ['ACC-32', acc32Expected]]) {
  const rows = catalog.videos.filter((item) => item.id === caseId);
  if (rows.length !== 3) fail(`${caseId} must be one lesson with three recordings.`);
  for (const expected of expectedRows) {
    const item = rows.find((video) => video.youtube_id === expected.youtube_id);
    if (!item) {
      fail(`${caseId} is missing ${expected.youtube_id}.`);
      continue;
    }
    if (item.collection_slug !== 'micro-cases' || item.topic !== 'Accounting' || item.module != null) {
      fail(`${expected.youtube_id} is not grouped as an Accounting micro-case.`);
    }
    if (item.language !== expected.language || item.language_label !== expected.label) {
      fail(`${expected.youtube_id} language label does not match its recording.`);
    }
    if (statLanguageIds.has(item.language)) fail(`${expected.youtube_id} uses a STAT language track.`);
    if (item.title !== expected.title) fail(`${expected.youtube_id} title is not the approved title.`);
    if (item.duration != null) fail(`${expected.youtube_id} duration must stay null.`);
    if (item.youtube_url !== `https://www.youtube.com/watch?v=${expected.youtube_id}`) {
      fail(`${expected.youtube_id} watch URL is not the canonical watch URL.`);
    }
    if (!item.description?.includes(expected.casePage) || !item.description.endsWith('\n')) {
      fail(`${expected.youtube_id} description dropped the case page or its trailing newline.`);
    }
    if (crypto.createHash('sha256').update(item.description ?? '').digest('hex') !== expected.sha256) {
      fail(`${expected.youtube_id} description is not the official source text.`);
    }
    if (lessonKey(item) !== `micro-cases\n${caseId}`) fail(`${expected.youtube_id} is not grouped as case ${caseId}.`);
  }
}
const excludedDrafts = ['w-ZNJWfxFts', 'BkosxidgHCk', 'z11xephERog', 'aloL8N9SWKU'];
if (catalog.videos.some((item) => excludedDrafts.includes(item.youtube_id))) {
  fail('An excluded draft recording was cataloged.');
}
const catalogText = fs.readFileSync(path.join(root, 'catalog', 'allowlist.json'), 'utf8');
if (
  catalogText.includes('/workspace/') ||
  catalogText.includes('acc-01-youtube') ||
  catalogText.includes('acc-02-youtube') ||
  catalogText.includes('acc-03-youtube') ||
  catalogText.includes('_studio.png') ||
  excludedDrafts.some((id) => catalogText.includes(id))
) {
  fail('The allowlist includes a private path or an excluded draft.');
}

if (errors.length) {
  console.error(`Lesson count check failed (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Lessons OK: ${summary.lessons} lessons, ${summary.versions} recordings.`);
for (const [slug, row] of Object.entries(summary.byCollection)) {
  console.log(`  ${slug}: ${row.lessons} lessons, ${row.versions} recordings`);
}

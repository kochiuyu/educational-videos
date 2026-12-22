/**
 * Preview behavior and markup.
 * Opening a preview creates one embed. Closing it removes that embed,
 * returns focus, and restores scroll. Navigation tiles do not preview.
 */

import { bindPreview, embedUrl, lessonPath, watchUrl } from './preview-dialog.mjs';

const errors = [];
function fail(message) {
  errors.push(message);
}

function makeDom() {
  const listeners = new Map();
  const root = {
    tag: 'document',
    parent: null,
    children: [],
    attrs: new Map(),
    hidden: false,
    listeners: new Map(),
    classList: classList(),
  };
  root.root = root;

  function classList() {
    const names = new Set();
    return {
      toggle(name, force) {
        if (force) names.add(name);
        else names.delete(name);
      },
      contains(name) {
        return names.has(name);
      },
    };
  }

  function matches(el, sel) {
    if (sel.startsWith('#')) return el.attrs.get('id') === sel.slice(1);
    if (sel === 'iframe') return el.tag === 'iframe';
    if (sel.startsWith('[') && sel.endsWith(']')) {
      const name = sel.slice(1, -1);
      if (name === 'hidden') return el.hidden === true;
      return el.attrs.has(name);
    }
    return false;
  }

  function walk(el, visit) {
    for (const child of el.children) {
      visit(child);
      walk(child, visit);
    }
  }

  function enhance(el) {
    el.root = root;
    el.attrs = new Map();
    el.children = [];
    el.parent = null;
    el.hidden = false;
    el.open = false;
    el.listeners = new Map();
    el.classList = classList();
    el.textContent = '';
    el.getAttribute = (name) => (el.attrs.has(name) ? el.attrs.get(name) : null);
    el.setAttribute = (name, value) => el.attrs.set(name, String(value));
    el.removeAttribute = (name) => el.attrs.delete(name);
    el.addEventListener = (type, fn) => {
      const list = el.listeners.get(type) ?? [];
      list.push(fn);
      el.listeners.set(type, list);
    };
    el.dispatch = (type, extra = {}) => {
      const event = {
        type,
        target: extra.target ?? el,
        key: extra.key,
        preventDefault() {},
      };
      const chain = [];
      let current = event.target;
      while (current) {
        chain.push(current);
        current = current.parent;
      }
      for (const node of chain) {
        for (const fn of node.listeners.get(type) ?? []) fn(event);
      }
    };
    el.closest = (sel) => {
      let current = el;
      while (current && current !== root) {
        if (matches(current, sel)) return current;
        current = current.parent;
      }
      return null;
    };
    el.contains = (node) => {
      let current = node;
      while (current) {
        if (current === el) return true;
        current = current.parent;
      }
      return false;
    };
    Object.defineProperty(el, 'isConnected', {
      get() {
        let current = el;
        while (current) {
          if (current === root) return true;
          current = current.parent;
        }
        return false;
      },
    });
    el.append = (child) => {
      child.parent = el;
      el.children.push(child);
    };
    el.replaceChildren = () => {
      for (const child of el.children) child.parent = null;
      el.children = [];
    };
    el.focus = () => {
      root.active = el;
    };
    el.showModal = () => {
      el.open = true;
    };
    el.close = () => {
      if (!el.open) return;
      el.open = false;
      el.dispatch('close');
    };
    el.querySelector = (sel) => {
      let found = null;
      walk(el, (child) => {
        if (!found && matches(child, sel)) found = child;
      });
      return found;
    };
    el.querySelectorAll = (sel) => {
      const found = [];
      walk(el, (child) => {
        if (matches(child, sel)) found.push(child);
      });
      return found;
    };
    return el;
  }

  function create(tag) {
    return enhance({ tag });
  }

  root.createElement = create;
  root.addEventListener = (type, fn) => {
    const list = listeners.get(type) ?? [];
    list.push(fn);
    listeners.set(type, list);
  };
  root.listeners = listeners;
  root.querySelector = (sel) => {
    let found = null;
    walk(root, (child) => {
      if (!found && matches(child, sel)) found = child;
    });
    return found;
  };
  root.querySelectorAll = (sel) => {
    const found = [];
    walk(root, (child) => {
      if (matches(child, sel)) found.push(child);
    });
    return found;
  };
  root.dispatch = (type, extra = {}) => {
    const event = {
      type,
      target: extra.target ?? root,
      key: extra.key,
      preventDefault() {},
    };
    const chain = [];
    let current = event.target;
    while (current) {
      chain.push(current);
      current = current.parent;
    }
    for (const node of chain) {
      for (const fn of node.listeners.get(type) ?? []) fn(event);
    }
  };
  root.append = (child) => {
    child.parent = root;
    root.children.push(child);
  };

  const win = {
    scrollY: 0,
    scrollTo(_x, y) {
      this.scrollY = y;
    },
  };
  return { root, win, create };
}

function field(el, name, value) {
  el.setAttribute(name, value);
  return el;
}

function buildDialog(create) {
  const dialog = field(create('dialog'), 'id', 'quick-preview');
  const close = field(create('button'), 'data-preview-close', '');
  const title = field(create('p'), 'id', 'quick-preview-title');
  const frame = field(create('div'), 'data-preview-frame', '');
  const fallback = field(create('p'), 'data-preview-fallback', '');
  const lesson = field(create('a'), 'data-preview-lesson', '');
  const watch = field(create('a'), 'data-preview-watch', '');
  dialog.append(close);
  dialog.append(title);
  dialog.append(frame);
  dialog.append(fallback);
  dialog.append(lesson);
  dialog.append(watch);
  return { dialog, close, title, frame, fallback, lesson, watch };
}

function buttonFor(create, id, { hidden = false, watch = `https://www.youtube.com/watch?v=${id}` } = {}) {
  const item = create('li');
  item.hidden = hidden;
  const button = create('button');
  const icon = create('span');
  button.append(icon);
  field(button, 'data-preview', id);
  field(button, 'data-title', `Title ${id}`);
  field(button, 'data-catalog-path', `/educational-videos/videos/${id}/`);
  field(button, 'data-watch', watch);
  field(button, 'data-portrait', id.startsWith('S') ? 'true' : 'false');
  item.append(button);
  return { item, button, icon };
}

if (embedUrl('VS7Qbq07ATM') !== 'https://www.youtube.com/embed/VS7Qbq07ATM?autoplay=1') {
  fail('preview embed URL is not a standard autoplay embed');
}
if (embedUrl('short') !== null || embedUrl('https://evil.example/VS7Qbq07ATM') !== null) {
  fail('preview embed URL accepted a value that is not a video id');
}
if (lessonPath('//evil.example') || lessonPath('https://evil.example/videos/x/')) {
  fail('preview lesson path accepted an off-site URL');
}
if (watchUrl('https://www.youtube.com/embed/VS7Qbq07ATM') || watchUrl('https://evil.example/watch?v=VS7Qbq07ATM')) {
  fail('preview watch link accepted a non-watch URL');
}

{
  const { root, win, create } = makeDom();
  const { dialog, close, frame, fallback, lesson, watch } = buildDialog(create);
  const pageFrame = field(create('iframe'), 'src', 'https://www.youtube.com/embed/AAAAAAAAAAA');
  const first = buttonFor(create, 'VS7Qbq07ATM');
  const second = buttonFor(create, 'dgh99RbB43s');
  const hidden = buttonFor(create, 'Yb4eqJPlp5g', { hidden: true });
  const bad = buttonFor(create, 'not-an-id!!', { watch: 'notaurl' });
  root.append(dialog);
  root.append(pageFrame);
  root.append(first.item);
  root.append(second.item);
  root.append(hidden.item);
  root.append(bad.item);
  bindPreview(root, win);
  bindPreview(root, win);

  win.scrollY = 480;
  first.icon.dispatch('click');
  const opened = frame.querySelectorAll('iframe');
  if (!dialog.open || opened.length !== 1) fail('opening a preview did not create one player');
  if (opened[0]?.getAttribute('src') !== 'https://www.youtube.com/embed/VS7Qbq07ATM?autoplay=1') {
    fail(`preview iframe src was ${opened[0]?.getAttribute('src')}`);
  }
  if (opened[0]?.getAttribute('title') !== 'Title VS7Qbq07ATM') fail('preview iframe title is not the recording title');
  if (pageFrame.getAttribute('src') !== null) fail('opening a preview left another YouTube player loaded');
  if (lesson.getAttribute('href') !== '/educational-videos/videos/VS7Qbq07ATM/') {
    fail('preview lesson link does not open the catalog recording');
  }
  if (root.active !== close) fail('preview did not move focus into the dialog');
  if (win.scrollY !== 480) fail('opening a preview changed the scroll position');
  if (frame.classList.contains('portrait')) fail('landscape recording was marked portrait');
  if ((dialog.listeners.get('click') ?? []).length !== 1) fail('preview dialog was bound more than once');

  second.button.dispatch('click');
  const replaced = frame.querySelectorAll('iframe');
  if (replaced.length !== 1 || !replaced[0].getAttribute('src').includes('dgh99RbB43s')) {
    fail('a second preview left more than one player or kept the first video');
  }
  if (root.querySelectorAll('iframe').filter((node) => node.getAttribute('src')).length !== 1) {
    fail('two preview players were loaded at once');
  }

  win.scrollY = 480;
  close.dispatch('click');
  if (dialog.open || frame.querySelector('iframe')) fail('Close left the preview player in the page');
  if (pageFrame.getAttribute('src') !== 'https://www.youtube.com/embed/AAAAAAAAAAA') {
    fail('closing the preview did not restore the lesson player');
  }
  if (root.active !== second.button) fail('closing the preview did not restore focus');
  if (win.scrollY !== 480) fail('closing the preview did not restore scroll');

  hidden.button.dispatch('click');
  if (!frame.querySelector('iframe')?.getAttribute('src')?.includes('Yb4eqJPlp5g')) {
    fail('the preview used a card other than the one that was activated');
  }
  close.dispatch('click');
  if (root.active === hidden.button) fail('focus returned to a filtered-out card');

  const before = root.querySelectorAll('iframe').length;
  bad.button.dispatch('click');
  if (frame.querySelector('iframe') || fallback.hidden) fail('an invalid id still created a player');
  if (watch.hidden !== true) fail('an invalid watch URL was still offered');
  if (root.querySelectorAll('iframe').length !== before) fail('invalid preview created an iframe');
  close.dispatch('click');

  first.button.dispatch('click');
  dialog.dispatch('click', { target: dialog });
  if (dialog.open || frame.querySelector('iframe')) fail('the backdrop click did not close the preview');

  first.button.dispatch('click');
  root.dispatch('keydown', { key: 'Escape', target: root });
  if (dialog.open || frame.querySelector('iframe')) fail('Escape did not close the preview and remove its player');

  second.button.dispatch('click');
  const live = frame.querySelector('iframe');
  live.dispatch('error');
  if (frame.querySelector('iframe') || fallback.hidden) fail('an embed error did not remove the player');
}

export function assertPreviewMarkup(pages, catalog) {
  const problems = [];
  const bad = (message) => problems.push(message);
  for (const [rel, html] of pages) {
    const dialogs = html.match(/<dialog\b[^>]*\bid="quick-preview"/g) ?? [];
    if (dialogs.length !== 1) bad(`${rel} should have one preview dialog`);
    const start = html.indexOf('<dialog');
    const end = html.indexOf('</dialog>');
    const dialogHtml = start >= 0 && end > start ? html.slice(start, end) : '';
    if (dialogHtml.includes('<iframe')) bad(`${rel} puts an iframe in the preview before a click`);
    const cards = html.match(/<article class="video-card[\s\S]*?<\/article>/g) ?? [];
    for (const card of cards) {
      if (/<a\b[^>]*>[\s\S]*?data-preview=/.test(card)) bad(`${rel} nests a preview button inside a link`);
      if (!card.includes('type="button"') || !card.includes('>Quick preview<') && !card.includes('Quick preview')) {
        bad(`${rel} preview control is missing its visible label`);
      }
      if (card.includes('View lesson')) bad(`${rel} recording card still duplicates the title with View lesson`);
      const anchors = card.match(/<a\b/g) ?? [];
      if (anchors.length !== 1 || !card.includes('class="video-card-link"')) {
        bad(`${rel} recording card should have one title link`);
      }
      const previewId = card.match(/data-preview="([A-Za-z0-9_-]{11})"/)?.[1];
      const titleHref = card.match(/class="video-card-link"[^>]*href="([^"]+)"/)?.[1];
      if (!previewId || titleHref !== `/educational-videos/videos/${previewId}/`) {
        bad(`${rel} title link does not open the same recording as Quick preview`);
      }
      if (!card.includes('aria-label="Quick preview:')) bad(`${rel} preview label is not video-specific`);
    }
  }

  const home = pages.get('index.html') ?? '';
  if (/<button\b[^>]*\bdata-preview="/.test(home)) {
    bad('homepage navigation tiles offer a recording preview');
  }
  const statModules = pages.get('collections/stat-lessons/index.html') ?? '';
  if (/<button\b[^>]*\bdata-preview="/.test(statModules)) bad('STAT module tiles offer a recording preview');

  const search = pages.get('search/index.html') ?? '';
  const searchIds = [...search.matchAll(/data-preview="([A-Za-z0-9_-]{11})"/g)].map((match) => match[1]);
  if (searchIds.length !== catalog.videos.length) {
    bad(`search page has ${searchIds.length} preview controls for ${catalog.videos.length} recordings`);
  }
  const titleLinks = search.match(/class="video-card-link"/g) ?? [];
  if (titleLinks.length !== catalog.videos.length) {
    bad(`search page has ${titleLinks.length} title links for ${catalog.videos.length} recordings`);
  }
  if (search.includes('View lesson')) bad('search cards still include a duplicate View lesson link');
  if (!search.includes('>View full lesson<') || !search.includes('>Watch on YouTube<')) {
    bad('preview dialog is missing View full lesson or Watch on YouTube');
  }
  for (const id of ['VS7Qbq07ATM', 'dgh99RbB43s']) {
    if (!search.includes(`data-preview="${id}"`)) bad(`search page cannot preview ${id}`);
    if (!search.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`search page title link for ${id} is missing`);
    }
  }

  const modulePage = pages.get('stat-lessons/m01/index.html') ?? '';
  for (const video of catalog.videos.filter((item) => item.module === 'M01')) {
    if (!modulePage.includes(`data-preview="${video.youtube_id}"`)) {
      bad(`M01 listing cannot preview ${video.youtube_id}`);
    }
  }

  const shorts = pages.get('economics-shorts/experimental-economics/index.html') ?? '';
  const shortCount = catalog.videos.filter(
    (video) => video.collection_slug === 'economics-shorts' && video.topic === 'Experimental Economics',
  ).length;
  const shortPreviews = shorts.match(/data-preview="/g) ?? [];
  if (shortPreviews.length !== shortCount) {
    bad(`Experimental Economics has ${shortPreviews.length} previews for ${shortCount} recordings`);
  }
  if (!shorts.includes('data-portrait="true"')) bad('Shorts previews are not marked portrait');

  const teaPage = pages.get('tea-shorts/t01/index.html') ?? '';
  const teaIds = ['PXyUCfLHOf8', 'EZk3qvma1aU', 'DaQ19k9U6To'];
  const teaPreviews = teaPage.match(/data-preview="/g) ?? [];
  if (teaPreviews.length !== teaIds.length) {
    bad(`Tea Shorts T01 has ${teaPreviews.length} previews for ${teaIds.length} recordings`);
  }
  if (!teaPage.includes('class="video-grid shorts"') || !teaPage.includes('video-card portrait')) {
    bad('Tea Shorts T01 is not a portrait Shorts grid');
  }
  for (const id of teaIds) {
    if (!teaPage.includes(`data-preview="${id}"`) || !teaPage.includes('data-portrait="true"')) {
      bad(`Tea Shorts cannot preview ${id} as a portrait Short`);
    }
    if (!teaPage.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Tea Shorts title link for ${id} is missing`);
    }
  }
  if (teaPage.includes('data-portrait="false"')) bad('Tea Shorts T01 has a landscape preview');

  const tea02Page = pages.get('tea-shorts/t02/index.html') ?? '';
  const tea02Ids = ['0IUvlR4wEeY', '7wqlXKwPN5c', 'XqEDrAEpoKM'];
  const tea02Previews = tea02Page.match(/data-preview="/g) ?? [];
  if (tea02Previews.length !== tea02Ids.length) {
    bad(`Tea Shorts T02 has ${tea02Previews.length} previews for ${tea02Ids.length} recordings`);
  }
  if (!tea02Page.includes('class="video-grid shorts"') || !tea02Page.includes('video-card portrait')) {
    bad('Tea Shorts T02 is not a portrait Shorts grid');
  }
  for (const id of tea02Ids) {
    if (!tea02Page.includes(`data-preview="${id}"`) || !tea02Page.includes('data-portrait="true"')) {
      bad(`Tea Shorts cannot preview ${id} as a portrait Short`);
    }
    if (!tea02Page.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Tea Shorts title link for ${id} is missing`);
    }
  }
  if (tea02Page.includes('data-portrait="false"')) bad('Tea Shorts T02 has a landscape preview');
  if (tea02Page.includes('EvkN-c9pn2g') || tea02Page.includes('QztZN6gktzg')) {
    bad('Tea Shorts T02 includes an excluded draft');
  }

  const tea03Page = pages.get('tea-shorts/t03/index.html') ?? '';
  const tea03Ids = ['SlbhVTvJZiE', 'F4K7oFns_ac', '27uXuCviBz4'];
  const tea03Previews = tea03Page.match(/data-preview="/g) ?? [];
  if (tea03Previews.length !== tea03Ids.length) {
    bad(`Tea Shorts T03 has ${tea03Previews.length} previews for ${tea03Ids.length} recordings`);
  }
  if (!tea03Page.includes('class="video-grid shorts"') || !tea03Page.includes('video-card portrait')) {
    bad('Tea Shorts T03 is not a portrait Shorts grid');
  }
  for (const id of tea03Ids) {
    if (!tea03Page.includes(`data-preview="${id}"`) || !tea03Page.includes('data-portrait="true"')) {
      bad(`Tea Shorts cannot preview ${id} as a portrait Short`);
    }
    if (!tea03Page.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Tea Shorts title link for ${id} is missing`);
    }
  }
  if (tea03Page.includes('data-portrait="false"')) bad('Tea Shorts T03 has a landscape preview');
  for (const id of ['EvkN-c9pn2g', 'QztZN6gktzg', 'fPrJK_iyzRw', 'Nfp_ROBqnbU', 'TwdVAeKZWA4', 'ikVUoSm1cxY', 'yuhJjscVLB0', '-5BxARc20rY']) {
    if (tea03Page.includes(id)) bad(`Tea Shorts T03 includes excluded id ${id}`);
  }

  const tea04Page = pages.get('tea-shorts/t04/index.html') ?? '';
  const tea04Ids = ['fPrJK_iyzRw', 'Nfp_ROBqnbU', 'TwdVAeKZWA4'];
  const tea04Previews = tea04Page.match(/data-preview="/g) ?? [];
  if (tea04Previews.length !== tea04Ids.length) {
    bad(`Tea Shorts T04 has ${tea04Previews.length} previews for ${tea04Ids.length} recordings`);
  }
  if (!tea04Page.includes('class="video-grid shorts"') || !tea04Page.includes('video-card portrait')) {
    bad('Tea Shorts T04 is not a portrait Shorts grid');
  }
  for (const id of tea04Ids) {
    if (!tea04Page.includes(`data-preview="${id}"`) || !tea04Page.includes('data-portrait="true"')) {
      bad(`Tea Shorts cannot preview ${id} as a portrait Short`);
    }
    if (!tea04Page.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Tea Shorts title link for ${id} is missing`);
    }
    if (!tea04Page.includes(`/vi/${id}/hq720.jpg`)) bad(`Tea Shorts T04 cover for ${id} is not hq720.jpg`);
  }
  if (tea04Page.includes('data-portrait="false"')) bad('Tea Shorts T04 has a landscape preview');
  for (const id of ['EvkN-c9pn2g', 'QztZN6gktzg', 'bbhWvGYwE8E', '24BkM_rgxcU', 'CWaDeud1LPI', 'ikVUoSm1cxY', 'yuhJjscVLB0', '-5BxARc20rY', '2Y2wDy8XKw8', 'nVXjKbugI8U', 'EMSaGbmz-9Q', 'f_ANwlY4r2k', 'u2FaZG1MGhc']) {
    if (tea04Page.includes(id)) bad(`Tea Shorts T04 includes excluded id ${id}`);
  }

  const tea05Page = pages.get('tea-shorts/t05/index.html') ?? '';
  const tea05Ids = ['bbhWvGYwE8E', '24BkM_rgxcU', 'CWaDeud1LPI'];
  const tea05Previews = tea05Page.match(/data-preview="/g) ?? [];
  if (tea05Previews.length !== tea05Ids.length) {
    bad(`Tea Shorts T05 has ${tea05Previews.length} previews for ${tea05Ids.length} recordings`);
  }
  if (!tea05Page.includes('class="video-grid shorts"') || !tea05Page.includes('video-card portrait')) {
    bad('Tea Shorts T05 is not a portrait Shorts grid');
  }
  for (const id of tea05Ids) {
    if (!tea05Page.includes(`data-preview="${id}"`) || !tea05Page.includes('data-portrait="true"')) {
      bad(`Tea Shorts cannot preview ${id} as a portrait Short`);
    }
    if (!tea05Page.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Tea Shorts title link for ${id} is missing`);
    }
    if (!tea05Page.includes(`/vi/${id}/hq720.jpg`)) bad(`Tea Shorts T05 cover for ${id} is not hq720.jpg`);
    if (tea05Page.includes(`/vi/${id}/oardefault.jpg`)) bad(`Tea Shorts T05 cover for ${id} still uses oardefault.jpg`);
  }
  if (tea05Page.includes('data-portrait="false"')) bad('Tea Shorts T05 has a landscape preview');
  for (const id of ['EvkN-c9pn2g', 'QztZN6gktzg', 'ikVUoSm1cxY', 'yuhJjscVLB0', '-5BxARc20rY', '2Y2wDy8XKw8', 'nVXjKbugI8U', 'EMSaGbmz-9Q', 'f_ANwlY4r2k', 'u2FaZG1MGhc']) {
    if (tea05Page.includes(id)) bad(`Tea Shorts T05 includes excluded id ${id}`);
  }

  const tea06Page = pages.get('tea-shorts/t06/index.html') ?? '';
  const tea06Ids = ['ikVUoSm1cxY', 'yuhJjscVLB0', '-5BxARc20rY'];
  const tea06Previews = tea06Page.match(/data-preview="/g) ?? [];
  if (tea06Previews.length !== tea06Ids.length) {
    bad(`Tea Shorts T06 has ${tea06Previews.length} previews for ${tea06Ids.length} recordings`);
  }
  if (!tea06Page.includes('class="video-grid shorts"') || !tea06Page.includes('video-card portrait')) {
    bad('Tea Shorts T06 is not a portrait Shorts grid');
  }
  for (const id of tea06Ids) {
    if (!tea06Page.includes(`data-preview="${id}"`) || !tea06Page.includes('data-portrait="true"')) {
      bad(`Tea Shorts cannot preview ${id} as a portrait Short`);
    }
    if (!tea06Page.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Tea Shorts title link for ${id} is missing`);
    }
    if (!tea06Page.includes(`/vi/${id}/oardefault.jpg`)) bad(`Tea Shorts T06 cover for ${id} is not oardefault.jpg`);
    if (tea06Page.includes(`/vi/${id}/hq720.jpg`)) bad(`Tea Shorts T06 cover for ${id} uses hq720.jpg`);
  }
  if (tea06Page.includes('data-portrait="false"')) bad('Tea Shorts T06 has a landscape preview');
  for (const id of ['EvkN-c9pn2g', 'QztZN6gktzg', 'bbhWvGYwE8E', '24BkM_rgxcU', 'CWaDeud1LPI', '2Y2wDy8XKw8', 'nVXjKbugI8U', 'EMSaGbmz-9Q', 'f_ANwlY4r2k', 'u2FaZG1MGhc']) {
    if (tea06Page.includes(id)) bad(`Tea Shorts T06 includes excluded id ${id}`);
  }

  const tea07Page = pages.get('tea-shorts/t07/index.html') ?? '';
  const tea07Ids = ['2Y2wDy8XKw8', 'nVXjKbugI8U', 'EMSaGbmz-9Q'];
  const tea07Previews = tea07Page.match(/data-preview="/g) ?? [];
  if (tea07Previews.length !== tea07Ids.length) {
    bad(`Tea Shorts T07 has ${tea07Previews.length} previews for ${tea07Ids.length} recordings`);
  }
  if (!tea07Page.includes('class="video-grid shorts"') || !tea07Page.includes('video-card portrait')) {
    bad('Tea Shorts T07 is not a portrait Shorts grid');
  }
  for (const id of tea07Ids) {
    if (!tea07Page.includes(`data-preview="${id}"`) || !tea07Page.includes('data-portrait="true"')) {
      bad(`Tea Shorts cannot preview ${id} as a portrait Short`);
    }
    if (!tea07Page.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Tea Shorts title link for ${id} is missing`);
    }
    if (!tea07Page.includes(`/vi/${id}/hq720.jpg`)) bad(`Tea Shorts T07 cover for ${id} is not hq720.jpg`);
    if (tea07Page.includes(`/vi/${id}/oardefault.jpg`)) bad(`Tea Shorts T07 cover for ${id} still uses oardefault.jpg`);
  }
  if (tea07Page.includes('data-portrait="false"')) bad('Tea Shorts T07 has a landscape preview');
  for (const id of ['EvkN-c9pn2g', 'QztZN6gktzg', 'bbhWvGYwE8E', '24BkM_rgxcU', 'CWaDeud1LPI', 'ikVUoSm1cxY', 'yuhJjscVLB0', '-5BxARc20rY', 'f_ANwlY4r2k', 'u2FaZG1MGhc']) {
    if (tea07Page.includes(id)) bad(`Tea Shorts T07 includes excluded id ${id}`);
  }

  const whatTopics = [
    ['lae-what-is/what-is-vlos/index.html', ['-aF6qmYkNRY', 'ca28u2HeYUk', 'kyr79i-SIHs', 'PrlRtErUMII', 'r0vAlj3Zglg'], 'What is VLOS?'],
    ['lae-what-is/what-is-bvlos/index.html', ['Nx0gEoqzLaQ', '_JJs7Uwg2p0', 'IL1SgQ8Gga4', 'W3P5YxE2_yk', 'rqXaXBDKAv8'], 'What is BVLOS?'],
    ['lae-what-is/what-is-a-vertiport/index.html', ['oxncNq1XzQk', 'WM0BJdXehVA', 'S18Wfme7dEA', 'UIYJfUe4-PE', 'JaDc20_5eec'], 'What is a vertiport?'],
    ['lae-what-is/what-is-utm/index.html', ['_bF_2tSWIeU', 'LXW6APB-PRE', 'BiRysSrARHw', 'wqDLVZtt-ZU', 'DGa4MiMWf9U'], 'What is UTM?'],
  ];
  for (const [rel, ids, topic] of whatTopics) {
    const page = pages.get(rel) ?? '';
    const previews = page.match(/data-preview="/g) ?? [];
    if (previews.length !== ids.length) bad(`${topic} has ${previews.length} previews for ${ids.length} recordings`);
    if (page.includes('data-portrait="true"') || page.includes('video-card portrait')) {
      bad(`${topic} recordings are marked as portrait Shorts`);
    }
    for (const id of ids) {
      if (!page.includes(`data-preview="${id}"`)) bad(`${topic} cannot preview ${id}`);
      if (!page.includes(`href="/educational-videos/videos/${id}/"`)) bad(`${topic} title link for ${id} is missing`);
      if (!page.includes(`/vi/${id}/hq720.jpg`)) bad(`${topic} cover for ${id} is not hq720.jpg`);
      if (page.includes(`/vi/${id}/oardefault.jpg`)) bad(`${topic} cover for ${id} uses oardefault.jpg`);
    }
  }

  const accounting = pages.get('micro-cases/accounting/index.html') ?? '';
  const caseIds = ['F1WY_3jXYQw', 'uetO9tibCEA', 'EFakphvV2qE', '1Qik16ZYE14', 'WjCDkMI3uZc', 'LADYnu4OCug', 'kc97t9pCO-I', 'heYTMobTncY', 'l5ug7pz-ZrM', 'j1Mqyo9azI0', 'clafASuRNBg', 'p98piMHwA8Y', 'KuanXS7qYhg', 'iz9uH4qyyWo', 'ZH-VWdEsvjY', 'BygMGGkvR68', 'unzfNs99GvQ', 'WmUVloqhdR4', '836txUdAYk0', 'x0Plb73Qps0', 'REG4dYnymhY', 'jPho32GIRtU', 'agT5O7_fLvk', 'BihWYLiPDtc', '_eGzwAtDmj8', '37flgQggt_0', 'tGxtwlHpzkM', 'RFH0UfoozFg', '0VzNLUK4gWQ', 'klNPdKA18Vk', 'F5JKBVSgNik', 'JtYyGW816pM', 'fJlIN7cHw9w', 'dKcS6phCYjk', 'e4l72B3pvrM', 'pooKZR64oYk', 'GX6EImJKFg4', 'c7c0xpKGmlk', 'N6u-3Z8e2rI', '0hhMFjvS-Gw', '4_Pgoj9pp2w', 'zZKMWGs-Jjk', 'uo2rHe_bhVA', 'aXCDWeyfSLQ', '_ayoNtJg4h4', 'rwm7ZNMBrLU', 'irO-CCyPiVw', 'A9iS3ILI77o', 'PuV-iRdb0o0', '478QCGxI_xw', 'vlQKNFvAwXo', 'Ro-2-CrzNls', 'dv1N5ei3Enk', 'alwetlMcdLw', 'SsH2jtuN9x4', 'BM_7Ds-lNyE', 'qq_oMz8gZF0', 'qi3zwiYy-Us', 'q6QQJCM4DmE', 'KZ2yXmrs-Ig', 'ip8q6i0XtIw', 'rmPa-WrgLDs', 'NfZBeRcRfP4', 'MEgPMztxxDY', 'f7tKZH6Fqx0', 'dc5o05UHSnY', 'OUAGeonJy4U', 'mVH0uHq_VKo', 'qMtpJ4oH1ys', 'c_wx2W7hQ_4', 'Oh1c62-_PXo', 'Ffag2pvjlKg', 'xqhd8Xcptds', 'JsH0kmoZS8A', '-vgZPkCc3Lw', 'mziuQ6xXCNU', 'LUvNshhMb8g', 'b_m0vRIwFRQ', '71JHcJ635P8', 'JU-xCtxJkg8', 'GGtpZXm445c', '4uBfaidourg', 'aqistPWBxmg', 'B-bPp5p34UI', '_axLPSvqzCA', 'ZzKJWjofvNk', 'rEt5XvPFTpw', 'L3YLtopnBxU', 'UFyZ7wxUeJc', 'ur_FntUfw1g', 'NoBx6yX3pRc', 'ncy6Qk-DzUQ', '2saWgrWRCBY', 'v3rWXHbWZUo', 'zTUvVzlRwgw', 'wyYEZzMUBNU'];
  const casePreviews = accounting.match(/data-preview="/g) ?? [];
  if (casePreviews.length !== caseIds.length) {
    bad(`Accounting has ${casePreviews.length} previews for ${caseIds.length} recordings`);
  }
  if (accounting.includes('data-portrait="true"') || accounting.includes('video-card portrait')) {
    bad('Accounting recordings are marked as portrait Shorts');
  }
  if (accounting.includes('View lesson')) bad('Accounting cards duplicate the title with View lesson');
  for (const id of caseIds) {
    if (!accounting.includes(`data-preview="${id}"`)) bad(`Accounting cannot preview ${id}`);
    if (!accounting.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Accounting title link for ${id} is missing`);
    }
  }

  const finance = pages.get('micro-cases/finance/index.html') ?? '';
  const financeIds = ['GA8-62W4ptQ', 'r8poa-aQMtc', 'xqgkTiDSTv4', 'VGywQb1zanU', 'EtDwBboVmtI', 'PHgat2vIRbc', 'OeiP-qAIIDc', 'qOKn14OPQgI', 'CNkL1dHjnZo', 'EAcNlzMLh7I', 'v4YfvgdcDAE', 'nUgtZfLaoGU', 'Qau-HM-85-E', 'tbI7P8_zoAM', '440x4VRAgz0', 'kzGc6WQohFg', '3EOWmBLrDVQ', '2OG1VTp9KSI', 'V4QeDVOF-2M', '8OyobFAT6v0', 'aflFEPkATd0', 'QNdl2tdO-lw', '7eWqEtRlSSs', 'C_zTgU6kyys', 'oE09NSa8aoA', 'cVfpsOE_0I8', 'CYp8xEb9GSE', '_lcD6lRqFn8', 'Z37KkN1cFEE', '-GfgYAgPkn4'];
  const financePreviews = finance.match(/data-preview="/g) ?? [];
  if (financePreviews.length !== financeIds.length) {
    bad(`Finance has ${financePreviews.length} previews for ${financeIds.length} recordings`);
  }
  if (finance.includes('data-portrait="true"') || finance.includes('video-card portrait')) {
    bad('Finance recordings are marked as portrait Shorts');
  }
  if (finance.includes('View lesson')) bad('Finance cards duplicate the title with View lesson');
  for (const id of financeIds) {
    if (!finance.includes(`data-preview="${id}"`)) bad(`Finance cannot preview ${id}`);
    if (!finance.includes(`href="/educational-videos/videos/${id}/"`)) {
      bad(`Finance title link for ${id} is missing`);
    }
  }

  return problems;
}

if (errors.length) {
  console.error(`Preview check failed (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Preview behavior OK.');

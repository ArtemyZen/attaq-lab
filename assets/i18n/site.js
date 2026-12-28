(() => {
  'use strict';
  const dictionaries = window.ATTAQ_TRANSLATIONS || {};
  document.documentElement.dataset.sitePage = location.pathname.split('/').filter(part => part && part !== 'index.html').pop()?.replace(/\.html$/, '') || 'home';
  const supported = ['en', 'ru', 'sr'];
  const normalize = value => String(value).replace(/\s+/g, ' ').trim();
  const textStates = new WeakMap();
  const attributeStates = new WeakMap();
  const ignored = 'script,style,noscript,svg,canvas,code,pre,[contenteditable="true"],[data-no-i18n]';
  const attributes = ['aria-label', 'alt', 'title', 'placeholder', 'data-default-label'];
  let saved = 'en';
  try { saved = localStorage.getItem('attaq-language') || 'en'; } catch {}
  const requested = new URLSearchParams(location.search).get('lang');
  let language = supported.includes(requested) ? requested : supported.includes(saved) ? saved : 'en';
  let observer;
  const queue = new Set();

  function patterns(source) {
    const ru = language === 'ru';
    let match;
    if ((match = source.match(/^(\d+) of (\d+)$/))) return `${match[1]} ${ru ? 'из' : 'od'} ${match[2]}`;
    if ((match = source.match(/^Step (\d+) \/ (\d+)$/))) return `${ru ? 'Шаг' : 'Korak'} ${match[1]} / ${match[2]}`;
    if ((match = source.match(/^(?:Catalogue page|Page) (\d+) of (\d+)$/))) return `${ru ? 'Страница' : 'Strana'} ${match[1]} ${ru ? 'из' : 'od'} ${match[2]}`;
    if ((match = source.match(/^Photograph (\d+) of (\d+)$/))) return `${ru ? 'Фотография' : 'Fotografija'} ${match[1]} ${ru ? 'из' : 'od'} ${match[2]}`;
    if ((match = source.match(/^Show (photograph|catalogue page) (\d+)$/))) return `${ru ? 'Показать' : 'Prikaži'}: ${ru ? (match[1] === 'photograph' ? 'фотография' : 'страница каталога') : (match[1] === 'photograph' ? 'fotografija' : 'strana kataloga')} ${match[2]}`;
    if ((match = source.match(/^Open catalogue page (\d+) at full size$/))) return ru ? `Открыть страницу каталога ${match[1]} в полном размере` : `Otvori stranu kataloga ${match[1]} u punoj veličini`;
    if ((match = source.match(/^TI SI BOJA exhibition catalogue, page (\d+)$/))) return `${ru ? 'Каталог выставки TI SI BOJA, страница' : 'Katalog izložbe TI SI BOJA, strana'} ${match[1]}`;
    if ((match = source.match(/^TI SI BOJA at Galerija FSU Plus — exhibition photograph (\d+)$/))) return `${ru ? 'TI SI BOJA в Galerija FSU Plus — фотография выставки' : 'TI SI BOJA u Galeriji FSU Plus — fotografija sa izložbe'} ${match[1]}`;
    if ((match = source.match(/^(.*) logo$/))) return `${ru ? 'Логотип' : 'Logotip'}: ${match[1]}`;
    if ((match = source.match(/^Read Article — (.*) \(opens in a new tab\)$/))) return `${ru ? 'Читать статью' : 'Pročitaj članak'} — ${match[1]} (${ru ? 'откроется в новой вкладке' : 'otvara se u novoj kartici'})`;
    if ((match = source.match(/^Autosaved (.+)$/))) return `${ru ? 'Сохранено' : 'Sačuvano'} ${match[1]}`;
    if ((match = source.match(/^Loop: (On|Off)$/))) return `${ru ? 'Повтор' : 'Ponavljanje'}: ${ru ? (match[1] === 'On' ? 'вкл.' : 'выкл.') : (match[1] === 'On' ? 'uključeno' : 'isključeno')}`;
    if ((match = source.match(/^Rendering(?:\.\.\.|…)?\s*(\d+)%$/))) return `${ru ? 'Обработка' : 'Obrada'} ${match[1]}%`;
    if ((match = source.match(/^(.+) loaded\.$/))) return `${ru ? 'Загружено' : 'Učitano'}: ${match[1]}`;
    if ((match = source.match(/^(\d+) files? (loaded|added|ready)(\.)?$/))) return `${ru ? 'Файлов' : 'Datoteka'}: ${match[1]} — ${t(match[2])}`;
    if ((match = source.match(/^(children|branch): (\d+)$/))) return `${ru ? (match[1] === 'children' ? 'дочерних' : 'в ветке') : (match[1] === 'children' ? 'podređenih' : 'u grani')}: ${match[2]}`;
    if ((match = source.match(/^Selected nodes: (\d+)$/))) return `${ru ? 'Выбрано узлов' : 'Izabrano čvorova'}: ${match[1]}`;
    if ((match = source.match(/^Delete selected nodes and their child branches \((\d+)\)\?$/))) return ru ? `Удалить выбранные узлы и их дочерние ветки (${match[1]})?` : `Obrisati izabrane čvorove i njihove podređene grane (${match[1]})?`;
    if ((match = source.match(/^Delete branch "(.+)" and all child nodes \((\d+)\)\?$/))) return ru ? `Удалить ветку «${match[1]}» и все дочерние узлы (${match[2]})?` : `Obrisati granu „${match[1]}” i sve podređene čvorove (${match[2]})?`;
    if ((match = source.match(/^Delete map "(.+)"\?$/))) return ru ? `Удалить карту «${match[1]}»?` : `Obrisati mapu „${match[1]}”?`;
    if ((match = source.match(/^Delete "(.+)"\?$/))) return ru ? `Удалить «${match[1]}»?` : `Obrisati „${match[1]}”?`;
    if ((match = source.match(/^(Loaded|Deleted): (.+)$/))) return `${ru ? (match[1] === 'Loaded' ? 'Загружено' : 'Удалено') : (match[1] === 'Loaded' ? 'Učitano' : 'Obrisano')}: ${match[2]}`;
    if ((match = source.match(/^Creating track\.\.\. (\d+)%$/))) return `${ru ? 'Создание трека' : 'Pravljenje numere'}… ${match[1]}%`;
    if ((match = source.match(/^Rendering vinyl damage\.\.\. (\d+)%$/))) return `${ru ? 'Обработка повреждений винила' : 'Obrada oštećenja vinila'}… ${match[1]}%`;
    if ((match = source.match(/^Added (\d+) files\. Ready to convert\.$/))) return ru ? `Добавлено файлов: ${match[1]}. Готово к конвертации.` : `Dodato datoteka: ${match[1]}. Spremno za konverziju.`;
    if ((match = source.match(/^Added (\d+) files\. Skipped (\d+) files because the batch limit is 50\.$/))) return ru ? `Добавлено: ${match[1]}. Пропущено: ${match[2]}, поскольку лимит — 50 файлов.` : `Dodato: ${match[1]}. Preskočeno: ${match[2]}, jer je ograničenje 50 datoteka.`;
    if ((match = source.match(/^Converting (\d+) \/ (\d+) files\.\.\.$/))) return `${ru ? 'Конвертация' : 'Konvertovanje'} ${match[1]} / ${match[2]}…`;
    if ((match = source.match(/^Converting (\d+) \/ (\d+)(\.\.\.|: .+)$/))) return `${ru ? 'Конвертация' : 'Konvertovanje'} ${match[1]} / ${match[2]}${match[3]}`;
    if ((match = source.match(/^Done\. Converted (\d+) files\. Click files below to download\.$/))) return ru ? `Готово. Обработано файлов: ${match[1]}. Нажмите на файлы ниже для скачивания.` : `Gotovo. Konvertovano datoteka: ${match[1]}. Kliknite na datoteke ispod da ih preuzmete.`;
    if ((match = source.match(/^Finished with errors\. Converted (\d+), failed (\d+)\. Try WAV export or another browser for failed files\.$/))) return ru ? `Завершено с ошибками. Обработано: ${match[1]}, ошибок: ${match[2]}. Попробуйте WAV или другой браузер.` : `Završeno sa greškama. Konvertovano: ${match[1]}, neuspešno: ${match[2]}. Pokušajte WAV ili drugi pregledač.`;
    if ((match = source.match(/^(.+) recording is not supported by this browser\.$/))) return ru ? `Этот браузер не поддерживает запись ${match[1]}.` : `Ovaj pregledač ne podržava snimanje ${match[1]}.`;
    if ((match = source.match(/^(#[0-9a-f]{6}) .+ right-click to remove$/i))) return `${match[1]} — ${ru ? 'правая кнопка для удаления' : 'desni klik za uklanjanje'}`;
    return source;
  }

  function t(value) {
    const source = normalize(value);
    if (language === 'en' || !source) return value;
    const result = dictionaries[language]?.[source] ?? patterns(source);
    return String(value).replace(/\S[\s\S]*\S|\S/, result);
  }

  function updateText(node) {
    if (!node.parentElement || node.parentElement.closest(ignored + ',textarea') || !node.data.trim()) return;
    const previous = textStates.get(node);
    const source = previous && previous.rendered === node.data ? previous.source : node.data;
    const rendered = t(source);
    textStates.set(node, { source, rendered });
    if (node.data !== rendered) node.data = rendered;
  }

  function updateAttributes(element) {
    if (element.closest(ignored)) return;
    let states = attributeStates.get(element);
    if (!states) { states = {}; attributeStates.set(element, states); }
    const names = element.matches('meta[name="description"],meta[property="og:title"],meta[property="og:description"],meta[name="twitter:title"],meta[name="twitter:description"]') ? [...attributes,'content'] : attributes;
    for (const name of names) {
      if (!element.hasAttribute(name)) continue;
      const value = element.getAttribute(name);
      const previous = states[name];
      const source = previous && previous.rendered === value ? previous.source : value;
      const rendered = t(source);
      states[name] = { source, rendered };
      if (value !== rendered) element.setAttribute(name, rendered);
    }
  }

  function walk(root) {
    if (root.nodeType === Node.TEXT_NODE) { updateText(root); return; }
    if (!(root instanceof Element) || root.closest(ignored)) return;
    updateAttributes(root);
    root.querySelectorAll('[aria-label],[alt],[title],[placeholder],[data-default-label],meta[content]').forEach(updateAttributes);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) updateText(walker.currentNode);
  }

  const switcher = document.createElement('nav');
  switcher.className = 'site-language-switcher';
  switcher.dataset.noI18n = '';
  switcher.setAttribute('aria-label', 'Language / Язык / Jezik');
  for (const [code, label] of [['en','English'],['ru','Русский'],['sr','Srpski']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.lang = code === 'sr' ? 'sr-Latn' : code;
    button.dataset.language = code;
    button.addEventListener('click', () => setLanguage(code));
    switcher.append(button);
  }
  const productNav = document.querySelector('header > .nav');
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    sidebar.prepend(switcher);
  } else if (productNav) {
    productNav.insertBefore(switcher, productNav.lastElementChild);
    productNav.classList.add('has-languages');
  } else {
    const host = document.querySelector('.boja-header,.page,.app,.wrap') || document.body;
    host.prepend(switcher);
    if (host.classList.contains('boja-header')) host.classList.add('has-languages');
  }

  function preserveLanguageLinks() {
    for (const link of document.querySelectorAll('a[href]')) {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) continue;
      let url;
      try { url = new URL(href, location.href); } catch { continue; }
      if (url.origin !== location.origin || !/\/$|\.html$/.test(url.pathname)) continue;
      url.searchParams.set('lang', language);
      link.setAttribute('href', url.pathname + url.search + url.hash);
    }
  }

  function observe() {
    observer?.observe(document.documentElement, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attributes });
  }

  function setLanguage(code, initial = false) {
    if (!supported.includes(code)) return;
    observer?.disconnect();
    language = code;
    document.documentElement.lang = code === 'sr' ? 'sr-Latn' : code;
    for (const button of switcher.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.language === code));
    try { localStorage.setItem('attaq-language', code); } catch {}
    if (!initial || requested) {
      const url = new URL(location.href);
      url.searchParams.set('lang',code);
      try { history.replaceState(null,'',url); } catch {}
    }
    walk(document.head);
    walk(document.body);
    preserveLanguageLinks();
    window.dispatchEvent(new CustomEvent('site-language-change',{detail:{language:code}}));
    observe();
  }

  window.attaqI18n = window.siteI18n = { t, setLanguage, get language() { return language; } };
  setLanguage(language,true);
  observer = new MutationObserver(records => {
    observer.disconnect();
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(node => queue.add(node));
      else queue.add(record.target);
    }
    for (const node of queue) if (node.isConnected) walk(node);
    queue.clear();
    observe();
  });
  observe();
})();

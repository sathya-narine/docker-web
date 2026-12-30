/*
 * Claybanks Township: small enhancements on top of plain HTML pages.
 * Every page works without this file; it adds:
 *   1. the mobile menu button
 *   2. next Board meeting dates
 *   3. photo slideshows
 *   4. form checking with an accessible error summary
 *   5. news, read from a published Google Sheet
 *   6. meeting minutes and upcoming meetings, from another published Google Sheet
 * Accessibility notes are next to each part (WCAG 2.1 AA).
 */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Mobile menu ---------- */
  // Escape closes the menu and returns focus to the button (WCAG 2.1.2, 2.4.3).
  function initMenu() {
    var button = document.querySelector('.menu-toggle');
    var nav = document.getElementById('primary-nav');
    if (!button || !nav) return;
    function setOpen(open) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    }
    button.addEventListener('click', function () {
      setOpen(button.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        button.focus();
      }
    });
  }

  /* ---------- 2. Board meeting dates ---------- */
  // The Board meets on the second Monday of each month at 7:00 p.m.
  function secondMonday(year, month) {
    var first = new Date(year, month, 1);
    var offset = (8 - first.getDay()) % 7; // days until the first Monday
    return new Date(year, month, 1 + offset + 7, 19, 0);
  }
  function nextBoardMeeting(from) {
    var candidate = secondMonday(from.getFullYear(), from.getMonth());
    if (candidate < from) candidate = secondMonday(from.getFullYear(), from.getMonth() + 1);
    return candidate;
  }
  function formatLongDate(d) {
    return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }
  // Dates worked out from the regular schedule. Used when there's no meetings
  // sheet, or when it can't be loaded (see part 6).
  function fillNextMeeting(el) {
    var m = nextBoardMeeting(new Date());
    el.setAttribute('datetime', m.toISOString());
    el.textContent = formatLongDate(m);
  }
  function fillUpcomingMeetings(tbody) {
    var count = Number(tbody.getAttribute('data-upcoming-meetings')) || 4;
    var rows = [];
    var from = new Date();
    for (var i = 0; i < count; i += 1) {
      var m = nextBoardMeeting(from);
      rows.push('<tr><td><time datetime="' + m.toISOString() + '">' + formatLongDate(m) +
        '</time></td><td>7:00 p.m.</td><td>Regular meeting</td></tr>');
      from = new Date(m.getFullYear(), m.getMonth(), m.getDate() + 1);
    }
    tbody.innerHTML = rows.join('');
  }
  function initMeetingDates() {
    // Places tied to the meetings sheet are filled in by part 6 instead.
    var fromSheet = function (el) { var box = el.closest('[data-meetings-src]'); return box && box.getAttribute('data-meetings-src'); };
    document.querySelectorAll('[data-next-meeting]').forEach(function (el) {
      if (!fromSheet(el)) fillNextMeeting(el);
    });
    document.querySelectorAll('[data-upcoming-meetings]').forEach(function (tbody) {
      if (!fromSheet(tbody)) fillUpcomingMeetings(tbody);
    });
    document.querySelectorAll('[data-current-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- 3. Slideshows ---------- */
  // WAI-ARIA APG carousel pattern. Two modes:
  //  - autoplay: changes every 6 seconds with a visible Pause/Play button
  //    (WCAG 2.2.2). Doesn't auto-play if the user asked for reduced motion.
  //    Changes aren't announced, so screen readers aren't interrupted.
  //  - manual: Previous/Next buttons that wrap around, so focus is never
  //    stranded. Each change announces "Photo X of Y" and what it shows (4.1.3).
  // Photos sit in a fixed frame, so the buttons never move.
  var INTERVAL_MS = 6000;

  function initSlideshow(root) {
    var dataEl = root.querySelector('.slideshow__data');
    var img = root.querySelector('.slideshow__img');
    if (!dataEl || !img) return;
    var slides = JSON.parse(dataEl.textContent);
    var total = slides.length;
    var index = Number(root.getAttribute('data-start')) || 0;

    function preload(i) {
      var n = slides[(i + total) % total];
      var p = new Image();
      p.src = n.src;
    }
    function show(i) {
      index = (i + total) % total;
      var s = slides[index];
      img.srcset = s.srcset;
      img.src = s.src;
      img.width = s.width;
      img.height = s.height;
      img.alt = s.alt;
      preload(index + 1);
    }
    preload(index + 1);

    if (root.getAttribute('data-slideshow') === 'autoplay') {
      var toggle = root.querySelector('.slideshow__toggle');
      var timer = null;
      var setPlaying = function (on) {
        clearInterval(timer);
        timer = on ? setInterval(function () { show(index + 1); }, INTERVAL_MS) : null;
        toggle.innerHTML = on
          ? '<span aria-hidden="true">❚❚</span>Pause slideshow'
          : '<span aria-hidden="true">▶</span>Play slideshow';
      };
      toggle.addEventListener('click', function () { setPlaying(!timer); });
      setPlaying(!reducedMotion);
      toggle.hidden = false;
    } else {
      var controls = root.querySelector('.slideshow__controls');
      var count = root.querySelector('.slideshow__count');
      var live = root.querySelector('[aria-live]');
      controls.querySelectorAll('[data-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          show(index + Number(btn.getAttribute('data-step')));
          count.textContent = (index + 1) + ' / ' + total;
          live.textContent = 'Photo ' + (index + 1) + ' of ' + total + '. ' + slides[index].alt;
        });
      });
      controls.hidden = false;
    }
  }

  /* ---------- 4. Forms ---------- */
  // Errors are explained in text next to each field and listed in a summary
  // that receives focus on a failed submit, with links to each field
  // (WCAG 3.3.1, 3.3.3, 2.4.3). Fields marked aria-invalid.
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var validators = {
    contact: function (v) {
      var e = {};
      if (!v.recipient) e.recipient = 'Choose who should receive your message.';
      if (!v.name.trim()) e.name = 'Enter your name.';
      if (!v.email.trim()) e.email = 'Enter your email address so we can reply.';
      else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address in the format name@example.com.';
      if (v.phone && v.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a 10-digit phone number, for example 231-555-0100.';
      if (!v.message.trim()) e.message = 'Enter your message.';
      else if (v.message.length > 5000) e.message = 'Your message must be 5,000 characters or fewer.';
      return e;
    },
    accessibility: function (v) {
      var e = {};
      if (!v.description.trim()) e.description = 'Describe the problem you had.';
      if (!v.contactMethod) e.contactMethod = 'Choose how we should contact you.';
      if (v.contactMethod === 'email' && !v.email.trim()) e.email = 'Enter your email address, or choose a different contact method.';
      if (v.email && !EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address in the format name@example.com.';
      if (v.contactMethod === 'phone' && !v.phone.trim()) e.phone = 'Enter your phone number, or choose a different contact method.';
      return e;
    },
  };

  function initForm(form) {
    var validate = validators[form.getAttribute('data-accessible-form')];
    if (!validate) return;
    var errors = {};
    var summary = null;

    function values() {
      var v = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        if (el.type === 'radio') { if (el.checked) v[el.name] = el.value; else if (!(el.name in v)) v[el.name] = ''; }
        else v[el.name] = el.value;
      });
      return v;
    }
    function control(name) { return form.querySelector('[name="' + name + '"]'); }
    function labelFor(name) {
      var el = control(name);
      if (!el) return '';
      if (el.type === 'radio') return el.closest('fieldset').getAttribute('data-label');
      return el.getAttribute('data-label');
    }
    function describe(el, ids) {
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    }

    // Show or clear the error next to one field.
    function renderFieldError(name) {
      var el = control(name);
      if (!el) return;
      var isGroup = el.type === 'radio';
      var holder = isGroup ? el.closest('fieldset') : el.closest('.field');
      var errId = name + '-error';
      var old = document.getElementById(errId);
      if (old) old.remove();
      var hint = document.getElementById(name + '-hint');
      var msg = errors[name];
      if (msg) {
        var p = document.createElement('p');
        p.id = errId;
        p.className = 'field__error';
        p.innerHTML = '<span class="visually-hidden">Error: </span>';
        p.appendChild(document.createTextNode(msg));
        if (isGroup) holder.querySelector('legend').after(p);
        else (hint || holder.querySelector('label')).after(p);
      }
      if (isGroup) {
        describe(holder, msg ? [errId] : []);
      } else {
        holder.classList.toggle('field--error', !!msg);
        if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
        describe(el, [hint ? hint.id : null, msg ? errId : null].filter(Boolean));
      }
    }

    function renderSummary() {
      var names = Object.keys(errors);
      if (summary) { summary.remove(); summary = null; }
      if (!names.length) return;
      summary = document.createElement('div');
      summary.className = 'error-summary';
      summary.tabIndex = -1;
      summary.setAttribute('aria-labelledby', 'error-summary-title');
      var h = document.createElement('h2');
      h.id = 'error-summary-title';
      h.textContent = 'There ' + (names.length === 1 ? 'is 1 problem' : 'are ' + names.length + ' problems') + ' with your submission';
      var ul = document.createElement('ul');
      names.forEach(function (name) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + control(name).id;
        a.textContent = (labelFor(name) ? labelFor(name) + ': ' : '') + errors[name];
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var target = control(name);
          target.focus();
          target.scrollIntoView({ block: 'center' });
        });
        li.appendChild(a);
        ul.appendChild(li);
      });
      summary.appendChild(h);
      summary.appendChild(ul);
      var note = form.querySelector('#form-required-note');
      if (note) note.after(summary); else form.prepend(summary);
    }

    // Accessibility form: Email or Phone becomes required to match the chosen contact method.
    function syncRequired() {
      var method = values().contactMethod;
      if (method === undefined) return;
      [['email', 'email'], ['phone', 'phone']].forEach(function (pair) {
        var el = control(pair[0]);
        if (!el) return;
        var req = method === pair[1];
        el.required = req;
        el.closest('.field').querySelector('.field__req').textContent = req ? '(required)' : '(optional)';
      });
    }

    // Clear a field's error as soon as the user edits it.
    form.addEventListener('input', function (e) {
      var name = e.target.name;
      if (name === 'contactMethod') syncRequired();
      if (name && errors[name]) {
        delete errors[name];
        renderFieldError(name);
        renderSummary();
      }
    });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'contactMethod') {
        syncRequired();
        if (errors.contactMethod) { delete errors.contactMethod; renderFieldError('contactMethod'); renderSummary(); }
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = values();
      var previous = Object.keys(errors);
      errors = validate(v);
      previous.concat(Object.keys(errors)).forEach(renderFieldError);
      renderSummary();
      var notice = form.querySelector('[data-form-unavailable]');
      if (summary) {
        if (notice) notice.hidden = true;
        summary.focus();
        return;
      }
      if (v.website) return; // spam trap filled in: ignore quietly
      // No server yet: say so plainly and move focus to the message (WCAG 3.3.4, 4.1.3).
      if (notice) { notice.hidden = false; notice.focus(); }
    });
    syncRequired();
  }

  /* ---------- 5. News from a Google Sheet ---------- */
  // The sheet is published as CSV (see news_sheet_csv in _config.yml).
  // That link is the current month's tab. Past months are other tabs in the same
  // file, named like "Nov 2026" or "November 2026".
  // Columns: date, title, summary, body, and optionally publish (yes/no).
  // Sheet text is always inserted as plain text, never as HTML, so nothing
  // typed into the sheet can run code on this site.
  function parseCSV(text) {
    var rows = [], row = [], field = '', quoted = false;
    for (var i = 0; i < text.length; i += 1) {
      var c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
        else if (c === '"') quoted = false;
        else field += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i += 1;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += c;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    return rows;
  }
  // Accepts 2027-01-12 or 1/12/2027 (Sheets' US format).
  function parseDate(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12);
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
    if (m) return new Date(+m[3], +m[1] - 1, +m[2], 12);
    var d = new Date(s);
    return isNaN(d) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  }
  function isoDate(d) {
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function slugify(s) {
    return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  }
  // One published tab as a list of rows: { 'column name in lower case': 'text' }.
  var tableCache = {};
  function loadTable(src) {
    if (!tableCache[src]) {
      tableCache[src] = fetch(src, { cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (text) {
          var rows = parseCSV(text);
          var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
          return rows.map(function (row) {
            var o = {};
            head.forEach(function (h, i) { if (h) o[h] = (row[i] || '').trim(); });
            return o;
          });
        });
      // Don't remember failures, so the next attempt downloads again.
      tableCache[src].catch(function () { delete tableCache[src]; });
    }
    return tableCache[src];
  }
  function loadNews(src) {
    return loadTable(src).then(function (rows) {
      return rows.map(function (row) {
        var date = parseDate(row.date || '');
        var title = row.title || '';
        var publish = /^(y|yes|true|x|✓|✔)$/i.test(row.publish || '');
        if (!date || !title || ('publish' in row && !publish)) return null;
        return {
          id: isoDate(date) + '-' + slugify(title),
          date: date, title: title,
          summary: row.summary || '', body: row.body || '',
        };
      }).filter(Boolean).sort(function (a, b) { return b.date - a.date; });
    });
  }

  // Every tab of a published sheet, in sheet order: [{ name, src }], where src is
  // that tab's CSV link. base is the sheet's link without /pub or /pubhtml.
  // Reads tab names and ids from the sheet's published web page. Google doesn't
  // document that page's format; if it changes, past news months and meeting
  // minutes stop loading, but the current month's news keeps working.
  var sheetTabsCache = {};
  function sheetBase(url) {
    return (url || '').split(/[?#]/)[0].replace(/\/pub(html)?\/?$/, '');
  }
  function loadSheetTabs(base) {
    if (!sheetTabsCache[base]) {
      sheetTabsCache[base] = fetch(base + '/pubhtml', { cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (html) {
          var re = /items\.push\(\{name:\s*"((?:[^"\\]|\\.)*)"[^}]*?gid:\s*"(\d+)"/g;
          var tabs = [], m;
          while ((m = re.exec(html))) {
            tabs.push({ name: m[1], src: base + '/pub?gid=' + m[2] + '&single=true&output=csv' });
          }
          if (!tabs.length) throw new Error('No tabs found in the published sheet');
          return tabs;
        });
      sheetTabsCache[base].catch(function () { delete sheetTabsCache[base]; });
    }
    return sheetTabsCache[base];
  }

  // Finds past-month tabs, newest first: [{ key: '2026-11', label: 'November 2026', src }].
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'];
  var monthTabsCache = {};
  function parseMonthName(name) {
    var m = /^\s*([a-z]{3,})\.?[\s,-]*(\d{4})\s*$/i.exec(name);
    if (!m) return null;
    var word = m[1].toLowerCase();
    if (word === 'sept') word = 'sep';
    for (var i = 0; i < 12; i += 1) {
      var full = MONTHS[i].toLowerCase();
      if (word === full || word === full.slice(0, 3)) {
        return { key: m[2] + '-' + String(i + 1).padStart(2, '0'), label: MONTHS[i] + ' ' + m[2] };
      }
    }
    return null;
  }
  function loadMonthTabs(src) {
    if (!monthTabsCache[src]) {
      monthTabsCache[src] = loadSheetTabs(sheetBase(src)).then(function (all) {
        var tabs = [], seen = {};
        all.forEach(function (t) {
          var month = parseMonthName(t.name);
          if (month && !seen[month.key]) {
            seen[month.key] = true;
            month.src = t.src;
            tabs.push(month);
          }
        });
        return tabs.sort(function (a, b) { return a.key < b.key ? 1 : -1; });
      });
    }
    return monthTabsCache[src];
  }

  function textEl(tag, text, className) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }
  function timeEl(d) {
    var t = textEl('time', formatLongDate(d));
    t.setAttribute('datetime', isoDate(d));
    return t;
  }
  // Same markup as other links that leave the site: says so to everyone.
  function externalLink(href, text) {
    var a = textEl('a', text || href);
    a.href = href;
    a.rel = 'noopener';
    a.appendChild(textEl('span', ' (external website)', 'visually-hidden'));
    a.insertAdjacentHTML('beforeend', '<svg class="icon-external" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3zM5 5h6v2H7v10h10v-4h2v6H5V5z" fill="currentColor"></path></svg>');
    return a;
  }
  // One paragraph per line of the body; web addresses become links.
  function paragraph(line) {
    var p = document.createElement('p');
    var re = /https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"]/g;
    var last = 0, m;
    while ((m = re.exec(line))) {
      p.appendChild(document.createTextNode(line.slice(last, m.index)));
      p.appendChild(externalLink(m[0]));
      last = m.index + m[0].length;
    }
    p.appendChild(document.createTextNode(line.slice(last)));
    return p;
  }
  function bodyParagraphs(text) {
    return text.split(/\r?\n/).filter(function (line) { return line.trim(); })
      .map(function (line) { return paragraph(line.trim()); });
  }
  function newsUnavailable(text) {
    return textEl('p', text, 'notice notice--warning');
  }

  // The All news page: a link to the current month, then one per past month.
  function initNewsMonths(box) {
    var src = box.getAttribute('data-news-src');
    var show = function (tabs, problem) {
      var ul = textEl('ul', '', 'link-list');
      [{ key: 'current', label: 'Current month news' }].concat(tabs).forEach(function (t) {
        var li = document.createElement('li');
        var a = textEl('a', t.label);
        a.href = box.getAttribute('data-month-url') + '?month=' + t.key;
        li.appendChild(a);
        ul.appendChild(li);
      });
      box.replaceChildren(ul);
      if (problem) box.appendChild(newsUnavailable(problem));
      box.setAttribute('aria-busy', 'false');
    };
    if (!src) { show([]); return; }
    loadMonthTabs(src).then(function (tabs) { show(tabs); }, function () {
      show([], 'Past months could not be loaded right now. Please try again later or call the Township Hall.');
    });
  }

  // One month's news, chosen by ?month=current or ?month=2026-11.
  function initNewsMonth(box) {
    var src = box.getAttribute('data-news-src');
    var key = new URLSearchParams(window.location.search).get('month') || 'current';
    var setTitle = function (title) {
      document.querySelector('h1').textContent = title;
      document.title = title + ' | Claybanks Township';
    };
    var fail = function (title, message) {
      setTitle(title);
      box.replaceChildren(newsUnavailable(message));
      box.setAttribute('aria-busy', 'false');
    };
    if (key === 'current' || !src) {
      setTitle('Current month news');
      initNewsList(box);
      return;
    }
    loadMonthTabs(src).then(function (tabs) {
      var tab = tabs.filter(function (t) { return t.key === key; })[0];
      if (!tab) { fail('Month not found', "We couldn't find news for that month."); return; }
      setTitle(tab.label + ' news');
      box.setAttribute('data-news-src', tab.src);
      initNewsList(box);
    }, function () {
      fail('News unavailable', 'News could not be loaded right now. Please try again later or call the Township Hall.');
    });
  }

  // Looks in the current month first, then in the past month the article's date
  // belongs to, then in the rest, so links keep working after a month is archived.
  function findArticle(src, id) {
    var pick = function (items) { return items.filter(function (x) { return x.id === id; })[0]; };
    return loadNews(src).then(pick).then(function (hit) {
      if (hit) return hit;
      return loadMonthTabs(src).then(function (tabs) {
        var own = function (t) { return t.key === id.slice(0, 7); };
        var queue = tabs.filter(own).concat(tabs.filter(function (t) { return !own(t); }));
        var next = function () {
          var tab = queue.shift();
          if (!tab) return undefined;
          return loadNews(tab.src).then(pick).then(function (found) { return found || next(); });
        };
        return next();
      });
    });
  }

  function initNewsList(box) {
    var src = box.getAttribute('data-news-src');
    var limit = Number(box.getAttribute('data-limit')) || Infinity;
    var level = box.getAttribute('data-heading-level') || '2';
    var showBody = box.hasAttribute('data-show-body');
    var done = function (child) {
      box.replaceChildren(child);
      box.setAttribute('aria-busy', 'false');
    };
    if (!src) { done(textEl('p', 'There is no news at this time.')); return; }
    loadNews(src).then(function (items) {
      items = items.slice(0, limit);
      if (!items.length) { done(textEl('p', 'There is no news at this time.')); return; }
      var ul = textEl('ul', '', 'news-list');
      items.forEach(function (n) {
        var li = textEl('li', '', 'news-item');
        var article = document.createElement('article');
        var h = textEl('h' + level, '', 'news-item__title');
        var a = textEl('a', n.title);
        a.href = box.getAttribute('data-article-url') + '?id=' + encodeURIComponent(n.id);
        h.appendChild(a);
        var date = textEl('p', '', 'news-item__date');
        date.appendChild(timeEl(n.date));
        article.appendChild(h);
        article.appendChild(date);
        if (showBody && n.body) bodyParagraphs(n.body).forEach(function (p) { article.appendChild(p); });
        else if (n.summary) article.appendChild(textEl('p', n.summary));
        li.appendChild(article);
        ul.appendChild(li);
      });
      done(ul);
    }).catch(function () {
      done(newsUnavailable('News could not be loaded right now. Please try again later or call the Township Hall.'));
    });
  }

  function initNewsArticle(box) {
    var src = box.getAttribute('data-news-src');
    var id = new URLSearchParams(window.location.search).get('id') || '';
    var status = box.querySelector('[data-news-status]');
    var h1 = document.querySelector('h1');
    var show = function (title, content) {
      h1.textContent = title;
      document.title = title + ' | Claybanks Township';
      status.replaceWith(content);
      box.setAttribute('aria-busy', 'false');
    };
    var notFound = function () {
      show('Article not found', textEl('p', "We couldn't find that article. It may have been removed."));
    };
    if (!src || !id) { notFound(); return; }
    findArticle(src, id).then(function (n) {
      if (!n) { notFound(); return; }
      var article = document.createElement('article');
      var posted = textEl('p', 'Posted ', 'news-item__date');
      posted.appendChild(timeEl(n.date));
      article.appendChild(posted);
      bodyParagraphs(n.body || n.summary).forEach(function (p) { article.appendChild(p); });
      show(n.title, article);
    }).catch(function () {
      show('News unavailable', textEl('p', 'The article could not be loaded. Please try again later.'));
    });
  }

  /* ---------- 6. Meeting minutes and upcoming meetings ---------- */
  // A second published sheet (minutes_sheet in _config.yml) with:
  //  - one tab per year, named like "2026": Meeting date, Type, Title, Link,
  //    File type, Status. The website groups rows into months by Meeting date.
  //  - a tab named "Upcoming meetings": Date, Time, Type, Location, Notes.
  // As with news, sheet text is inserted as plain text, and only https links
  // are used, so nothing typed into the sheet can run code on this site.
  var MEETINGS_UNAVAILABLE = 'Meeting minutes could not be loaded right now. Please try again later or call the Township Hall.';

  function safeLink(href) {
    return /^https:\/\//i.test(href) ? href : '';
  }
  // "7:00 PM", "7 pm", "19:00" or "19:00:00" -> "7:00 p.m."; anything else as typed.
  function formatTime(s) {
    var m = /^(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*([ap])\.?\s*m\.?$/i.exec(s);
    var h, min, pm;
    if (m) { h = +m[1] % 12; min = m[2] || '00'; pm = m[3].toLowerCase() === 'p'; }
    else {
      m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(s);
      if (!m) return s;
      h = +m[1] % 12; min = m[2]; pm = +m[1] >= 12;
    }
    return (h || 12) + ':' + min + (pm ? ' p.m.' : ' a.m.');
  }
  // "Regular" -> "Regular meeting"; "Public hearing" stays as it is.
  function meetingLabel(type) {
    if (!type) return 'Board meeting';
    return /meeting|hearing|workshop|session/i.test(type) ? type : type + ' meeting';
  }

  function yearTabs(base) {
    return loadSheetTabs(base).then(function (all) {
      var seen = {};
      return all.map(function (t) {
        var m = /(?:^|\D)((?:19|20)\d{2})(?:\D|$)/.exec(t.name);
        if (!m || seen[m[1]]) return null;
        seen[m[1]] = true;
        return { year: m[1], src: t.src };
      }).filter(Boolean).sort(function (a, b) { return b.year - a.year; });
    });
  }

  // Meetings from today on, soonest first.
  function loadUpcomingMeetings(base) {
    return loadSheetTabs(base).then(function (all) {
      var tab = all.filter(function (t) { return /upcoming/i.test(t.name); })[0];
      if (!tab) return [];
      return loadTable(tab.src).then(function (rows) {
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        return rows.map(function (r) {
          var date = parseDate(r.date || '');
          if (!date || date < today) return null;
          return { date: date, time: formatTime(r.time || ''), type: r.type || '', location: r.location || '', notes: r.notes || '' };
        }).filter(Boolean).sort(function (a, b) { return a.date - b.date; });
      });
    });
  }

  // Home page card: the next meeting from the sheet, or "No upcoming meetings yet."
  function initNextMeetingBox(box) {
    var base = sheetBase(box.getAttribute('data-meetings-src'));
    var done = function () { box.setAttribute('aria-busy', 'false'); };
    loadUpcomingMeetings(base).then(function (list) {
      var m = list[0];
      if (!m) {
        box.replaceChildren(textEl('p', 'No upcoming meetings yet.', 'big-date'));
        done();
        return;
      }
      var when = textEl('p', '', 'big-date');
      when.appendChild(timeEl(m.date));
      if (m.time) {
        when.appendChild(document.createElement('br'));
        when.appendChild(document.createTextNode(m.time));
      }
      var where = m.location || box.getAttribute('data-default-location');
      var about = textEl('p', meetingLabel(m.type) + ' at ' + where + '. Meetings are open to the public.');
      box.replaceChildren(when, about);
      if (m.notes) box.appendChild(textEl('p', m.notes));
      done();
    }).catch(function () {
      // Sheet unavailable: fall back to the regular schedule.
      box.querySelectorAll('[data-next-meeting]').forEach(fillNextMeeting);
      done();
    });
  }

  // Government page table: every upcoming meeting from the sheet.
  function initUpcomingTable(tbody) {
    var box = tbody.closest('[data-meetings-src]');
    var base = sheetBase(box.getAttribute('data-meetings-src'));
    var hall = box.getAttribute('data-default-location');
    loadUpcomingMeetings(base).then(function (list) {
      if (!list.length) {
        var td = textEl('td', 'No upcoming meetings yet.');
        td.colSpan = 3;
        var tr = document.createElement('tr');
        tr.appendChild(td);
        tbody.replaceChildren(tr);
        return;
      }
      tbody.replaceChildren.apply(tbody, list.map(function (m) {
        var tr = document.createElement('tr');
        var date = document.createElement('td');
        date.appendChild(timeEl(m.date));
        var about = meetingLabel(m.type);
        if (m.notes) about += ': ' + m.notes;
        if (m.location && m.location !== hall) about += ' (at ' + m.location + ')';
        tr.appendChild(date);
        tr.appendChild(textEl('td', m.time || 'To be announced'));
        tr.appendChild(textEl('td', about));
        return tr;
      }));
    }).catch(function () { fillUpcomingMeetings(tbody); });
  }

  // One year's minutes, grouped by month, newest first.
  function renderMinutesYear(body, year, rows) {
    var meetings = rows.map(function (r) {
      var date = parseDate(r['meeting date'] || r.date || '');
      var href = safeLink(r.link || '');
      if (!date || !href) return null;
      return { date: date, href: href, title: r.title || meetingLabel(r.type), fileType: r['file type'] || '', status: r.status || '' };
    }).filter(Boolean).sort(function (a, b) { return b.date - a.date; });

    if (!meetings.length) {
      body.replaceChildren(textEl('p', 'No minutes have been posted for ' + year + ' yet.'));
      return;
    }
    var months = [];
    meetings.forEach(function (m) {
      var key = m.date.getFullYear() + '-' + m.date.getMonth();
      var last = months[months.length - 1];
      if (!last || last.key !== key) {
        last = { key: key, date: m.date, items: [] };
        months.push(last);
      }
      last.items.push(m);
    });
    body.replaceChildren.apply(body, months.map(function (month) {
      var details = textEl('details', '', 'disclosure disclosure--month');
      var label = MONTHS[month.date.getMonth()];
      if (String(month.date.getFullYear()) !== year) label += ' ' + month.date.getFullYear();
      var summary = textEl('summary', label);
      var n = month.items.length;
      summary.appendChild(textEl('span', n + (n === 1 ? ' meeting' : ' meetings'), 'disclosure__count'));
      var ul = textEl('ul', '', 'minutes-list');
      month.items.forEach(function (m) {
        var li = textEl('li', '', 'minutes-list__item');
        var t = textEl('time', m.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), 'minutes-list__date');
        t.setAttribute('datetime', isoDate(m.date));
        li.appendChild(t);
        li.appendChild(externalLink(m.href, m.title));
        var extra = [m.fileType, m.status.toLowerCase()].filter(Boolean).join(', ');
        if (extra) li.appendChild(textEl('span', ' (' + extra + ')', 'minutes-list__meta'));
        ul.appendChild(li);
      });
      details.appendChild(summary);
      details.appendChild(ul);
      return details;
    }));
  }

  // The minutes page: one collapsible section per year tab. A year's tab is
  // only downloaded when its section is opened. Opens the newest year, or the
  // year in the address (e.g. /government/minutes/#2025).
  function initMinutes(box) {
    var base = sheetBase(box.getAttribute('data-meetings-src'));
    var done = function (children) {
      box.replaceChildren.apply(box, children);
      box.setAttribute('aria-busy', 'false');
    };
    if (!base) { done([textEl('p', 'No meeting minutes have been posted yet.')]); return; }
    yearTabs(base).then(function (years) {
      if (!years.length) { done([textEl('p', 'No meeting minutes have been posted yet.')]); return; }
      var sections = years.map(function (y) {
        var details = textEl('details', '', 'disclosure disclosure--year');
        details.id = y.year;
        var body = textEl('div', '', 'disclosure__body');
        body.appendChild(textEl('p', 'Loading ' + y.year + ' minutes…'));
        details.appendChild(textEl('summary', y.year));
        details.appendChild(body);
        var loaded = false;
        details.addEventListener('toggle', function () {
          if (!details.open || loaded) return;
          loaded = true;
          loadTable(y.src).then(function (rows) { renderMinutesYear(body, y.year, rows); }, function () {
            loaded = false; // let the visitor try again by reopening
            body.replaceChildren(newsUnavailable(MEETINGS_UNAVAILABLE));
          });
        });
        return details;
      });
      done(sections);
      var openFromAddress = function () {
        var target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
        if (target && sections.indexOf(target) >= 0) {
          target.open = true;
          target.scrollIntoView();
          return true;
        }
        return false;
      };
      if (!openFromAddress()) sections[0].open = true;
      window.addEventListener('hashchange', openFromAddress);
    }).catch(function () {
      done([newsUnavailable(MEETINGS_UNAVAILABLE)]);
    });
  }

  function init() {
    initMenu();
    initMeetingDates();
    document.querySelectorAll('[data-slideshow]').forEach(initSlideshow);
    document.querySelectorAll('form[data-accessible-form]').forEach(initForm);
    document.querySelectorAll('[data-news-list]').forEach(initNewsList);
    document.querySelectorAll('[data-news-months]').forEach(initNewsMonths);
    document.querySelectorAll('[data-news-month]').forEach(initNewsMonth);
    document.querySelectorAll('[data-news-article]').forEach(initNewsArticle);
    document.querySelectorAll('[data-next-meeting-box][data-meetings-src]:not([data-meetings-src=""])').forEach(initNextMeetingBox);
    document.querySelectorAll('[data-meetings-src]:not([data-meetings-src=""]) [data-upcoming-meetings]').forEach(initUpcomingTable);
    document.querySelectorAll('[data-minutes]').forEach(initMinutes);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

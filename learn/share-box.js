/* Share buttons + optional "Copy citation" for any page or card (built 2026-12-17).
   Usage:  <div data-df-share data-title="..." data-text="..." data-path="/scoreboard.html" data-anchor="mind-coreweave-credit"
                data-cite="Plain-English finding, as-of date, source link"></div>
   - Plain links and one clipboard call. No third-party scripts, no cookies, nothing loaded from the platforms.
   - Every outgoing link carries ?src=<button>, so a share that brings a reader (and a signup) can be counted.
   - First-touch source: if a visitor arrives with ?src=..., it is remembered (localStorage df_src) and sent with the signup. */
(function () {
  var SITE = 'https://officialdragonflysystems.com';
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  // first-touch source, shared with signup-box.js and capture.js (they read the same key)
  try {
    var m = /[?&](?:src|utm_source)=([A-Za-z0-9_.-]{1,40})/.exec(location.search);
    if (m && !store('df_src')) store('df_src', m[1].toLowerCase());
  } catch (e) {}

  function withSrc(base, src, anchor) {
    return SITE + base + (base.indexOf('?') === -1 ? '?' : '&') + 'src=' + encodeURIComponent(src) + (anchor ? '#' + anchor : '');
  }
  var css = 'display:inline-block;padding:7px 12px;margin:4px 6px 0 0;border:1px solid #b8c7bb;border-radius:6px;background:#fff;color:#2d6a4f;font:700 13px/1.2 system-ui,Arial,sans-serif;text-decoration:none;cursor:pointer';

  function build(slot) {
    var base = slot.getAttribute('data-path') || location.pathname;
    var anchor = slot.getAttribute('data-anchor') || '';
    var title = slot.getAttribute('data-title') || document.title;
    var text = slot.getAttribute('data-text') || title;
    var cite = slot.getAttribute('data-cite') || '';
    var wrap = document.createElement('div');
    wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', 'Share this');
    var label = document.createElement('div');
    label.style.cssText = 'font:700 12px system-ui,Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#6b7280;margin-bottom:2px';
    label.textContent = cite ? 'Share or cite this finding' : 'Share this piece';
    wrap.appendChild(label);
    var live = document.createElement('span');
    live.setAttribute('aria-live', 'polite'); live.style.cssText = 'font:13px system-ui,Arial,sans-serif;color:#166534;margin-left:4px';

    function copy(str, msg) {
      function ok() { live.textContent = msg; setTimeout(function () { live.textContent = ''; }, 3500); }
      function fallback() {
        var t = document.createElement('textarea'); t.value = str; t.style.cssText = 'position:fixed;left:-9999px';
        document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { live.textContent = 'Could not copy'; } document.body.removeChild(t);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(str).then(ok, fallback); else fallback();
    }
    function btn(label_, onclick) {
      var b = document.createElement('button'); b.type = 'button'; b.style.cssText = css; b.textContent = label_; b.onclick = onclick; wrap.appendChild(b); return b;
    }
    function link(label_, href, aria) {
      var a = document.createElement('a'); a.style.cssText = css; a.textContent = label_; a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', aria || label_); wrap.appendChild(a);
    }
    if (navigator.share) btn('Share...', function () {
      navigator.share({ title: title, text: text, url: withSrc(base, 'share', anchor) }).catch(function () {});
    });
    if (cite) btn('Copy citation', function () { copy(cite + '\n' + withSrc(base, 'cite', anchor), 'Citation copied'); });
    btn('Copy link', function () { copy(withSrc(base, 'copy', anchor), 'Link copied'); });
    link('LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(withSrc(base, 'linkedin', anchor)), 'Share on LinkedIn (opens a new tab)');
    link('X', 'https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(withSrc(base, 'x', anchor)), 'Share on X (opens a new tab)');
    link('Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(withSrc(base, 'facebook', anchor)), 'Share on Facebook (opens a new tab)');
    link('Email', 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text + '\n\n' + withSrc(base, 'email', anchor)), 'Share by email');
    wrap.appendChild(live);
    slot.appendChild(wrap);
  }
  // Learn articles: add a slot automatically (not the index page) so every piece is shareable.
  try {
    var path = location.pathname;
    if (/^\/learn\/[^\/]+\.html$/.test(path) && !/\/index\.html$/.test(path) && !document.querySelector('[data-df-share]')) {
      function mk(style) { var d = document.createElement('div'); d.setAttribute('data-df-share', ''); d.setAttribute('data-path', path); d.style.cssText = style; return d; }
      var h1 = document.querySelector('h1');
      if (h1) {
        var after = h1, nx = h1.nextElementSibling;
        if (nx && /byline|meta|dek|sub/.test(nx.className || '')) after = nx;
        after.parentNode.insertBefore(mk('margin:10px 0 14px'), after.nextSibling);
      }
      var foot = document.querySelector('footer');
      var prev = foot && foot.previousElementSibling;
      if (prev && prev.tagName === 'DIV') prev.appendChild(mk('margin:22px 0 8px'));
      else if (foot) foot.parentNode.insertBefore(mk('max-width:760px;margin:24px auto;padding:0 18px'), foot);
      else document.body.appendChild(mk('margin:22px 0'));
    }
  } catch (e) {}
  var slots = document.querySelectorAll('[data-df-share]');
  for (var i = 0; i < slots.length; i++) build(slots[i]);
})();

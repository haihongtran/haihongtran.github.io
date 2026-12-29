(function () {
  'use strict';

  var root = document.documentElement;
  var themeMeta = document.getElementById('theme-color-meta');
  var themeButtons = document.querySelectorAll('.theme-toggle');
  var announcer = document.getElementById('status-announcer');

  /* ------------------------------------------------------------------------
     Theme Toggle (persisted + system preference aware)
     ------------------------------------------------------------------------ */
  function syncThemeUI(theme) {
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#0E1520' : '#F7F9FB');
    }
    var isDark = theme === 'dark';
    themeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      var label = btn.querySelector('.theme-label');
      if (label) {
        label.textContent = isDark ? 'Light theme' : 'Dark theme';
      }
    });
  }

  syncThemeUI(root.getAttribute('data-theme') || 'light');

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
      syncThemeUI(next);
    });
  });

  /* ------------------------------------------------------------------------
     Experience Domain Filter + Career Arc Synchronization (URL-backed)
     ------------------------------------------------------------------------ */
  var filterButtons = document.querySelectorAll('.filter-chip');
  var arcSegments = document.querySelectorAll('.arc-segment');
  var arcTrack = document.querySelector('.career-arc-track');
  var orgGroups = document.querySelectorAll('.org-group');
  var validFilters = ['all', 'agents', 'medical', 'research', 'systems'];

  function applyFilter(filter, updateUrl) {
    var activeFilter = validFilters.indexOf(filter) !== -1 ? filter : 'all';

    orgGroups.forEach(function (group) {
      var domain = group.getAttribute('data-domain');
      group.hidden = activeFilter !== 'all' && domain !== activeFilter;
    });

    filterButtons.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-filter') === activeFilter;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    if (arcTrack) {
      arcTrack.classList.toggle('has-selection', activeFilter !== 'all');
    }
    arcSegments.forEach(function (seg) {
      var isMatch = seg.getAttribute('data-era') === activeFilter;
      seg.classList.toggle('is-selected', isMatch);
      seg.setAttribute('aria-pressed', String(isMatch));
    });

    if (updateUrl && window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      if (activeFilter === 'all') {
        url.searchParams.delete('focus');
      } else {
        url.searchParams.set('focus', activeFilter);
      }
      window.history.replaceState(null, '', url.toString());
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-filter'), true);
    });
  });

  arcSegments.forEach(function (seg) {
    seg.addEventListener('click', function () {
      var era = seg.getAttribute('data-era');
      var alreadySelected = seg.classList.contains('is-selected');
      var nextFilter = alreadySelected ? 'all' : era;
      applyFilter(nextFilter, true);

      var expSection = document.getElementById('experience');
      if (expSection && nextFilter !== 'all') {
        expSection.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    });
  });

  // Restore initial filter from URL query parameter (?focus=...)
  try {
    var initialFocus = new URLSearchParams(window.location.search).get('focus');
    if (initialFocus) {
      applyFilter(initialFocus, false);
    }
  } catch (e) {}

  /* ------------------------------------------------------------------------
     Copy Email Control
     ------------------------------------------------------------------------ */
  var copyBtn = document.getElementById('copy-email-btn');
  var copyResetTimer = null;

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy');
      if (!text || !navigator.clipboard) return;

      navigator.clipboard.writeText(text).then(function () {
        var label = copyBtn.querySelector('.copy-label');
        copyBtn.classList.add('is-copied');
        if (label) label.textContent = 'Copied';
        if (announcer) announcer.textContent = 'Email address copied to clipboard.';

        window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          if (label) label.textContent = 'Copy';
        }, 2000);
      }).catch(function () {
        if (announcer) announcer.textContent = 'Could not copy email address.';
      });
    });
  }

  /* ------------------------------------------------------------------------
     Scroll-Spy for Desktop Sidebar Navigation
     ------------------------------------------------------------------------ */
  var navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[id]'));

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.getAttribute('id');
            navLinks.forEach(function (link) {
              var active = link.getAttribute('href') === '#' + id;
              link.classList.toggle('is-active', active);
              if (active) {
                link.setAttribute('aria-current', 'location');
              } else {
                link.removeAttribute('aria-current');
              }
            });
          }
        });
      },
      {
        rootMargin: '-18% 0px -68% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }
})();

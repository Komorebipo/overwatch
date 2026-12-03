/* =========================================================
   守望先锋英雄档案 · 交互层
   Hash 路由 + 独立视图切换
   ========================================================= */
(function () {
  'use strict';

  var D = window.OW;
  var API = window.OWApi;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 合并全英雄 / 全地图扩展数据 ---------- */
  if (window.OW_FULL) {
    var usedHero = {};
    D.heroes.forEach(function (h) { usedHero[h.id] = true; });
    (window.OW_FULL.heroes || []).forEach(function (h) {
      if (!usedHero[h.id]) {
        D.heroes.push(h);
        usedHero[h.id] = true;
      }
      if (h.art && !D.art.heroes[h.id]) D.art.heroes[h.id] = h.art;
    });

    var usedMap = {};
    D.maps.forEach(function (m) { usedMap[m.en] = true; });
    (window.OW_FULL.maps || []).forEach(function (m) {
      if (!usedMap[m.en]) {
        D.maps.push(m);
        usedMap[m.en] = true;
      }
      if (m.art && !D.art.maps[m.id]) D.art.maps[m.id] = m.art;
    });
  }

  var ROLE_ORDER = { tank: 0, damage: 1, support: 2 };
  function sortHeroList() {
    D.heroes.sort(function (a, b) {
      return (ROLE_ORDER[a.role] - ROLE_ORDER[b.role]) || String(a.name).localeCompare(String(b.name), 'zh');
    });
  }
  var TYPE_ORDER = { escort: 0, hybrid: 1, control: 2, push: 3, flashpoint: 4, clash: 5, assault: 6 };
  function sortMapList() {
    D.maps.sort(function (a, b) {
      return (TYPE_ORDER[a.type] - TYPE_ORDER[b.type]) || String(a.name).localeCompare(String(b.name), 'zh');
    });
  }
  sortHeroList();
  sortMapList();

  /* 使用本地图片，保证部署后稳定加载 */
  D.heroes.forEach(function (h) {
    D.art.heroes[h.id] = './assets/heroes/' + h.id + '.jpg';
  });
  D.maps.forEach(function (m) {
    if (m.id === 'grimsvotn' || m.id === 'neon-junction') {
      D.art.maps[m.id] = '';
    } else {
      D.art.maps[m.id] = './assets/maps/' + m.id + '.jpg';
    }
  });
  D.art.home = './assets/home.jpg';
  D.art.lore = './assets/lore.jpg';

  var STAT_COUNT = {
    heroes: D.heroes.length,
    maps: D.maps.length,
    modes: D.modes.length,
    eras: D.timeline.length
  };
  $$('[data-stat]').forEach(function (el) {
    var k = el.getAttribute('data-stat');
    if (STAT_COUNT[k] != null) el.setAttribute('data-count', STAT_COUNT[k]);
  });

  var FAV_KEY = 'ow_archive_favs';
  var favs = new Set();
  try {
    var saved = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    if (Array.isArray(saved)) saved.forEach(function (id) { favs.add(id); });
  } catch (e) { /* 忽略存储异常 */ }

  var state = { role: 'all', q: '', mapType: 'all' };
  var currentView = 'home';
  var currentHeroId = null;
  var authUser = API ? API.getUser() : null;

  var views = $$('.view');
  var navLinks = $$('.nav-links a');
  var modal = $('#modal');
  var modalBody = $('#modalBody');
  var menu = $('#menu');
  var menuBtn = $('#menuBtn');
  var menuClose = $('#menuClose');
  var nav = $('#nav');
  var scrollBar = $('#scrollBar');
  var toTop = $('#toTop');
  var homeImg = $('#homeImg');
  var loreImg = $('#loreImg');
  var lastFocus = null;

  /* ---------------- 官方影像 ---------------- */
  if (homeImg) homeImg.src = D.art.home;
  if (loreImg) loreImg.src = D.art.lore;

  /* =========================================================
     弹窗（CG / 资讯）
     ========================================================= */
  function openModal(html) {
    lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    modalBody.scrollTop = 0;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    var btn = $('.modal-close', modal);
    if (btn) btn.focus({ preventScroll: true });
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!menu.classList.contains('open')) document.body.classList.remove('lock');
    window.setTimeout(function () {
      if (!modal.classList.contains('open')) modalBody.innerHTML = '';
    }, 420);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  $$('[data-close]', modal).forEach(function (el) {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (modal.classList.contains('open')) closeModal();
      if (menu.classList.contains('open')) closeMenu();
    }
  });

  /* =========================================================
     导航 / 菜单
     ========================================================= */
  function openMenu() {
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('lock');
  }
  function closeMenu() {
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (!modal.classList.contains('open')) document.body.classList.remove('lock');
  }
  if (menuBtn) menuBtn.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  $$('.menu-links a').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });

  /* =========================================================
     账号：登录 / 注册 / 用户面板
     ========================================================= */
  var authBtn = $('#authBtn');
  var menuAuthBtn = $('#menuAuthBtn');

  function renderAuthState() {
    authUser = API ? API.getUser() : null;
    if (authBtn) {
      authBtn.textContent = authUser
        ? (authUser.username + (authUser.role === 'admin' ? ' · ADMIN' : ''))
        : '登录 / SIGN IN';
      authBtn.classList.toggle('is-on', !!authUser);
    }
  }

  function authModalHTML(mode) {
    var isReg = mode === 'register';
    return '<div class="auth">' +
      '<p class="eyebrow"><span class="idx">ACCOUNT</span> <span class="sep">/</span> 账号系统</p>' +
      '<h3 class="auth-title">' + (isReg ? '创建档案账号' : '登录档案') + '</h3>' +
      '<div class="auth-tabs">' +
        '<button type="button" class="' + (!isReg ? 'active' : '') + '" data-auth-mode="login">登录</button>' +
        '<button type="button" class="' + (isReg ? 'active' : '') + '" data-auth-mode="register">注册</button>' +
      '</div>' +
      '<form class="auth-form" data-auth-form data-mode="' + (isReg ? 'register' : 'login') + '">' +
        '<label>用户名<input name="username" autocomplete="username" required minlength="3" maxlength="20" placeholder="3-20 位字符" /></label>' +
        '<label>密码<input name="password" type="password" autocomplete="' + (isReg ? 'new-password' : 'current-password') + '" required minlength="6" maxlength="64" placeholder="至少 6 位" /></label>' +
        '<p class="auth-err" data-auth-err></p>' +
        '<button class="btn-primary" type="submit">' + (isReg ? '注册并登录' : '登录') + '</button>' +
      '</form>' +
      '<p class="auth-note">课程设计演示账号：admin / admin123（管理员）</p>' +
    '</div>';
  }

  function openAuthModal(mode) {
    if (!API) {
      window.alert('后端服务未启动，登录功能不可用。请先运行 npm start。');
      return;
    }
    openModal(authModalHTML(mode || 'login'));
  }

  function openUserModal() {
    if (!authUser) { openAuthModal('login'); return; }
    var isAdmin = authUser.role === 'admin';
    openModal('<div class="auth">' +
      '<p class="eyebrow"><span class="idx">ACCOUNT</span> <span class="sep">/</span> 已登录</p>' +
      '<h3 class="auth-title">' + escapeHTML(authUser.username) + '</h3>' +
      '<p class="auth-role">' + (isAdmin ? '管理员 / ADMIN' : '普通用户 / USER') + '</p>' +
      '<div class="auth-actions">' +
        (isAdmin ? '<a class="btn-primary" href="./admin.html">进入后台管理</a>' : '') +
        '<button type="button" class="btn-ghost" data-auth-logout>退出登录</button>' +
      '</div>' +
      '<p class="auth-note">收藏与评论已与数据库同步。</p>' +
    '</div>');
  }

  function handleAuthEntry() {
    closeMenu();
    if (!API) { openAuthModal('login'); return; }
    if (authUser) openUserModal(); else openAuthModal('login');
  }

  if (authBtn) authBtn.addEventListener('click', handleAuthEntry);
  if (menuAuthBtn) menuAuthBtn.addEventListener('click', function (e) {
    e.preventDefault();
    handleAuthEntry();
  });

  modalBody.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-auth-mode]');
    if (tab) { openAuthModal(tab.getAttribute('data-auth-mode')); return; }
    if (e.target.closest('[data-auth-logout]')) {
      if (API) API.logout();
      authUser = null;
      closeModal();
      renderAuthState();
      if (API) API.toast('已退出登录');
    }
  });

  modalBody.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-auth-form]');
    if (!form) return;
    e.preventDefault();
    var mode = form.getAttribute('data-mode');
    var username = (form.querySelector('[name="username"]').value || '').trim();
    var password = form.querySelector('[name="password"]').value || '';
    var errEl = form.querySelector('[data-auth-err]');
    var btn = form.querySelector('button[type="submit"]');
    if (errEl) errEl.textContent = '';
    if (btn) btn.disabled = true;

    var action = mode === 'register' ? API.register(username, password) : API.login(username, password);
    action.then(function (user) {
      authUser = user;
      closeModal();
      renderAuthState();
      API.toast(mode === 'register' ? '注册成功，已登录' : '欢迎回来，' + user.username);
      syncFavoritesFromServer();
      if (currentView === 'hero') route();
    }).catch(function (err) {
      if (errEl) errEl.textContent = err.message;
    }).then(function () {
      if (btn) btn.disabled = false;
    });
  });

  /* =========================================================
     英雄
     ========================================================= */
  var heroGrid = $('#heroGrid');
  var heroEmpty = $('#heroEmpty');
  var roleFilters = $('#roleFilters');
  var heroSearch = $('#heroSearch');

  function roleLabel(key) {
    var r = D.roles.filter(function (x) { return x.key === key; })[0];
    return r ? r.name : key;
  }
  function roleEn(key) {
    var r = D.roles.filter(function (x) { return x.key === key; })[0];
    return r ? r.en : key.toUpperCase();
  }
  function roleCount(key) {
    if (key === 'all') return D.heroes.length;
    if (key === 'fav') return favs.size;
    return D.heroes.filter(function (h) { return h.role === key; }).length;
  }

  function renderRoleFilters() {
    var items = D.roles.concat([{ key: 'fav', name: '收藏', en: 'FAV' }]);
    roleFilters.innerHTML = items.map(function (r) {
      return '<button class="filter' + (state.role === r.key ? ' active' : '') + '" data-role="' + r.key + '">' +
        r.name + '<span class="cnt">' + roleCount(r.key) + '</span></button>';
    }).join('');
  }

  function filteredHeroes() {
    var q = state.q.trim().toLowerCase();
    return D.heroes.filter(function (h) {
      if (state.role === 'fav' && !favs.has(h.id)) return false;
      if (state.role !== 'all' && state.role !== 'fav' && h.role !== state.role) return false;
      if (q) {
        var hay = (h.name + ' ' + h.en + ' ' + h.id + ' ' + h.origin + ' ' + roleLabel(h.role)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function heartSVG() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.6-7-9.4A4.1 4.1 0 0 1 12 7.7a4.1 4.1 0 0 1 7 2.9C19 15.4 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  }

  function renderHeroes() {
    var list = filteredHeroes();
    heroEmpty.hidden = list.length !== 0;
    heroGrid.innerHTML = list.map(function (h, i) {
      var idx = D.heroes.indexOf(h) + 1;
      var on = favs.has(h.id);
      return '<div class="hero-card" role="link" tabindex="0" data-hero="' + h.id + '" ' +
        'aria-label="查看 ' + h.name + ' 档案" style="animation: rise .6s var(--ease) both; animation-delay:' + Math.min(i * 28, 380) + 'ms">' +
        '<img src="' + (D.art.heroes[h.id] || '') + '" alt="' + h.name + ' 官方影像" loading="lazy" />' +
        '<span class="hc-index">' + String(idx).padStart(2, '0') + '</span>' +
        '<button class="fav-btn' + (on ? ' on' : '') + '" data-fav="' + h.id + '" aria-label="' + (on ? '取消收藏' : '收藏') + ' ' + h.name + '" aria-pressed="' + on + '">' + heartSVG() + '</button>' +
        '<div class="hc-body">' +
          '<span class="hc-role">' + roleEn(h.role) + ' · ' + roleLabel(h.role) + '</span>' +
          '<h3 class="hc-name">' + h.name + '</h3>' +
          '<p class="hc-en">' + h.en + '</p>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  roleFilters.addEventListener('click', function (e) {
    var btn = e.target.closest('.filter');
    if (!btn) return;
    state.role = btn.getAttribute('data-role');
    renderRoleFilters();
    renderHeroes();
  });

  heroSearch.addEventListener('input', function () {
    state.q = heroSearch.value;
    renderHeroes();
  });

  function goHero(id) {
    location.hash = '#/heroes/' + id;
  }

  heroGrid.addEventListener('click', function (e) {
    var fav = e.target.closest('[data-fav]');
    if (fav) {
      e.stopPropagation();
      toggleFav(fav.getAttribute('data-fav'));
      return;
    }
    var card = e.target.closest('[data-hero]');
    if (card) goHero(card.getAttribute('data-hero'));
  });

  heroGrid.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target.closest('[data-hero]');
    if (card) {
      e.preventDefault();
      goHero(card.getAttribute('data-hero'));
    }
  });

  function toggleFav(id) {
    var wasOn = favs.has(id);
    if (wasOn) favs.delete(id); else favs.add(id);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(favs))); } catch (e) {}
    renderRoleFilters();
    renderHeroes();

    /* 已登录时同步到数据库 */
    if (API && API.isLoggedIn()) {
      var p = wasOn ? API.removeFavorite(id) : API.addFavorite(id);
      p.catch(function (err) {
        API.toast('收藏同步失败：' + err.message, 'error');
      });
    }
  }

  function syncFavoritesFromServer() {
    if (!API || !API.isLoggedIn()) return;
    API.getFavorites().then(function (ids) {
      ids.forEach(function (id) { favs.add(id); });
      try { localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(favs))); } catch (e) {}
      renderRoleFilters();
      renderHeroes();
    }).catch(function () { /* 静默失败，保留本地收藏 */ });
  }

  function difficultyDots(n) {
    var out = '<span class="dots">';
    for (var i = 1; i <= 3; i++) out += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return out + '</span>';
  }

  /* =========================================================
     英雄详情页
     ========================================================= */
  var heroDetail = $('#heroDetail');

  function renderHeroDetail(id) {
    var h = D.heroes.filter(function (x) { return x.id === id; })[0];
    if (!h) return false;

    var image = D.art.heroes[h.id] || '';
    var p = h.palette || ['#3d6fb8', '#f99e1a'];

    var skillsHTML = h.skills.map(function (s, i) {
      var isUlt = i === h.skills.length - 1;
      return '<div class="skill' + (isUlt ? ' skill--ult' : '') + '">' +
        '<div class="skill-icon">' + (isUlt ? 'ULT' : String(i + 1).padStart(2, '0')) + '</div>' +
        '<div>' +
          '<h4>' + s.name + '</h4>' +
          '<p class="skill-en">' + (isUlt ? 'ULTIMATE · ' : '') + s.en + '</p>' +
          '<p>' + s.desc + '</p>' +
        '</div>' +
      '</div>';
    }).join('');

    var skins = [
      { name: '经典 / CLASSIC', bg: 'linear-gradient(135deg,' + p[0] + ',' + p[1] + ')' },
      { name: '深空 / DEEP SPACE', bg: 'linear-gradient(135deg,#0a1220,' + p[0] + ')' },
      { name: '余烬 / EMBER', bg: 'linear-gradient(135deg,' + p[1] + ',#f99e1a)' }
    ].map(function (s, i) {
      return '<div class="skin"><i style="background:' + s.bg + '"></i>' +
        '<em>SKIN ' + String(i + 1).padStart(2, '0') + '</em><span>' + s.name + '</span></div>';
    }).join('');

    heroDetail.innerHTML =
      '<div class="detail-banner">' +
        '<img src="' + image + '" alt="' + h.name + ' 官方影像" data-lightbox="1" />' +
        '<div class="detail-head">' +
          '<div>' +
            '<p class="detail-role">' + roleEn(h.role) + ' / ' + roleLabel(h.role) + '</p>' +
            '<h2 class="detail-name">' + h.name + '</h2>' +
            '<p class="detail-en">' + h.en + '</p>' +
          '</div>' +
          '<p class="detail-quote">' + h.tagline + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="detail-facts">' +
        '<div class="fact"><span>出身 / ORIGIN</span><b>' + h.origin + '</b></div>' +
        '<div class="fact"><span>职责 / ROLE</span><b>' + roleLabel(h.role) + '</b></div>' +
        '<div class="fact"><span>上手难度 / DIFFICULTY</span><b>' + ['入门', '进阶', '精通'][h.difficulty - 1] + difficultyDots(h.difficulty) + '</b></div>' +
      '</div>' +
      '<div class="tabs" role="tablist">' +
        '<button class="tab active" data-tab="story" role="tab">背景 / STORY</button>' +
        '<button class="tab" data-tab="skills" role="tab">技能 / KIT</button>' +
        '<button class="tab" data-tab="voice" role="tab">语音 / VOICE</button>' +
        '<button class="tab" data-tab="skins" role="tab">皮肤 / SKINS</button>' +
      '</div>' +
      '<div class="panel active" data-panel="story"><div class="story">' +
        '<p>' + h.story + '</p>' +
        '<p class="tagline">' + h.tagline + '</p>' +
      '</div></div>' +
      '<div class="panel" data-panel="skills">' + skillsHTML + '</div>' +
      '<div class="panel" data-panel="voice"><div class="voice">' +
        '<span class="voice-mark">“</span>' +
        '<div><p>' + h.voice + '</p><small>IN-GAME VOICE LINE</small></div>' +
      '</div></div>' +
      '<div class="panel" data-panel="skins"><div class="skins">' + skins + '</div></div>' +
      '<section class="comments" data-comments="' + h.id + '">' +
        '<div class="comments-head">' +
          '<h3>评论 / COMMENTS</h3>' +
          '<span class="comments-count" data-comment-count>0</span>' +
        '</div>' +
        '<div class="comment-form" data-comment-form>' + commentFormHTML() + '</div>' +
        '<div class="comment-list" data-comment-list>加载评论中…</div>' +
      '</section>';

    currentHeroId = h.id;
    document.title = h.name + ' · 守望先锋英雄档案';
    loadComments(h.id);
    return true;
  }

  heroDetail.addEventListener('click', function (e) {
    var tab = e.target.closest('.tab');
    if (!tab) return;
    var key = tab.getAttribute('data-tab');
    $$('.tab', heroDetail).forEach(function (t) { t.classList.toggle('active', t === tab); });
    $$('.panel', heroDetail).forEach(function (pn) {
      pn.classList.toggle('active', pn.getAttribute('data-panel') === key);
    });
  });

  function bindLightbox(container) {
    container.addEventListener('click', function (e) {
      var img = e.target.closest('img[data-lightbox]');
      if (!img) return;
      openModal('<div class="lightbox"><img src="' + img.getAttribute('src') + '" alt="' + (img.getAttribute('alt') || '') + '" /></div>');
    });
  }
  bindLightbox(heroDetail);

  /* ---------------- 评论区 ---------------- */
  function escapeHTML(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function commentFormHTML() {
    if (!API) return '<p class="comment-hint">评论功能需要启动后端服务（npm start）。</p>';
    if (!API.isLoggedIn()) {
      return '<p class="comment-hint">登录后即可发表评论。<button class="btn-ghost" type="button" data-open-auth>登录 / 注册</button></p>';
    }
    return '<form class="comment-form-inner" data-comment-submit>' +
      '<textarea name="content" rows="3" maxlength="500" placeholder="写下你对这位英雄的看法…（提交后需管理员审核）"></textarea>' +
      '<div class="comment-form-foot"><span class="comment-msg" data-comment-msg></span><button class="btn-primary" type="submit">发表评论</button></div>' +
      '</form>';
  }

  function commentItemHTML(c) {
    var me = API && API.getUser();
    var canDel = me && (me.id === c.userId || me.role === 'admin');
    var pending = c.status !== 'approved';
    return '<article class="comment">' +
      '<div class="comment-meta">' +
        '<b>' + escapeHTML(c.username) + '</b>' +
        '<span>' + String(c.createdAt || '').slice(0, 16) + '</span>' +
        (pending ? '<em class="comment-badge">审核中</em>' : '') +
      '</div>' +
      '<p class="comment-text">' + escapeHTML(c.content) + '</p>' +
      '<div class="comment-actions">' +
        '<button class="comment-like' + (c.likedByMe ? ' on' : '') + '" type="button" data-comment-like="' + c.id + '">♥ <span>' + (c.likes || 0) + '</span></button>' +
        (canDel ? '<button class="comment-del" type="button" data-comment-del="' + c.id + '">删除</button>' : '') +
      '</div>' +
    '</article>';
  }

  function loadComments(heroId) {
    var box = heroDetail.querySelector('[data-comments]');
    if (!box || !API) return;
    var list = box.querySelector('[data-comment-list]');
    var countEl = box.querySelector('[data-comment-count]');
    API.getComments(heroId).then(function (items) {
      if (currentHeroId !== heroId) return;
      if (countEl) countEl.textContent = items.length;
      if (!items.length) {
        list.innerHTML = '<p class="comment-empty">还没有评论，来写下第一条。</p>';
        return;
      }
      list.innerHTML = items.map(commentItemHTML).join('');
    }).catch(function () {
      if (list) list.innerHTML = '<p class="comment-empty">评论加载失败。</p>';
    });
  }

  heroDetail.addEventListener('click', function (e) {
    var like = e.target.closest('[data-comment-like]');
    if (like) {
      if (!API) return;
      if (!API.isLoggedIn()) { openAuthModal('login'); return; }
      API.likeComment(like.getAttribute('data-comment-like'))
        .then(function () { loadComments(currentHeroId); })
        .catch(function (err) { API.toast(err.message, 'error'); });
      return;
    }
    var del = e.target.closest('[data-comment-del]');
    if (del) {
      if (!API) return;
      if (!window.confirm('确定删除这条评论？')) return;
      API.deleteComment(del.getAttribute('data-comment-del'))
        .then(function () { loadComments(currentHeroId); })
        .catch(function (err) { API.toast(err.message, 'error'); });
      return;
    }
    if (e.target.closest('[data-open-auth]')) {
      if (!API.isLoggedIn()) openAuthModal('login');
    }
  });

  heroDetail.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-comment-submit]');
    if (!form) return;
    e.preventDefault();
    if (!API) return;
    var ta = form.querySelector('textarea');
    var msg = form.querySelector('[data-comment-msg]');
    var content = (ta.value || '').trim();
    if (!content) { if (msg) msg.textContent = '请输入评论内容'; return; }
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    API.postComment(currentHeroId, content).then(function () {
      API.toast('评论已提交，等待管理员审核');
      ta.value = '';
      if (msg) msg.textContent = '';
      loadComments(currentHeroId);
    }).catch(function (err) {
      if (msg) msg.textContent = err.message;
    }).then(function () {
      if (btn) btn.disabled = false;
    });
  });

  /* =========================================================
     地图
     ========================================================= */
  var mapGrid = $('#mapGrid');
  var mapFilters = $('#mapFilters');
  var mapDetail = $('#mapDetail');
  bindLightbox(mapDetail);

  function mapTypeName(key) {
    var t = D.mapTypes.filter(function (x) { return x.key === key; })[0];
    return t ? t.name : key;
  }

  function renderMapFilters() {
    mapFilters.innerHTML = D.mapTypes.map(function (t) {
      return '<button class="filter' + (state.mapType === t.key ? ' active' : '') + '" data-mtype="' + t.key + '">' +
        t.name + '</button>';
    }).join('');
  }

  function renderMaps() {
    var list = D.maps.filter(function (m) {
      return state.mapType === 'all' || m.type === state.mapType;
    });
    mapGrid.innerHTML = list.map(function (m, i) {
      var art = D.art.maps[m.id];
      var media = art
        ? '<img src="' + art + '" alt="' + m.name + ' 地图截图" loading="lazy" />'
        : '<div class="map-fallback"><span>' + m.name + '</span></div>';
      return '<a class="map-card" href="#/maps/' + m.id + '" style="animation: rise .6s var(--ease) both; animation-delay:' + Math.min(i * 40, 340) + 'ms">' +
        '<div class="map-media">' +
          media +
          '<span class="map-tag">' + mapTypeName(m.type) + '</span>' +
        '</div>' +
        '<div class="map-body">' +
          '<div><h3 class="map-name">' + m.name + '</h3><p class="map-en">' + m.en + '</p></div>' +
          '<span class="map-loc">' + m.location + '</span>' +
        '</div>' +
      '</a>';
    }).join('');
  }

  mapFilters.addEventListener('click', function (e) {
    var btn = e.target.closest('.filter');
    if (!btn) return;
    state.mapType = btn.getAttribute('data-mtype');
    renderMapFilters();
    renderMaps();
  });

  function renderMapDetail(id) {
    var m = D.maps.filter(function (x) { return x.id === id; })[0];
    if (!m) return false;
    var tips = m.tips.map(function (t, i) {
      return '<div class="tip"><b>0' + (i + 1) + '</b><span>' + t + '</span></div>';
    }).join('');

    var art = D.art.maps[m.id];
    var banner = art
      ? '<img src="' + art + '" alt="' + m.name + '" data-lightbox="1" />'
      : '<div class="map-fallback map-fallback--banner"><span>' + m.name + '</span></div>';

    mapDetail.innerHTML =
      '<div class="map-detail-banner">' +
        banner +
        '<div class="map-detail-head">' +
          '<p class="detail-role">' + mapTypeName(m.type) + ' / ' + m.location + '</p>' +
          '<h2 class="detail-name">' + m.name + '</h2>' +
          '<p class="detail-en">' + m.en + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="map-detail-body">' +
        '<p>' + m.desc + '</p>' +
        '<div class="tips">' + tips + '</div>' +
      '</div>';

    document.title = m.name + ' · 守望先锋战场地图';
    return true;
  }

  /* =========================================================
     模式 / 时间线 / 资讯
     ========================================================= */
  var modeList = $('#modeList');
  modeList.innerHTML = D.modes.map(function (m) {
    return '<div class="mode-row">' +
      '<span class="mode-idx">' + m.idx + '</span>' +
      '<div class="mode-name-wrap"><h3 class="mode-name">' + m.name + '</h3><p class="mode-en">' + m.en + '</p></div>' +
      '<p class="mode-desc">' + m.desc + ' ' + m.detail + '</p>' +
      '<span class="mode-tag">' + m.tag + '</span>' +
    '</div>';
  }).join('');

  var timeline = $('#timeline');
  timeline.innerHTML = D.timeline.map(function (t) {
    return '<div class="tl-item">' +
      '<span class="tl-year">' + t.year + '</span>' +
      '<h3 class="tl-title">' + t.title + '</h3>' +
      '<p class="tl-desc">' + t.desc + '</p>' +
    '</div>';
  }).join('');

  var newsList = $('#newsList');
  function renderNews() {
    var sortedNews = D.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    newsList.innerHTML = sortedNews.map(function (n, i) {
      return '<button class="news-item" data-news="' + n.date + '" data-news-idx="' + i + '">' +
        '<span class="news-date">' + String(n.date).replace(/-/g, '.') + '</span>' +
        '<span class="news-cat">' + n.cat + '</span>' +
        '<span class="news-title">' + n.title + '</span>' +
        '<span class="news-arrow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></span>' +
      '</button>';
    }).join('');
  }

  newsList.addEventListener('click', function (e) {
    var item = e.target.closest('[data-news]');
    if (!item) return;
    var n = D.news.filter(function (x) { return x.date === item.getAttribute('data-news'); })[0];
    if (!n) return;
    openModal(
      '<div class="news-detail">' +
        '<p class="eyebrow"><span class="idx">DISPATCH</span> <span class="sep">/</span> ' + n.cat + '</p>' +
        '<h3>' + n.title + '</h3>' +
        '<div class="meta"><span>' + n.date + '</span><span>OVERWATCH ARCHIVE</span></div>' +
        '<div class="body"><p>' + n.excerpt + '</p><p>' + n.body + '</p></div>' +
      '</div>'
    );
  });

  /* =========================================================
     首页长滚动内容
     ========================================================= */
  var homeHeroes = $('#homeHeroes');
  if (homeHeroes) {
    ['tracer', 'reinhardt', 'mercy'].forEach(function (id) {
      var h = D.heroes.filter(function (x) { return x.id === id; })[0];
      if (!h) return;
      homeHeroes.innerHTML += '<a class="feature-hero" href="#/heroes/' + h.id + '">' +
        '<img src="' + (D.art.heroes[h.id] || '') + '" alt="' + h.name + '" loading="lazy" />' +
        '<div><span class="f-role">' + roleEn(h.role) + ' · ' + roleLabel(h.role) + '</span>' +
        '<h3>' + h.name + '</h3><p>' + h.en + '</p></div>' +
      '</a>';
    });
  }

  var homeMaps = $('#homeMaps');
  if (homeMaps) {
    ['kingsrow', 'lijiang'].forEach(function (id) {
      var m = D.maps.filter(function (x) { return x.id === id; })[0];
      if (!m) return;
      homeMaps.innerHTML += '<a class="split-map" href="#/maps/' + m.id + '">' +
        '<img src="' + (D.art.maps[m.id] || '') + '" alt="' + m.name + '" loading="lazy" />' +
        '<span>' + m.name + '</span></a>';
    });
  }

  var homeModes = $('#homeModes');
  if (homeModes) {
    homeModes.innerHTML = D.modes.map(function (m) {
      return '<li><span class="m-idx">' + m.idx + '</span><span class="m-name">' + m.name + '</span><span class="m-en">' + m.en + '</span></li>';
    }).join('');
  }

  var homeTimeline = $('#homeTimeline');
  if (homeTimeline) {
    homeTimeline.innerHTML = D.timeline.slice(0, 4).map(function (t) {
      return '<div class="mini-tl"><span class="y">' + t.year + '</span><h3>' + t.title + '</h3><p>' + t.desc + '</p></div>';
    }).join('');
  }

  var rankLadder = $('#rankLadder');
  if (rankLadder) {
    rankLadder.innerHTML = D.ranks.map(function (r) {
      return '<div class="rank" style="--c:' + r.color + '"><b>' + r.name + '</b><span>' + r.en + '</span></div>';
    }).join('');
  }

  var factionGrid = $('#factionGrid');
  if (factionGrid) {
    factionGrid.innerHTML = D.factions.map(function (f) {
      return '<article class="faction-card">' +
        '<img src="' + (D.art.heroes[f.imgKey] || '') + '" alt="' + f.name + '" loading="lazy" />' +
        '<span class="f-en">' + f.en + '</span>' +
        '<h3>' + f.name + '</h3>' +
        '<p>' + f.desc + '</p>' +
      '</article>';
    }).join('');
  }

  /* =========================================================
     滚动显现 / 数字递增
     ========================================================= */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(function (el) { revealIO.observe(el); });

  var statIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1200, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) window.requestAnimationFrame(step);
        else el.textContent = target;
      }
      window.requestAnimationFrame(step);
      statIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(function (el) { statIO.observe(el); });

  /* =========================================================
     CG 视频
     ========================================================= */
  var CG_URL = 'https://www.youtube-nocookie.com/embed/oJ09xdxzIJQ?rel=0&modestbranding=1';
  var CG_PAGE = 'https://www.youtube.com/watch?v=oJ09xdxzIJQ';

  var openCG = $('#openCG');
  if (openCG) {
    openCG.addEventListener('click', function () {
      openModal(
        '<div class="video-wrap"><iframe src="' + CG_URL + '" title="守望先锋 CG 影像" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' +
        '<div class="video-cap"><b>守望先锋动画短片 · 双龙 / DRAGONS</b><a href="' + CG_PAGE + '" target="_blank" rel="noopener">在 YouTube 打开 ↗</a></div>'
      );
    });
  }

  /* =========================================================
     路由
     ========================================================= */
  var TITLES = {
    home: '守望同行 · 守望先锋英雄档案',
    heroes: '英雄档案 · 守望先锋',
    maps: '战场地图 · 守望先锋',
    modes: '游戏模式 · 守望先锋',
    lore: '世界观 · 守望先锋',
    news: '最新资讯 · 守望先锋',
    about: '关于本档 · 守望先锋'
  };

  function parseHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var parts = raw.split('/').filter(Boolean);
    if (!parts.length) return { view: 'home' };
    var root = parts[0];
    if (root === 'heroes') return parts[1] ? { view: 'hero', id: parts[1] } : { view: 'heroes' };
    if (root === 'maps') return parts[1] ? { view: 'map', id: parts[1] } : { view: 'maps' };
    if (['modes', 'lore', 'news', 'about'].indexOf(root) > -1) return { view: root };
    return { view: 'home' };
  }

  function showView(key) {
    currentView = key;
    views.forEach(function (v) {
      v.classList.toggle('active', v.getAttribute('data-view') === key);
    });
    document.body.setAttribute('data-view', key);

    var navKey = key === 'hero' ? 'heroes' : key === 'map' ? 'maps' : key;
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === navKey);
    });

    window.scrollTo(0, 0);
  }

  function route() {
    var r = parseHash();

    if (r.view === 'hero') {
      if (!renderHeroDetail(r.id)) {
        location.replace('#/heroes');
        return;
      }
    } else if (r.view === 'map') {
      if (!renderMapDetail(r.id)) {
        location.replace('#/maps');
        return;
      }
    } else {
      document.title = TITLES[r.view] || TITLES.home;
    }

    showView(r.view);
    closeMenu();
    onScroll();
  }

  window.addEventListener('hashchange', route);

  /* =========================================================
     滚动状态 / 视差 / 回到顶部
     ========================================================= */
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    nav.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 700);

    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var progress = docH > 0 ? (y / docH) * 100 : 0;
    scrollBar.style.width = progress + '%';

    if (currentView === 'home' && homeImg && y < window.innerHeight * 1.2) {
      homeImg.style.transform = 'translate3d(0,' + (y * 0.18) + 'px,0) scale(1.1)';
    }
    if (currentView === 'lore' && loreImg) {
      var rect = loreImg.parentElement.parentElement.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        var offset = (rect.top - window.innerHeight * 0.5) * -0.12;
        loreImg.style.transform = 'translate3d(0,' + offset + 'px,0) scale(1.12)';
      }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* =========================================================
     后端数据接入（失败自动回退本地 data.js）
     ========================================================= */
  function applyServerData(payload) {
    var changed = false;

    if (payload.heroes && payload.heroes.length) {
      D.heroes = payload.heroes.map(function (h) {
        return {
          id: h.id,
          name: h.name,
          en: h.en || '',
          role: h.role,
          origin: h.origin || '',
          difficulty: h.difficulty || 1,
          tagline: h.tagline || '',
          bio: h.bio || '',
          story: h.story || '',
          voice: h.voice || '',
          palette: Array.isArray(h.palette) ? h.palette : ['#3d6fb8', '#f99e1a'],
          skills: Array.isArray(h.skills) ? h.skills : []
        };
      });
      D.art.heroes = {};
      payload.heroes.forEach(function (h) {
        D.art.heroes[h.id] = h.art || ('./assets/heroes/' + h.id + '.jpg');
      });
      sortHeroList();
      changed = true;
    }

    if (payload.maps && payload.maps.length) {
      D.maps = payload.maps.map(function (m) {
        return {
          id: m.id,
          name: m.name,
          en: m.en || '',
          type: m.type,
          location: m.location || '',
          desc: m.desc || '',
          tips: Array.isArray(m.tips) ? m.tips : []
        };
      });
      D.art.maps = {};
      payload.maps.forEach(function (m) {
        D.art.maps[m.id] = m.art || '';
      });
      sortMapList();
      changed = true;
    }

    if (payload.news && payload.news.length) {
      D.news = payload.news.map(function (n) {
        return { date: n.date, cat: n.cat, title: n.title, excerpt: n.excerpt, body: n.body };
      });
      renderNews();
    }

    if (!changed) return;

    STAT_COUNT.heroes = D.heroes.length;
    STAT_COUNT.maps = D.maps.length;
    $$('[data-stat]').forEach(function (el) {
      var k = el.getAttribute('data-stat');
      if (STAT_COUNT[k] != null) el.setAttribute('data-count', STAT_COUNT[k]);
    });

    renderRoleFilters();
    renderHeroes();
    renderMapFilters();
    renderMaps();
    if (currentView === 'hero' || currentView === 'map') route();
  }

  /* =========================================================
     初始化
     ========================================================= */
  renderRoleFilters();
  renderHeroes();
  renderMapFilters();
  renderMaps();
  renderNews();
  renderAuthState();
  route();

  if (API) {
    API.onAuthChange(renderAuthState);
    API.hydrate().then(function (payload) {
      if (payload) applyServerData(payload);
    });
  }
})();

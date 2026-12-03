/* =========================================================
   后台管理 · ADMIN CONSOLE 交互
   依赖 js/api.js（OWApi）
   ========================================================= */
(function () {
  'use strict';

  var API = window.OWApi;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var TITLES = {
    dashboard: { title: '数据概览', eyebrow: 'DASHBOARD / 概览' },
    heroes: { title: '英雄管理', eyebrow: 'HEROES / 英雄' },
    maps: { title: '地图管理', eyebrow: 'MAPS / 地图' },
    news: { title: '资讯管理', eyebrow: 'NEWS / 资讯' },
    comments: { title: '评论审核', eyebrow: 'COMMENTS / 评论' },
    users: { title: '用户管理', eyebrow: 'USERS / 用户' }
  };

  var ROLE_LABEL = { tank: '重装', damage: '输出', support: '支援' };
  var TYPE_LABEL = {
    escort: '推车', hybrid: '混合', control: '占点', push: '机动推进',
    flashpoint: '闪点', clash: '交锋', assault: '攻防'
  };

  var state = {
    section: 'dashboard',
    heroes: [],
    maps: [],
    news: [],
    comments: [],
    users: [],
    commentFilter: 'all',
    heroQ: '',
    mapQ: ''
  };

  var loginScreen = $('#loginScreen');
  var shell = $('#adminShell');
  var loginForm = $('#loginForm');
  var loginErr = $('#loginErr');

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toast(msg, type) {
    if (API && API.toast) API.toast(msg, type);
  }

  function showLogin(message) {
    loginScreen.hidden = false;
    shell.hidden = true;
    if (message) loginErr.textContent = message;
  }

  /* =========================================================
     登录
     ========================================================= */
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var username = (loginForm.querySelector('[name="username"]').value || '').trim();
    var password = loginForm.querySelector('[name="password"]').value || '';
    var btn = loginForm.querySelector('button[type="submit"]');
    loginErr.textContent = '';
    btn.disabled = true;

    API.login(username, password).then(function (user) {
      if (user.role !== 'admin') {
        API.logout();
        showLogin('该账号不是管理员，无权进入后台');
        return;
      }
      enter(user);
    }).catch(function (err) {
      loginErr.textContent = err.message;
    }).then(function () {
      btn.disabled = false;
    });
  });

  $('#logoutBtn').addEventListener('click', function () {
    API.logout();
    showLogin('已退出登录');
  });

  function enter(user) {
    loginScreen.hidden = true;
    shell.hidden = false;
    $('#adminUser').textContent = user.username + ' · ' + (user.role === 'admin' ? 'ADMIN' : user.role);
    switchSection('dashboard');
  }

  function boot() {
    if (!API || !API.isLoggedIn()) { showLogin(''); return; }
    API.me().then(function (user) {
      if (user.role === 'admin') enter(user);
      else showLogin('该账号不是管理员');
    }).catch(function () {
      showLogin('登录状态已失效，请重新登录');
    });
  }

  /* =========================================================
     分区切换
     ========================================================= */
  function switchSection(name) {
    state.section = name;
    $$('#adminNav button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-section') === name);
    });
    $$('.admin-panel').forEach(function (p) {
      p.hidden = p.getAttribute('data-panel') !== name;
    });
    $('#sectionTitle').textContent = TITLES[name].title;
    $('#sectionEyebrow').textContent = TITLES[name].eyebrow;

    if (name === 'dashboard') loadDashboard();
    if (name === 'heroes') loadHeroes();
    if (name === 'maps') loadMaps();
    if (name === 'news') loadNews();
    if (name === 'comments') loadComments();
    if (name === 'users') loadUsers();
  }

  $('#adminNav').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-section]');
    if (btn) switchSection(btn.getAttribute('data-section'));
  });

  /* =========================================================
     数据加载
     ========================================================= */
  function loadDashboard() {
    API.getStats().then(function (s) {
      var cards = [
        { k: s.heroes, label: '英雄 / HEROES' },
        { k: s.maps, label: '地图 / MAPS' },
        { k: s.news, label: '资讯 / NEWS' },
        { k: s.users, label: '注册用户 / USERS' },
        { k: s.favorites, label: '收藏记录 / FAVORITES' },
        { k: s.comments, label: '评论总数 / COMMENTS' },
        { k: s.pendingComments, label: '待审核 / PENDING' }
      ];
      $('#statGrid').innerHTML = cards.map(function (c) {
        return '<div class="stat-card"><b>' + c.k + '</b><span>' + c.label + '</span></div>';
      }).join('');
    }).catch(function (err) { toast(err.message, 'error'); });
  }

  function loadHeroes() {
    return fetch('/api/heroes?pageSize=500').then(function (r) { return r.json(); }).then(function (data) {
      state.heroes = data.items || [];
      renderHeroes();
    }).catch(function (err) { toast('英雄加载失败：' + err.message, 'error'); });
  }

  function loadMaps() {
    return fetch('/api/maps?pageSize=500').then(function (r) { return r.json(); }).then(function (data) {
      state.maps = data.items || [];
      renderMaps();
    }).catch(function (err) { toast('地图加载失败：' + err.message, 'error'); });
  }

  function loadNews() {
    return fetch('/api/news?pageSize=200').then(function (r) { return r.json(); }).then(function (data) {
      state.news = data.items || [];
      renderNews();
    }).catch(function (err) { toast('资讯加载失败：' + err.message, 'error'); });
  }

  function loadComments() {
    return API.getAdminComments(state.commentFilter).then(function (items) {
      state.comments = items;
      renderComments();
    }).catch(function (err) { toast(err.message, 'error'); });
  }

  function loadUsers() {
    return API.getUsers().then(function (items) {
      state.users = items;
      renderUsers();
    }).catch(function (err) { toast(err.message, 'error'); });
  }

  /* =========================================================
     渲染表格
     ========================================================= */
  function emptyRow(cols, text) {
    return '<tr><td class="empty-row" colspan="' + cols + '">' + text + '</td></tr>';
  }

  function renderHeroes() {
    var q = state.heroQ.trim().toLowerCase();
    var list = state.heroes.filter(function (h) {
      if (!q) return true;
      return (h.id + ' ' + h.name + ' ' + (h.en || '')).toLowerCase().indexOf(q) > -1;
    });
    $('#heroTable').innerHTML = list.length ? list.map(function (h) {
      return '<tr>' +
        '<td><img class="thumb" src="' + esc(h.art || '') + '" alt="" onerror="this.style.opacity=.2" /></td>' +
        '<td class="id">' + esc(h.id) + '</td>' +
        '<td class="strong">' + esc(h.name) + '</td>' +
        '<td>' + esc(ROLE_LABEL[h.role] || h.role) + '</td>' +
        '<td>' + esc(h.difficulty) + '</td>' +
        '<td><div class="row-actions">' +
          '<button type="button" data-act="edit" data-type="hero" data-id="' + esc(h.id) + '">编辑</button>' +
          '<button type="button" class="danger" data-act="del" data-type="hero" data-id="' + esc(h.id) + '">删除</button>' +
        '</div></td>' +
      '</tr>';
    }).join('') : emptyRow(6, '没有匹配的英雄');
  }

  function renderMaps() {
    var q = state.mapQ.trim().toLowerCase();
    var list = state.maps.filter(function (m) {
      if (!q) return true;
      return (m.id + ' ' + m.name + ' ' + (m.en || '')).toLowerCase().indexOf(q) > -1;
    });
    $('#mapTable').innerHTML = list.length ? list.map(function (m) {
      var thumb = m.art
        ? '<img class="thumb" src="' + esc(m.art) + '" alt="" onerror="this.style.opacity=.2" />'
        : '<span class="badge">无图</span>';
      return '<tr>' +
        '<td>' + thumb + '</td>' +
        '<td class="id">' + esc(m.id) + '</td>' +
        '<td class="strong">' + esc(m.name) + '</td>' +
        '<td>' + esc(TYPE_LABEL[m.type] || m.type) + '</td>' +
        '<td>' + esc(m.location || '—') + '</td>' +
        '<td><div class="row-actions">' +
          '<button type="button" data-act="edit" data-type="map" data-id="' + esc(m.id) + '">编辑</button>' +
          '<button type="button" class="danger" data-act="del" data-type="map" data-id="' + esc(m.id) + '">删除</button>' +
        '</div></td>' +
      '</tr>';
    }).join('') : emptyRow(6, '没有匹配的地图');
  }

  function renderNews() {
    $('#newsTable').innerHTML = state.news.length ? state.news.map(function (n) {
      return '<tr>' +
        '<td class="id">' + esc(n.date) + '</td>' +
        '<td><span class="badge">' + esc(n.cat) + '</span></td>' +
        '<td class="strong">' + esc(n.title) + '</td>' +
        '<td class="cell-clip">' + esc(n.excerpt || n.body || '') + '</td>' +
        '<td><div class="row-actions">' +
          '<button type="button" data-act="edit" data-type="news" data-id="' + esc(n.id) + '">编辑</button>' +
          '<button type="button" class="danger" data-act="del" data-type="news" data-id="' + esc(n.id) + '">删除</button>' +
        '</div></td>' +
      '</tr>';
    }).join('') : emptyRow(5, '暂无资讯');
  }

  function renderComments() {
    $('#commentTable').innerHTML = state.comments.length ? state.comments.map(function (c) {
      var actions = '<button type="button" data-act="cstatus" data-status="approved" data-id="' + c.id + '">通过</button>' +
        '<button type="button" data-act="cstatus" data-status="rejected" data-id="' + c.id + '">拒绝</button>' +
        '<button type="button" class="danger" data-act="del-comment" data-id="' + c.id + '">删除</button>';
      return '<tr>' +
        '<td class="id">' + esc(String(c.created_at || '').slice(0, 16)) + '</td>' +
        '<td class="strong">' + esc(c.username) + '</td>' +
        '<td>' + esc(c.hero_name || c.hero_id) + '</td>' +
        '<td class="cell-clip" title="' + esc(c.content) + '">' + esc(c.content) + '</td>' +
        '<td><span class="badge ' + esc(c.status) + '">' +
          (c.status === 'pending' ? '待审核' : c.status === 'approved' ? '已通过' : '已拒绝') +
        '</span></td>' +
        '<td><div class="row-actions">' + actions + '</div></td>' +
      '</tr>';
    }).join('') : emptyRow(6, '暂无评论');
  }

  function renderUsers() {
    $('#userTable').innerHTML = state.users.length ? state.users.map(function (u) {
      return '<tr>' +
        '<td class="id">' + u.id + '</td>' +
        '<td class="strong">' + esc(u.username) + '</td>' +
        '<td><select class="role-select" data-user-role="' + u.id + '">' +
          '<option value="user"' + (u.role === 'user' ? ' selected' : '') + '>user</option>' +
          '<option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>admin</option>' +
        '</select></td>' +
        '<td>' + u.favorites + '</td>' +
        '<td>' + u.comments + '</td>' +
        '<td class="id">' + esc(String(u.created_at || '').slice(0, 16)) + '</td>' +
        '<td><div class="row-actions">' +
          '<button type="button" class="danger" data-act="del-user" data-id="' + u.id + '">删除</button>' +
        '</div></td>' +
      '</tr>';
    }).join('') : emptyRow(7, '暂无用户');
  }

  /* =========================================================
     筛选 / 角色变更
     ========================================================= */
  $('#heroFilter').addEventListener('input', function (e) {
    state.heroQ = e.target.value;
    renderHeroes();
  });
  $('#mapFilter').addEventListener('input', function (e) {
    state.mapQ = e.target.value;
    renderMaps();
  });
  $('#commentFilter').addEventListener('change', function (e) {
    state.commentFilter = e.target.value;
    loadComments();
  });

  document.addEventListener('change', function (e) {
    var sel = e.target.closest('[data-user-role]');
    if (!sel) return;
    var id = sel.getAttribute('data-user-role');
    API.setUserRole(id, sel.value).then(function () {
      toast('角色已更新');
    }).catch(function (err) {
      toast(err.message, 'error');
      loadUsers();
    });
  });

  /* =========================================================
     弹窗表单
     ========================================================= */
  var adminModal = $('#adminModal');
  var modalForm = $('#modalForm');

  function openEditor(title, type, id, html) {
    $('#modalTitle').textContent = title;
    modalForm.setAttribute('data-type', type);
    modalForm.setAttribute('data-id', id || '');
    modalForm.innerHTML = html +
      '<p class="form-err" data-form-err></p>' +
      '<div class="form-actions">' +
        '<button type="button" class="btn-ghost" data-modal-close>取消</button>' +
        '<button type="submit" class="btn-primary">保存</button>' +
      '</div>';
    adminModal.hidden = false;
    document.body.classList.add('lock');
  }

  function closeEditor() {
    adminModal.hidden = true;
    document.body.classList.remove('lock');
    modalForm.innerHTML = '';
  }

  adminModal.addEventListener('click', function (e) {
    if (e.target.closest('[data-modal-close]')) closeEditor();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !adminModal.hidden) closeEditor();
  });

  var ROLE_OPTIONS = ['tank', 'damage', 'support'].map(function (r) {
    return '<option value="' + r + '">' + r + ' · ' + ROLE_LABEL[r] + '</option>';
  }).join('');
  var TYPE_OPTIONS = Object.keys(TYPE_LABEL).map(function (t) {
    return '<option value="' + t + '">' + t + ' · ' + TYPE_LABEL[t] + '</option>';
  }).join('');
  var DIFF_OPTIONS = ['1', '2', '3'].map(function (d) {
    return '<option value="' + d + '">' + d + '</option>';
  }).join('');

  function artField(art) {
    return '<label>封面图 URL<input name="art" value="' + esc(art || '') + '" placeholder="./assets/... 或 /uploads/..." /></label>' +
      '<label>上传新封面<input type="file" accept="image/*" data-upload /></label>' +
      '<img class="art-preview" data-preview src="' + esc(art || '') + '" alt="" ' + (art ? '' : 'hidden') + ' />';
  }

  function heroForm(h) {
    h = h || { palette: ['#3d6fb8', '#f99e1a'], skills: [] };
    var skillsText = (h.skills || []).map(function (s) {
      return [s.name || '', s.en || '', s.desc || ''].join('|');
    }).join('\n');
    var palette = Array.isArray(h.palette) ? h.palette.join(',') : '#3d6fb8,#f99e1a';

    return '<div class="form-row">' +
        '<label>英雄 ID<input name="id" value="' + esc(h.id || '') + '" ' + (h.id ? 'disabled' : '') + ' placeholder="如 tracer" required /></label>' +
        '<label>中文名<input name="name" value="' + esc(h.name || '') + '" required /></label>' +
      '</div>' +
      '<div class="form-row">' +
        '<label>英文名<input name="en" value="' + esc(h.en || '') + '" /></label>' +
        '<label>职责<select name="role">' + ROLE_OPTIONS + '</select></label>' +
      '</div>' +
      '<div class="form-row">' +
        '<label>出身<input name="origin" value="' + esc(h.origin || '') + '" /></label>' +
        '<label>上手难度<select name="difficulty">' + DIFF_OPTIONS + '</select></label>' +
      '</div>' +
      '<label>一句话简介<input name="tagline" value="' + esc(h.tagline || '') + '" /></label>' +
      '<label>背景故事<textarea name="story">' + esc(h.story || '') + '</textarea></label>' +
      '<label>技能（每行：名称|英文|描述）<textarea name="skills">' + esc(skillsText) + '</textarea></label>' +
      '<div class="form-row">' +
        '<label>配色（两个色值，逗号分隔）<input name="palette" value="' + esc(palette) + '" /></label>' +
        '<label>语音台词<input name="voice" value="' + esc(h.voice || '') + '" /></label>' +
      '</div>' +
      artField(h.art);
  }

  function mapForm(m) {
    m = m || { tips: [] };
    return '<div class="form-row">' +
        '<label>地图 ID<input name="id" value="' + esc(m.id || '') + '" ' + (m.id ? 'disabled' : '') + ' placeholder="如 kingsrow" required /></label>' +
        '<label>中文名<input name="name" value="' + esc(m.name || '') + '" required /></label>' +
      '</div>' +
      '<div class="form-row">' +
        '<label>英文名<input name="en" value="' + esc(m.en || '') + '" /></label>' +
        '<label>类型<select name="type">' + TYPE_OPTIONS + '</select></label>' +
      '</div>' +
      '<label>地区<input name="location" value="' + esc(m.location || '') + '" /></label>' +
      '<label>地图描述<textarea name="desc">' + esc(m.desc || '') + '</textarea></label>' +
      '<label>要点提示（每行一条）<textarea name="tips">' + esc((m.tips || []).join('\n')) + '</textarea></label>' +
      artField(m.art);
  }

  function newsForm(n) {
    n = n || { date: new Date().toISOString().slice(0, 10), cat: '版本' };
    return '<div class="form-row">' +
        '<label>日期<input name="date" type="date" value="' + esc(n.date || '') + '" required /></label>' +
        '<label>分类<input name="cat" value="' + esc(n.cat || '') + '" placeholder="版本 / 英雄 / 竞技" /></label>' +
      '</div>' +
      '<label>标题<input name="title" value="' + esc(n.title || '') + '" required /></label>' +
      '<label>摘要<input name="excerpt" value="' + esc(n.excerpt || '') + '" /></label>' +
      '<label>正文<textarea name="body">' + esc(n.body || '') + '</textarea></label>';
  }

  var TYPE_CONFIG = {
    hero: { createTitle: '新增英雄', editTitle: '编辑英雄', form: heroForm },
    map: { createTitle: '新增地图', editTitle: '编辑地图', form: mapForm },
    news: { createTitle: '发布资讯', editTitle: '编辑资讯', form: newsForm }
  };

  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      var type = add.getAttribute('data-add');
      var cfg = TYPE_CONFIG[type];
      openEditor(cfg.createTitle, type, '', cfg.form(null));
      return;
    }

    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'edit') {
      var t = btn.getAttribute('data-type');
      var id = btn.getAttribute('data-id');
      var list = state[t + 's'];
      var item = (list || []).filter(function (x) { return String(x.id) === String(id); })[0];
      if (!item) return;
      openEditor(TYPE_CONFIG[t].editTitle, t, id, TYPE_CONFIG[t].form(item));
    } else if (act === 'del') {
      var type2 = btn.getAttribute('data-type');
      var id2 = btn.getAttribute('data-id');
      if (!window.confirm('确定删除「' + id2 + '」？该操作不可恢复。')) return;
      var p = type2 === 'hero' ? API.deleteHero(id2)
        : type2 === 'map' ? API.deleteMap(id2)
        : API.deleteNews(Number(id2));
      p.then(function () {
        toast('已删除');
        if (type2 === 'hero') loadHeroes();
        if (type2 === 'map') loadMaps();
        if (type2 === 'news') loadNews();
      }).catch(function (err) { toast(err.message, 'error'); });
    } else if (act === 'cstatus') {
      API.setCommentStatus(Number(btn.getAttribute('data-id')), btn.getAttribute('data-status'))
        .then(function () { toast('评论状态已更新'); loadComments(); })
        .catch(function (err) { toast(err.message, 'error'); });
    } else if (act === 'del-comment') {
      if (!window.confirm('确定删除这条评论？')) return;
      API.adminDeleteComment(Number(btn.getAttribute('data-id')))
        .then(function () { toast('评论已删除'); loadComments(); })
        .catch(function (err) { toast(err.message, 'error'); });
    } else if (act === 'del-user') {
      if (!window.confirm('确定删除该用户及其收藏、评论？')) return;
      API.deleteUser(Number(btn.getAttribute('data-id')))
        .then(function () { toast('用户已删除'); loadUsers(); })
        .catch(function (err) { toast(err.message, 'error'); });
    }
  });

  /* 上传图片 */
  modalForm.addEventListener('change', function (e) {
    var input = e.target.closest('[data-upload]');
    if (!input || !input.files || !input.files[0]) return;
    var file = input.files[0];
    toast('正在上传…');
    API.upload(file).then(function (res) {
      var art = modalForm.querySelector('[name="art"]');
      var preview = modalForm.querySelector('[data-preview]');
      if (art) art.value = res.url;
      if (preview) {
        preview.src = res.url;
        preview.hidden = false;
      }
      toast('图片已上传');
    }).catch(function (err) {
      toast('上传失败：' + err.message, 'error');
    });
  });

  /* 保存 */
  modalForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var type = modalForm.getAttribute('data-type');
    var id = modalForm.getAttribute('data-id');
    var errEl = modalForm.querySelector('[data-form-err]');
    var val = function (name) {
      var el = modalForm.querySelector('[name="' + name + '"]');
      return el ? el.value.trim() : '';
    };
    var submitBtn = modalForm.querySelector('button[type="submit"]');
    if (errEl) errEl.textContent = '';
    if (submitBtn) submitBtn.disabled = true;

    var action;
    if (type === 'hero') {
      var skills = val('skills').split('\n').filter(Boolean).map(function (line) {
        var p = line.split('|');
        return { name: (p[0] || '').trim(), en: (p[1] || '').trim(), desc: (p[2] || '').trim() };
      });
      var palette = val('palette').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      var hero = {
        id: val('id'), name: val('name'), en: val('en'), role: val('role'),
        origin: val('origin'), difficulty: Number(val('difficulty')) || 1,
        tagline: val('tagline'), bio: val('tagline'), story: val('story'),
        voice: val('voice'), skills: skills,
        palette: palette.length >= 2 ? palette : ['#3d6fb8', '#f99e1a'],
        art: val('art')
      };
      action = API.saveHero(id || null, hero).then(function () { loadHeroes(); });
    } else if (type === 'map') {
      var map = {
        id: val('id'), name: val('name'), en: val('en'), type: val('type'),
        location: val('location'), desc: val('desc'), art: val('art'),
        tips: val('tips').split('\n').map(function (x) { return x.trim(); }).filter(Boolean)
      };
      action = API.saveMap(id || null, map).then(function () { loadMaps(); });
    } else {
      var news = {
        date: val('date'), cat: val('cat'), title: val('title'),
        excerpt: val('excerpt'), body: val('body')
      };
      action = API.saveNews(id ? Number(id) : null, news).then(function () { loadNews(); });
    }

    action.then(function () {
      toast('保存成功');
      closeEditor();
    }).catch(function (err) {
      if (errEl) errEl.textContent = err.message;
    }).then(function () {
      if (submitBtn) submitBtn.disabled = false;
    });
  });

  /* 预设下拉值 */
  modalForm.addEventListener('focusin', function () { /* no-op, 保持占位 */ });

  /* 在打开表单后同步 select 选中值 */
  var origOpen = openEditor;
  openEditor = function (title, type, id, html) {
    origOpen(title, type, id, html);
    if (type === 'hero') {
      var item = id ? state.heroes.filter(function (x) { return x.id === id; })[0] : null;
      if (item) {
        modalForm.querySelector('[name="role"]').value = item.role;
        modalForm.querySelector('[name="difficulty"]').value = String(item.difficulty || 1);
      }
    }
    if (type === 'map') {
      var m = id ? state.maps.filter(function (x) { return x.id === id; })[0] : null;
      if (m) modalForm.querySelector('[name="type"]').value = m.type;
    }
  };

  boot();
})();

/* =========================================================
   前端 API 客户端（无构建依赖，原生 fetch）
   后端不可用时，页面自动回退到本地 data.js 数据
   ========================================================= */
(function () {
  'use strict';

  var TOKEN_KEY = 'ow_token';
  var USER_KEY = 'ow_user';
  var BASE = '';
  var listeners = [];

  var token = null;
  var user = null;
  try {
    token = localStorage.getItem(TOKEN_KEY) || null;
    user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch (e) { /* ignore */ }

  function emit() {
    listeners.forEach(function (fn) {
      try { fn(user); } catch (e) { /* ignore */ }
    });
  }

  function setAuth(newToken, newUser) {
    token = newToken || null;
    user = newUser || null;
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_KEY);
    } catch (e) { /* ignore */ }
    emit();
  }

  function logout() { setAuth(null, null); }

  function onAuthChange(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (x) { return x !== fn; });
    };
  }

  async function request(path, options) {
    options = options || {};
    var headers = Object.assign({}, options.headers || {});
    var body = options.body;
    if (body !== undefined && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    if (token) headers.Authorization = 'Bearer ' + token;

    var res = await fetch(BASE + path, {
      method: options.method || 'GET',
      headers: headers,
      body: body
    });

    var data = null;
    var text = await res.text();
    if (text) {
      try { data = JSON.parse(text); } catch (e) { data = { raw: text }; }
    }

    if (res.status === 401 && token) {
      setAuth(null, null);
    }
    if (!res.ok) {
      var msg = (data && data.error) || ('请求失败（' + res.status + '）');
      var err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  /* ---------- 启动时拉取后端数据，失败返回 null ---------- */
  async function hydrate() {
    try {
      var results = await Promise.all([
        request('/api/heroes?pageSize=500'),
        request('/api/maps?pageSize=500'),
        request('/api/news?pageSize=200')
      ]);
      return {
        heroes: (results[0] && results[0].items) || [],
        maps: (results[1] && results[1].items) || [],
        news: (results[2] && results[2].items) || []
      };
    } catch (e) {
      return null;
    }
  }

  /* ---------- 认证 ---------- */
  async function login(username, password) {
    var data = await request('/api/auth/login', { method: 'POST', body: { username: username, password: password } });
    setAuth(data.token, data.user);
    return data.user;
  }

  async function register(username, password) {
    var data = await request('/api/auth/register', { method: 'POST', body: { username: username, password: password } });
    setAuth(data.token, data.user);
    return data.user;
  }

  async function me() {
    var data = await request('/api/auth/me');
    setAuth(token, data.user);
    return data.user;
  }

  /* ---------- 收藏 ---------- */
  async function getFavorites() {
    var data = await request('/api/favorites');
    return ((data && data.items) || []).map(function (x) { return x.heroId; });
  }

  function addFavorite(heroId) {
    return request('/api/favorites', { method: 'POST', body: { heroId: heroId } });
  }

  function removeFavorite(heroId) {
    return request('/api/favorites/' + encodeURIComponent(heroId), { method: 'DELETE' });
  }

  /* ---------- 评论 ---------- */
  async function getComments(heroId) {
    var data = await request('/api/comments/' + encodeURIComponent(heroId));
    return (data && data.items) || [];
  }

  function postComment(heroId, content) {
    return request('/api/comments', { method: 'POST', body: { heroId: heroId, content: content } });
  }

  function deleteComment(id) {
    return request('/api/comments/' + id, { method: 'DELETE' });
  }

  function likeComment(id) {
    return request('/api/comments/' + id + '/like', { method: 'POST' });
  }

  /* ---------- 内容管理 ---------- */
  function saveHero(id, payload) {
    return id
      ? request('/api/heroes/' + encodeURIComponent(id), { method: 'PUT', body: payload })
      : request('/api/heroes', { method: 'POST', body: payload });
  }
  function deleteHero(id) {
    return request('/api/heroes/' + encodeURIComponent(id), { method: 'DELETE' });
  }
  function saveMap(id, payload) {
    return id
      ? request('/api/maps/' + encodeURIComponent(id), { method: 'PUT', body: payload })
      : request('/api/maps', { method: 'POST', body: payload });
  }
  function deleteMap(id) {
    return request('/api/maps/' + encodeURIComponent(id), { method: 'DELETE' });
  }
  function saveNews(id, payload) {
    return id
      ? request('/api/news/' + id, { method: 'PUT', body: payload })
      : request('/api/news', { method: 'POST', body: payload });
  }
  function deleteNews(id) {
    return request('/api/news/' + id, { method: 'DELETE' });
  }

  /* ---------- 后台 ---------- */
  function getStats() { return request('/api/admin/stats'); }
  function getUsers() { return request('/api/admin/users').then(function (d) { return d.items || []; }); }
  function setUserRole(id, role) { return request('/api/admin/users/' + id + '/role', { method: 'PUT', body: { role: role } }); }
  function deleteUser(id) { return request('/api/admin/users/' + id, { method: 'DELETE' }); }
  function getAdminComments(status) {
    return request('/api/admin/comments' + (status && status !== 'all' ? '?status=' + status : ''))
      .then(function (d) { return d.items || []; });
  }
  function setCommentStatus(id, status) {
    return request('/api/admin/comments/' + id + '/status', { method: 'PUT', body: { status: status } });
  }
  function adminDeleteComment(id) {
    return request('/api/comments/' + id, { method: 'DELETE' });
  }
  async function upload(file) {
    var fd = new FormData();
    fd.append('file', file);
    return request('/api/admin/upload', { method: 'POST', body: fd });
  }

  /* ---------- 轻提示 ---------- */
  function toast(message, type) {
    var el = document.createElement('div');
    el.className = 'ow-toast' + (type ? ' ow-toast--' + type : '');
    el.textContent = message;
    document.body.appendChild(el);
    window.setTimeout(function () { el.classList.add('show'); }, 10);
    window.setTimeout(function () {
      el.classList.remove('show');
      window.setTimeout(function () { el.remove(); }, 300);
    }, 2600);
  }

  window.OWApi = {
    isLoggedIn: function () { return !!token; },
    getUser: function () { return user; },
    isAdmin: function () { return !!user && user.role === 'admin'; },
    setAuth: setAuth,
    logout: logout,
    onAuthChange: onAuthChange,
    hydrate: hydrate,
    login: login,
    register: register,
    me: me,
    getFavorites: getFavorites,
    addFavorite: addFavorite,
    removeFavorite: removeFavorite,
    getComments: getComments,
    postComment: postComment,
    deleteComment: deleteComment,
    likeComment: likeComment,
    saveHero: saveHero,
    deleteHero: deleteHero,
    saveMap: saveMap,
    deleteMap: deleteMap,
    saveNews: saveNews,
    deleteNews: deleteNews,
    getStats: getStats,
    getUsers: getUsers,
    setUserRole: setUserRole,
    deleteUser: deleteUser,
    getAdminComments: getAdminComments,
    setCommentStatus: setCommentStatus,
    adminDeleteComment: adminDeleteComment,
    upload: upload,
    toast: toast
  };

  /* 启动时校验本地 token 是否有效 */
  if (token) {
    me().catch(function () { setAuth(null, null); });
  }
})();

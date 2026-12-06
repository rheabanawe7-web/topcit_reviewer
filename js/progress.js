/* Results are kept in this browser only (localStorage). Wrapped in try/catch
   because some private-browsing modes block storage. */
window.Progress = (function () {
  const KEY = "certi314-progress-v1";
  let mem = {};
  function load() {
    try { mem = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { /* keep in-memory */ }
    return mem;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignore */ }
  }
  load();
  return {
    get: function (ep, i) { return (mem[ep] || {})[i]; },
    set: function (ep, i, val) { mem[ep] = mem[ep] || {}; mem[ep][i] = val; save(); },
    clear: function (ep) { delete mem[ep]; save(); },
    summary: function (ep, total) {
      const r = mem[ep] || {};
      let right = 0, done = 0;
      Object.keys(r).forEach(function (k) { done++; if (r[k] === "right") right++; });
      return { right: right, done: done, total: total };
    }
  };
})();

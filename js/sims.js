/* Registry for the interactive simulators. Each episode can register one:
   registerSim("2-4", { title, intro, mount(root) }) */
window.SIMS = {};
window.registerSim = function (id, def) { window.SIMS[id] = def; };
window.simEsc = function (s) {
  return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
};

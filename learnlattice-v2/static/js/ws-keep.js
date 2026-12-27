/* Online worksheets only (layouts/worksheets/online.html): keeps the typed answers with this browser tab, one set for each
   sheet code, so a refresh or another level loses nothing. Nothing is sent anywhere, and closing the tab clears it, so the
   next student on the same computer starts with an empty sheet. The worksheet maker does not load this file and stores nothing. */
window.LLWSkeep = {
  read: function (key) { try { return JSON.parse(sessionStorage.getItem('ll-ws-' + key)); } catch (e) { return null; } },
  write: function (key, marks) { try { sessionStorage.setItem('ll-ws-' + key, JSON.stringify(marks)); } catch (e) { /* storage full or blocked */ } }
};

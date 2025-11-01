// popup.js
const statusEl = document.getElementById('status');
const errorsEl = document.getElementById('errors');
const fixBtn = document.getElementById('fixBtn');
const timestampEl = document.getElementById('timestamp');

chrome.storage.local.get('health', ({health}) => render(health));
chrome.runtime.onMessage.addListener(msg => {
  if (msg.type === 'status') render(msg.payload);
});

function render(h = {}) {
  const ok = v => v === 'up' ? 'OK' : 'DOWN';
  const status = v => v === 'up' ? 'green' : 'red';
  
  statusEl.innerHTML = `
    <div class="status-item">Backend WS <span style="color:${status(h.ideWs)}">${ok(h.ideWs)}</span></div>
    <div class="status-item">Cursor WS <span style="color:${status(h.cursorWs)}">${ok(h.cursorWs)}</span></div>
    <div class="status-item">Scan EP <span style="color:${status(h.scanEp)}">${ok(h.scanEp)}</span></div>
    <div class="status-item">Duplicate <span style="color:${h.duplicate ? 'red' : 'green'}">${h.duplicate ? 'FOUND' : 'OK'}</span></div>
  `;
  
  if (h.errors) {
    errorsEl.innerHTML = '';
    h.errors.errors?.forEach(err => {
      const div = document.createElement('div');
      div.className = 'error-item';
      div.textContent = err;
      errorsEl.appendChild(div);
    });
    h.errors.warns?.forEach(warn => {
      const div = document.createElement('div');
      div.className = 'warn-item';
      div.textContent = warn;
      errorsEl.appendChild(div);
    });
  }
  
  const hasProblems = (h.ideWs !== 'up') || (h.scanEp !== 'up') || h.duplicate;
  fixBtn.hidden = !hasProblems;
  
  timestampEl.textContent = new Date().toLocaleTimeString();
}

fixBtn.onclick = async () => {
  const port = chrome.runtime.connect({name: 'cursor'});
  port.postMessage({action: 'autoFix', issues: ['duplicateSymbol','backendDown']});
};
interface MockEntry {
  key: string;
  name: string;
  delegation: string;
  institution: string;
  role: string;
  stream: 'Private' | 'School' | 'Froebelian' | 'On-site';
  sports: string[];
  cnicMasked: string;
  phoneMasked: string;
  proofStatus: string;
  approved: boolean;
  syncNote?: string;
}

const INITIAL_ENTRIES: MockEntry[] = [
  {
    key: 'PRV-101-01',
    name: 'Amina Tariq',
    delegation: 'PRV-101 · Crescent Squad',
    institution: 'Independent',
    role: 'Head delegate',
    stream: 'Private',
    sports: ['Basketball', 'Athletics'],
    cnicMasked: '35202-•••••••-2',
    phoneMasked: '0300-•••••41',
    proofStatus: 'Photo · ID · Receipt',
    approved: true
  },
  {
    key: 'PRV-101-02',
    name: 'Sara Mahmood',
    delegation: 'PRV-101 · Crescent Squad',
    institution: 'Independent',
    role: 'Delegate 1',
    stream: 'Private',
    sports: ['Basketball', 'Badminton'],
    cnicMasked: '35202-•••••••-8',
    phoneMasked: '0321-•••••19',
    proofStatus: 'Photo · ID · Receipt',
    approved: false
  },
  {
    key: 'SCH-204-01',
    name: 'Bilal Raza',
    delegation: 'SCH-204 · Northbridge High',
    institution: 'Northbridge High (Mock)',
    role: 'Head delegate',
    stream: 'School',
    sports: ['Futsal', 'Chess'],
    cnicMasked: '35201-•••••••-5',
    phoneMasked: '0333-•••••82',
    proofStatus: 'Delegation receipt',
    approved: true
  },
  {
    key: 'SCH-204-02',
    name: 'Zainab Khalid',
    delegation: 'SCH-204 · Northbridge High',
    institution: 'Northbridge High (Mock)',
    role: 'Delegate 1',
    stream: 'School',
    sports: ['Badminton', 'Table Tennis'],
    cnicMasked: '35201-•••••••-6',
    phoneMasked: '0333-•••••82',
    proofStatus: 'Delegation receipt',
    approved: false
  },
  {
    key: 'FRB-309-01',
    name: 'Usman Farooq',
    delegation: 'FRB-309 · Host Contingent',
    institution: 'Host School (Mock)',
    role: 'Delegate 1',
    stream: 'Froebelian',
    sports: ['Futsal', 'Athletics'],
    cnicMasked: '35202-•••••••-3',
    phoneMasked: '0345-•••••07',
    proofStatus: 'Photo · ID · Receipt',
    approved: true
  }
];

const WALKIN_POOL: Array<Omit<MockEntry, 'key' | 'approved'>> = [
  {
    name: 'Hamza Siddiqui',
    delegation: 'ONS-401 · Walk-in Desk A',
    institution: 'Model Town Academy (Mock)',
    role: 'On-site',
    stream: 'On-site',
    sports: ['Futsal', 'Table Tennis'],
    cnicMasked: 'Not collected (v2)',
    phoneMasked: 'Not collected (v2)',
    proofStatus: 'Rs. 2,300 · UUID synced'
  },
  {
    name: 'Hira Naveed',
    delegation: 'ONS-402 · Walk-in Desk B',
    institution: 'Gulberg Collegiate (Mock)',
    role: 'On-site',
    stream: 'On-site',
    sports: ['Badminton', 'Chess', 'Athletics'],
    cnicMasked: 'Not collected (v2)',
    phoneMasked: 'Not collected (v2)',
    proofStatus: 'Rs. 2,500 · UUID synced'
  },
  {
    name: 'Daniyal Ahmed',
    delegation: 'ONS-403 · Walk-in Desk A',
    institution: 'Canal View School (Mock)',
    role: 'On-site',
    stream: 'On-site',
    sports: ['Basketball'],
    cnicMasked: 'Not collected (v2)',
    phoneMasked: 'Not collected (v2)',
    proofStatus: 'Rs. 2,100 · UUID synced'
  }
];

const SPORTS_TABS = ['All confirmed', 'Basketball', 'Futsal', 'Badminton', 'Athletics', 'Chess', 'Table Tennis'];

function esc(value: string): string {
  return value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] ?? c));
}

function initFrolympicsDemo() {
  const root = document.querySelector<HTMLElement>('#db-sandbox');
  if (!root || root.dataset.bound === '1') return;
  root.dataset.bound = '1';

  let entries: MockEntry[] = INITIAL_ENTRIES.map(e => ({ ...e, sports: [...e.sports] }));
  let activeTab: 'master' | 'sports' | 'accounts' = 'master';
  let activeSport = 'All confirmed';
  let walkinIdx = 0;

  const tabBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-db-tab]')];
  const panel = root.querySelector<HTMLElement>('#db-panel');
  const statusBar = root.querySelector<HTMLElement>('#db-status-line');
  const confirmedBadge = root.querySelector<HTMLElement>('#db-confirmed-count');
  const totalBadge = root.querySelector<HTMLElement>('#db-total-count');
  const walkinBtn = root.querySelector<HTMLButtonElement>('#db-add-walkin');
  const resetBtn = root.querySelector<HTMLButtonElement>('#db-reset');

  function setStatus(message: string) {
    if (statusBar) statusBar.textContent = message;
  }

  function updateCounters() {
    const confirmed = entries.filter(e => e.approved).length;
    if (confirmedBadge) confirmedBadge.textContent = String(confirmed);
    if (totalBadge) totalBadge.textContent = String(entries.length);
  }

  function render() {
    if (!panel) return;
    updateCounters();

    tabBtns.forEach(btn => {
      const selected = btn.dataset.dbTab === activeTab;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });

    if (activeTab === 'master') {
      panel.innerHTML = `
        <div class="db-meta-strip">
          <span><strong>Main Review View:</strong> <code>CONFIRM APPLICANTS</code></span>
          <span>Workbook also holds source tabs &amp; a separate Froebelian review tab · Tick Approve to propagate</span>
        </div>
        <div class="db-table-wrap">
          <table class="db-table">
            <thead>
              <tr>
                <th>Approve</th>
                <th>Participant</th>
                <th>Status</th>
                <th>Stream</th>
                <th>Delegation</th>
                <th>Sports</th>
                <th>CNIC / Phone (PII)</th>
                <th>Proofs</th>
              </tr>
            </thead>
            <tbody>
              ${entries
                .map(
                  e => `
                <tr class="${e.approved ? 'row-confirmed' : 'row-pending'}">
                  <td>
                    <label class="db-check-label">
                      <input type="checkbox" data-approve="${esc(e.key)}" ${e.approved ? 'checked' : ''} aria-label="Approve ${esc(e.name)}">
                    </label>
                  </td>
                  <td><strong>${esc(e.name)}</strong><small>${esc(e.key)}</small></td>
                  <td><span class="db-pill ${e.approved ? 'pill-ok' : 'pill-wait'}">${e.approved ? 'Confirmed' : 'Pending'}</span></td>
                  <td><span class="db-stream stream-${e.stream.toLowerCase()}">${esc(e.stream)}</span></td>
                  <td>${esc(e.delegation)}</td>
                  <td>${esc(e.sports.join(', '))}</td>
                  <td><code>${esc(e.cnicMasked)}</code><small>${esc(e.phoneMasked)}</small></td>
                  <td>${esc(e.proofStatus)}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>`;

      panel.querySelectorAll<HTMLInputElement>('[data-approve]').forEach(box => {
        box.addEventListener('change', () => {
          const item = entries.find(e => e.key === box.dataset.approve);
          if (!item) return;
          item.approved = box.checked;
          setStatus(
            item.approved
              ? `LockService acquired → ${item.name} Confirmed in CONFIRM APPLICANTS → synced to limited-data sport rosters (${item.sports.join(', ')}) & Account-Office ledger.`
              : `${item.name} returned to Pending → removed from confirmed sport rosters.`
          );
          render();
        });
      });
      return;
    }

    if (activeTab === 'sports') {
      const confirmed = entries.filter(e => e.approved);
      const filtered =
        activeSport === 'All confirmed'
          ? confirmed
          : confirmed.filter(e => e.sports.includes(activeSport));

      panel.innerHTML = `
        <div class="db-meta-strip">
          <span><strong>Limited-Data Sports Roster:</strong> <code>QUERY(IMPORTRANGE(...))</code></span>
          <span class="db-privacy-tag">Shows names &amp; categories only · excludes CNICs, phones, photos &amp; payment proofs</span>
        </div>
        <div class="db-sport-pills" role="group" aria-label="Filter mock sport tabs">
          ${SPORTS_TABS.map(sport => {
            const count =
              sport === 'All confirmed'
                ? confirmed.length
                : confirmed.filter(e => e.sports.includes(sport)).length;
            return `<button type="button" class="db-sport-pill${activeSport === sport ? ' active' : ''}" data-sport="${esc(sport)}">${esc(sport)} <span>${count}</span></button>`;
          }).join('')}
        </div>
        <div class="db-table-wrap">
          <table class="db-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Delegation</th>
                <th>Role</th>
                <th>Institution</th>
                <th>Selected sports</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map(
                        e => `
                  <tr>
                    <td><strong>${esc(e.name)}</strong></td>
                    <td>${esc(e.delegation)}</td>
                    <td>${esc(e.role)}</td>
                    <td>${esc(e.institution)}</td>
                    <td>${esc(e.sports.join(', '))}</td>
                  </tr>`
                      )
                      .join('')
                  : `<tr><td colspan="5" class="db-empty">No confirmed participants in ${esc(activeSport)} yet. Approve a row in CONFIRM APPLICANTS to watch it show up here.</td></tr>`
              }
            </tbody>
          </table>
        </div>`;

      panel.querySelectorAll<HTMLButtonElement>('[data-sport]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeSport = btn.dataset.sport ?? 'All confirmed';
          render();
        });
      });
      return;
    }

    // Tab 3: Account-Office Check-In Staging
    const confirmed = entries.filter(e => e.approved);
    panel.innerHTML = `
      <div class="db-meta-strip">
        <span><strong>Account-Office PDF Staging:</strong> Named-range anchored ledger</span>
        <span>${confirmed.length} confirmed ready for pass issue · ${entries.length - confirmed.length} pending excluded</span>
      </div>
      <div class="db-table-wrap">
        <table class="db-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Name</th>
              <th>Delegation / School</th>
              <th>Institution</th>
              <th>Categories</th>
              <th>Arrived</th>
              <th>Pass issued</th>
            </tr>
          </thead>
          <tbody>
            ${confirmed
              .map(
                (e, i) => `
              <tr>
                <td>${i + 1}</td>
                <td><strong>${esc(e.name)}</strong></td>
                <td>${esc(e.delegation)}</td>
                <td>${esc(e.institution)}</td>
                <td>${esc(e.sports.join(', '))}</td>
                <td><span class="db-box" aria-hidden="true">☐</span></td>
                <td><span class="db-box" aria-hidden="true">☐</span></td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = (btn.dataset.dbTab as 'master' | 'sports' | 'accounts') || 'master';
      render();
    });
  });

  if (walkinBtn) {
    walkinBtn.addEventListener('click', () => {
      const sample = WALKIN_POOL[walkinIdx % WALKIN_POOL.length];
      walkinIdx++;
      const key = `ONS-${400 + walkinIdx}`;
      const created: MockEntry = {
        ...sample,
        sports: [...sample.sports],
        key,
        approved: true
      };
      entries = [...entries, created];
      setStatus(
        `Laptop 1 (froreg26) saved locally to IndexedDB → Firestore received UUID ${key} → visible on Laptop 2 live list → pulled into Google Sheets review & rosters in background.`
      );
      render();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      entries = INITIAL_ENTRIES.map(e => ({ ...e, sports: [...e.sports] }));
      activeSport = 'All confirmed';
      walkinIdx = 0;
      setStatus('Mock sandbox reset to initial sample state.');
      render();
    });
  }

  render();
}

document.addEventListener('astro:page-load', initFrolympicsDemo);
initFrolympicsDemo();

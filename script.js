/* ════════════════════════════════════════════
   MEDICS DEMO – script.js
   Sidebar · Tabs · Grouped Search · Content
═══════════════════════════════════════════════ */

// ══ MODULE DATA ─────────────────────────────
// Each category has an icon class and a list of sub-items.
// Each sub-item has a label, a panel ID to show, and optional favourite flag.
const MODULE_DATA = [
  {
    category: 'APPOINTMENTS',
    icon: 'fa-regular fa-calendar-check',
    items: [
      { label: 'Doctor Appointments', panel: 'panelGeneric' },
      { label: 'Staff Appointments', panel: 'panelStaffAppt' },
      { label: 'OT Appointments', panel: 'panelGeneric' },
    ]
  },
  {
    category: 'SYSTEM',
    icon: 'fa-solid fa-gear',
    items: [
      { label: 'System Settings', panel: 'panelGeneric' },
      { label: 'Audit Log', panel: 'panelGeneric' },
    ]
  },
  {
    category: 'DATA EXPORT',
    icon: 'fa-solid fa-file-export',
    items: [
      { label: 'Staff Master Data Export', panel: 'panelStaffExport' },
      { label: 'Patient Data Export', panel: 'panelGeneric' },
    ]
  },
  {
    category: 'GENERAL',
    icon: 'fa-solid fa-layer-group',
    items: [
      { label: 'Dashboard', panel: 'panelGeneric' },
      { label: 'Notifications', panel: 'panelGeneric' },
    ]
  },
  {
    category: 'SETUP',
    icon: 'fa-solid fa-sliders',
    items: [
      { label: 'Staff', panel: 'panelStaff', favourite: true },
      { label: 'Departments', panel: 'panelGeneric' },
      { label: 'Doctors', panel: 'panelGeneric' },
      { label: 'Ward Configuration', panel: 'panelGeneric' },
    ]
  },
  {
    category: 'REPORTS',
    icon: 'fa-solid fa-chart-bar',
    items: [
      { label: 'Patient Report', panel: 'panelGeneric' },
      { label: 'Revenue Report', panel: 'panelGeneric' },
    ]
  },
  {
    category: 'ANALYTICS',
    icon: 'fa-solid fa-chart-line',
    items: [
      { label: 'OPD Analytics', panel: 'panelGeneric' },
      { label: 'Staff Analytics', panel: 'panelGeneric' },
    ]
  },
  {
    category: 'DATA EXPORT',
    icon: 'fa-solid fa-download',
    items: [
      { label: 'IPD Data Export', panel: 'panelGeneric' },
    ]
  },
];

// ══ ELEMENT REFS ────────────────────────────
const sidebar = document.getElementById('sidebar');
const collapseBtn = document.getElementById('collapseBtn');
const sidebarToggle = document.getElementById('sidebarToggle');
const moduleSearch = document.getElementById('moduleSearch');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const searchIconBtn = document.getElementById('searchIconBtn');
const moduleNav = document.getElementById('moduleNav');
const searchResults = document.getElementById('searchResults');
const tabsScroll = document.getElementById('tabsScroll');
const azBtn = document.getElementById('azBtn');

// ══ SIDEBAR COLLAPSE ────────────────────────
let isSidebarCollapsed = false;

function toggleSidebar() {
  isSidebarCollapsed = !isSidebarCollapsed;
  sidebar.classList.toggle('collapsed', isSidebarCollapsed);
  collapseBtn.textContent = isSidebarCollapsed ? '»' : '«';
}

collapseBtn.addEventListener('click', toggleSidebar);
sidebarToggle.addEventListener('click', toggleSidebar);

// ══ SEARCH ──────────────────────────────────
moduleSearch.addEventListener('input', handleSearch);

function handleSearch() {
  const query = moduleSearch.value.trim().toLowerCase();

  if (query === '') {
    // Restore normal view
    clearSearchBtn.style.display = 'none';
    searchIconBtn.style.display = '';
    moduleNav.style.display = 'flex';
    searchResults.style.display = 'none';
    searchResults.innerHTML = '';
    return;
  }

  // Show clear button, hide search icon
  clearSearchBtn.style.display = '';
  searchIconBtn.style.display = 'none';

  // Switch views
  moduleNav.style.display = 'none';
  searchResults.style.display = 'flex';

  // Build grouped results
  let html = '';
  MODULE_DATA.forEach((group, gi) => {
    const matches = group.items.filter(item =>
      item.label.toLowerCase().includes(query)
    );

    // Only show categories that have at least one matching item
    if (matches.length === 0) return;

    html += `
      <div class="srch-group">
        <div class="srch-group-header expanded" onclick="toggleSrchGroup(this)">
          <i class="${group.icon} grp-icon"></i>
          <span class="grp-label">${group.category}</span>
          <i class="fa-solid fa-chevron-down grp-chevron"></i>
        </div>
        <div class="srch-sub-items open">
          ${matches.map(item => `
            <div class="srch-sub-item"
                 onclick="openSubItem('${item.label}', '${item.panel}', this)">
              <span>${item.label}</span>
              ${item.favourite ? '<i class="fa-regular fa-star srch-star"></i>' : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  });

  searchResults.innerHTML = html;
}

function toggleSrchGroup(header) {
  header.classList.toggle('expanded');
  const subItems = header.nextElementSibling;
  subItems.classList.toggle('open');
}

function clearSearch() {
  moduleSearch.value = '';
  handleSearch();
  moduleSearch.focus();
}

// ══ OPEN SUB-ITEM ────────────────────────────
function openSubItem(label, panelId, el) {
  // Mark active
  document.querySelectorAll('.srch-sub-item').forEach(s => s.classList.remove('active'));
  el.classList.add('active');

  // Open tab
  openTab(label, panelId);
}

// ══ CONTENT PANELS ──────────────────────────
const ALL_PANELS = ['panelDefault', 'panelStaff', 'panelStaffAppt', 'panelStaffExport', 'panelGeneric', 'panelStaffMaster'];

function showPanel(panelId, label) {
  ALL_PANELS.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  if (panelId === 'panelGeneric') {
    document.getElementById('genericPanelTitle').textContent = label;
    document.getElementById('genericLoadingText').textContent = 'Loading ' + label + '...';
  }

  const target = document.getElementById(panelId);
  if (target) target.style.display = 'flex';
}

// ══ TABS ────────────────────────────────────
let tabCounter = 100;
// Map: tabId → panelId/label info
const tabPanelMap = {};

// Static tabs already in HTML
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => activateTab(tab));
});

function openTab(name, panelId) {
  // Check if tab already exists
  const existing = [...tabsScroll.querySelectorAll('.tab')].find(t =>
    t.querySelector('.tab-title').textContent === name
  );
  if (existing) {
    activateTab(existing);
    showPanel(panelId || 'panelDefault', name);
    return;
  }

  tabCounter++;
  const id = 'tab-dyn-' + tabCounter;

  const tab = document.createElement('div');
  tab.className = 'tab';
  tab.id = id;
  tab.innerHTML = `
    <span class="tab-title">${name}</span>
    <button class="tab-close" onclick="closeTab('${id}')">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;
  tab.addEventListener('click', () => {
    activateTab(tab);
    const info = tabPanelMap[id];
    if (info) showPanel(info.panelId, info.name);
  });

  tabPanelMap[id] = { panelId: panelId || 'panelGeneric', name };
  tabsScroll.appendChild(tab);
  activateTab(tab);
  showPanel(panelId || 'panelGeneric', name);
}

function addTab() {
  tabCounter++;
  const id = 'tab-dyn-' + tabCounter;
  const tab = document.createElement('div');
  tab.className = 'tab new-tab-placeholder';
  tab.id = id;
  tab.innerHTML = `
    <span class="tab-title">New Tab</span>
    <button class="tab-close" onclick="closeTab('${id}')">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;
  tab.addEventListener('click', () => activateTab(tab));
  tabPanelMap[id] = { panelId: 'panelDefault', name: 'New Tab' };
  tabsScroll.appendChild(tab);
  activateTab(tab);
  showPanel('panelDefault', 'New Tab');
}

function activateTab(tabEl) {
  tabsScroll.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tabEl.classList.add('active');
  tabEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
}

function closeTab(id) {
  const tab = document.getElementById(id);
  if (!tab) return;
  const wasActive = tab.classList.contains('active');
  delete tabPanelMap[id];
  tab.remove();

  if (wasActive) {
    const remaining = tabsScroll.querySelectorAll('.tab');
    if (remaining.length > 0) {
      const last = remaining[remaining.length - 1];
      activateTab(last);
      const info = tabPanelMap[last.id];
      showPanel(info ? info.panelId : 'panelDefault', info ? info.name : '');
    } else {
      showPanel('panelDefault', '');
    }
  }
}

function closeTabByName(name) {
  const existing = [...tabsScroll.querySelectorAll('.tab')].find(t =>
    t.querySelector('.tab-title').textContent === name
  );
  if (existing) {
    closeTab(existing.id);
  }
}

// ══ MODULE ITEM ACTIVE (original sidebar items) ──
const modItems = document.querySelectorAll('.mod-item');
modItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    modItems.forEach(m => m.classList.remove('active'));
    item.classList.add('active');
    const tabName = item.dataset.tab || item.querySelector('.mod-label').textContent;
    openTab(tabName, 'panelGeneric');
  });
});

// ══ A-Z SORT ────────────────────────────────
let sortedAZ = false;
azBtn.addEventListener('click', () => {
  const items = [...moduleNav.querySelectorAll('.mod-item')];
  sortedAZ = !sortedAZ;
  items.sort((a, b) => {
    const ta = a.querySelector('.mod-label').textContent;
    const tb = b.querySelector('.mod-label').textContent;
    return sortedAZ ? ta.localeCompare(tb) : 0;
  });
  items.forEach(item => moduleNav.appendChild(item));
  azBtn.style.color = sortedAZ ? 'var(--blue-primary)' : '';
});

// ══ STAFF DUMMY DATA ─────────────────────────
const STAFF_DATA = [
  {
    code: 'OPT-0324', title: '', name: 'Dhruv Agarwal', uhid: '100001', loginId: '100001', unit: 'KRM – Koramangala', speciality: 'Fertility', category: 'Medical', roles: 'Doctor,Base User Role,HO-Contact Center', active: 1
  },
  {
    code: 'OPT-0324', title: '', name: 'Dhruv Agarwal', uhid: '100001', loginId: 'tejcreate', unit: 'KRM – Koramangala', speciality: 'Fertility', category: 'Medical', roles: 'Doctor,Base User Role,HO-Contact Center', active: 1
  },
  {
    code: 'OPT-0325', title: 'Mr.', name: 'Auto Nick Ács Ferenc', uhid: '100002', loginId: '100002', unit: 'HSR – HSR Layout', speciality: 'Andrology', category: 'Medical', roles: 'Admin,Base User Role,Lab Sample Collection,Sub Store', active: 1
  },
  {
    code: 'OPT-0326', title: 'Ms.', name: 'Nguyen Van A', uhid: '100003', loginId: '100003', unit: 'KRM – Koramangala', speciality: 'Gynaecology', category: 'Medical', roles: 'Base User Role,Nurse,Ward In-Charge', active: 1
  },
  {
    code: 'OPT-0327', title: 'Mr.', name: 'John Doe', uhid: '100004', loginId: '100004', unit: 'BLR – Bangalore East', speciality: 'Embryology', category: 'Medical', roles: 'Doctor,Lab Sample Collection,Center Manager', active: 1
  },
  {
    code: 'OPT-0328', title: 'Mr.', name: 'James Butler', uhid: '100005', loginId: '100005', unit: 'KRM – Koramangala', speciality: 'Nursing', category: 'Para-Medical', roles: 'Nurse,Base User Role,Sub Store', active: 1
  },
  {
    code: 'OPT-0329', title: 'Mr.', name: 'John David', uhid: '100006', loginId: '100006', unit: 'HSR – HSR Layout', speciality: 'Fertility', category: 'Medical', roles: 'Doctor,HO-Contact Center', active: 1
  },
  {
    code: 'OPT-0330', title: 'Mr.', name: 'Robert Brown', uhid: '100007', loginId: '100007', unit: 'BLR – Bangalore East', speciality: 'Andrology', category: 'Administrative', roles: 'Admin,Base User Role,Receptionist', active: 1
  },
  {
    code: 'OPT-0331', title: 'Ms.', name: 'Brandy Johnson', uhid: '100008', loginId: '100008', unit: 'KRM – Koramangala', speciality: 'Gynaecology', category: 'Medical', roles: 'Doctor,Lab Sample Collection,Base User Role', active: 1
  },
  {
    code: 'OPT-0332', title: 'Mr.', name: 'Travis Kelce', uhid: '100009', loginId: '100009', unit: 'HSR – HSR Layout', speciality: 'Nursing', category: 'Para-Medical', roles: 'Nurse,Ward In-Charge,Sub Store', active: 1
  },
];

// ══ STAFF FORM ACTIONS ───────────────────────
function staffSearch() {
  const nameQ = document.getElementById('staffName').value.trim().toLowerCase();
  const codeQ = document.getElementById('staffCode').value.trim().toLowerCase();
  const loginIdQ = document.getElementById('staffLoginId').value.trim().toLowerCase();
  const roleQ = document.getElementById('staffRole').value.toLowerCase();
  const specQ = document.getElementById('staffSpeciality').value.toLowerCase();
  const unitQ = document.getElementById('staffUnit').value.toLowerCase();
  const catQ = document.getElementById('staffCategory').value.toLowerCase();
  const statusQ = document.querySelector('input[name="staffStatus"]:checked').value;
  const resultsEl = document.getElementById('staffResults');

  // Brief loading flash
  resultsEl.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;padding:14px 0;color:#6b7494;font-size:12px;">
      <div class="loading-spinner"></div><span>Searching...</span>
    </div>`;

  setTimeout(() => {
    // Filter
    let filtered = STAFF_DATA.filter(s => {
      if (nameQ && !s.name.toLowerCase().includes(nameQ)) return false;
      if (codeQ && !s.code.toLowerCase().includes(codeQ)) return false;
      if (loginIdQ && !s.loginId.toLowerCase().includes(loginIdQ)) return false;
      if (roleQ && !s.roles.toLowerCase().includes(roleQ)) return false;
      if (specQ && !s.speciality.toLowerCase().includes(specQ)) return false;
      if (unitQ && !s.unit.toLowerCase().includes(unitQ)) return false;
      if (catQ && !s.category.toLowerCase().includes(catQ)) return false;

      // Filter by Active/Inactive
      if (statusQ === 'active' && s.active !== 1) return false;
      if (statusQ === 'inactive' && s.active !== 0) return false;

      return true;
    });

    if (filtered.length === 0) {
      resultsEl.innerHTML = `
        <div class="staff-no-results">
          No staff records found matching the selected criteria.
          <small>Try adjusting filters or leaving fields blank to search all staff.</small>
        </div>`;
      return;
    }

    // Build table
    const rows = filtered.map((s, i) => `
      <tr class="sr-row" onclick="selectStaffRow(this)">
        <td>${s.code}</td>
        <td>${s.title}</td>
        <td class="sr-name">${s.name}</td>
        <td>${s.uhid}</td>
        <td><a href="#" class="login-id-link" onclick="openStaffMaster('${s.loginId}'); event.stopPropagation();">${s.loginId}</a></td>
        <td>${s.unit}</td>
        <td>${s.speciality}</td>
        <td>${s.category}</td>
        <td class="sr-roles">${s.roles}</td>
        <td class="sr-active" style="text-align:center">${s.active}</td>
      </tr>
    `).join('');

    resultsEl.innerHTML = `
      <div class="sr-table-wrap">
        <div class="sr-actions-bar">
           <i class="fa-solid fa-file-export sr-action-icon" title="Export"></i>
           <i class="fa-solid fa-print sr-action-icon" title="Print"></i>
           <i class="fa-solid fa-file-excel sr-action-icon" title="Excel"></i>
           <i class="fa-solid fa-file-pdf sr-action-icon" title="PDF"></i>
        </div>
        <table class="sr-table">
          <thead>
            <tr>
              <th>CODE</th>
              <th>Title</th>
              <th>NAME</th>
              <th>UHID</th>
              <th>Login ID</th>
              <th>PRIMARY Unit</th>
              <th>Specility</th>
              <th>Category</th>
              <th>Roles</th>
              <th style="text-align:center">ACTIVE</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="sr-count">1 - ${filtered.length} of ${filtered.length} records</div>
      </div>`;
  }, 400);
}

function selectStaffRow(row) {
  document.querySelectorAll('.sr-row').forEach(r => r.classList.remove('selected'));
  row.classList.add('selected');
}

function staffRefresh() {
  ['staffName', 'staffCode', 'staffLoginId'].forEach(id => {
    document.getElementById(id).value = '';
  });
  ['staffSpeciality', 'staffUnit', 'staffRole', 'staffCategory'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.querySelector('input[name="staffStatus"][value="active"]').checked = true;
  const results = document.getElementById('staffResults');
  if (results) results.innerHTML = '';
}

function openStaffMaster(loginId) {
  const staff = STAFF_DATA.find(s => s.loginId === loginId);
  if (!staff) return;

  // Set the hidden ID
  document.getElementById('smMasterLoginId').value = loginId;

  // Set the Active and User checkboxes based on staff data
  // For the sake of this demo, we assume 1 means Active and 0 means Inactive.
  document.getElementById('smMasterActive').checked = (staff.active == 1);
  document.getElementById('smMasterIsUser').checked = staff.roles.includes('Base User Role');

  // Open the tab
  openTab('Staff Master', 'panelStaffMaster');
}

function saveStaffMaster() {
  const loginId = document.getElementById('smMasterLoginId').value;
  if (!loginId) {
    closeTabByName('Staff Master');
    return; // nothing to save
  }

  const staffIndex = STAFF_DATA.findIndex(s => s.loginId === loginId);
  if (staffIndex > -1) {
    // Update the active status and Role string based on the checkboxes in the form
    const isActive = document.getElementById('smMasterActive').checked;
    const isUser = document.getElementById('smMasterIsUser').checked;

    STAFF_DATA[staffIndex].active = isActive ? 1 : 0;

    // Simulate updating "Base User Role" based on the "Is a User" checkbox
    let rolesArray = STAFF_DATA[staffIndex].roles.split(',').map(r => r.trim());
    const userRoleIndex = rolesArray.indexOf('Base User Role');
    if (isUser && userRoleIndex === -1) {
      rolesArray.push('Base User Role');
    } else if (!isUser && userRoleIndex > -1) {
      rolesArray.splice(userRoleIndex, 1);
    }
    STAFF_DATA[staffIndex].roles = rolesArray.join(',');
  }

  // Close the tab and trigger search to refresh the UI table
  closeTabByName('Staff Master');
  staffSearch();
}

function doLogin() {
  const overlay = document.getElementById('loginOverlay');
  const mainApp = document.getElementById('mainApp');

  if (overlay) overlay.style.display = 'none';
  if (mainApp) mainApp.style.display = 'block';
}

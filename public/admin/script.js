document.addEventListener('DOMContentLoaded', () => {
  const API_BASE = window.location.origin;

  // Active State data
  let allInquiries = [];
  let colorCatalog = [];
  let allDealers = [];
  let activeInquiry = null;

  // Charts references
  let distributionChartInstance = null;
  let projectSplitChartInstance = null;

  // Setup Chart.js global defaults for Dark Mode
  if (typeof Chart !== 'undefined') {
    Chart.defaults.color = '#9CA3AF'; // Muted gray text
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.06)'; // Subtle grid borders
  }

  // Auth DOM Elements
  const adminLogin = document.getElementById('adminLogin');
  const adminDashboard = document.getElementById('adminDashboard');
  const loginForm = document.getElementById('loginForm');
  const btnLoginSubmit = document.getElementById('btnLoginSubmit');
  const loginStatusMessage = document.getElementById('loginStatusMessage');
  const btnSignOut = document.getElementById('btnSignOut');

  // Dashboard DOM Elements
  const tabTitle = document.getElementById('tabTitle');
  const tabSubtitle = document.getElementById('tabSubtitle');
  const btnRefresh = document.getElementById('btnRefreshData');
  const sidebarPendingBadge = document.getElementById('sidebarPendingBadge');
  
  // Dashboard stats card elements
  const statTotalLeads = document.getElementById('statTotalLeads');
  const statPendingLeads = document.getElementById('statPendingLeads');
  const statPopularColor = document.getElementById('statPopularColor');
  const statPopularColorCount = document.getElementById('statPopularColorCount');
  const statConversion = document.getElementById('statConversion');
  const recentInquiriesBody = document.getElementById('recentInquiriesBody');
  const btnGoToInquiries = document.getElementById('btnGoToInquiries');

  // Inquiries tab elements
  const allInquiriesBody = document.getElementById('allInquiriesBody');
  const inqSearchInput = document.getElementById('inqSearchInput');
  const statusFilter = document.getElementById('statusFilter');

  // Palette Manager elements
  const colorsEditorGrid = document.getElementById('colorsEditorGrid');

  // Detail Modal elements
  const modal = document.getElementById('inquiryModal');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const modalClientName = document.getElementById('modalClientName');
  const modalClientEmail = document.getElementById('modalClientEmail');
  const modalClientPhone = document.getElementById('modalClientPhone');
  const modalProjectType = document.getElementById('modalProjectType');
  const modalPreferredColor = document.getElementById('modalPreferredColor');
  const modalTimestamp = document.getElementById('modalTimestamp');
  const modalMessageText = document.getElementById('modalMessageText');
  const modalStatusSelect = document.getElementById('modalStatusSelect');
  const btnDeleteInquiry = document.getElementById('btnDeleteInquiry');

  // Current Date display
  document.getElementById('currentDateIndicator').textContent = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Check Authentication Status on Startup
  checkAuthentication();

  function checkAuthentication() {
    const token = sessionStorage.getItem('adminToken');
    if (token) {
      // Authenticated
      adminLogin.style.display = 'none';
      adminDashboard.style.display = 'flex';
      loadData();
    } else {
      // Unauthenticated
      adminLogin.style.display = 'flex';
      adminDashboard.style.display = 'none';
    }
  }

  // Handle Login Form Submission
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;

      btnLoginSubmit.classList.add('loading');
      btnLoginSubmit.disabled = true;
      loginStatusMessage.className = 'login-status-message';
      loginStatusMessage.style.display = 'none';

      try {
        const response = await fetch(`${API_BASE}/api/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          // Success login
          sessionStorage.setItem('adminToken', result.token);
          
          // Smooth transition to dashboard
          adminLogin.style.display = 'none';
          adminDashboard.style.display = 'flex';
          
          // Fetch records
          loadData();
        } else {
          throw new Error(result.error || 'Authentication rejected.');
        }
      } catch (err) {
        loginStatusMessage.textContent = err.message || 'Login connection failed.';
        loginStatusMessage.classList.add('error');
      } finally {
        btnLoginSubmit.classList.remove('loading');
        btnLoginSubmit.disabled = false;
      }
    });
  }

  // Handle Sign Out Action
  if (btnSignOut) {
    btnSignOut.addEventListener('click', (e) => {
      e.preventDefault();
      sessionStorage.removeItem('adminToken');
      checkAuthentication();
    });
  }

  // Helper helper to generate Authorization header mapping
  function getAuthHeaders() {
    const token = sessionStorage.getItem('adminToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    };
  }

  // 1. Navigation / Tab Switching
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  const tabPanes = document.querySelectorAll('.tab-pane');

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      if (item.classList.contains('logout-btn') || item.classList.contains('return-home')) return;
      
      e.preventDefault();
      const tabName = item.getAttribute('data-tab');

      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      tabPanes.forEach(pane => pane.classList.remove('active'));
      
      if (tabName === 'dashboard') {
        document.getElementById('tabContentDashboard').classList.add('active');
        tabTitle.textContent = 'Dashboard Overview';
        tabSubtitle.textContent = 'Real-time statistics, lead logs, and palette metrics.';
      } else if (tabName === 'inquiries') {
        document.getElementById('tabContentInquiries').classList.add('active');
        tabTitle.textContent = 'Bespoke Consultation Requests';
        tabSubtitle.textContent = 'Review, update, and resolve luxury client inquiries.';
      } else if (tabName === 'colors') {
        document.getElementById('tabContentColors').classList.add('active');
        tabTitle.textContent = 'Palette Manager';
        tabSubtitle.textContent = 'Monitor curations displayed on public interior tools.';
      } else if (tabName === 'dealers') {
        document.getElementById('tabContentDealers').classList.add('active');
        tabTitle.textContent = 'Dealer Showroom Network';
        tabSubtitle.textContent = 'Register and manage physical stores and GPS coordinates on live map.';
      } else if (tabName === 'products') {
        document.getElementById('tabContentProducts').classList.add('active');
        tabTitle.textContent = 'Products Catalog Manager';
        tabSubtitle.textContent = 'Add, edit, view, and delete items inside the architectural collections catalog.';
      } else if (tabName === 'themes') {
        document.getElementById('tabContentThemes').classList.add('active');
        tabTitle.textContent = 'Festive Theme Plate Manager';
        tabSubtitle.textContent = 'Activate cultural decorative themes on the public portal for Chinese or Khmer New Year.';
      }
    });
  });

  if (btnGoToInquiries) {
    btnGoToInquiries.addEventListener('click', () => {
      const inquiriesNavItem = document.querySelector('.sidebar-nav .nav-item[data-tab="inquiries"]');
      if (inquiriesNavItem) inquiriesNavItem.click();
    });
  }

  // 2. Fetch all system data
  let allProducts = [];
  async function loadData() {
    try {
      btnRefresh.querySelector('i').classList.add('fa-spin');

      // Pre-load active theme configurations
      loadActiveThemeSetting();

      // Fetch colors (public), inquiries (protected), dealers (public), and products (public)
      const [inqRes, colorRes, dealerRes, productRes] = await Promise.all([
        fetch(`${API_BASE}/api/inquiries`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE}/api/colors`),
        fetch(`${API_BASE}/api/dealers`),
        fetch(`${API_BASE}/api/products`)
      ]);

      if (inqRes.status === 401) {
        // Token expired/invalid, kick to login
        sessionStorage.removeItem('adminToken');
        checkAuthentication();
        return;
      }

      allInquiries = await inqRes.json();
      colorCatalog = await colorRes.json();
      allDealers = await dealerRes.json();
      allProducts = await productRes.json();

      updateDashboardStats();
      renderRecentTable();
      renderInquiriesTable();
      renderPaletteManager();
      renderDealersTable();
      renderProductsTable();
      renderCharts();

      const pendingCount = allInquiries.filter(i => i.status === 'pending').length;
      sidebarPendingBadge.textContent = pendingCount;
      sidebarPendingBadge.style.display = pendingCount > 0 ? 'inline-block' : 'none';

    } catch (err) {
      console.error('Error fetching dashboard records:', err);
    } finally {
      setTimeout(() => {
        btnRefresh.querySelector('i').classList.remove('fa-spin');
      }, 500);
    }
  }

  btnRefresh.addEventListener('click', loadData);

  // 3. Update Dashboard Stats Cards
  function updateDashboardStats() {
    statTotalLeads.textContent = allInquiries.length;
    
    const pendingCount = allInquiries.filter(i => i.status === 'pending').length;
    statPendingLeads.textContent = pendingCount;

    const resolvedCount = allInquiries.filter(i => i.status === 'resolved').length;
    const rate = allInquiries.length > 0 ? Math.round((resolvedCount / allInquiries.length) * 100) : 0;
    statConversion.textContent = `${rate}%`;

    const colorCounts = {};
    allInquiries.forEach(inq => {
      if (inq.preferredColor && inq.preferredColor !== 'None selected') {
        colorCounts[inq.preferredColor] = (colorCounts[inq.preferredColor] || 0) + 1;
      }
    });

    let popularName = 'None';
    let popularMax = 0;
    for (const [name, count] of Object.entries(colorCounts)) {
      if (count > popularMax) {
        popularMax = count;
        popularName = name;
      }
    }
    
    statPopularColor.textContent = popularName;
    statPopularColorCount.textContent = `${popularMax} consultation request(s)`;
  }

  // Formatting date helper
  function formatDate(isoString) {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // 4. Render Recent Inquiries (Dashboard overview)
  function renderRecentTable() {
    recentInquiriesBody.innerHTML = '';
    const recents = allInquiries.slice(0, 5);

    if (recents.length === 0) {
      recentInquiriesBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center" style="padding: 40px; color: var(--color-text-muted);">
            No client inquiries received yet.
          </td>
        </tr>
      `;
      return;
    }

    recents.forEach(inq => {
      const color = colorCatalog.find(c => c.name.toLowerCase() === inq.preferredColor.toLowerCase());
      const colorHex = color ? color.hex : '#ECEAE6';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="client-info">
            <span class="client-name">${inq.name}</span>
            <span class="client-email">${inq.email}</span>
          </div>
        </td>
        <td class="badge-text">${inq.projectType}</td>
        <td>
          <div class="color-dot-indicator">
            <span class="color-dot" style="background-color: ${colorHex}"></span>
            <span>${inq.preferredColor}</span>
          </div>
        </td>
        <td>
          <span class="status-pill ${inq.status}">${inq.status}</span>
        </td>
        <td>${formatDate(inq.timestamp)}</td>
        <td>
          <div class="actions-cell">
            <button class="btn-action btn-view" data-id="${inq.id}" title="Review Details">
              <i class="fa-solid fa-expand"></i>
            </button>
          </div>
        </td>
      `;

      tr.querySelector('.btn-view').addEventListener('click', () => {
        openDetailModal(inq);
      });

      recentInquiriesBody.appendChild(tr);
    });
  }

  // 5. Render Main Inquiries Table (with search + status filters)
  function renderInquiriesTable() {
    allInquiriesBody.innerHTML = '';

    const searchTerm = inqSearchInput.value.toLowerCase();
    const statusVal = statusFilter.value;

    const filtered = allInquiries.filter(inq => {
      const matchesSearch = 
        inq.name.toLowerCase().includes(searchTerm) ||
        inq.email.toLowerCase().includes(searchTerm) ||
        inq.message.toLowerCase().includes(searchTerm) ||
        (inq.phone && inq.phone.includes(searchTerm));
      
      const matchesStatus = statusVal === 'all' || inq.status === statusVal;

      return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
      allInquiriesBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center" style="padding: 60px; color: var(--color-text-muted);">
            No matching consultation inquiries found.
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach(inq => {
      const color = colorCatalog.find(c => c.name.toLowerCase() === inq.preferredColor.toLowerCase());
      const colorHex = color ? color.hex : '#ECEAE6';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="white-space: nowrap;">${formatDate(inq.timestamp)}</td>
        <td>
          <div class="client-info">
            <span class="client-name">${inq.name}</span>
            <span class="client-email">${inq.email}</span>
            ${inq.phone ? `<span class="client-email"><i class="fa-solid fa-phone" style="font-size: 0.7rem;"></i> ${inq.phone}</span>` : ''}
          </div>
        </td>
        <td class="badge-text">${inq.projectType}</td>
        <td>
          <div class="color-dot-indicator">
            <span class="color-dot" style="background-color: ${colorHex}"></span>
            <span>${inq.preferredColor}</span>
          </div>
        </td>
        <td>
          <div style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 300;" title="${inq.message}">
            ${inq.message}
          </div>
        </td>
        <td>
          <span class="status-pill ${inq.status}">${inq.status}</span>
        </td>
        <td>
          <div class="actions-cell">
            <button class="btn-action btn-view" data-id="${inq.id}" title="Review Details">
              <i class="fa-solid fa-expand"></i>
            </button>
          </div>
        </td>
      `;

      tr.querySelector('.btn-view').addEventListener('click', () => {
        openDetailModal(inq);
      });

      allInquiriesBody.appendChild(tr);
    });
  }

  inqSearchInput.addEventListener('input', renderInquiriesTable);
  statusFilter.addEventListener('change', renderInquiriesTable);

  // 6. Render Palette Manager Preview Cards
  function renderPaletteManager() {
    colorsEditorGrid.innerHTML = '';

    colorCatalog.forEach(color => {
      const card = document.createElement('div');
      card.className = 'color-edit-card';
      card.innerHTML = `
        <div class="color-preview-banner" style="background-color: ${color.hex}"></div>
        <div class="color-edit-content">
          <div class="color-edit-header">
            <h4>${color.name}</h4>
            <span class="badge" style="background-color: var(--color-accent-light); color: var(--color-accent);">${color.category}</span>
          </div>
          <p class="color-edit-desc">${color.description}</p>
          <div class="color-edit-meta">
            <div><strong>Hex:</strong> <code>${color.hex}</code></div>
            <div><strong>Text Theme:</strong> ${color.textColor === '#FFFFFF' ? 'Light text' : 'Dark text'}</div>
          </div>
        </div>
      `;
      colorsEditorGrid.appendChild(card);
    });
  }

  // 7. Modal details panel controllers
  function openDetailModal(inquiry) {
    activeInquiry = inquiry;

    modalClientName.textContent = inquiry.name;
    modalClientEmail.textContent = inquiry.email;
    modalClientPhone.textContent = inquiry.phone || 'Not provided';
    modalProjectType.textContent = inquiry.projectType;
    modalPreferredColor.textContent = inquiry.preferredColor;
    modalTimestamp.textContent = new Date(inquiry.timestamp).toLocaleString();
    modalMessageText.textContent = inquiry.message;
    modalStatusSelect.value = inquiry.status;

    modal.style.display = 'flex';
  }

  function closeModal() {
    modal.style.display = 'none';
    activeInquiry = null;
  }

  btnCloseModal.addEventListener('click', closeModal);
  
  window.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Handle status update
  modalStatusSelect.addEventListener('change', async () => {
    if (!activeInquiry) return;
    
    const newStatus = modalStatusSelect.value;
    
    try {
      const response = await fetch(`${API_BASE}/api/inquiries/${activeInquiry.id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        loadData();
      } else {
        alert('Failed to update inquiry status');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to backend.');
    }
  });

  // Handle delete inquiry
  btnDeleteInquiry.addEventListener('click', async () => {
    if (!activeInquiry) return;
    if (!confirm(`Are you sure you want to delete the inquiry from ${activeInquiry.name}? This action is irreversible.`)) return;

    try {
      const response = await fetch(`${API_BASE}/api/inquiries/${activeInquiry.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        closeModal();
        loadData();
      } else {
        alert('Failed to delete inquiry');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to delete API.');
    }
  });

  // 8. Render Charts using Chart.js (with Dark Mode styling overrides)
  function renderCharts() {
    // 8a. Color interest distribution
    const colorInterests = {};
    colorCatalog.forEach(c => {
      colorInterests[c.name] = 0;
    });

    allInquiries.forEach(inq => {
      if (inq.preferredColor && colorInterests[inq.preferredColor] !== undefined) {
        colorInterests[inq.preferredColor]++;
      }
    });

    const colorLabels = Object.keys(colorInterests);
    const colorCounts = Object.values(colorInterests);
    const colorHexes = colorLabels.map(label => {
      const color = colorCatalog.find(c => c.name === label);
      return color ? color.hex : '#ECEAE6';
    });

    if (distributionChartInstance) {
      distributionChartInstance.destroy();
    }

    const distCtx = document.getElementById('colorDistributionChart').getContext('2d');
    distributionChartInstance = new Chart(distCtx, {
      type: 'bar',
      data: {
        labels: colorLabels,
        datasets: [{
          label: 'Client Consultation Inquiries',
          data: colorCounts,
          backgroundColor: colorHexes,
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            }
          },
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });

    // 8b. Project Type breakdown
    const residentialCount = allInquiries.filter(i => i.projectType === 'residential').length;
    const commercialCount = allInquiries.filter(i => i.projectType === 'commercial').length;
    const heritageCount = allInquiries.filter(i => i.projectType === 'heritage').length;

    if (projectSplitChartInstance) {
      projectSplitChartInstance.destroy();
    }

    const splitCtx = document.getElementById('projectSplitChart').getContext('2d');
    projectSplitChartInstance = new Chart(splitCtx, {
      type: 'doughnut',
      data: {
        labels: ['Residential', 'Commercial', 'Heritage'],
        datasets: [{
          data: [residentialCount, commercialCount, heritageCount],
          backgroundColor: [
            '#C5A059',          // Gold
            '#3B82F6',          // Muted blue
            '#4B5563'           // Dark gray
          ],
          borderColor: '#0F162A', // Match card background
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              color: '#9CA3AF',
              font: {
                family: 'Inter',
                size: 11
              }
            }
          }
        },
        cutout: '70%'
      }
    });
  }

  // 9. Render Dealers List Table
  function renderDealersTable() {
    const tableBody = document.getElementById('dealersTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (allDealers.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center" style="padding: 30px; color: var(--color-text-muted);">
            No showrooms registered.
          </td>
        </tr>
      `;
      return;
    }

    allDealers.forEach(dealer => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight: 500; color: var(--color-white);">${dealer.name}</td>
        <td>${dealer.address}</td>
        <td><code>${dealer.lat}, ${dealer.lng}</code></td>
        <td>${dealer.phone || '<span style="color:var(--color-text-muted)">-</span>'}</td>
        <td>
          <button class="btn-delete-dealer" data-id="${dealer.id}">
            <i class="fa-solid fa-trash-can"></i> Delete
          </button>
        </td>
      `;

      tr.querySelector('.btn-delete-dealer').addEventListener('click', () => {
        deleteDealer(dealer);
      });

      tableBody.appendChild(tr);
    });
  }

  // Delete dealer call
  async function deleteDealer(dealer) {
    if (!confirm(`Are you sure you want to delete showroom "${dealer.name}"? This action is irreversible.`)) return;

    try {
      const response = await fetch(`${API_BASE}/api/dealers/${dealer.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        loadData();
      } else {
        alert('Failed to delete dealer location');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to dealer API.');
    }
  }

  // Handle Add Dealer Form submission
  const addDealerForm = document.getElementById('addDealerForm');
  const dealerFormStatus = document.getElementById('dealerFormStatus');
  const btnSubmitDealer = document.getElementById('btnSubmitDealer');

  if (addDealerForm) {
    addDealerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('dealerName').value.trim();
      const address = document.getElementById('dealerAddress').value.trim();
      const lat = parseFloat(document.getElementById('dealerLat').value);
      const lng = parseFloat(document.getElementById('dealerLng').value);
      const phone = document.getElementById('dealerPhone').value.trim();

      btnSubmitDealer.disabled = true;
      btnSubmitDealer.classList.add('loading');
      dealerFormStatus.className = '';
      dealerFormStatus.style.display = 'none';

      try {
        const response = await fetch(`${API_BASE}/api/dealers`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ name, address, lat, lng, phone })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          dealerFormStatus.textContent = 'Showroom registered successfully!';
          dealerFormStatus.classList.add('success');
          addDealerForm.reset();
          loadData();
        } else {
          throw new Error(result.error || 'Failed to register showroom.');
        }
      } catch (err) {
        dealerFormStatus.textContent = err.message || 'Connection failure.';
        dealerFormStatus.classList.add('error');
      } finally {
        btnSubmitDealer.disabled = false;
        btnSubmitDealer.classList.remove('loading');
      }
    });
  }

  // 6. Products management CRUD
  function renderProductsTable() {
    const tableBody = document.getElementById('productsTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (allProducts.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--color-text-muted); padding: 20px;">No products found in database.</td></tr>`;
      return;
    }
    
    allProducts.forEach(product => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="product-details-cell" style="display: flex; align-items: center; gap: 12px; border-bottom: none;">
          <img src="${product.image}" alt="${product.name}" style="width: 42px; height: 42px; object-fit: contain; background: rgba(255,255,255,0.05); padding: 4px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1);" onerror="this.src='../assets/logo.png';">
          <div>
            <strong style="display: block; color: var(--color-white); font-size: 0.9rem;">${product.name}</strong>
            <span style="font-size: 0.75rem; color: var(--color-text-muted); display: block; max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${product.info || ''}</span>
          </div>
        </td>
        <td><span class="badge" style="background: rgba(197, 160, 89, 0.15); color: #C5A059; font-size: 0.75rem;">${product.category}</span></td>
        <td>
          <div style="font-size: 0.85rem; color: var(--color-white);">${product.spec}</div>
          <div style="font-size: 0.75rem; color: var(--color-text-muted);">${product.badge}</div>
        </td>
        <td>
          <div style="display: flex; gap: 10px;">
            <button class="btn-edit-product" style="background: rgba(197,160,89,0.15); border: 1px solid rgba(197,160,89,0.25); color: #C5A059; padding: 4px 10px; border-radius: 6px; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;">
              <i class="fa-solid fa-pen-to-square"></i> Edit
            </button>
            <button class="btn-delete-product" style="background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.25); color: #ef4444; padding: 4px 10px; border-radius: 6px; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;">
              <i class="fa-solid fa-trash-can"></i> Delete
            </button>
          </div>
        </td>
      `;
      
      tr.querySelector('.btn-edit-product').addEventListener('click', () => {
        editProduct(product);
      });
      tr.querySelector('.btn-delete-product').addEventListener('click', () => {
        deleteProduct(product);
      });
      
      tableBody.appendChild(tr);
    });
  }

  function editProduct(product) {
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productImage').value = product.image;
    document.getElementById('productBadge').value = product.badge;
    document.getElementById('productSpec').value = product.spec;
    document.getElementById('productInfo').value = product.info || '';
    document.getElementById('productFeatures').value = (product.features || []).join(', ');
    document.getElementById('productUsage').value = product.usage || '';
    document.getElementById('productPdf').value = product.pdf || '';

    document.getElementById('productFormTitle').textContent = `Edit Product: ${product.name}`;
    document.getElementById('btnSubmitProductText').textContent = 'Update Product';
    document.getElementById('btnCancelEditProduct').style.display = 'inline-block';
    
    document.getElementById('productFormTitle').scrollIntoView({ behavior: 'smooth' });
  }

  function resetProductForm() {
    const form = document.getElementById('productForm');
    if (form) form.reset();
    document.getElementById('productId').value = '';
    document.getElementById('productFormTitle').textContent = 'Add New Product';
    document.getElementById('btnSubmitProductText').textContent = 'Add Product';
    document.getElementById('btnCancelEditProduct').style.display = 'none';
  }

  const btnCancelEditProduct = document.getElementById('btnCancelEditProduct');
  if (btnCancelEditProduct) {
    btnCancelEditProduct.addEventListener('click', () => {
      resetProductForm();
    });
  }

  async function deleteProduct(product) {
    if (!confirm(`Are you sure you want to delete "${product.name}"? This action is irreversible.`)) return;
    
    try {
      const response = await fetch(`${API_BASE}/api/products/${product.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        loadData();
      } else {
        alert('Failed to delete product.');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to products API.');
    }
  }

  const productForm = document.getElementById('productForm');
  const productFormStatus = document.getElementById('productFormStatus');
  const btnSubmitProduct = document.getElementById('btnSubmitProduct');

  if (productForm) {
    productForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const productId = document.getElementById('productId').value;
      const name = document.getElementById('productName').value.trim();
      const category = document.getElementById('productCategory').value;
      const image = document.getElementById('productImage').value.trim();
      const badge = document.getElementById('productBadge').value.trim();
      const spec = document.getElementById('productSpec').value.trim();
      const info = document.getElementById('productInfo').value.trim();
      const features = document.getElementById('productFeatures').value.trim();
      const usage = document.getElementById('productUsage').value.trim();
      const pdf = document.getElementById('productPdf').value.trim();

      btnSubmitProduct.disabled = true;
      btnSubmitProduct.classList.add('loading');
      productFormStatus.className = '';
      productFormStatus.style.display = 'none';

      const payload = { name, category, image, badge, spec, info, features, usage, pdf };
      const isEdit = !!productId;
      const url = isEdit ? `${API_BASE}/api/products/${productId}` : `${API_BASE}/api/products`;
      const method = isEdit ? 'PUT' : 'POST';

      try {
        const response = await fetch(url, {
          method,
          headers: getAuthHeaders(),
          body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok && result.success) {
          productFormStatus.textContent = isEdit ? 'Product updated successfully!' : 'Product added successfully!';
          productFormStatus.classList.add('success');
          resetProductForm();
          loadData();
        } else {
          throw new Error(result.error || 'Failed to save product details.');
        }
      } catch (err) {
        productFormStatus.textContent = err.message || 'Connection failure.';
        productFormStatus.classList.add('error');
      } finally {
        btnSubmitProduct.disabled = false;
        btnSubmitProduct.classList.remove('loading');
      }
    });
  }

  // ==========================================================================
  // FESTIVE THEMES MANAGEMENT SYSTEM (Admin Panel Logic)
  // ==========================================================================
  const themeCards = document.querySelectorAll('.theme-card');
  let selectedThemePlate = 'default';

  themeCards.forEach(card => {
    card.addEventListener('click', () => {
      themeCards.forEach(c => {
        c.classList.remove('active');
        c.style.borderColor = 'rgba(255, 255, 255, 0.06)';
        c.style.boxShadow = 'none';
        const badge = c.querySelector('.checked-badge');
        if (badge) badge.style.display = 'none';
      });

      card.classList.add('active');
      card.style.borderColor = 'var(--color-accent)';
      card.style.boxShadow = '0 4px 15px rgba(197, 160, 89, 0.2)';
      const badge = card.querySelector('.checked-badge');
      if (badge) badge.style.display = 'block';

      selectedThemePlate = card.getAttribute('data-theme-id');
    });
  });

  const btnSaveThemeSetting = document.getElementById('btnSaveThemeSetting');
  const themeSettingStatus = document.getElementById('themeSettingStatus');

  if (btnSaveThemeSetting && themeSettingStatus) {
    btnSaveThemeSetting.addEventListener('click', async () => {
      const textSpan = btnSaveThemeSetting.querySelector('.btn-text');
      const spinnerSpan = btnSaveThemeSetting.querySelector('.btn-spinner');
      
      if (textSpan && spinnerSpan) {
        textSpan.style.display = 'none';
        spinnerSpan.style.display = 'inline-block';
      }

      themeSettingStatus.style.display = 'none';
      themeSettingStatus.className = '';

      try {
        const response = await fetch(`${API_BASE}/api/settings`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ activeTheme: selectedThemePlate })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          themeSettingStatus.textContent = 'Active Theme successfully synchronized globally! Enjoy the new atmosphere.';
          themeSettingStatus.style.color = '#34d399';
          themeSettingStatus.style.display = 'block';
          
          // Trigger dynamic celebration confetti in Admin dashboard
          explodeAdminSparkles();
        } else {
          throw new Error(result.error || 'Failed to save theme setting.');
        }
      } catch (err) {
        themeSettingStatus.textContent = err.message || 'Connection failure.';
        themeSettingStatus.style.color = '#f87171';
        themeSettingStatus.style.display = 'block';
      } finally {
        if (textSpan && spinnerSpan) {
          textSpan.style.display = 'inline';
          spinnerSpan.style.display = 'none';
        }
      }
    });
  }

  // Pre-load current active theme state card
  async function loadActiveThemeSetting() {
    try {
      const res = await fetch(`${API_BASE}/api/settings`);
      if (res.ok) {
        const settings = await res.json();
        const activeTheme = settings.activeTheme || 'default';
        selectedThemePlate = activeTheme;

        themeCards.forEach(c => {
          const themeId = c.getAttribute('data-theme-id');
          if (themeId === activeTheme) {
            c.classList.add('active');
            c.style.borderColor = 'var(--color-accent)';
            c.style.boxShadow = '0 4px 15px rgba(197, 160, 89, 0.2)';
            const badge = c.querySelector('.checked-badge');
            if (badge) badge.style.display = 'block';
          } else {
            c.classList.remove('active');
            c.style.borderColor = 'rgba(255, 255, 255, 0.06)';
            c.style.boxShadow = 'none';
            const badge = c.querySelector('.checked-badge');
            if (badge) badge.style.display = 'none';
          }
        });
      }
    } catch (err) {
      console.error('Error preselecting active theme:', err);
    }
  }

  // Admin particles sparkler helper
  function explodeAdminSparkles() {
    const rect = btnSaveThemeSetting.getBoundingClientRect();
    const clickX = rect.left + rect.width / 2;
    const clickY = rect.top + rect.height / 2;

    for (let i = 0; i < 40; i++) {
      const sparkle = document.createElement('div');
      
      // Inject inline style since admin styles are independent
      sparkle.style.position = 'fixed';
      sparkle.style.width = '10px';
      sparkle.style.height = '10px';
      sparkle.style.borderRadius = '50%';
      sparkle.style.pointerEvents = 'none';
      sparkle.style.zIndex = '10005';
      sparkle.style.left = clickX + 'px';
      sparkle.style.top = clickY + 'px';
      
      const angle = Math.random() * Math.PI * 2;
      const distance = 40 + Math.random() * 160;
      const scatterX = Math.cos(angle) * distance;
      const scatterY = Math.sin(angle) * distance;
      
      // Setup dynamic CSS variables on element style directly
      sparkle.style.setProperty('--x', scatterX + 'px');
      sparkle.style.setProperty('--y', scatterY + 'px');
      
      const colors = ['#C5A059', '#34d399', '#f1d399', '#ffffff'];
      sparkle.style.background = colors[Math.floor(Math.random() * colors.length)];
      
      // Custom animation definition inside element
      sparkle.animate([
        { transform: 'scale(1) translate(0,0)', opacity: 1 },
        { transform: `scale(0) translate(${scatterX}px, ${scatterY}px)`, opacity: 0 }
      ], {
        duration: 1200,
        easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
        fill: 'forwards'
      });

      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 1200);
    }
  }
});

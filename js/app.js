/**
 * OB TRACK – Smart OB Operations & Equipment Management System
 * Application Controller & SPA Router (Controller)
 * 
 * Organization: Ads Art (Pvt) Ltd
 * Version: 7.0.0
 * Specification: Technical Development Blueprint (v7)
 */

document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    // 1. Initialize Storage Engine
    if (window.Store) {
        window.Store.init();
    } else {
        console.error('Store engine not loaded!');
        return;
    }

    // 2. Application State Variables
    let currentLocationContext = 'All';
    let currentActiveView = 'view-dashboard';
    let productionStagingBatch = [];
    let gatepassStagingBatch = [];

    // 3. UI Navigation Router
    function navigateToView(viewId) {
        const targetView = document.getElementById(viewId);
        if (!targetView) return;

        // Update active class on view sections
        const views = document.querySelectorAll('.view-container');
        views.forEach(function (v) {
            v.classList.remove('active-view');
        });
        targetView.classList.add('active-view');
        currentActiveView = viewId;

        // Update active class on sidebar navigation links
        const navLinks = document.querySelectorAll('#sidebar-nav .nav-link');
        navLinks.forEach(function (link) {
            if (link.getAttribute('data-view') === viewId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Trigger view rendering logic
        renderCurrentView();
    }

    // Bind sidebar navigation click events
    const sidebarNav = document.getElementById('sidebar-nav');
    if (sidebarNav) {
        sidebarNav.addEventListener('click', function (e) {
            const link = e.target.closest('.nav-link');
            if (link) {
                e.preventDefault();
                const viewId = link.getAttribute('data-view');
                if (viewId) {
                    window.location.hash = viewId;
                    navigateToView(viewId);
                }
            }
        });
    }

    // Handle hash change events
    window.addEventListener('hashchange', function () {
        const hash = window.location.hash.replace('#', '');
        if (hash) {
            navigateToView(hash);
        }
    });

    // Bind quick action launchers with data-navigate attributes
    document.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-navigate]');
        if (btn) {
            const viewId = btn.getAttribute('data-navigate');
            if (viewId) {
                window.location.hash = viewId;
                navigateToView(viewId);
            }
        }
    });

    // 4. Global Location Context Switcher
    const globalLocationSelect = document.getElementById('global-location-select');
    if (globalLocationSelect) {
        globalLocationSelect.addEventListener('change', function () {
            currentLocationContext = this.value;
            renderCurrentView();
        });
    }

    // 5. System Health & Storage Monitor Update
    function updateSystemHealthBadge() {
        const usage = window.Store.getStorageUsage();
        const healthText = document.getElementById('health-text');
        const healthDot = document.getElementById('health-dot');
        const backupBadge = document.getElementById('last-backup-indicator');

        if (healthText) {
            healthText.textContent = 'LocalStorage: ' + usage.status + ' (' + usage.usedKB + ' KB / ' + usage.percent + '%)';
        }

        if (healthDot) {
            healthDot.className = 'health-indicator-dot ' + (usage.status === 'OK' ? 'status-ok' : 'status-warning');
        }

        const settings = window.Store.getCollection(window.Store.KEYS.SETTINGS);
        if (backupBadge) {
            if (settings && settings.lastBackupTimestamp) {
                const date = new Date(settings.lastBackupTimestamp);
                backupBadge.textContent = 'Backup: ' + date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            } else {
                backupBadge.textContent = 'Backup: Pending';
            }
        }
    }

    // 6. Modal Dialog Helper Functions
    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.removeAttribute('hidden');
            modal.setAttribute('aria-hidden', 'false');
        }
    }

    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.setAttribute('hidden', 'true');
            modal.setAttribute('aria-hidden', 'true');
        }
    }

    // Generic Modal Close Binding
    document.querySelectorAll('.btn-close-modal, .btn-secondary[id^="btn-cancel"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const modal = this.closest('.modal-overlay');
            if (modal) {
                closeModal(modal.id);
            }
        });
    });

    // Close Modal on Overlay Background Click
    document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
        overlay.addEventListener('click', function (e) {
            if (e.target === this) {
                closeModal(this.id);
            }
        });
    });

    // Open Modal Handlers
    const btnOpenAddEq = document.getElementById('btn-open-add-equipment-modal');
    if (btnOpenAddEq) btnOpenAddEq.addEventListener('click', function () { openModal('modal-add-equipment'); });

    const btnOpenRental = document.getElementById('btn-open-inward-rental-modal');
    if (btnOpenRental) btnOpenRental.addEventListener('click', function () { openModal('modal-register-inward-rental'); });

    const btnOpenGP = document.getElementById('btn-open-create-gatepass-modal');
    if (btnOpenGP) btnOpenGP.addEventListener('click', function () {
        populateEquipmentSelect('gp-item-eq-select', currentLocationContext === 'All' ? 'LN OB' : currentLocationContext);
        openModal('modal-create-gatepass');
    });

    // 7. Master View Renderer Router
    function renderCurrentView() {
        updateSystemHealthBadge();

        switch (currentActiveView) {
            case 'view-dashboard':
                renderDashboardView();
                break;
            case 'view-inventory':
                renderInventoryView();
                break;
            case 'view-productions':
                renderProductionsView();
                break;
            case 'view-transfers':
                renderTransfersView();
                break;
            case 'view-checklists':
                renderChecklistsView();
                break;
            case 'view-missing':
                renderMissingView();
                break;
            case 'view-rentals':
                renderRentalsView();
                break;
            case 'view-gatepass':
                renderGatePassView();
                break;
            case 'view-faults':
                renderFaultsView();
                break;
            case 'view-maintenance':
                renderRepairsView();
                break;
            case 'view-attendance':
                renderAttendanceView();
                break;
            case 'view-history':
                renderHistoryView();
                break;
            case 'view-reports':
                renderReportsView();
                break;
            case 'view-backup':
                renderBackupView();
                break;
            default:
                renderDashboardView();
        }
    }

    // Helper: Helper to populate dynamic equipment select dropdowns
    function populateEquipmentSelect(elementId, location) {
        const select = document.getElementById(elementId);
        if (!select) return;

        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
        select.innerHTML = '<option value="">-- Select Equipment Item --</option>';

        inventory.forEach(function (item) {
            let availableQty = 0;
            if (location && location !== 'All' && item.quantities[location]) {
                availableQty = item.quantities[location].available || 0;
            } else {
                window.Store.LOCATIONS.forEach(function (l) {
                    if (item.quantities[l]) availableQty += (item.quantities[l].available || 0);
                });
            }

            const option = document.createElement('option');
            option.value = item.equipmentName;
            option.textContent = item.equipmentName + ' (Avail: ' + availableQty + ' ' + item.unitOfMeasure + ')';
            select.appendChild(option);
        });
    }

    // ==========================================
    // VIEW MODULE RENDERERS & FORM HANDLERS
    // ==========================================

    // --- 1. DASHBOARD MODULE ---
    function renderDashboardView() {
        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
        const transfers = window.Store.getCollection(window.Store.KEYS.TRANSFERS);
        const faults = window.Store.getCollection(window.Store.KEYS.FAULTS);
        const missing = window.Store.getCollection(window.Store.KEYS.MISSING);

        // Compute KPIs
        let totalOwnedStock = 0;
        inventory.forEach(function (item) {
            window.Store.LOCATIONS.forEach(function (loc) {
                const q = item.quantities[loc];
                if (q) {
                    totalOwnedStock += (q.available + q.inUse + q.outside + q.underRepair + q.missing);
                }
            });
        });

        const activeTransfersCount = transfers.length;
        const criticalFaultsCount = faults.filter(f => f.severity === 'Critical' && f.status === 'Open').length;
        const openMissingCount = missing.filter(m => m.status === 'Under Investigation').length;

        document.getElementById('kpi-total-stock').textContent = totalOwnedStock;
        document.getElementById('kpi-active-transfers').textContent = activeTransfersCount;
        document.getElementById('kpi-critical-faults').textContent = criticalFaultsCount;
        document.getElementById('kpi-missing-items').textContent = openMissingCount;

        // Render Location Summary Cards
        window.Store.LOCATIONS.forEach(function (loc) {
            const card = document.querySelector('.location-summary-card[data-location="' + loc + '"]');
            if (card) {
                let avail = 0, inUse = 0, outside = 0, repair = 0, miss = 0;
                inventory.forEach(function (item) {
                    const q = item.quantities[loc];
                    if (q) {
                        avail += q.available;
                        inUse += q.inUse;
                        outside += q.outside;
                        repair += q.underRepair;
                        miss += q.missing;
                    }
                });

                card.querySelector('.loc-avail').textContent = avail;
                card.querySelector('.loc-inuse').textContent = inUse;
                card.querySelector('.loc-outside').textContent = outside;
                card.querySelector('.loc-repair').textContent = repair;
                card.querySelector('.loc-missing').textContent = miss;
            }
        });
    }

    // --- 2. INVENTORY MASTER MODULE ---
    function renderInventoryView() {
        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
        const tbody = document.getElementById('inventory-table-body');
        const searchVal = (document.getElementById('inventory-search').value || '').toLowerCase();
        const catVal = document.getElementById('inventory-category-filter').value;

        tbody.innerHTML = '';

        const filtered = inventory.filter(function (item) {
            const matchesSearch = item.equipmentName.toLowerCase().indexOf(searchVal) !== -1;
            const matchesCat = catVal === 'All' || item.category === catVal;
            return matchesSearch && matchesCat;
        });

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted">No equipment found matching criteria.</td></tr>';
            return;
        }

        filtered.forEach(function (item) {
            let avail = 0, inUse = 0, outside = 0, repair = 0, miss = 0;

            if (currentLocationContext === 'All') {
                window.Store.LOCATIONS.forEach(function (loc) {
                    const q = item.quantities[loc];
                    if (q) {
                        avail += q.available;
                        inUse += q.inUse;
                        outside += q.outside;
                        repair += q.underRepair;
                        miss += q.missing;
                    }
                });
            } else {
                const q = item.quantities[currentLocationContext];
                if (q) {
                    avail = q.available;
                    inUse = q.inUse;
                    outside = q.outside;
                    repair = q.underRepair;
                    miss = q.missing;
                }
            }

            const total = avail + inUse + outside + repair + miss;

            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td><strong>' + item.equipmentName + '</strong></td>' +
                '<td><span class="badge">' + item.category + '</span></td>' +
                '<td>' + item.unitOfMeasure + '</td>' +
                '<td class="text-success"><strong>' + avail + '</strong></td>' +
                '<td class="text-info">' + inUse + '</td>' +
                '<td class="text-warning">' + outside + '</td>' +
                '<td class="text-danger">' + repair + '</td>' +
                '<td class="text-muted">' + miss + '</td>' +
                '<td><strong>' + total + '</strong></td>';
            tbody.appendChild(tr);
        });
    }

    // Inventory Search & Filter Bindings
    document.getElementById('inventory-search').addEventListener('input', renderInventoryView);
    document.getElementById('inventory-category-filter').addEventListener('change', renderInventoryView);

    // Form Add Equipment Submit
    document.getElementById('form-add-equipment').addEventListener('submit', function (e) {
        e.preventDefault();
        const name = document.getElementById('add-eq-name-input').value.trim();
        const cat = document.getElementById('add-eq-category-input').value.trim();
        const uom = document.getElementById('add-eq-uom-input').value.trim();

        const qLN = parseInt(document.getElementById('add-eq-qty-ln').value, 10) || 0;
        const qLO = parseInt(document.getElementById('add-eq-qty-lo').value, 10) || 0;
        const qSetup1 = parseInt(document.getElementById('add-eq-qty-setup1').value, 10) || 0;
        const qSetup2 = parseInt(document.getElementById('add-eq-qty-setup2').value, 10) || 0;

        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);

        // Check if exists
        const existing = inventory.find(i => i.equipmentName.toLowerCase() === name.toLowerCase());
        if (existing) {
            alert('An equipment item with this name already exists.');
            return;
        }

        const newItem = {
            equipmentName: name,
            category: cat,
            unitOfMeasure: uom,
            quantities: {
                'LN OB': { available: qLN, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: qLO, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: qSetup1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: qSetup2, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        };

        inventory.push(newItem);
        window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);
        window.Store.logHistory('ADD_EQUIPMENT', 'All', name, qLN + qLO + qSetup1 + qSetup2, 'Added new equipment item to Master Inventory.');

        closeModal('modal-add-equipment');
        this.reset();
        renderInventoryView();
    });

    // --- 3. PRODUCTIONS MODULE ---
    function renderProductionsView() {
        populateEquipmentSelect('prod-item-equipment-select', document.getElementById('prod-location-select').value);

        const productions = window.Store.getCollection(window.Store.KEYS.PRODUCTIONS);
        const tbody = document.getElementById('productions-table-body');
        tbody.innerHTML = '';

        if (productions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No active productions recorded.</td></tr>';
            return;
        }

        productions.forEach(function (prod) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td><code>' + prod.id + '</code></td>' +
                '<td><strong>' + prod.productionName + '</strong></td>' +
                '<td>' + prod.location + '</td>' +
                '<td>' + new Date(prod.issueDate).toLocaleDateString() + '</td>' +
                '<td>' + prod.items.length + ' items</td>' +
                '<td><span class="status-tag status-' + (prod.status === 'Active' ? 'active' : 'completed') + '">' + prod.status + '</span></td>' +
                '<td>' + (prod.status === 'Active' ? '<button class="btn btn-sm btn-secondary btn-reconcile-prod" data-id="' + prod.id + '">Reconcile</button>' : 'Reconciled') + '</td>';
            tbody.appendChild(tr);
        });

        // Reconcile shortcut button
        document.querySelectorAll('.btn-reconcile-prod').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const prodId = this.getAttribute('data-id');
                window.location.hash = 'view-checklists';
                navigateToView('view-checklists');
                document.getElementById('checklist-production-select').value = prodId;
                document.getElementById('checklist-production-select').dispatchEvent(new Event('change'));
            });
        });
    }

    // Production Location Select change -> repopulate item dropdown
    document.getElementById('prod-location-select').addEventListener('change', function () {
        populateEquipmentSelect('prod-item-equipment-select', this.value);
    });

    // Add item to batch staging table
    document.getElementById('btn-add-item-to-prod-batch').addEventListener('click', function () {
        const eqSelect = document.getElementById('prod-item-equipment-select');
        const eqName = eqSelect.value;
        const qty = parseInt(document.getElementById('prod-item-qty-input').value, 10) || 0;

        if (!eqName || qty <= 0) {
            alert('Please select an equipment item and a valid quantity.');
            return;
        }

        // Duplicate item validation
        const existing = productionStagingBatch.find(i => i.equipmentName === eqName);
        if (existing) {
            existing.issuedQuantity += qty;
        } else {
            productionStagingBatch.push({ equipmentName: eqName, issuedQuantity: qty });
        }

        renderProductionStagingTable();
    });

    function renderProductionStagingTable() {
        const tbody = document.getElementById('prod-batch-items-body');
        tbody.innerHTML = '';
        if (productionStagingBatch.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No equipment added to batch yet.</td></tr>';
            return;
        }

        productionStagingBatch.forEach(function (item, index) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td>' + item.equipmentName + '</td>' +
                '<td>' + item.issuedQuantity + '</td>' +
                '<td><button type="button" class="btn btn-sm btn-danger btn-remove-prod-batch" data-index="' + index + '">&times; Remove</button></td>';
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.btn-remove-prod-batch').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const idx = parseInt(this.getAttribute('data-index'), 10);
                productionStagingBatch.splice(idx, 1);
                renderProductionStagingTable();
            });
        });
    }

    // Submit Issue Production Form
    document.getElementById('form-issue-production').addEventListener('submit', function (e) {
        e.preventDefault();
        const prodName = document.getElementById('prod-name-input').value.trim();
        const location = document.getElementById('prod-location-select').value;

        if (productionStagingBatch.length === 0) {
            alert('Please add at least one equipment item to the production batch.');
            return;
        }

        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);

        // Validate stock availability
        for (let i = 0; i < productionStagingBatch.length; i++) {
            const bItem = productionStagingBatch[i];
            const invItem = inventory.find(inv => inv.equipmentName === bItem.equipmentName);
            if (!invItem || (invItem.quantities[location].available || 0) < bItem.issuedQuantity) {
                alert('Stock Availability Violation: Insufficient available stock for "' + bItem.equipmentName + '" at ' + location + '.');
                return;
            }
        }

        // Apply Stock Shifts (Available -> In Use)
        productionStagingBatch.forEach(function (bItem) {
            const invItem = inventory.find(inv => inv.equipmentName === bItem.equipmentName);
            invItem.quantities[location].available -= bItem.issuedQuantity;
            invItem.quantities[location].inUse += bItem.issuedQuantity;
            invItem.lastUpdated = new Date().toISOString();
        });

        window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);

        // Save Production Record
        const productions = window.Store.getCollection(window.Store.KEYS.PRODUCTIONS);
        const prodId = 'prod-' + String(Date.now()).slice(-5);
        const newProduction = {
            id: prodId,
            productionName: prodName,
            location: location,
            items: productionStagingBatch.map(item => ({
                equipmentName: item.equipmentName,
                issuedQuantity: item.issuedQuantity,
                returnedGoodQuantity: 0,
                returnedFaultyQuantity: 0,
                missingQuantity: 0
            })),
            issueDate: new Date().toISOString(),
            reconciledDate: null,
            status: 'Active'
        };

        productions.unshift(newProduction);
        window.Store.saveCollection(window.Store.KEYS.PRODUCTIONS, productions);
        window.Store.logHistory('PRODUCTION_ISSUE', location, prodName, productionStagingBatch.length, 'Issued production gear batch under ID ' + prodId);

        productionStagingBatch = [];
        this.reset();
        renderProductionStagingTable();
        renderProductionsView();
    });

    // --- 4. TRANSFERS MODULE ---
    function renderTransfersView() {
        const srcLoc = document.getElementById('transfer-source-select').value;
        populateEquipmentSelect('transfer-equipment-select', srcLoc);

        const transfers = window.Store.getCollection(window.Store.KEYS.TRANSFERS);
        const tbody = document.getElementById('transfers-table-body');
        tbody.innerHTML = '';

        if (transfers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No transfers logged.</td></tr>';
            return;
        }

        transfers.forEach(function (t) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td>' + new Date(t.timestamp).toLocaleString() + '</td>' +
                '<td><strong>' + t.equipmentName + '</strong></td>' +
                '<td><span class="badge">' + t.sourceLocation + '</span></td>' +
                '<td><span class="badge">' + t.destinationLocation + '</span></td>' +
                '<td>' + t.quantity + '</td>' +
                '<td>' + t.reason + '</td>' +
                '<td>' + t.operator + '</td>';
            tbody.appendChild(tr);
        });
    }

    document.getElementById('transfer-source-select').addEventListener('change', function () {
        populateEquipmentSelect('transfer-equipment-select', this.value);
    });

    document.getElementById('form-transfer-stock').addEventListener('submit', function (e) {
        e.preventDefault();
        const srcLoc = document.getElementById('transfer-source-select').value;
        const destLoc = document.getElementById('transfer-dest-select').value;
        const eqName = document.getElementById('transfer-equipment-select').value;
        const qty = parseInt(document.getElementById('transfer-quantity-input').value, 10) || 0;
        const reason = document.getElementById('transfer-reason-input').value.trim();

        if (srcLoc === destLoc) {
            alert('Validation Error: Source and Destination locations must be different.');
            return;
        }

        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
        const invItem = inventory.find(i => i.equipmentName === eqName);

        if (!invItem || invItem.quantities[srcLoc].available < qty) {
            alert('Validation Error: Transfer quantity exceeds available stock at source location.');
            return;
        }

        // Execute Atomic Transfer
        invItem.quantities[srcLoc].available -= qty;
        invItem.quantities[destLoc].available += qty;
        invItem.lastUpdated = new Date().toISOString();

        window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);

        const transfers = window.Store.getCollection(window.Store.KEYS.TRANSFERS);
        const transferRecord = {
            id: 'tr-' + String(Date.now()).slice(-5),
            timestamp: new Date().toISOString(),
            equipmentName: eqName,
            sourceLocation: srcLoc,
            destinationLocation: destLoc,
            quantity: qty,
            reason: reason,
            operator: 'Tharidu'
        };

        transfers.unshift(transferRecord);
        window.Store.saveCollection(window.Store.KEYS.TRANSFERS, transfers);
        window.Store.logHistory('TRANSFER', srcLoc, eqName, qty, 'Transferred to ' + destLoc + '. Reason: ' + reason, 'available', 'available');

        this.reset();
        renderTransfersView();
    });

    // --- 5. CHECKLISTS RECONCILIATION MODULE ---
    function renderChecklistsView() {
        const productions = window.Store.getCollection(window.Store.KEYS.PRODUCTIONS);
        const prodSelect = document.getElementById('checklist-production-select');
        prodSelect.innerHTML = '<option value="">-- Select Active Production Event --</option>';

        const activeProds = productions.filter(p => p.status === 'Active');
        activeProds.forEach(function (p) {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = p.productionName + ' (' + p.location + ' - ' + new Date(p.issueDate).toLocaleDateString() + ')';
            prodSelect.appendChild(opt);
        });

        const checklists = window.Store.getCollection(window.Store.KEYS.CHECKLISTS);
        const tbody = document.getElementById('checklists-table-body');
        tbody.innerHTML = '';

        if (checklists.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No completed checklists recorded.</td></tr>';
            return;
        }

        checklists.forEach(function (chk) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td><code>' + chk.id + '</code></td>' +
                '<td><strong>' + chk.productionName + '</strong></td>' +
                '<td>' + chk.location + '</td>' +
                '<td>' + new Date(chk.reconciliationDate).toLocaleString() + '</td>' +
                '<td>' + chk.operator + '</td>';
            tbody.appendChild(tr);
        });
    }

    document.getElementById('checklist-production-select').addEventListener('change', function () {
        const prodId = this.value;
        const container = document.getElementById('checklist-reconciliation-container');
        const tbody = document.getElementById('reconcile-items-tbody');

        if (!prodId) {
            container.setAttribute('hidden', 'true');
            return;
        }

        const productions = window.Store.getCollection(window.Store.KEYS.PRODUCTIONS);
        const prod = productions.find(p => p.id === prodId);
        if (!prod) return;

        document.getElementById('reconcile-prod-title').textContent = 'Reconciling: ' + prod.productionName;
        document.getElementById('reconcile-prod-subtitle').textContent = 'Location: ' + prod.location + ' | Issued: ' + new Date(prod.issueDate).toLocaleTimeString();

        tbody.innerHTML = '';
        prod.items.forEach(function (item, idx) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td><strong>' + item.equipmentName + '</strong><input type="hidden" name="item_name_' + idx + '" value="' + item.equipmentName + '"></td>' +
                '<td><span class="badge">' + item.issuedQuantity + '</span><input type="hidden" name="item_issued_' + idx + '" value="' + item.issuedQuantity + '"></td>' +
                '<td><input type="number" class="form-control input-good-qty" name="item_good_' + idx + '" min="0" max="' + item.issuedQuantity + '" value="' + item.issuedQuantity + '" required></td>' +
                '<td><input type="number" class="form-control input-faulty-qty" name="item_faulty_' + idx + '" min="0" max="' + item.issuedQuantity + '" value="0" required></td>' +
                '<td><input type="number" class="form-control input-missing-qty" name="item_missing_' + idx + '" value="0" readonly></td>' +
                '<td><input type="text" class="form-control" name="item_notes_' + idx + '" placeholder="Condition notes..."></td>';
            tbody.appendChild(tr);
        });

        container.removeAttribute('hidden');
    });

    // Dynamic math validation for checklist input rows
    document.getElementById('reconcile-items-tbody').addEventListener('input', function (e) {
        if (e.target.classList.contains('input-good-qty') || e.target.classList.contains('input-faulty-qty')) {
            const tr = e.target.closest('tr');
            const issued = parseInt(tr.querySelector('input[name^="item_issued_"]').value, 10);
            const good = parseInt(tr.querySelector('.input-good-qty').value, 10) || 0;
            const faulty = parseInt(tr.querySelector('.input-faulty-qty').value, 10) || 0;

            const missingInput = tr.querySelector('.input-missing-qty');
            const missing = issued - (good + faulty);
            missingInput.value = missing >= 0 ? missing : 0;
        }
    });

    // Submit Reconciliation Form
    document.getElementById('form-reconcile-checklist').addEventListener('submit', function (e) {
        e.preventDefault();
        const prodId = document.getElementById('checklist-production-select').value;
        const productions = window.Store.getCollection(window.Store.KEYS.PRODUCTIONS);
        const prodIndex = productions.findIndex(p => p.id === prodId);
        if (prodIndex === -1) return;

        const prod = productions[prodIndex];
        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
        const repairs = window.Store.getCollection(window.Store.KEYS.REPAIRS);
        const missing = window.Store.getCollection(window.Store.KEYS.MISSING);

        const reconciledItems = [];

        for (let i = 0; i < prod.items.length; i++) {
            const name = document.querySelector('input[name="item_name_' + i + '"]').value;
            const issued = parseInt(document.querySelector('input[name="item_issued_' + i + '"]').value, 10);
            const good = parseInt(document.querySelector('input[name="item_good_' + i + '"]').value, 10) || 0;
            const faulty = parseInt(document.querySelector('input[name="item_faulty_' + i + '"]').value, 10) || 0;
            const miss = parseInt(document.querySelector('input[name="item_missing_' + i + '"]').value, 10) || 0;
            const notes = document.querySelector('input[name="item_notes_' + i + '"]').value.trim();

            if (good + faulty + miss !== issued) {
                alert('Equation Invariant Violation for "' + name + '": Good (' + good + ') + Faulty (' + faulty + ') + Missing (' + miss + ') must equal Issued (' + issued + ').');
                return;
            }

            reconciledItems.push({
                equipmentName: name,
                expectedQuantity: issued,
                returnedGoodQuantity: good,
                returnedFaultyQuantity: faulty,
                missingQuantity: miss,
                notes: notes
            });

            // Update Inventory State Buckets
            const invItem = inventory.find(inv => inv.equipmentName === name);
            if (invItem && invItem.quantities[prod.location]) {
                const q = invItem.quantities[prod.location];
                q.inUse -= issued;
                q.available += good;
                q.underRepair += faulty;
                q.missing += miss;
            }

            // Sub-workflow: Create Repair Record if faulty > 0
            if (faulty > 0) {
                repairs.unshift({
                    id: 'rep-' + String(Date.now()).slice(-5) + i,
                    faultId: null,
                    gatePassId: null,
                    location: prod.location,
                    equipmentName: name,
                    quantity: faulty,
                    repairType: 'Internal',
                    startDate: new Date().toISOString(),
                    status: 'In Repair',
                    notes: 'Returned faulty from production ' + prod.productionName + '. ' + notes
                });
            }

            // Sub-workflow: Create Missing Investigation Record if missing > 0
            if (miss > 0) {
                missing.unshift({
                    id: 'msg-' + String(Date.now()).slice(-5) + i,
                    productionId: prod.id,
                    location: prod.location,
                    equipmentName: name,
                    missingQuantity: miss,
                    recoveredQuantity: 0,
                    writtenOffQuantity: 0,
                    pendingInvestigationQuantity: miss,
                    dateReported: new Date().toISOString(),
                    status: 'Under Investigation',
                    investigationNotes: 'Unreturned post-production ' + prod.productionName + '. ' + notes
                });
            }
        }

        // Save State Updates
        window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);
        window.Store.saveCollection(window.Store.KEYS.REPAIRS, repairs);
        window.Store.saveCollection(window.Store.KEYS.MISSING, missing);

        // Update Production Record
        prod.status = 'Reconciled';
        prod.reconciledDate = new Date().toISOString();
        productions[prodIndex] = prod;
        window.Store.saveCollection(window.Store.KEYS.PRODUCTIONS, productions);

        // Save Checklist Record
        const checklists = window.Store.getCollection(window.Store.KEYS.CHECKLISTS);
        const chkId = 'chk-' + String(Date.now()).slice(-5);
        checklists.unshift({
            id: chkId,
            productionId: prod.id,
            productionName: prod.productionName,
            location: prod.location,
            templateVersion: '1.0',
            reconciliationDate: new Date().toISOString(),
            items: reconciledItems,
            operator: 'Tharidu'
        });
        window.Store.saveCollection(window.Store.KEYS.CHECKLISTS, checklists);
        window.Store.logHistory('PRODUCTION_RECONCILE', prod.location, prod.productionName, reconciledItems.length, 'Reconciled pack-up under checklist ID ' + chkId);

        document.getElementById('checklist-reconciliation-container').setAttribute('hidden', 'true');
        renderChecklistsView();
    });

    // --- 6. MISSING EQUIPMENT MODULE ---
    function renderMissingView() {
        const missing = window.Store.getCollection(window.Store.KEYS.MISSING);
        const tbody = document.getElementById('missing-table-body');
        tbody.innerHTML = '';

        if (missing.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted">No missing equipment logged.</td></tr>';
            return;
        }

        missing.forEach(function (m) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td><code>' + m.id + '</code></td>' +
                '<td>' + (m.productionId || 'Field Incident') + '</td>' +
                '<td>' + m.location + '</td>' +
                '<td><strong>' + m.equipmentName + '</strong></td>' +
                '<td>' + m.missingQuantity + '</td>' +
                '<td class="text-success">' + m.recoveredQuantity + '</td>' +
                '<td class="text-danger">' + m.writtenOffQuantity + '</td>' +
                '<td><strong>' + m.pendingInvestigationQuantity + '</strong></td>' +
                '<td><span class="status-tag status-' + (m.status === 'Under Investigation' ? 'warning' : 'completed') + '">' + m.status + '</span></td>' +
                '<td>' + (m.pendingInvestigationQuantity > 0 ? '<button class="btn btn-sm btn-secondary btn-action-missing" data-id="' + m.id + '">Action</button>' : 'Resolved') + '</td>';
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.btn-action-missing').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                const m = missing.find(item => item.id === id);
                if (!m) return;

                document.getElementById('missing-record-id').value = m.id;
                document.getElementById('missing-item-name-display').textContent = m.equipmentName;
                document.getElementById('missing-location-display').textContent = m.location;
                document.getElementById('missing-qty-display').textContent = m.pendingInvestigationQuantity;
                document.getElementById('missing-action-qty').max = m.pendingInvestigationQuantity;

                openModal('modal-manage-missing');
            });
        });
    }

    // Toggle Financial Container for Write-Offs
    document.getElementById('missing-action-type').addEventListener('change', function () {
        const finContainer = document.getElementById('missing-financial-container');
        const finNotesInput = document.getElementById('missing-financial-notes');
        if (this.value === 'Write-Off') {
            finContainer.style.display = 'block';
            finNotesInput.setAttribute('required', 'true');
        } else {
            finContainer.style.display = 'none';
            finNotesInput.removeAttribute('required');
        }
    });

    document.getElementById('form-manage-missing').addEventListener('submit', function (e) {
        e.preventDefault();
        const id = document.getElementById('missing-record-id').value;
        const actionType = document.getElementById('missing-action-type').value;
        const qty = parseInt(document.getElementById('missing-action-qty').value, 10) || 0;
        const notes = document.getElementById('missing-notes-input').value.trim();
        const finNotes = document.getElementById('missing-financial-notes').value.trim();

        const missing = window.Store.getCollection(window.Store.KEYS.MISSING);
        const m = missing.find(item => item.id === id);
        if (!m || qty > m.pendingInvestigationQuantity) {
            alert('Action quantity exceeds pending investigation quantity.');
            return;
        }

        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
        const invItem = inventory.find(i => i.equipmentName === m.equipmentName);

        if (actionType === 'Recover') {
            m.recoveredQuantity += qty;
            m.pendingInvestigationQuantity -= qty;

            if (invItem && invItem.quantities[m.location]) {
                invItem.quantities[m.location].missing -= qty;
                invItem.quantities[m.location].available += qty;
            }
            window.Store.logHistory('MISSING_RECOVERY', m.location, m.equipmentName, qty, 'Recovered missing equipment. Notes: ' + notes);
        } else if (actionType === 'Write-Off') {
            m.writtenOffQuantity += qty;
            m.pendingInvestigationQuantity -= qty;

            if (invItem && invItem.quantities[m.location]) {
                invItem.quantities[m.location].missing -= qty;
            }
            window.Store.logHistory('MISSING_WRITEOFF', m.location, m.equipmentName, qty, 'Authorized write-off by Dilipa. Financial Notes: ' + finNotes + '. Reason: ' + notes);
        }

        if (m.pendingInvestigationQuantity === 0) {
            m.status = actionType === 'Recover' ? 'Recovered' : 'Written Off';
        }

        window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);
        window.Store.saveCollection(window.Store.KEYS.MISSING, missing);

        closeModal('modal-manage-missing');
        this.reset();
        renderMissingView();
    });

    // --- 7. RENTALS MODULE ---
    function renderRentalsView() {
        const rentals = window.Store.getCollection(window.Store.KEYS.RENTALS);
        const inwardTbody = document.getElementById('inward-rentals-table-body');
        const outwardTbody = document.getElementById('outward-rentals-table-body');

        inwardTbody.innerHTML = '';
        outwardTbody.innerHTML = '';

        const inward = rentals.filter(r => r.rentalType === 'Inward');
        const outward = rentals.filter(r => r.rentalType === 'Outward');

        if (inward.length === 0) {
            inwardTbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No inward supplier rentals recorded.</td></tr>';
        } else {
            inward.forEach(function (r) {
                const tr = document.createElement('tr');
                tr.innerHTML =
                    '<td><code>' + r.id + '</code></td>' +
                    '<td><strong>' + r.supplierName + '</strong></td>' +
                    '<td>' + r.equipmentName + '</td>' +
                    '<td>' + r.rentedQuantity + '</td>' +
                    '<td>' + new Date(r.startDate).toLocaleDateString() + '</td>' +
                    '<td>' + new Date(r.expectedReturnDate).toLocaleDateString() + '</td>' +
                    '<td><span class="status-tag status-active">' + r.status + '</span></td>';
                inwardTbody.appendChild(tr);
            });
        }

        if (outward.length === 0) {
            outwardTbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No outward loans active.</td></tr>';
        } else {
            outward.forEach(function (r) {
                const tr = document.createElement('tr');
                tr.innerHTML =
                    '<td><code>' + r.id + '</code></td>' +
                    '<td>' + (r.gatePassId || 'N/A') + '</td>' +
                    '<td><strong>' + r.partnerName + '</strong></td>' +
                    '<td>' + r.equipmentName + '</td>' +
                    '<td>' + r.quantity + '</td>' +
                    '<td>' + new Date(r.startDate).toLocaleDateString() + '</td>' +
                    '<td>' + new Date(r.expectedReturnDate).toLocaleDateString() + '</td>' +
                    '<td><span class="status-tag status-active">' + r.status + '</span></td>';
                outwardTbody.appendChild(tr);
            });
        }
    }

    document.getElementById('form-register-inward-rental').addEventListener('submit', function (e) {
        e.preventDefault();
        const supplier = document.getElementById('rental-supplier-input').value.trim();
        const eqName = document.getElementById('rental-equipment-input').value.trim();
        const qty = parseInt(document.getElementById('rental-qty-input').value, 10) || 0;
        const startDate = document.getElementById('rental-start-date').value;
        const returnDate = document.getElementById('rental-return-date').value;
        const notes = document.getElementById('rental-notes-input').value.trim();

        const rentals = window.Store.getCollection(window.Store.KEYS.RENTALS);
        rentals.unshift({
            id: 'rnt-' + String(Date.now()).slice(-5),
            rentalType: 'Inward',
            supplierName: supplier,
            equipmentName: eqName,
            rentedQuantity: qty,
            startDate: startDate,
            expectedReturnDate: returnDate,
            status: 'Active / In Use',
            gatePassId: null,
            notes: notes
        });

        window.Store.saveCollection(window.Store.KEYS.RENTALS, rentals);
        window.Store.logHistory('RENTAL_INWARD', 'All', eqName, qty, 'Registered inward supplier rental from ' + supplier + '. Isolated from owned inventory.');

        closeModal('modal-register-inward-rental');
        this.reset();
        renderRentalsView();
    });

    // --- 8. GATE PASS MODULE ---
    function renderGatePassView() {
        const gatepasses = window.Store.getCollection(window.Store.KEYS.GATEPASSES);
        const tbody = document.getElementById('gatepass-table-body');
        tbody.innerHTML = '';

        if (gatepasses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No gate passes recorded.</td></tr>';
            return;
        }

        gatepasses.forEach(function (gp) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td><code>' + gp.gatePassNumber + '</code></td>' +
                '<td><strong>' + gp.bearerName + '</strong></td>' +
                '<td>' + gp.vehicleRegNo + '</td>' +
                '<td>' + gp.destination + '</td>' +
                '<td>' + new Date(gp.dispatchDate).toLocaleDateString() + '</td>' +
                '<td>' + gp.authorizedBy + '</td>' +
                '<td><span class="status-tag status-' + (gp.status === 'Returned' ? 'completed' : 'active') + '">' + gp.status + '</span></td>' +
                '<td>' + (gp.status !== 'Returned' ? '<button class="btn btn-sm btn-secondary btn-return-gp" data-id="' + gp.id + '">Return</button>' : 'Cleared') + '</td>';
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.btn-return-gp').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const gpId = this.getAttribute('data-id');
                openGatePassReturnModal(gpId);
            });
        });
    }

    // Gate Pass Staging Batch Builder
    document.getElementById('btn-add-item-to-gp').addEventListener('click', function () {
        const eqSelect = document.getElementById('gp-item-eq-select');
        const eqName = eqSelect.value;
        const sourceState = document.getElementById('gp-item-source-state').value;
        const qty = parseInt(document.getElementById('gp-item-qty-input').value, 10) || 0;

        if (!eqName || qty <= 0) {
            alert('Select equipment and valid quantity.');
            return;
        }

        gatepassStagingBatch.push({
            equipmentName: eqName,
            sourceState: sourceState,
            dispatchedQuantity: qty
        });

        renderGatePassStagingTable();
    });

    function renderGatePassStagingTable() {
        const tbody = document.getElementById('gp-batch-items-body');
        tbody.innerHTML = '';

        if (gatepassStagingBatch.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No items added to gate pass.</td></tr>';
            return;
        }

        gatepassStagingBatch.forEach(function (item, idx) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td>' + item.equipmentName + '</td>' +
                '<td><span class="badge">' + item.sourceState + '</span></td>' +
                '<td>' + item.dispatchedQuantity + '</td>' +
                '<td><button type="button" class="btn btn-sm btn-danger btn-remove-gp-item" data-index="' + idx + '">&times;</button></td>';
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.btn-remove-gp-item').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const idx = parseInt(this.getAttribute('data-index'), 10);
                gatepassStagingBatch.splice(idx, 1);
                renderGatePassStagingTable();
            });
        });
    }

    // Submit Create Gate Pass
    document.getElementById('form-create-gatepass').addEventListener('submit', function (e) {
        e.preventDefault();
        const bearer = document.getElementById('gp-bearer-input').value.trim();
        const vehicle = document.getElementById('gp-vehicle-input').value.trim();
        const dest = document.getElementById('gp-destination-input').value.trim();
        const purpose = document.getElementById('gp-purpose-input').value.trim();
        const auth = document.getElementById('gp-auth-input').value;

        if (gatepassStagingBatch.length === 0) {
            alert('Add at least one item to the gate pass batch.');
            return;
        }

        const location = currentLocationContext === 'All' ? 'LN OB' : currentLocationContext;
        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);

        // Validate stock state availability
        for (let i = 0; i < gatepassStagingBatch.length; i++) {
            const item = gatepassStagingBatch[i];
            const invItem = inventory.find(inv => inv.equipmentName === item.equipmentName);
            if (!invItem || (invItem.quantities[location][item.sourceState] || 0) < item.dispatchedQuantity) {
                alert('Stock Error: Insufficient stock in state "' + item.sourceState + '" for ' + item.equipmentName + '.');
                return;
            }
        }

        // Apply Stock Shifts (sourceState -> Outside)
        gatepassStagingBatch.forEach(function (item) {
            const invItem = inventory.find(inv => inv.equipmentName === item.equipmentName);
            invItem.quantities[location][item.sourceState] -= item.dispatchedQuantity;
            invItem.quantities[location].outside += item.dispatchedQuantity;
        });

        window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);

        const gatepasses = window.Store.getCollection(window.Store.KEYS.GATEPASSES);
        const gpId = 'gp-' + String(Date.now()).slice(-5);
        const gpNum = 'GP-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + String(Math.floor(Math.random() * 900 + 100));

        const newGP = {
            id: gpId,
            gatePassNumber: gpNum,
            location: location,
            bearerName: bearer,
            vehicleRegNo: vehicle,
            destination: dest,
            purpose: purpose,
            authorizedBy: auth,
            dispatchDate: new Date().toISOString(),
            items: gatepassStagingBatch.map(item => ({
                equipmentName: item.equipmentName,
                sourceState: item.sourceState,
                dispatchedQuantity: item.dispatchedQuantity,
                returnedGoodQuantity: 0,
                returnedFaultyQuantity: 0,
                pendingReturnQuantity: item.dispatchedQuantity
            })),
            status: 'Active / Outside',
            operator: 'Tharidu'
        };

        gatepasses.unshift(newGP);
        window.Store.saveCollection(window.Store.KEYS.GATEPASSES, gatepasses);

        // Outward Loan check
        if (purpose.toLowerCase().indexOf('loan') !== -1) {
            const rentals = window.Store.getCollection(window.Store.KEYS.RENTALS);
            rentals.unshift({
                id: 'rnt-' + String(Date.now()).slice(-5),
                rentalType: 'Outward',
                gatePassId: gpId,
                partnerName: dest,
                equipmentName: gatepassStagingBatch[0].equipmentName,
                quantity: gatepassStagingBatch[0].dispatchedQuantity,
                startDate: new Date().toISOString(),
                expectedReturnDate: new Date(Date.now() + 86400000 * 3).toISOString(),
                status: 'Active'
            });
            window.Store.saveCollection(window.Store.KEYS.RENTALS, rentals);
        }

        window.Store.logHistory('GATE_PASS_DISPATCH', location, gatepassStagingBatch[0].equipmentName, gatepassStagingBatch.length, 'Issued Gate Pass ' + gpNum + ' to ' + bearer);

        gatepassStagingBatch = [];
        closeModal('modal-create-gatepass');
        this.reset();
        renderGatePassStagingTable();
        renderGatePassView();
    });

    // Gate Pass Partial Return Modal Handler
    function openGatePassReturnModal(gpId) {
        const gatepasses = window.Store.getCollection(window.Store.KEYS.GATEPASSES);
        const gp = gatepasses.find(g => g.id === gpId);
        if (!gp) return;

        document.getElementById('return-gp-id').value = gp.id;
        document.getElementById('return-gp-info-display').innerHTML =
            '<strong>Gate Pass #:</strong> ' + gp.gatePassNumber + ' | <strong>Bearer:</strong> ' + gp.bearerName + ' | <strong>Location:</strong> ' + (gp.location || 'LN OB');

        const tbody = document.getElementById('gp-return-items-body');
        tbody.innerHTML = '';

        gp.items.forEach(function (item, idx) {
            if (item.pendingReturnQuantity > 0) {
                const tr = document.createElement('tr');
                tr.innerHTML =
                    '<td><strong>' + item.equipmentName + '</strong><input type="hidden" name="gp_item_name_' + idx + '" value="' + item.equipmentName + '"></td>' +
                    '<td><span class="badge">' + item.sourceState + '</span><input type="hidden" name="gp_item_state_' + idx + '" value="' + item.sourceState + '"></td>' +
                    '<td>' + item.dispatchedQuantity + '</td>' +
                    '<td><span class="badge badge-warning">' + item.pendingReturnQuantity + '</span><input type="hidden" name="gp_item_pending_' + idx + '" value="' + item.pendingReturnQuantity + '"></td>' +
                    '<td><input type="number" class="form-control" name="gp_return_good_' + idx + '" min="0" max="' + item.pendingReturnQuantity + '" value="0"></td>' +
                    '<td><input type="number" class="form-control" name="gp_return_faulty_' + idx + '" min="0" max="' + item.pendingReturnQuantity + '" value="0"></td>';
                tbody.appendChild(tr);
            }
        });

        openModal('modal-return-gatepass');
    }

    document.getElementById('form-return-gatepass').addEventListener('submit', function (e) {
        e.preventDefault();
        const gpId = document.getElementById('return-gp-id').value;
        const gatepasses = window.Store.getCollection(window.Store.KEYS.GATEPASSES);
        const gp = gatepasses.find(g => g.id === gpId);
        if (!gp) return;

        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
        const location = gp.location || 'LN OB';
        let totalPendingRemaining = 0;

        gp.items.forEach(function (item, idx) {
            const goodInput = document.querySelector('input[name="gp_return_good_' + idx + '"]');
            const faultyInput = document.querySelector('input[name="gp_return_faulty_' + idx + '"]');

            if (goodInput && faultyInput) {
                const deltaGood = parseInt(goodInput.value, 10) || 0;
                const deltaFaulty = parseInt(faultyInput.value, 10) || 0;

                if (deltaGood + deltaFaulty > item.pendingReturnQuantity) {
                    alert('Partial Return Error for "' + item.equipmentName + '": Incremental returns exceed pending return quantity.');
                    return;
                }

                item.returnedGoodQuantity += deltaGood;
                item.returnedFaultyQuantity += deltaFaulty;
                item.pendingReturnQuantity -= (deltaGood + deltaFaulty);

                // Update stock state buckets (Outside -> Available / UnderRepair)
                const invItem = inventory.find(inv => inv.equipmentName === item.equipmentName);
                if (invItem && invItem.quantities[location]) {
                    invItem.quantities[location].outside -= (deltaGood + deltaFaulty);
                    invItem.quantities[location].available += deltaGood;
                    invItem.quantities[location].underRepair += deltaFaulty;
                }
            }

            totalPendingRemaining += item.pendingReturnQuantity;
        });

        if (totalPendingRemaining === 0) {
            gp.status = 'Returned';
        } else {
            gp.status = 'Partially Returned';
        }

        window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);
        window.Store.saveCollection(window.Store.KEYS.GATEPASSES, gatepasses);
        window.Store.logHistory('GATE_PASS_RETURN', location, gp.gatePassNumber, totalPendingRemaining, 'Processed return for Gate Pass ' + gp.gatePassNumber);

        closeModal('modal-return-gatepass');
        renderGatePassView();
    });

    // --- 9. FAULTS MODULE ---
    function renderFaultsView() {
        populateEquipmentSelect('fault-equipment-select', document.getElementById('fault-location-select').value);
        document.getElementById('fault-date-input').value = new Date().toISOString().slice(0, 16);
    }

    document.getElementById('fault-location-select').addEventListener('change', function () {
        populateEquipmentSelect('fault-equipment-select', this.value);
    });

    document.getElementById('form-log-fault').addEventListener('submit', function (e) {
        e.preventDefault();
        const location = document.getElementById('fault-location-select').value;
        const eqName = document.getElementById('fault-equipment-select').value;
        const severity = document.getElementById('fault-severity-select').value;
        const taggedOut = document.getElementById('fault-tagged-out-select').value === 'true';
        const dateObserved = document.getElementById('fault-date-input').value;
        const symptom = document.getElementById('fault-symptom-input').value.trim();

        const faults = window.Store.getCollection(window.Store.KEYS.FAULTS);
        const fltId = 'flt-' + String(Date.now()).slice(-5);

        const newFault = {
            id: fltId,
            location: location,
            equipmentName: eqName,
            severity: severity,
            taggedOut: taggedOut,
            symptom: symptom,
            dateObserved: dateObserved,
            status: 'Open'
        };

        faults.unshift(newFault);
        window.Store.saveCollection(window.Store.KEYS.FAULTS, faults);

        // Tag-out state shift (Available -> Under Repair) if taggedOut is true
        if (taggedOut) {
            const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
            const invItem = inventory.find(i => i.equipmentName === eqName);
            if (invItem && invItem.quantities[location] && invItem.quantities[location].available > 0) {
                invItem.quantities[location].available -= 1;
                invItem.quantities[location].underRepair += 1;
                window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);
            }

            // Create Repair Order
            const repairs = window.Store.getCollection(window.Store.KEYS.REPAIRS);
            repairs.unshift({
                id: 'rep-' + String(Date.now()).slice(-5),
                faultId: fltId,
                gatePassId: null,
                location: location,
                equipmentName: eqName,
                quantity: 1,
                repairType: 'Internal',
                startDate: new Date().toISOString(),
                status: 'In Repair',
                notes: 'Tagged out field fault. Symptom: ' + symptom
            });
            window.Store.saveCollection(window.Store.KEYS.REPAIRS, repairs);
        }

        window.Store.logHistory('FAULT_LOGGED', location, eqName, 1, 'Logged ' + severity + ' fault. Tagged out: ' + taggedOut);

        this.reset();
        alert('Fault successfully logged under ID ' + fltId + '.');
        renderFaultsView();
    });

    // --- 10. REPAIRS & MAINTENANCE MODULE ---
    function renderRepairsView() {
        const repairs = window.Store.getCollection(window.Store.KEYS.REPAIRS);
        const tbody = document.getElementById('repairs-table-body');
        tbody.innerHTML = '';

        if (repairs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No active repair work orders.</td></tr>';
            return;
        }

        repairs.forEach(function (r) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td><code>' + r.id + '</code></td>' +
                '<td>' + r.location + '</td>' +
                '<td><strong>' + r.equipmentName + '</strong></td>' +
                '<td>' + r.quantity + '</td>' +
                '<td><span class="badge">' + r.repairType + '</span></td>' +
                '<td>' + new Date(r.startDate).toLocaleDateString() + '</td>' +
                '<td><span class="status-tag status-' + (r.status === 'Completed' ? 'completed' : 'active') + '">' + r.status + '</span></td>' +
                '<td>' + (r.status === 'In Repair' ? '<button class="btn btn-sm btn-secondary btn-complete-repair" data-id="' + r.id + '">Complete Repair</button>' : 'Repaired') + '</td>';
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.btn-complete-repair').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const repId = this.getAttribute('data-id');
                const repairsList = window.Store.getCollection(window.Store.KEYS.REPAIRS);
                const r = repairsList.find(item => item.id === repId);
                if (!r) return;

                // Move Under Repair -> Available
                const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
                const invItem = inventory.find(i => i.equipmentName === r.equipmentName);
                if (invItem && invItem.quantities[r.location]) {
                    invItem.quantities[r.location].underRepair -= r.quantity;
                    invItem.quantities[r.location].available += r.quantity;
                    window.Store.saveCollection(window.Store.KEYS.INVENTORY, inventory);
                }

                r.status = 'Completed';
                window.Store.saveCollection(window.Store.KEYS.REPAIRS, repairsList);
                window.Store.logHistory('REPAIR_COMPLETE', r.location, r.equipmentName, r.quantity, 'Completed repair work order ' + repId + '. Returned stock to Available.');

                renderRepairsView();
            });
        });
    }

    // --- 11. ATTENDANCE MODULE ---
    function renderAttendanceView() {
        document.getElementById('att-date-input').value = new Date().toISOString().slice(0, 10);
        document.getElementById('att-time-input').value = new Date().toTimeString().slice(0, 5);

        const attendance = window.Store.getCollection(window.Store.KEYS.ATTENDANCE);
        const tbody = document.getElementById('attendance-table-body');
        tbody.innerHTML = '';

        if (attendance.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No attendance marked for today.</td></tr>';
            return;
        }

        attendance.forEach(function (a) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td><strong>' + a.staffName + '</strong></td>' +
                '<td>' + a.assignedRole + '</td>' +
                '<td>' + a.location + '</td>' +
                '<td>' + a.date + '</td>' +
                '<td>' + a.timeIn + '</td>' +
                '<td><span class="status-tag status-completed">' + a.status + '</span></td>';
            tbody.appendChild(tr);
        });
    }

    document.getElementById('form-record-attendance').addEventListener('submit', function (e) {
        e.preventDefault();
        const staff = document.getElementById('att-staff-name-input').value.trim();
        const role = document.getElementById('att-role-select').value.trim();
        const location = document.getElementById('att-location-select').value;
        const date = document.getElementById('att-date-input').value;
        const timeIn = document.getElementById('att-time-input').value;

        const attendance = window.Store.getCollection(window.Store.KEYS.ATTENDANCE);
        attendance.unshift({
            id: 'att-' + String(Date.now()).slice(-5),
            staffName: staff,
            assignedRole: role,
            location: location,
            date: date,
            timeIn: timeIn,
            status: 'Present'
        });

        window.Store.saveCollection(window.Store.KEYS.ATTENDANCE, attendance);
        window.Store.logHistory('ATTENDANCE_LOG', location, staff, 1, 'Marked arrival presence for ' + staff + ' (' + role + ')');

        this.reset();
        renderAttendanceView();
    });

    // --- 12. AUDIT HISTORY MODULE ---
    function renderHistoryView() {
        const history = window.Store.getCollection(window.Store.KEYS.HISTORY);
        const tbody = document.getElementById('history-table-body');
        const searchVal = (document.getElementById('history-search-input').value || '').toLowerCase();
        const eventVal = document.getElementById('history-event-filter').value;

        tbody.innerHTML = '';

        const filtered = history.filter(function (h) {
            const matchesSearch = (h.equipmentName + ' ' + h.details + ' ' + h.operator).toLowerCase().indexOf(searchVal) !== -1;
            const matchesEvent = eventVal === 'All' || h.eventType === eventVal;
            return matchesSearch && matchesEvent;
        });

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No history log entries match filter.</td></tr>';
            return;
        }

        filtered.forEach(function (h) {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td>' + new Date(h.timestamp).toLocaleString() + '</td>' +
                '<td><code>' + h.eventType + '</code></td>' +
                '<td>' + h.location + '</td>' +
                '<td><strong>' + h.equipmentName + '</strong></td>' +
                '<td>' + h.quantity + '</td>' +
                '<td>' + h.details + '</td>' +
                '<td>' + h.operator + '</td>';
            tbody.appendChild(tr);
        });
    }

    document.getElementById('history-search-input').addEventListener('input', renderHistoryView);
    document.getElementById('history-event-filter').addEventListener('change', renderHistoryView);

    // --- 13. EXECUTIVE REPORTS MODULE ---
    function renderReportsView() {
        const reportType = document.getElementById('report-type-select').value;
        const container = document.getElementById('report-content-area');

        if (reportType === 'inventory') {
            const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
            let html = '<h4>Multi-Location Inventory Balance Summary</h4>';
            html += '<table class="data-table"><thead><tr><th>Equipment Name</th><th>Category</th><th>LN OB</th><th>LO OB</th><th>Setup 1</th><th>Setup 2</th><th>Total Stock</th></tr></thead><tbody>';

            inventory.forEach(function (item) {
                let total = 0;
                let ln = item.quantities['LN OB'].available;
                let lo = item.quantities['LO OB'].available;
                let s1 = item.quantities['NA Bus – Setup 1'].available;
                let s2 = item.quantities['NA Bus – Setup 2'].available;

                window.Store.LOCATIONS.forEach(l => {
                    const q = item.quantities[l];
                    total += (q.available + q.inUse + q.outside + q.underRepair + q.missing);
                });

                html += '<tr><td>' + item.equipmentName + '</td><td>' + item.category + '</td><td>' + ln + '</td><td>' + lo + '</td><td>' + s1 + '</td><td>' + s2 + '</td><td><strong>' + total + '</strong></td></tr>';
            });
            html += '</tbody></table>';
            container.innerHTML = html;
        } else if (reportType === 'productions') {
            const productions = window.Store.getCollection(window.Store.KEYS.PRODUCTIONS);
            let html = '<h4>Production Reconciliation Summary</h4>';
            html += '<table class="data-table"><thead><tr><th>Production ID</th><th>Name</th><th>Location</th><th>Issue Date</th><th>Status</th></tr></thead><tbody>';

            productions.forEach(function (p) {
                html += '<tr><td><code>' + p.id + '</code></td><td>' + p.productionName + '</td><td>' + p.location + '</td><td>' + new Date(p.issueDate).toLocaleDateString() + '</td><td>' + p.status + '</td></tr>';
            });
            html += '</tbody></table>';
            container.innerHTML = html;
        } else {
            container.innerHTML = '<p class="text-center text-muted">Selected report ready for printing or export.</p>';
        }
    }

    document.getElementById('report-type-select').addEventListener('change', renderReportsView);
    document.getElementById('btn-print-report').addEventListener('click', function () { window.print(); });

    // CSV Export
    document.getElementById('btn-export-csv').addEventListener('click', function () {
        const reportType = document.getElementById('report-type-select').value;
        const inventory = window.Store.getCollection(window.Store.KEYS.INVENTORY);
        let csvContent = "data:text/csv;charset=utf-8,Equipment Name,Category,Unit,LN OB Avail,LO OB Avail,Setup 1 Avail,Setup 2 Avail\n";

        inventory.forEach(function (item) {
            const row = [
                '"' + item.equipmentName + '"',
                '"' + item.category + '"',
                '"' + item.unitOfMeasure + '"',
                item.quantities['LN OB'].available,
                item.quantities['LO OB'].available,
                item.quantities['NA Bus – Setup 1'].available,
                item.quantities['NA Bus – Setup 2'].available
            ].join(",");
            csvContent += row + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "OB_TRACK_Executive_Report_" + reportType + ".csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // --- 14. DATA BACKUP & RESTORE MODULE ---
    function renderBackupView() {
        // Backup view static setup
    }

    document.getElementById('btn-quick-backup').addEventListener('click', function () {
        const filename = window.Store.exportJSON();
        updateSystemHealthBadge();
        alert('Manual backup successfully downloaded: ' + filename);
    });

    document.getElementById('btn-download-json-backup').addEventListener('click', function () {
        const filename = window.Store.exportJSON();
        updateSystemHealthBadge();
        alert('Manual backup successfully downloaded: ' + filename);
    });

    document.getElementById('form-restore-json').addEventListener('submit', function (e) {
        e.preventDefault();
        const fileInput = document.getElementById('input-restore-file');
        if (!fileInput.files || fileInput.files.length === 0) {
            alert('Select a valid JSON backup file.');
            return;
        }

        const file = fileInput.files[0];
        const reader = new FileReader();

        reader.onload = function (e) {
            const content = e.target.result;
            window.Store.validateAndImportJSON(content, function (success, message) {
                if (success) {
                    alert('SUCCESS: ' + message);
                    location.reload();
                } else {
                    alert('RESTORE FAILED: ' + message);
                }
            });
        };

        reader.readAsText(file);
    });

    // Initial View Bootstrapping
    const initialHash = window.location.hash.replace('#', '');
    if (initialHash) {
        navigateToView(initialHash);
    } else {
        navigateToView('view-dashboard');
    }
});

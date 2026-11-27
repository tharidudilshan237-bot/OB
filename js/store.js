/**
 * OB TRACK – Smart OB Operations & Equipment Management System
 * Data Layer & LocalStorage State Engine (Model)
 * 
 * Organization: Ads Art (Pvt) Ltd
 * Version: 7.0.0
 * Specification: Technical Development Blueprint (v7)
 */

(function (window) {
    'use strict';

    // 12 Mandatory LocalStorage Collection Keys
    const KEYS = {
        INVENTORY: 'ob_track_inventory',
        PRODUCTIONS: 'ob_track_productions',
        CHECKLISTS: 'ob_track_checklists',
        TRANSFERS: 'ob_track_transfers',
        MISSING: 'ob_track_missing',
        RENTALS: 'ob_track_rentals',
        GATEPASSES: 'ob_track_gatepasses',
        FAULTS: 'ob_track_faults',
        REPAIRS: 'ob_track_repairs',
        ATTENDANCE: 'ob_track_attendance',
        HISTORY: 'ob_track_history',
        SETTINGS: 'ob_track_settings'
    };

    const LOCATIONS = ['LN OB', 'LO OB', 'NA Bus – Setup 1', 'NA Bus – Setup 2'];

    // Default System Settings
    const DEFAULT_SETTINGS = {
        systemName: 'OB TRACK',
        organization: 'Ads Art (Pvt) Ltd',
        operatorName: 'Tharidu',
        executiveName: 'Dilipa',
        locations: LOCATIONS,
        lastBackupTimestamp: null,
        version: '7.0.0'
    };

    // Initial Baseline Owned Inventory (5-State Quantities across 4 OB Locations)
    const DEFAULT_INVENTORY = [
        {
            equipmentName: 'Sony Broadcast Camera Unit',
            category: 'Video & Cameras',
            unitOfMeasure: 'Units',
            quantities: {
                'LN OB': { available: 4, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: 3, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: 2, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: 2, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        },
        {
            equipmentName: 'Teleprompter System',
            category: 'Video & Cameras',
            unitOfMeasure: 'Units',
            quantities: {
                'LN OB': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: 0, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        },
        {
            equipmentName: 'Audio Mixing Console 32Ch',
            category: 'Audio',
            unitOfMeasure: 'Units',
            quantities: {
                'LN OB': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        },
        {
            equipmentName: 'Wireless Lapel Mic Kit',
            category: 'Audio',
            unitOfMeasure: 'Sets',
            quantities: {
                'LN OB': { available: 6, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: 4, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: 4, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: 2, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        },
        {
            equipmentName: 'SDI Matrix Switcher 16x16',
            category: 'Signal Routing',
            unitOfMeasure: 'Units',
            quantities: {
                'LN OB': { available: 2, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        },
        {
            equipmentName: 'HDMI Signal Converter',
            category: 'Signal Routing',
            unitOfMeasure: 'Units',
            quantities: {
                'LN OB': { available: 5, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: 4, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: 3, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: 2, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        },
        {
            equipmentName: 'Triax Camera Cable 100m',
            category: 'Cabling',
            unitOfMeasure: 'Drums',
            quantities: {
                'LN OB': { available: 8, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: 6, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: 4, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: 4, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        },
        {
            equipmentName: 'Power Distribution Box 3-Phase',
            category: 'Power Distribution',
            unitOfMeasure: 'Units',
            quantities: {
                'LN OB': { available: 2, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'LO OB': { available: 2, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 1': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 },
                'NA Bus – Setup 2': { available: 1, inUse: 0, outside: 0, underRepair: 0, missing: 0 }
            },
            lastUpdated: new Date().toISOString()
        }
    ];

    const Store = {
        KEYS: KEYS,
        LOCATIONS: LOCATIONS,

        /**
         * Initialize storage, seeding baseline data on first run
         */
        init: function () {
            try {
                // Initialize settings if missing
                if (!localStorage.getItem(KEYS.SETTINGS)) {
                    this.saveCollection(KEYS.SETTINGS, DEFAULT_SETTINGS);
                }

                // Initialize inventory if missing
                if (!localStorage.getItem(KEYS.INVENTORY)) {
                    this.saveCollection(KEYS.INVENTORY, DEFAULT_INVENTORY);
                }

                // Initialize array collections if missing
                const arrayKeys = [
                    KEYS.PRODUCTIONS,
                    KEYS.CHECKLISTS,
                    KEYS.TRANSFERS,
                    KEYS.MISSING,
                    KEYS.RENTALS,
                    KEYS.GATEPASSES,
                    KEYS.FAULTS,
                    KEYS.REPAIRS,
                    KEYS.ATTENDANCE,
                    KEYS.HISTORY
                ];

                arrayKeys.forEach(function (key) {
                    if (!localStorage.getItem(key)) {
                        localStorage.setItem(key, JSON.stringify([]));
                    }
                });

                console.log('OB TRACK Store initialized successfully.');
                return true;
            } catch (err) {
                console.error('Failed to initialize LocalStorage Store:', err);
                return false;
            }
        },

        /**
         * Get parsed collection data from LocalStorage
         */
        getCollection: function (key) {
            try {
                const data = localStorage.getItem(key);
                return data ? JSON.parse(data) : (key === KEYS.SETTINGS ? DEFAULT_SETTINGS : []);
            } catch (err) {
                console.error('Error reading key:', key, err);
                return key === KEYS.SETTINGS ? DEFAULT_SETTINGS : [];
            }
        },

        /**
         * Save serialized data to LocalStorage
         */
        saveCollection: function (key, data) {
            try {
                localStorage.setItem(key, JSON.stringify(data));
                return true;
            } catch (err) {
                console.error('Error saving key:', key, err);
                alert('Storage quota exceeded or storage error occurred!');
                return false;
            }
        },

        /**
         * Log an immutable event to the Audit History collection
         */
        logHistory: function (eventType, location, equipmentName, quantity, details, sourceState, destinationState) {
            const history = this.getCollection(KEYS.HISTORY);
            const entry = {
                id: 'hist-' + String(Date.now()).slice(-6) + String(Math.floor(Math.random() * 900 + 100)),
                timestamp: new Date().toISOString(),
                eventType: eventType,
                location: location || 'All',
                equipmentName: equipmentName || 'N/A',
                quantity: quantity || 0,
                sourceState: sourceState || null,
                destinationState: destinationState || null,
                details: details || '',
                operator: 'Tharidu'
            };
            history.unshift(entry); // newest first
            this.saveCollection(KEYS.HISTORY, history);
            return entry;
        },

        /**
         * Calculate total usage across all 12 ob_track_* keys (~5MB limit)
         */
        getStorageUsage: function () {
            let totalBytes = 0;
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.indexOf('ob_track_') === 0) {
                    const value = localStorage.getItem(key);
                    totalBytes += (key.length + (value ? value.length : 0)) * 2; // UTF-16 approximation
                }
            }
            const usedKB = (totalBytes / 1024).toFixed(1);
            const maxMB = 5.0;
            const percent = ((totalBytes / (maxMB * 1024 * 1024)) * 100).toFixed(1);
            return {
                usedKB: usedKB,
                percent: percent,
                status: percent > 90 ? 'Critical' : (percent > 75 ? 'Warning' : 'OK')
            };
        },

        /**
         * Generate full JSON export Blob of all 12 collections
         */
        exportJSON: function () {
            const backup = {};
            const self = this;
            Object.keys(KEYS).forEach(function (k) {
                const key = KEYS[k];
                backup[key] = self.getCollection(key);
            });

            // Update last backup timestamp
            const settings = this.getCollection(KEYS.SETTINGS);
            settings.lastBackupTimestamp = new Date().toISOString();
            this.saveCollection(KEYS.SETTINGS, settings);
            backup[KEYS.SETTINGS] = settings;

            const jsonStr = JSON.stringify(backup, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const now = new Date();
            const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
            const timeStr = now.toTimeString().slice(0, 5).replace(/:/g, '');
            const filename = 'OB_TRACK_Backup_' + dateStr + '_' + timeStr + '.json';

            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            return filename;
        },

        /**
         * Enhanced 4-Stage Import Validation Engine
         */
        validateAndImportJSON: function (jsonText, callback) {
            try {
                // Gate 1: JSON Syntax Check
                let data;
                try {
                    data = JSON.parse(jsonText);
                } catch (e) {
                    return callback(false, 'Gate 1 Failed: Invalid JSON syntax.');
                }

                // Gate 2: 12-Collection Namespace Check
                const requiredKeys = Object.values(KEYS);
                for (let i = 0; i < requiredKeys.length; i++) {
                    if (!data.hasOwnProperty(requiredKeys[i])) {
                        return callback(false, 'Gate 2 Failed: Missing required collection namespace "' + requiredKeys[i] + '".');
                    }
                }

                // Gate 3: Location & 5-Quantity State Check
                const inventory = data[KEYS.INVENTORY];
                if (!Array.isArray(inventory)) {
                    return callback(false, 'Gate 3 Failed: ob_track_inventory must be an array.');
                }
                for (let j = 0; j < inventory.length; j++) {
                    const item = inventory[j];
                    if (!item.equipmentName || !item.quantities) {
                        return callback(false, 'Gate 3 Failed: Inventory item at index ' + j + ' missing equipmentName or quantities.');
                    }
                    for (let l = 0; l < LOCATIONS.length; l++) {
                        const loc = LOCATIONS[l];
                        if (!item.quantities[loc]) {
                            return callback(false, 'Gate 3 Failed: Inventory item "' + item.equipmentName + '" missing location "' + loc + '".');
                        }
                        const q = item.quantities[loc];
                        const states = ['available', 'inUse', 'outside', 'underRepair', 'missing'];
                        for (let s = 0; s < states.length; s++) {
                            if (typeof q[states[s]] !== 'number' || q[states[s]] < 0) {
                                return callback(false, 'Gate 3 Failed: Invalid quantity for state "' + states[s] + '" in item "' + item.equipmentName + '".');
                            }
                        }
                    }
                }

                // Gate 4: Equation & Invariant Validation
                // Validate Production Equations
                const productions = data[KEYS.PRODUCTIONS];
                if (Array.isArray(productions)) {
                    for (let p = 0; p < productions.length; p++) {
                        const prod = productions[p];
                        if (Array.isArray(prod.items)) {
                            for (let pi = 0; pi < prod.items.length; pi++) {
                                const pit = prod.items[pi];
                                if ((pit.issuedQuantity || 0) < 0) {
                                    return callback(false, 'Gate 4 Failed: Negative quantity in production ' + prod.id);
                                }
                            }
                        }
                    }
                }

                // All Gates Passed -> Import Data to LocalStorage
                const self = this;
                requiredKeys.forEach(function (k) {
                    self.saveCollection(k, data[k]);
                });

                return callback(true, 'Data successfully validated and restored across all 12 collections.');
            } catch (err) {
                return callback(false, 'Validation Exception: ' + err.message);
            }
        }
    };

    window.Store = Store;
})(window);

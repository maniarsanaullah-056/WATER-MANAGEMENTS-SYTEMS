const SCHEMA_VERSION = 1;
const VERSION_KEY = 'water_delivery_schema_version';

export const STORAGE_KEYS = {
  customers: 'water_delivery_customers',
  riders: 'water_delivery_riders',
  deliveries: 'water_delivery_deliveries',
  payments: 'water_delivery_payments',
  expenses: 'water_delivery_expenses',
  inventory: 'water_delivery_inventory',
  stockMovements: 'water_delivery_stock_movements',
  settings: 'water_delivery_settings',
  notifications: 'water_delivery_notifications',
};

const memoryFallback = {};
let persistent = true;

function getStore() {
  try {
    const testKey = '__wms_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    persistent = false;
    return {
      getItem: (k) => (k in memoryFallback ? memoryFallback[k] : null),
      setItem: (k, v) => {
        memoryFallback[k] = v;
      },
      removeItem: (k) => {
        delete memoryFallback[k];
      },
    };
  }
}

const store = getStore();

export function readStorage(key, fallback) {
  try {
    const raw = store.getItem(key);
    if (raw === null || raw === undefined || raw === '') return clone(fallback);
    const parsed = JSON.parse(raw);
    return parsed ?? clone(fallback);
  } catch {
    return clone(fallback);
  }
}

export function writeStorage(key, value) {
  try {
    store.setItem(key, JSON.stringify(value));
    return persistent;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    store.removeItem(key);
  } catch {
    // ignore
  }
}

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function getSchemaVersion() {
  return Number(readStorage(VERSION_KEY, 0) || 0);
}

export function setSchemaVersion(version = SCHEMA_VERSION) {
  writeStorage(VERSION_KEY, version);
}

export function ensureInitialized(seedFactory) {
  const version = getSchemaVersion();
  const hasCustomers = store.getItem(STORAGE_KEYS.customers);
  if (version === SCHEMA_VERSION && hasCustomers) {
    return false;
  }
  // Fresh init or migration (v1 simple: reseed only if missing)
  if (!hasCustomers) {
    const seed = seedFactory();
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      if (seed[name] !== undefined) writeStorage(key, seed[name]);
    });
    setSchemaVersion(SCHEMA_VERSION);
    return persistent;
  }
  // if version mismatch but data exists, just bump version (no destructive migration needed for v1)
  setSchemaVersion(SCHEMA_VERSION);
  return false;
}

export function readAll() {
  return {
    customers: readStorage(STORAGE_KEYS.customers, []),
    riders: readStorage(STORAGE_KEYS.riders, []),
    deliveries: readStorage(STORAGE_KEYS.deliveries, []),
    payments: readStorage(STORAGE_KEYS.payments, []),
    expenses: readStorage(STORAGE_KEYS.expenses, []),
    inventory: readStorage(STORAGE_KEYS.inventory, []),
    stockMovements: readStorage(STORAGE_KEYS.stockMovements, []),
    settings: readStorage(STORAGE_KEYS.settings, {}),
    notifications: readStorage(STORAGE_KEYS.notifications, []),
  };
}

export function writeAll(data) {
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    if (data[name] !== undefined) writeStorage(key, data[name]);
  });
  setSchemaVersion(SCHEMA_VERSION);
}

export function resetAll(seedFactory) {
  Object.values(STORAGE_KEYS).forEach((key) => removeStorage(key));
  removeStorage(VERSION_KEY);
  const seed = seedFactory();
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    if (seed[name] !== undefined) writeStorage(key, seed[name]);
  });
  setSchemaVersion(SCHEMA_VERSION);
  return seed;
}

export function exportData(currentData) {
  const data = currentData || readAll();
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    app: 'Pure Water Management',
    ...data,
  };
}

export function importData(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Invalid backup file.');
  if (payload.schemaVersion !== undefined && payload.schemaVersion !== SCHEMA_VERSION) throw new Error('Unsupported backup version.');
  const required = ['customers', 'riders', 'deliveries', 'payments', 'expenses', 'inventory'];
  const optional = ['stockMovements', 'notifications'];
  const clean = {};
  for (const key of [...required, ...optional]) {
    const rows = payload[key] ?? (optional.includes(key) && !(key in payload) ? [] : null);
    if (!Array.isArray(rows) || rows.some((r) => !r || typeof r !== 'object' || Array.isArray(r))) {
      throw new Error('Invalid backup collection: ' + key + '. No changes made.');
    }
    const id = key === 'inventory' ? 'size' : 'id';
    const ids = rows.map((r) => r[id]);
    if (ids.some((v) => typeof v !== 'string' || !v.trim()) || new Set(ids).size !== ids.length) {
      throw new Error('Missing or duplicate identifiers in ' + key + '. No changes made.');
    }
    clean[key] = rows;
  }
  const settings = payload.settings;
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw new Error('Invalid backup settings. No changes made.');
  clean.settings = settings;
  const stockFields = ['totalFull','totalEmpty','fullAvailable','emptyAvailable','withRiders','damaged','missing'];
  for (const row of clean.inventory) {
    if (!['19L','12L'].includes(row.size) || stockFields.some((key) => !Number.isSafeInteger(row[key]) || row[key] < 0)) {
      throw new Error('Invalid inventory counts. No changes made.');
    }
  }
  if ([...clean.customers, ...clean.riders].some((row) => typeof row.name !== 'string' || !row.name.trim())) {
    throw new Error('Backup is missing a customer or rider name. No changes made.');
  }
  const dated = [...clean.deliveries, ...clean.payments, ...clean.expenses, ...clean.stockMovements];
  if (dated.some((row) => typeof row.date !== 'string' || !row.date || !Number.isFinite(Date.parse(row.date)))) {
    throw new Error('Backup contains a record without a valid date. No changes made.');
  }
  const customers = new Set(clean.customers.map((r) => r.id));
  const riders = new Set(clean.riders.map((r) => r.id));
  if (clean.deliveries.some((r) => !customers.has(r.customerId) || (r.fulfillment !== "Pickup" && !riders.has(r.riderId))) ||
      clean.payments.some((r) => !customers.has(r.customerId))) {
    throw new Error('Backup has deliveries or payments with missing linked records. No changes made.');
  }
  if (!persistent) throw new Error('Browser storage is unavailable. No data imported.');
  const entries = Object.entries(STORAGE_KEYS).map(([name, key]) => [key, JSON.stringify(clean[name])]);
  entries.push([VERSION_KEY, JSON.stringify(SCHEMA_VERSION)]);
  const before = entries.map(([key]) => [key, store.getItem(key)]);
  try {
    for (const [key, value] of entries) store.setItem(key, value);
  } catch {
    try {
      for (const [key, value] of before) {
        if (value === null) store.removeItem(key);
        else store.setItem(key, value);
      }
    } catch {
      throw new Error('Import failed and browser storage could not restore the previous save. Download a backup immediately.');
    }
    throw new Error('Browser could not save the backup. Previous data restored.');
  }
  return clean;
}

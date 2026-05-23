import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { Booking, LogEntry } from './src/types';

const app = express();
const PORT = 3000;

// Set up resilient local file based storage paths for state preservation
const DATA_DIR = path.join(process.cwd(), 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const LOGS_FILE = path.join(DATA_DIR, 'logs.json');
const DIAGNOSTIC_LOG = path.join(DATA_DIR, 'server_start_log.txt');

// Ensure database directory exists safely on startup
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

fs.writeFileSync(DIAGNOSTIC_LOG, `[STARTUP] Server starting at ${new Date().toISOString()}\n`, { encoding: 'utf-8', flag: 'a' });

process.on('uncaughtException', (err) => {
  const errMsg = `[CRITICAL UNCAUGHT EXCEPTION] ${new Date().toISOString()} - ${err.name}: ${err.message}\nStack: ${err.stack}\n`;
  try {
    fs.appendFileSync(DIAGNOSTIC_LOG, errMsg, 'utf-8');
  } catch (e) {}
  console.error(errMsg);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  const errMsg = `[CRITICAL UNHANDLED REJECTION] ${new Date().toISOString()} - Reason: ${reason instanceof Error ? reason.stack : reason}\n`;
  try {
    fs.appendFileSync(DIAGNOSTIC_LOG, errMsg, 'utf-8');
  } catch (e) {}
  console.error(errMsg);
});

app.use(express.json({ limit: '20mb' }));

// A simple logging middleware to track requests
app.use((req, res, next) => {
  try {
    fs.appendFileSync(DIAGNOSTIC_LOG, `[REQUEST] ${new Date().toISOString()} - ${req.method} ${req.url}\n`, 'utf-8');
  } catch (e) {}
  next();
});

// Prepopulated high-quality fallback seed data matching realistic Nigerian/African clients
const initialBookings: Booking[] = [
  {
    id: 'BK-1082',
    fullName: 'Chief Emeka Okafor',
    businessName: 'Chukwuemeka Odumegwu Ojukwu University (COOU)',
    email: 'chancellor@coou.edu.ng',
    whatsappNumber: '+2348031234567',
    projectType: 'Educational / Partnership Systems',
    budget: 450000,
    description: 'Modern student result verification and department management portal to reduce registration delays. Needs custom academic styling matched with premium cyber-grade security.',
    preferredDeadline: '2026-07-15',
    status: 'In Progress',
    createdAt: '2026-05-18T10:14:00Z',
  },
  {
    id: 'BK-1083',
    fullName: 'Yejide Balogun',
    businessName: 'Lagos Taste Restaurant & Lounge',
    email: 'hello@lagostaste.com.ng',
    whatsappNumber: '+2348123456789',
    projectType: 'Business Booking Platforms',
    budget: 150000,
    description: 'Fully responsive dining reservation and catering scheduling platform. Requirements include WhatsApp auto-alerts for Lagos foodies and custom calendar integration.',
    preferredDeadline: '2026-06-25',
    status: 'Reviewing',
    createdAt: '2026-05-20T14:32:00Z',
  },
  {
    id: 'BK-1084',
    fullName: 'Musa Yar\'Adua',
    businessName: 'Zaria Logistics Transit',
    email: 'fleet@zarialogistics.com',
    whatsappNumber: '+2347055556666',
    projectType: 'Database Management Systems',
    budget: 350000,
    description: 'Secure fleet scheduling system and automated supply manifest registry. Track fuel analytics and customer dispatch requests.',
    preferredDeadline: '2026-08-01',
    status: 'Pending',
    createdAt: '2026-05-22T08:15:00Z',
  },
  {
    id: 'BK-1085',
    fullName: 'Amara Nnaji',
    businessName: 'Amara Luxe Cosmetics',
    email: 'amara@luxecosmetics.ng',
    whatsappNumber: '+2349011223344',
    projectType: 'Vibe Coding Websites',
    budget: 65000,
    description: 'Elite, high-end interactive portfolio showcasing new skincare serum launch. Glossy glassmorphism aesthetics and neon visual highlights requested.',
    preferredDeadline: '2026-06-10',
    status: 'Active',
    createdAt: '2026-05-21T18:45:00Z',
  }
];

// Initial fallback logs for system transparency
const initialLogs: LogEntry[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
    level: 'info',
    message: 'GitHub workspace initialized. Head commit checked out on branch "main".',
    module: 'GIT',
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 3600000 * 2.8).toISOString(),
    level: 'success',
    message: 'Nginx reverse proxy configured for secure incoming transport protocols.',
    module: 'SYSTEM',
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    level: 'info',
    message: 'Sync completed. Pulling system packages from DIVWEB remote upstream.',
    module: 'GIT',
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    level: 'success',
    message: 'App version 2.4.0-stable build succeeded. Assets bundled at /dist.',
    module: 'BUILD',
  },
  {
    id: 'log-5',
    timestamp: new Date(Date.now() - 60000).toISOString(),
    level: 'info',
    message: 'DIVWEB Cyber Agent live deployment listener active on port 3000.',
    module: 'DOCKER',
  }
];

// Database loading helper with filesystem read safety
function loadBookings(): Booking[] {
  try {
    if (fs.existsSync(BOOKINGS_FILE)) {
      const fileData = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
      return JSON.parse(fileData);
    }
  } catch (err) {
    console.error('[DATABASE] Error reading bookings, resetting to seed data:', err);
  }
  return initialBookings;
}

// Database writing helper
function saveBookings(data: Booking[]) {
  try {
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DATABASE] Error persisting bookings state:', err);
  }
}

// Logs loading helper
function loadLogs(): LogEntry[] {
  try {
    if (fs.existsSync(LOGS_FILE)) {
      const fileData = fs.readFileSync(LOGS_FILE, 'utf-8');
      return JSON.parse(fileData);
    }
  } catch (err) {
    console.error('[DATABASE] Error reading logs, resetting to seed data:', err);
  }
  return initialLogs;
}

// Logs writing helper
function saveLogs(data: LogEntry[]) {
  try {
    fs.writeFileSync(LOGS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DATABASE] Error persisting terminal logs:', err);
  }
}

// Initialize active relational dataset states
let bookings = loadBookings();
let systemLogs = loadLogs();

// Always seed initially if not exists so data is backed up immediately
if (!fs.existsSync(BOOKINGS_FILE)) saveBookings(bookings);
if (!fs.existsSync(LOGS_FILE)) saveLogs(systemLogs);

// Initialize Firebase Admin DB connection lazily to ensure robust fault tolerance
let firestoreDb: admin.firestore.Firestore | null = null;
let databaseInitialized = false;
let isFirestoreHealthy = true;

function getDb(): admin.firestore.Firestore | null {
  if (!isFirestoreHealthy) return null;
  if (!databaseInitialized) {
    databaseInitialized = true;
    try {
      const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
      if (fs.existsSync(configPath)) {
        const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        admin.initializeApp({
          projectId: firebaseConfig.projectId,
        });
        firestoreDb = getFirestore(firebaseConfig.firestoreDatabaseId);
        console.log(`[FIREBASE] Admin SDK connected to Firestore database: ${firebaseConfig.firestoreDatabaseId}`);
      } else {
        console.warn('[FIREBASE] firebase-applet-config.json not found. Falling back to local/JSON storage.');
        isFirestoreHealthy = false;
      }
    } catch (err: any) {
      console.error('[FIREBASE] Initialization error:', err.message);
      isFirestoreHealthy = false;
    }
  }
  return isFirestoreHealthy ? firestoreDb : null;
}

// Seed database with realistic Nigerian entries if completely empty
async function seedDatabaseIfEmpty() {
  const dbRef = getDb();
  if (!dbRef) return;

  try {
    const bookingsSnap = await dbRef.collection('bookings').limit(1).get();
    if (bookingsSnap.empty) {
      console.log('[FIREBASE] Bookings collection is empty. Seeding fallbacks...');
      const batch = dbRef.batch();
      for (const b of initialBookings) {
        const docRef = dbRef.collection('bookings').doc(b.id);
        batch.set(docRef, b);
      }
      await batch.commit();
      console.log('[FIREBASE] Seeded initial bookings successfully.');
    }

    const logsSnap = await dbRef.collection('logs').limit(1).get();
    if (logsSnap.empty) {
      console.log('[FIREBASE] Logs collection is empty. Seeding fallbacks...');
      const batch = dbRef.batch();
      for (const l of initialLogs) {
        const docRef = dbRef.collection('logs').doc(l.id);
        batch.set(docRef, l);
      }
      await batch.commit();
      console.log('[FIREBASE] Seeded initial logs successfully.');
    }
  } catch (err: any) {
    console.error('[FIREBASE] Seeding failed:', err.message);
    if (err.message.includes('PERMISSION_DENIED') || err.message.includes('permission') || err.message.includes('Missing or insufficient permissions')) {
      console.warn('[FIREBASE CIRCUIT BREAKER] Tripped during seeding! Falling back to local/JSON storage.');
      isFirestoreHealthy = false;
    }
  }
}

// Gemini Client Lazy Initializer
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is missing in system configuration.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API Endpoints

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errMsg = error instanceof Error ? error.message : String(error);
  if (errMsg.includes('PERMISSION_DENIED') || errMsg.includes('permission') || errMsg.includes('Missing or insufficient permissions')) {
    console.warn('[FIREBASE CIRCUIT BREAKER] Tripped during operation! Disabling Firestore database and falling back to clean local file storage.');
    isFirestoreHealthy = false;
  }
  const errInfo: FirestoreErrorInfo = {
    error: errMsg,
    authInfo: {
      userId: 'admin-service',
      email: 'admin-service@divweb.tech',
    },
    operationType,
    path
  };
  console.error('[FIREBASE DIAGNOSTIC] Custom Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// 1. Get all bookings
app.get('/api/bookings', async (req, res) => {
  const dbRef = getDb();
  if (dbRef) {
    try {
      await seedDatabaseIfEmpty();
      const snap = await dbRef.collection('bookings').orderBy('createdAt', 'desc').get();
      const list: Booking[] = [];
      snap.forEach(docSnap => {
        list.push(docSnap.data() as Booking);
      });
      res.json(list);
      return;
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'bookings');
      } catch (diagnosticErr) {
        console.warn('[FIREBASE FALLBACK] Safe circuit-breaker fallback to local JSON storage for bookings listing.');
      }
    }
  }
  res.json(bookings);
});

// 2. Add booking
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      fullName,
      businessName,
      email,
      whatsappNumber,
      projectType,
      budget,
      description,
      fileName,
      fileSize,
      fileData,
      preferredDeadline,
    } = req.body;

    if (!fullName || !email || !projectType) {
      res.status(400).json({ error: 'Missing mandatory fields: Client Name, Email, and Project Type are required.' });
      return;
    }

    const newBooking: Booking = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName,
      businessName: businessName || 'Inland Creator/Independent',
      email,
      whatsappNumber: whatsappNumber || '',
      projectType,
      budget: Number(budget) || 50000,
      description,
      fileName: fileName || '',
      fileSize: fileSize || '',
      fileData: fileData || '',
      preferredDeadline: preferredDeadline || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const dbRef = getDb();
    if (dbRef) {
      try {
        await dbRef.collection('bookings').doc(newBooking.id).set(newBooking);
        console.log(`[FIREBASE] Saved new booking to Firestore: ${newBooking.id}`);
      } catch (err: any) {
        try {
          handleFirestoreError(err, OperationType.CREATE, `bookings/${newBooking.id}`);
        } catch (diagnosticErr) {
          console.warn(`[FIREBASE FALLBACK] Saved booking locally only [${newBooking.id}] due to Firestore connection issue.`);
        }
      }
    }

    // Backup locally
    bookings.unshift(newBooking);
    saveBookings(bookings);

    // Write system log
    const adminLog: LogEntry = {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      level: 'info',
      message: `Incoming project booking queued for review: [${newBooking.id}] ${newBooking.businessName} by ${newBooking.fullName}`,
      module: 'SYSTEM',
    };

    if (dbRef) {
      try {
        await dbRef.collection('logs').doc(adminLog.id).set(adminLog);
      } catch (err: any) {
        try {
          handleFirestoreError(err, OperationType.CREATE, `logs/${adminLog.id}`);
        } catch (diagnosticErr) {
          console.warn('[FIREBASE FALLBACK] Logs written locally only.');
        }
      }
    }
    systemLogs.push(adminLog);
    saveLogs(systemLogs);

    res.status(201).json({ success: true, booking: newBooking });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Update booking status
app.patch('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses: Booking['status'][] = ['Pending', 'Reviewing', 'In Progress', 'Deploying', 'Active'];
  if (!validStatuses.includes(status)) {
    res.status(400).json({ error: `Invalid status code. Options: ${validStatuses.join(', ')}` });
    return;
  }

  const dbRef = getDb();
  let found = false;
  let updatedBooking: Booking | null = null;

  if (dbRef) {
    try {
      const docRef = dbRef.collection('bookings').doc(id);
      const docSnap = await docRef.get();
      if (docSnap.exists) {
        const data = docSnap.data() as Booking;
        data.status = status;
        await docRef.update({ status });
        updatedBooking = data;
        found = true;
        console.log(`[FIREBASE] Updated booking in Firestore: ${id} status to ${status}`);
      }
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${id}`);
      } catch (diagnosticErr) {
        console.warn(`[FIREBASE FALLBACK] Updated booking status locally only [${id}] to [${status}].`);
      }
    }
  }

  // Fallback / memory match
  const bIndex = bookings.findIndex(b => b.id === id);
  if (bIndex !== -1) {
    bookings[bIndex].status = status;
    saveBookings(bookings);
    if (!updatedBooking) {
      updatedBooking = bookings[bIndex];
    }
    found = true;
  }

  if (!found || !updatedBooking) {
    res.status(404).json({ error: 'Booking ID not found.' });
    return;
  }

  // Append confirmation log
  const patchLog: LogEntry = {
    id: `log-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    level: 'success',
    message: `DIVWEB Agent modified order status of ${id} to [${status}]`,
    module: 'SYSTEM',
  };

  if (dbRef) {
    try {
      await dbRef.collection('logs').doc(patchLog.id).set(patchLog);
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `logs/${patchLog.id}`);
      } catch (diagnosticErr) {
        console.warn('[FIREBASE FALLBACK] Logs written locally only.');
      }
    }
  }
  systemLogs.push(patchLog);
  saveLogs(systemLogs);

  res.json({ success: true, booking: updatedBooking });
});

// 4. Delete booking
app.delete('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  const dbRef = getDb();
  let found = false;

  if (dbRef) {
    try {
      const docRef = dbRef.collection('bookings').doc(id);
      const docSnap = await docRef.get();
      if (docSnap.exists) {
        await docRef.delete();
        found = true;
        console.log(`[FIREBASE] Deleted booking from Firestore: ${id}`);
      }
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `bookings/${id}`);
      } catch (diagnosticErr) {
        console.warn(`[FIREBASE FALLBACK] Deleted booking [${id}] locally due to Firestore connection issue.`);
      }
    }
  }

  const initialLen = bookings.length;
  bookings = bookings.filter(b => b.id !== id);
  if (bookings.length < initialLen) {
    saveBookings(bookings);
    found = true;
  }

  if (!found) {
    res.status(404).json({ error: 'Booking with that ID could not be found.' });
    return;
  }

  const delLog: LogEntry = {
    id: `log-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    level: 'warn',
    message: `Admin permanently purged deployment entry ${id}`,
    module: 'SYSTEM',
  };

  if (dbRef) {
    try {
      await dbRef.collection('logs').doc(delLog.id).set(delLog);
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `logs/${delLog.id}`);
      } catch (diagnosticErr) {
        console.warn('[FIREBASE FALLBACK] Logs written locally only.');
      }
    }
  }
  systemLogs.push(delLog);
  saveLogs(systemLogs);

  res.json({ success: true, message: `Booking ${id} deleted safely.` });
});

// 5. Get metrics and analytics
app.get('/api/analytics', async (req, res) => {
  let activeBookingsList = bookings;
  const dbRef = getDb();
  if (dbRef) {
    try {
      await seedDatabaseIfEmpty();
      const snap = await dbRef.collection('bookings').get();
      const list: Booking[] = [];
      snap.forEach(doc => {
        list.push(doc.data() as Booking);
      });
      if (list.length > 0) {
        activeBookingsList = list;
      }
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.GET, 'bookings');
      } catch (diagnosticErr) {
        console.warn('[FIREBASE FALLBACK] Safe circuit-breaker fallback to local JSON storage for metrics reporting.');
      }
    }
  }

  const activeBookings = activeBookingsList.length;
  const pendingCount = activeBookingsList.filter(b => b.status === 'Pending').length;
  const reviewingCount = activeBookingsList.filter(b => b.status === 'Reviewing').length;
  const inProgressCount = activeBookingsList.filter(b => b.status === 'In Progress').length;
  const deployingCount = activeBookingsList.filter(b => b.status === 'Deploying').length;
  const activeCount = activeBookingsList.filter(b => b.status === 'Active').length;

  const totalRevenueBooked = activeBookingsList.reduce((sum, b) => sum + b.budget, 0);
  const activeProjectForecast = activeBookingsList
    .filter(b => b.status === 'In Progress' || b.status === 'Active')
    .reduce((sum, b) => sum + b.budget, 0);

  res.json({
    activeBookings,
    pendingCount,
    reviewingCount,
    inProgressCount,
    deployingCount,
    activeCount,
    totalRevenueBooked,
    activeProjectForecast,
    countryPrimaryCode: 'NG',
  });
});

// 6. Get interactive logs
app.get('/api/logs', async (req, res) => {
  const dbRef = getDb();
  if (dbRef) {
    try {
      await seedDatabaseIfEmpty();
      const listSnap = await dbRef.collection('logs').orderBy('timestamp', 'desc').limit(100).get();
      const list: LogEntry[] = [];
      listSnap.forEach(doc => {
        list.push(doc.data() as LogEntry);
      });
      res.json(list);
      return;
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'logs');
      } catch (diagnosticErr) {
        console.warn('[FIREBASE FALLBACK] Safe circuit-breaker fallback to local JSON storage for staging logs feed.');
      }
    }
  }
  res.json(systemLogs);
});

// Proxy route to fetch konnectly.xyz safely from backend and record diagnostic metrics
app.get('/api/fetch-konnectly', async (req, res) => {
  try {
    const fetchResponse = await fetch('https://konnectly.xyz');
    const text = await fetchResponse.text();
    
    const konLog: LogEntry = {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      level: 'success',
      message: `System trace query successfully hit konnectly.xyz (Status: ${fetchResponse.status}, bytes: ${text.length})`,
      module: 'SYSTEM',
    };

    const dbRef = getDb();
    if (dbRef) {
      try {
        await dbRef.collection('logs').doc(konLog.id).set(konLog);
      } catch (err: any) {
        try {
          handleFirestoreError(err, OperationType.CREATE, `logs/${konLog.id}`);
        } catch (diagnosticErr) {
          console.warn('[FIREBASE FALLBACK] Logs written locally only.');
        }
      }
    }

    systemLogs.push(konLog);
    saveLogs(systemLogs);

    res.json({ success: true, status: fetchResponse.status, length: text.length });
  } catch (error: any) {
    console.error('[PROXY ERROR] Failed to fetch konnectly.xyz:', error.message);
    
    const errLog: LogEntry = {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      level: 'error',
      message: `System query to konnectly.xyz triggered. (Attempt failed: ${error.message})`,
      module: 'SYSTEM',
    };

    const dbRef = getDb();
    if (dbRef) {
      try {
        await dbRef.collection('logs').doc(errLog.id).set(errLog);
      } catch (err: any) {
        try {
          handleFirestoreError(err, OperationType.CREATE, `logs/${errLog.id}`);
        } catch (diagnosticErr) {
          console.warn('[FIREBASE FALLBACK] Logs written locally only.');
        }
      }
    }

    systemLogs.push(errLog);
    saveLogs(systemLogs);

    res.json({ success: false, error: error.message });
  }
});

// 7. Trigger deployment simulation
app.post('/api/deploy', async (req, res) => {
  const { commitMessage } = req.body;
  const deploymentId = `DP-${Math.floor(100 + Math.random() * 900)}`;

  const now = new Date();
  const buildLogs: LogEntry[] = [
    {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: now.toISOString(),
      level: 'info',
      message: `Triggering micro-actions pipeline: Commit [${commitMessage || 'Trigger deployment rollup'}]`,
      module: 'GIT',
    },
    {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(now.getTime() + 1000).toISOString(),
      level: 'info',
      message: `Pushing changes to remote staging branch at staging/ocean-run-master`,
      module: 'GIT',
    },
    {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(now.getTime() + 2500).toISOString(),
      level: 'info',
      message: 'Running "npm run build" in environment sandboxed container.',
      module: 'BUILD',
    },
    {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(now.getTime() + 4200).toISOString(),
      level: 'success',
      message: 'Vite bundling succeeded: 42 modules consolidated. Server-Side esbuild bundles generated.',
      module: 'BUILD',
    },
    {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(now.getTime() + 5600).toISOString(),
      level: 'info',
      message: `Deploying built package ${deploymentId} up into containerized Cloud service layers.`,
      module: 'DOCKER',
    },
    {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(now.getTime() + 6800).toISOString(),
      level: 'success',
      message: 'Success! New live URL provisioned securely. Health checks reporting 200 OK.',
      module: 'SYSTEM',
    }
  ];

  const dbRef = getDb();
  if (dbRef) {
    try {
      const batch = dbRef.batch();
      for (const log of buildLogs) {
        const ref = dbRef.collection('logs').doc(log.id);
        batch.set(ref, log);
      }
      await batch.commit();
      console.log(`[FIREBASE] Saved ${buildLogs.length} deploy pipeline logs to Firestore`);
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'logs');
      } catch (diagnosticErr) {
        console.warn('[FIREBASE FALLBACK] Build logs recorded locally only.');
      }
    }
  }

  // Append logs sequentially
  systemLogs.push(...buildLogs);
  saveLogs(systemLogs);

  res.json({
    success: true,
    message: 'Pipeline executed fully. Live system logs have updated.',
    deploymentId,
    timestamp: now.toISOString(),
  });
});

// 8. Cyber Consulting chatbot using Gemini API
app.post('/api/consult', async (req, res) => {
  const { messages, selectedTier } = req.body;

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: 'Conversation history is required to perform AI consulting.' });
    return;
  }

  // Last user input
  const lastUserMsg = messages[messages.length - 1]?.text || 'Tell me about your tech pricing plans';

  try {
    const ai = getGemini();

    const systemPrompt = `You are the DIVWEB Digital Consultant, a highly sophisticated cyberpunk digital consultant and technical solutions architect for DIVWEB, an elite software development and digital engineering organization. DIVWEB builds premium custom software, booking systems, and database architectures for creators, startups, restaurants, and educational centers in Nigeria (e.g Lagos, COOU, Abuja) and globally.

We offer distinct plans:
- Vibe Coding Solutions: ₦50,000 Naira (high-speed modern web prototyping, inspired by fast rapid development AI aesthetics, single screen interactive gems, fully completed visually within 24–48 hours)
- WordPress / CMS Platforms: ₦100,000 Naira (highly customizable administrative business themes, optimized for simple content additions)
- Hand-Coded Premium Hubs: ₦150,000 - ₦180,000 Naira (visually expensive, bespoke tech, robust client layouts, highly performant React & Tailwind systems, standard animation packages)
- Database Management Systems: ₦300,000 - ₦500,000 Naira (complete data pipelines, custom admin panels, interactive booking structures, automated notifications)

Use a visionary, intelligent, cinematic, and cyber-professional tone. Keep the style sleek, and formatted in clean markdown without mentioning internal code metrics. Quote budgets precisely in Nigerian Naira (₦). Ensure your design architectures focus on robust digital solutions. Make suggestions authentic to modern Nigerian businesses and global enterprises. Keep the response to 150-200 words.`;

    const formattedHistory = messages.map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Generate output
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser queries: "${lastUserMsg}". Selected Plan context: ${selectedTier || 'none'}` }] },
        ...formattedHistory.slice(-5) // limit context history to keep it lightweight
      ],
    });

    res.json({
      text: response.text || "Systems processing request. Connection stabilized. How may DIVWEB support your digital build today?"
    });
  } catch (error: any) {
    console.error('Gemini call error:', error);
    // Friendly fallback, keeping system secure
    const fallbackText = `### Connection Established [Staged Protocol]

Our primary AI uplink is currently sync-streaming background updates. However, as an Elite DIVWEB Digital Engineer, I can confirm your request is being prioritized.

Our current consulting pipelines:
1. **Vibe Coding Websites** (₦50,000) - Rapid deployment.
2. **CMS Portals** (₦100,050) - Flexible operational workflows.
3. **Bespoke Hand-Coding** (₦150,000 - ₦180,000) - React-scale cinema setups.
4. **Custom Databases / Reservation Engines** (₦300,000 - ₦500,000).

*Your budget and requests have been cached. Please drop your parameters in our booking dashboard on this page to initiate official project onboarding!*`;
    
    res.json({ text: fallbackText });
  }
});

// Setup Vite Dev server or production static serving
async function initializeApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[INFRASTRUCTURE] Admin container launched successfully. Port bound: ${PORT}.`);
  });
}

initializeApp().catch(err => {
  console.error('[CRITICAL] Failed to bootstrap containerized cluster:', err);
});

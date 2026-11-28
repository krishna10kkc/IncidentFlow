import User from '../models/User.js';
import Incident from '../models/Incident.js';
import Comment from '../models/Comment.js';
import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';

export const seedInitialData = async (force = false) => {
  const userCount = await User.countDocuments();
  if (userCount > 0 && !force) {
    console.log(`[Seeder] Database already contains ${userCount} users. Skipping auto-seed.`);
    return;
  }

  if (force) {
    console.log('[Seeder] Force-clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Incident.deleteMany({}),
      Comment.deleteMany({}),
      ActivityLog.deleteMany({}),
      Notification.deleteMany({}),
    ]);
  }

  console.log('[Seeder] Populating initial demo users...');
  const password = 'Password@12345';

  // 1 Admin
  const adminUser = await User.create({
    name: 'Eleanor Vance (Admin)',
    email: 'admin@incidentflow.io',
    password: 'Admin@12345',
    role: 'admin',
    department: 'Executive Operations',
    phone: '+1 (555) 100-2000',
  });

  // 3 Technicians
  const techAlex = await User.create({
    name: 'Alex Rivera (Tech)',
    email: 'alex.tech@incidentflow.io',
    password: 'Tech@12345',
    role: 'technician',
    department: 'IT Support & Hardware',
    phone: '+1 (555) 200-3001',
  });

  const techSarah = await User.create({
    name: 'Sarah Chen (Tech)',
    email: 'sarah.tech@incidentflow.io',
    password: 'Tech@12345',
    role: 'technician',
    department: 'Electrical & Power Systems',
    phone: '+1 (555) 200-3002',
  });

  const techMarcus = await User.create({
    name: 'Marcus Brody (Tech)',
    email: 'marcus.tech@incidentflow.io',
    password: 'Tech@12345',
    role: 'technician',
    department: 'Network Operations',
    phone: '+1 (555) 200-3003',
  });

  // 5 Reporters
  const repEmily = await User.create({
    name: 'Emily Davis',
    email: 'sarah.reporter@incidentflow.io',
    password: 'Report@12345',
    role: 'reporter',
    department: 'Facilities & Logistics',
    phone: '+1 (555) 400-5001',
  });

  const repDavid = await User.create({
    name: 'David Kim',
    email: 'david.rep@incidentflow.io',
    password,
    role: 'reporter',
    department: 'Data Analytics',
    phone: '+1 (555) 400-5002',
  });

  const repLisa = await User.create({
    name: 'Lisa Patel',
    email: 'lisa.rep@incidentflow.io',
    password,
    role: 'reporter',
    department: 'Physical Security',
    phone: '+1 (555) 400-5003',
  });

  const repJames = await User.create({
    name: 'James Wilson',
    email: 'james.rep@incidentflow.io',
    password,
    role: 'reporter',
    department: 'Venue Guest Services',
    phone: '+1 (555) 400-5004',
  });

  const repPriya = await User.create({
    name: 'Priya Sharma',
    email: 'priya.rep@incidentflow.io',
    password,
    role: 'reporter',
    department: 'Engineering & QA',
    phone: '+1 (555) 400-5005',
  });

  console.log('[Seeder] 9 users created. Generating 22 sample incidents...');

  const sampleIncidentsData = [
    {
      incidentId: 'INC-2026-0001',
      title: 'Core Switch Fiber Uplink Degraded',
      description: 'Core distribution switch SW-CORE-02 is experiencing severe packet loss on 10Gbps fiber uplink port 48.',
      category: 'Network',
      priority: 'Critical',
      status: 'In Progress',
      reportedBy: repDavid._id,
      assignedTo: techMarcus._id,
      location: 'Data Center Alpha - Rack B4',
      tags: ['network', 'fiber', 'switch'],
    },
    {
      incidentId: 'INC-2026-0002',
      title: 'Main Transformer Backup Generator Failure',
      description: 'Automatic transfer switch failed annual load testing. Generator starts but fails to sync voltage.',
      category: 'Electrical',
      priority: 'Critical',
      status: 'Assigned',
      reportedBy: repEmily._id,
      assignedTo: techSarah._id,
      location: 'Utility Substation South - Vault 2',
      tags: ['power', 'generator', 'emergency'],
    },
    {
      incidentId: 'INC-2026-0003',
      title: 'Turnstile RFID Scanner Timeout at Gate 4',
      description: 'RFID badge readers timing out intermittently. Visitors experiencing 30+ second delays during entry.',
      category: 'Security',
      priority: 'High',
      status: 'In Progress',
      reportedBy: repLisa._id,
      assignedTo: techAlex._id,
      location: 'Stadium East Concourse - Gate 4',
      tags: ['rfid', 'access-control', 'venue'],
    },
    {
      incidentId: 'INC-2026-0004',
      title: 'Server Room CRAC Unit High Temp Alarm',
      description: 'Computer Room Air Conditioning (CRAC-1) displaying sensor error E-44. Room ambient temp reached 28°C.',
      category: 'Technical',
      priority: 'Critical',
      status: 'Open',
      reportedBy: repPriya._id,
      assignedTo: null,
      location: 'Building 1 - Server Room 102',
      tags: ['hvac', 'server-room', 'cooling'],
    },
    {
      incidentId: 'INC-2026-0005',
      title: 'Executive Conference Room Video Wall Artifacts',
      description: '5x5 LED video display array has horizontal banding and flicker across panels 3 and 4.',
      category: 'Technical',
      priority: 'Medium',
      status: 'Open',
      reportedBy: repJames._id,
      assignedTo: null,
      location: 'Executive Tower - Boardroom 14A',
      tags: ['av', 'display', 'hardware'],
    },
    {
      incidentId: 'INC-2026-0006',
      title: 'Fire Suppression Valve Sensor Tripped',
      description: 'Zone 7 dry pipe riser pressure sensor reported a false drop. System was inspected and confirmed safe.',
      category: 'Safety',
      priority: 'High',
      status: 'Resolved',
      reportedBy: repEmily._id,
      assignedTo: techSarah._id,
      location: 'West Warehouse - Loading Bay 3',
      resolutionNotes: 'Replaced faulty pressure transducer. System re-pressurized and verified with local fire authority.',
      resolvedAt: new Date(Date.now() - 24 * 3600 * 1000),
      tags: ['safety', 'fire', 'valves'],
    },
    {
      incidentId: 'INC-2026-0007',
      title: 'Public Wi-Fi AP Offline in North Pavilion',
      description: 'Access Point AP-NP-12 is not receiving PoE power from the distribution switch.',
      category: 'Network',
      priority: 'Medium',
      status: 'In Progress',
      reportedBy: repJames._id,
      assignedTo: techMarcus._id,
      location: 'North Pavilion - Sector 2',
      tags: ['wifi', 'poe', 'network'],
    },
    {
      incidentId: 'INC-2026-0008',
      title: 'Passenger Elevator 2 Door Mechanism Jammed',
      description: 'Elevator doors not closing completely on Floor 4. Safety interlock engaged, unit halted safely.',
      category: 'Maintenance',
      priority: 'High',
      status: 'Assigned',
      reportedBy: repEmily._id,
      assignedTo: techAlex._id,
      location: 'Main Office Complex - Tower B Elevator 2',
      tags: ['elevator', 'facilities', 'safety'],
    },
    {
      incidentId: 'INC-2026-0009',
      title: 'Corridor Emergency Lighting Battery Fault',
      description: 'Inverter battery pack in Emergency Lighting Unit ELU-09 failed test cycle.',
      category: 'Electrical',
      priority: 'Medium',
      status: 'Resolved',
      reportedBy: repLisa._id,
      assignedTo: techSarah._id,
      location: 'Basement Level B1 - Corridor 3',
      resolutionNotes: 'Replaced 12V 7Ah sealed lead acid battery and verified automatic switchover on power interruption.',
      resolvedAt: new Date(Date.now() - 48 * 3600 * 1000),
      tags: ['lighting', 'battery', 'emergency'],
    },
    {
      incidentId: 'INC-2026-0010',
      title: 'Bio-Metric Scanner Calibration Error',
      description: 'Fingerprint scanner rejecting enrolled personnel at Cleanroom Airlock entrance.',
      category: 'Security',
      priority: 'High',
      status: 'Open',
      reportedBy: repPriya._id,
      assignedTo: null,
      location: 'Research Wing - Cleanroom Airlock C',
      tags: ['biometric', 'access-control', 'security'],
    },
    {
      incidentId: 'INC-2026-0011',
      title: 'Hydraulic Loading Dock Leveler Fluid Leak',
      description: 'Hydraulic fluid observed pooling beneath Dock Leveler 5 during morning shipment unloading.',
      category: 'Maintenance',
      priority: 'High',
      status: 'On Hold',
      reportedBy: repEmily._id,
      assignedTo: techAlex._id,
      location: 'Distribution Hub - Loading Bay 5',
      tags: ['hydraulics', 'dock', 'maintenance'],
    },
    {
      incidentId: 'INC-2026-0012',
      title: 'Storage Area Network (SAN) LUN Latency Spike',
      description: 'LUN 14 on PureStorage array showing 120ms read latency during database backup operations.',
      category: 'Technical',
      priority: 'Critical',
      status: 'In Progress',
      reportedBy: repDavid._id,
      assignedTo: techMarcus._id,
      location: 'Data Center Primary - Storage Row 1',
      tags: ['san', 'storage', 'database'],
    },
    {
      incidentId: 'INC-2026-0013',
      title: 'Perimeter Security Camera PTZ Motor Stalled',
      description: 'Camera CAM-PERIM-08 pan/tilt servo stopped responding to security operator presets.',
      category: 'Security',
      priority: 'Medium',
      status: 'Resolved',
      reportedBy: repLisa._id,
      assignedTo: techAlex._id,
      location: 'Outer Perimeter - West Fence Pole 12',
      resolutionNotes: 'Lubricated gear assembly and updated firmware on IP camera. Full pan-tilt tracking restored.',
      resolvedAt: new Date(Date.now() - 72 * 3600 * 1000),
      tags: ['cctv', 'surveillance', 'security'],
    },
    {
      incidentId: 'INC-2026-0014',
      title: '3-Phase Circuit Breaker Tripping on HVAC Unit',
      description: 'Breaker CB-34 tripped twice when compressor 2 starts up. Probable motor winding short.',
      category: 'Electrical',
      priority: 'High',
      status: 'Assigned',
      reportedBy: repEmily._id,
      assignedTo: techSarah._id,
      location: 'Rooftop Plant - Chiller Station 3',
      tags: ['breaker', 'chiller', 'power'],
    },
    {
      incidentId: 'INC-2026-0015',
      title: 'Visitor Management Kiosk Touchscreen Unresponsive',
      description: 'Reception digital check-in kiosk screen does not register touch events on right hemisphere.',
      category: 'Technical',
      priority: 'Low',
      status: 'Closed',
      reportedBy: repJames._id,
      assignedTo: techAlex._id,
      location: 'Main Lobby - Reception Area',
      resolutionNotes: 'Recalibrated capacitive digitizer via admin utilities. Kiosk is responsive across entire display.',
      resolvedAt: new Date(Date.now() - 96 * 3600 * 1000),
      closedAt: new Date(Date.now() - 90 * 3600 * 1000),
      tags: ['kiosk', 'hardware', 'lobby'],
    },
    {
      incidentId: 'INC-2026-0016',
      title: 'Water Pipe Seepage near Fiber Optic Conduit',
      description: 'Overhead domestic water supply line has minor condensation or joint leak directly above telecomm raceway.',
      category: 'Safety',
      priority: 'High',
      status: 'In Progress',
      reportedBy: repDavid._id,
      assignedTo: techAlex._id,
      location: 'Sub-level Utility Trench - Grid F8',
      tags: ['plumbing', 'water', 'safety'],
    },
    {
      incidentId: 'INC-2026-0017',
      title: 'VoIP Phone System SIP Trunk Registration Failure',
      description: 'Secondary SIP gateway lost connection to telecom provider. Inbound calls rolling over to backup.',
      category: 'Network',
      priority: 'Medium',
      status: 'Resolved',
      reportedBy: repJames._id,
      assignedTo: techMarcus._id,
      location: 'Telecommunications MDF - Room 104',
      resolutionNotes: 'DNS SRV lookup timeout resolved by flushing cache on local nameservers.',
      resolvedAt: new Date(Date.now() - 12 * 3600 * 1000),
      tags: ['voip', 'telephony', 'network'],
    },
    {
      incidentId: 'INC-2026-0018',
      title: 'AED (Defibrillator) Cabinet Door Alarm Bypassed',
      description: 'Automated external defibrillator enclosure magnetic contact sensor detached from frame.',
      category: 'Safety',
      priority: 'Critical',
      status: 'Assigned',
      reportedBy: repEmily._id,
      assignedTo: techSarah._id,
      location: 'Sports Arena - Concourse Section 112',
      tags: ['medical', 'safety', 'aed'],
    },
    {
      incidentId: 'INC-2026-0019',
      title: 'HVAC Air Balancing Issue on Floor 6',
      description: 'Temperature differential of 7°C between East and West offices on 6th floor.',
      category: 'Maintenance',
      priority: 'Low',
      status: 'Open',
      reportedBy: repPriya._id,
      assignedTo: null,
      location: 'East Wing - Floor 6 Offices',
      tags: ['hvac', 'ventilation', 'temperature'],
    },
    {
      incidentId: 'INC-2026-0020',
      title: 'Badge Printing Machine Ribbon Snapped',
      description: 'Card printer thermal transfer ribbon tore during batch badge printing for stadium contractors.',
      category: 'Other',
      priority: 'Low',
      status: 'Closed',
      reportedBy: repJames._id,
      assignedTo: techAlex._id,
      location: 'Security Pass Office - Desk 2',
      resolutionNotes: 'Replaced printhead ribbon cartridge and performed test run of 15 employee badges successfully.',
      resolvedAt: new Date(Date.now() - 120 * 3600 * 1000),
      closedAt: new Date(Date.now() - 110 * 3600 * 1000),
      tags: ['printer', 'badging', 'office'],
    },
    {
      incidentId: 'INC-2026-0021',
      title: 'Uninterruptible Power Supply (UPS-4) Battery String Fault',
      description: 'Battery management module reported cell impedance degradation on bank 3.',
      category: 'Electrical',
      priority: 'High',
      status: 'In Progress',
      reportedBy: repDavid._id,
      assignedTo: techSarah._id,
      location: 'Data Center Power Room 2',
      tags: ['ups', 'battery', 'power'],
    },
    {
      incidentId: 'INC-2026-0022',
      title: 'Automatic Fire Doors Sticking on Egress Path',
      description: 'Electromagnetic hold-open device on Stairwell C fire door not releasing during fire drill.',
      category: 'Safety',
      priority: 'Critical',
      status: 'Open',
      reportedBy: repLisa._id,
      assignedTo: null,
      location: 'Emergency Exit Stairwell C - Level 2',
      tags: ['fire-door', 'safety', 'egress'],
    },
  ];

  const createdIncidents = await Incident.insertMany(sampleIncidentsData);

  // Activity logs
  for (const inc of createdIncidents) {
    await ActivityLog.create({
      incident: inc._id,
      user: inc.reportedBy,
      action: 'CREATED',
      description: `Incident ${inc.incidentId} submitted by user.`,
      timestamp: inc.createdAt,
    });

    if (inc.assignedTo) {
      await ActivityLog.create({
        incident: inc._id,
        user: adminUser._id,
        action: 'ASSIGNED',
        description: `Assigned technician to review incident.`,
        timestamp: new Date(inc.createdAt.getTime() + 15 * 60 * 1000),
      });
    }

    if (['In Progress', 'Resolved', 'Closed'].includes(inc.status)) {
      await ActivityLog.create({
        incident: inc._id,
        user: inc.assignedTo || adminUser._id,
        action: 'STATUS_CHANGED',
        description: `Status updated to "${inc.status}".`,
        timestamp: new Date(inc.createdAt.getTime() + 45 * 60 * 1000),
      });
    }
  }

  // Comments
  const firstInc = createdIncidents[0];
  await Comment.create([
    {
      incident: firstInc._id,
      author: repDavid._id,
      content: 'Packet loss spiked again during the 9:00 AM trading window. Please check the SFP+ optical transceiver.',
    },
    {
      incident: firstInc._id,
      author: techMarcus._id,
      content: 'I have arrived at Rack B4. Cleaning the fiber patch cable LC connectors with isopropyl alcohol swabs.',
    },
    {
      incident: firstInc._id,
      author: techMarcus._id,
      content: 'Internal note: Replaced optical optic with spare Finisar 10G-SR transceiver. Error counters stabilized.',
      isInternal: true,
    },
  ]);

  // Notifications
  await Notification.create([
    {
      recipient: adminUser._id,
      sender: repDavid._id,
      incident: firstInc._id,
      title: `CRITICAL ALERT: Incident ${firstInc.incidentId}`,
      message: `Core Switch Fiber Uplink Degraded requires immediate triage.`,
      type: 'CRITICAL_ALERT',
    },
    {
      recipient: techMarcus._id,
      sender: adminUser._id,
      incident: firstInc._id,
      title: `New Assignment: ${firstInc.incidentId}`,
      message: `You were assigned to handle "${firstInc.title}".`,
      type: 'ASSIGNMENT',
    },
    {
      recipient: repDavid._id,
      sender: techMarcus._id,
      incident: firstInc._id,
      title: `Update on ${firstInc.incidentId}`,
      message: `Status changed to In Progress by technician Alex Rivera.`,
      type: 'STATUS_CHANGE',
    },
  ]);

  console.log('[Seeder] Database successfully populated with initial demo dataset.');
};

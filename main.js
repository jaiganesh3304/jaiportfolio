// ==========================================================================
// HERO TYPEWRITER
// ==========================================================================
const roles = [
  'Co-Founder & CTO at Loopts',
  'Robotics & Electronics Builder',
  'Embedded Systems & IoT Engineer',
  'Aspiring Pilot',
];
const heroTyper = document.getElementById('heroTyper');
let roleIdx = 0;
let charIdx = 0;
let deleting = false;

function runTyper() {
  if (!heroTyper) return;
  const word = roles[roleIdx];
  charIdx = deleting ? charIdx - 1 : charIdx + 1;
  heroTyper.textContent = word.slice(0, charIdx);

  let delay = deleting ? 40 : 85;
  if (!deleting && charIdx === word.length) {
    delay = 1900;
    deleting = true;
  } else if (deleting && charIdx === 0) {
    deleting = false;
    roleIdx = (roleIdx + 1) % roles.length;
    delay = 350;
  }
  setTimeout(runTyper, waitDelay(delay));
}
function waitDelay(ms) { return ms; }
runTyper();

// ==========================================================================
// VIEW ROUTER (Home / Projects Archive / Case Study / Award Credential Detail)
// ==========================================================================
const homeView = document.getElementById('homeView');
const projectsArchiveView = document.getElementById('projectsArchiveView');
const caseStudyView = document.getElementById('caseStudyView');
const awardDetailView = document.getElementById('awardDetailView');
const sidebarEl = document.getElementById('header');
const footerEl = document.getElementById('mainFooter');

function switchView(viewName, pushState = true) {
  [homeView, projectsArchiveView, caseStudyView, awardDetailView].forEach((el) => {
    if (el) el.setAttribute('hidden', '');
  });

  if (viewName === 'home') {
    homeView?.removeAttribute('hidden');
    sidebarEl?.style.removeProperty('display');
    footerEl?.style.removeProperty('display');
  } else if (viewName === 'archive') {
    projectsArchiveView?.removeAttribute('hidden');
    sidebarEl?.style.removeProperty('display');
    footerEl?.style.removeProperty('display');
  } else if (viewName === 'caseStudy') {
    caseStudyView?.removeAttribute('hidden');
    if (sidebarEl) sidebarEl.style.display = 'none';
    if (footerEl) footerEl.style.display = 'none';
  } else if (viewName === 'awardDetail') {
    awardDetailView?.removeAttribute('hidden');
    sidebarEl?.style.removeProperty('display');
    footerEl?.style.removeProperty('display');
  }
  if (pushState) {
    history.pushState({ view: viewName }, '', `#${viewName === 'home' ? '' : viewName}`);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('popstate', (e) => {
  const view = e.state?.view || 'home';
  switchView(view, false);
});

// ==========================================================================
// SIDEBAR SCROLL-SPY & NAVIGATION
// ==========================================================================
const mobileToggle = document.getElementById('mobileNavToggle');
const navLinks = document.querySelectorAll('#navbar .nav-link');
const sections = document.querySelectorAll('#homeView section[id]');

if (mobileToggle && sidebarEl) {
  mobileToggle.addEventListener('click', () => {
    const open = sidebarEl.classList.toggle('open');
    mobileToggle.setAttribute('aria-expanded', String(open));
  });
}

navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.dataset.section;
    const wasHidden = Boolean(homeView?.hasAttribute('hidden'));
    e.preventDefault();
    if (wasHidden) switchView('home');
    setTimeout(() => {
      if (targetId === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
      updateActiveSidebarLink();
    }, wasHidden ? 60 : 0);
    sidebarEl?.classList.remove('open');
  });
});

document.querySelectorAll('[data-back-home], [data-nav-home]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (homeView?.hasAttribute('hidden')) {
      switchView('home');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
});

document.querySelectorAll('[data-nav-section]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    if (homeView?.hasAttribute('hidden')) {
      e.preventDefault();
      switchView('home');
      setTimeout(() => {
        document.getElementById(btn.dataset.navSection)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  });
});

let lastSyncedSidebarSection = '';

function syncDesktopSidebarScroll(activeId, activeLink) {
  if (!sidebarEl || window.innerWidth <= 991) return;
  const maxScroll = sidebarEl.scrollHeight - sidebarEl.clientHeight;
  if (maxScroll <= 2) return;
  if (activeId === lastSyncedSidebarSection) return;
  lastSyncedSidebarSection = activeId;

  if (activeId === 'hero') {
    sidebarEl.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (activeId === 'contact') {
    sidebarEl.scrollTo({ top: maxScroll, behavior: 'smooth' });
    return;
  }
  if (!activeLink) return;
  const sbRect = sidebarEl.getBoundingClientRect();
  const lkRect = activeLink.getBoundingClientRect();
  const desiredTop = sidebarEl.scrollTop + (lkRect.top - sbRect.top) - (sidebarEl.clientHeight - lkRect.height) * 0.55;
  sidebarEl.scrollTo({
    top: Math.max(0, Math.min(maxScroll, desiredTop)),
    behavior: 'smooth',
  });
}

function updateActiveSidebarLink() {
  if (homeView?.hasAttribute('hidden')) return;
  let activeId = 'hero';
  const triggerY = window.scrollY + 220;
  sections.forEach((sec) => {
    const top = sec.getBoundingClientRect().top + window.scrollY;
    if (triggerY >= top) activeId = sec.getAttribute('id');
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
    activeId = 'contact';
  }
  let activeLink = null;
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute('href') === `#${activeId}`;
    link.classList.toggle('active', isMatch);
    if (isMatch) activeLink = link;
  });
  syncDesktopSidebarScroll(activeId, activeLink);
}

window.addEventListener('scroll', updateActiveSidebarLink, { passive: true });
updateActiveSidebarLink();

// ==========================================================================
// SCROLL REVEAL
// ==========================================================================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ==========================================================================
// PROJECTS DATA & FULL ARCHIVE + CASE STUDY INTERFACE
// ==========================================================================
const PROJECTS = {
  digitaltwin: {
    kicker: 'INDUSTRIAL AI · PREDICTIVE MAINTENANCE',
    title: 'AI-Based Digital Twin for Predictive Maintenance in Industry',
    lead: 'Live virtual machine replica forecasting equipment anomalies and Remaining Useful Life.',
    body: 'Designed an AI-powered industrial digital twin that mirrors physical rotary and CNC machinery in real time using multi-sensor vibration spectrum, thermal profile, and torque telemetry—detecting early fault signatures and scheduling predictive maintenance before costly breakdowns occur.',
    role: 'AI & Telemetry Architect',
    features: [
      { name: 'Multi-Sensor Acquisition', detail: 'Continuously samples industrial motor vibration waveforms, surface thermal profiles, and shaft torque load.' },
      { name: 'Synchronized 3D Virtual Twin', detail: 'Maps live operating telemetry directly onto a digital machine model to visualize localized stress zones.' },
      { name: 'AI Fault & Anomaly Scoring', detail: 'Applies trend analysis and ML anomaly thresholds to spot bearing wear or overheating days ahead of failure.' },
      { name: 'Predictive Schedule Alerts', detail: 'Computes actionable maintenance health indicators and triggers servicing alerts before unplanned downtime.' },
    ],
    impact: 'Reduces unexpected production-line stoppages and maintenance costs by shifting industrial equipment monitoring from reactive repair to predictive diagnostics.',
    learn: 'Correlated real-time sensor streams with AI anomaly detection models and 3D health-state visualization for factory equipment.',
    stack: ['AI / ML', 'Digital Twin', 'Predictive Maintenance', 'Industrial Telemetry', 'Python Analytics'],
    img: 'assets/images/proj-digital-twin.jpg',
    cat: 'INDUSTRIAL AI',
    status: 'Completed',
    year: '2026',
    comments: [],
  },
  biomaterial: {
    kicker: 'OPTICAL INSTRUMENTATION · FLUORESCENCE SENSING',
    title: 'Fluorescence-Based Monitoring Instrument for Biodegradable Biomaterial Degradation',
    lead: 'Non-invasive optical monitoring instrument tracking biodegradable scaffold breakdown in real time.',
    body: 'Designed a fluorescence-based sensing instrument tailored for monitoring biodegradable biomaterial degradation. Combines precision optical excitation, filtered photodetection, signal conditioning, and fluorescence decay readout to quantify material integrity continuously without destructive testing.',
    role: 'Instrument & Optical Designer',
    features: [
      { name: 'Controlled UV/405 nm Excitation', detail: 'Stably drives narrow-band LED excitation optics inside a light-isolated dark optical sample chamber.' },
      { name: 'Filtered Photodetection Front-End', detail: 'Captures weak emission fluorescence using wavelength filtering and low-noise transimpedance amplification.' },
      { name: 'Decay Curve & Lifetime Readout', detail: 'Processes temporal fluorescence intensity attenuation on an OLED console to track structural breakdown.' },
      { name: 'Non-Destructive Continuous Sampling', detail: 'Monitors sample behavior across extended intervals without sacrificing test specimens.' },
    ],
    impact: 'Enables repeatable, automated characterization of biodegradable scaffolds and polymers inside hardware labs with instant waveform visualization.',
    learn: 'Engineered low-noise optical analog front-end amplification, optical chamber isolation, and fluorescence lifetime/intensity calibration.',
    stack: ['Fluorescence Optics', 'Optical Sensor Chamber', 'Photodetector AFE', 'Embedded OLED', 'Signal Conditioning'],
    img: 'assets/images/proj-fluorescence-biomaterial.jpg',
    cat: 'OPTICAL INSTRUMENT',
    status: 'Completed',
    year: '2026',
    comments: [],
  },
  emhazard: {
    kicker: 'SAFETY HARDWARE · ADAPTIVE EMI PROTECTION',
    title: 'Electromagnetic Hazard Detection & Adaptive Protection System for Implantable Medical Device Users',
    lead: 'Real-time EMI/RF hazard monitoring and adaptive safety alerts for pacemaker & implant users.',
    body: 'Designed and developed a portable electromagnetic hazard detection and adaptive protection system for individuals wearing implantable medical devices. Continuously samples ambient magnetic flux and RF interference fields, evaluates threshold risk profiles, and activates adaptive mitigation plus immediate user warnings before hazardous coupling occurs.',
    role: 'Embedded Safety Architect',
    features: [
      { name: 'Multi-Axis EMF & RF Probe', detail: 'Measures ambient microtesla magnetic fields and electromagnetic interference across critical frequency bands.' },
      { name: 'Real-Time Safety Threshold Logic', detail: 'Compares continuous readings against safe exposure limits for pacemakers and implantable electronics.' },
      { name: 'Adaptive Mitigation & Shield Control', detail: 'Engages active protection feedback stages and highlights live field intensity on the handheld OLED.' },
      { name: 'Compact Wearable Alert Unit', detail: 'Triggers instant visual and haptic hazard alerts so users can step away from unsafe EM sources safely.' },
    ],
    impact: 'Delivers continuous environmental awareness and an added safety margin for implantable device wearers navigating everyday industrial and domestic EM environments.',
    learn: 'Calibrated multi-axis magnetic/RF field sensing coils, low-latency safety threshold logic, and wearable adaptive shielding control.',
    stack: ['EMI / RF Sensing', 'Magnetic Flux Coils', 'Adaptive Protection', 'Embedded Firmware', 'OLED Telemetry'],
    img: 'assets/images/proj-em-hazard.jpg',
    cat: 'SAFETY HARDWARE',
    status: 'Completed',
    year: '2026',
    comments: [],
  },
  pockettester: {
    kicker: 'ELECTRONICS INSTRUMENTATION · HANDHELD DIAGNOSTIC',
    title: 'Pocket Semiconductor Component Tester & Auto Identifier',
    lead: 'Portable ZIF-socket semiconductor analyzer with automatic type & pinout detection.',
    body: 'Built a compact pocket semiconductor component tester and auto identifier that evaluates unknown discrete parts placed across test pins, automatically classifying NPN/PNP BJTs, N/P-channel MOSFETs, diodes, and passives while rendering pinout (G-D-S / B-C-E) and key electrical metrics on a bright OLED screen.',
    role: 'PCB & Firmware Developer',
    features: [
      { name: 'Universal ZIF Socket Probing', detail: 'Safely biases any 3-terminal device via current-limited resistor networks across 6 test channels.' },
      { name: 'Automatic Device & Pinout ID', detail: 'Detects component family (BJT, MOSFET, Diode, Resistor, Capacitor) and exact lead mapping automatically.' },
      { name: 'Live Parameter Measurement', detail: 'Measures hFE current gain, gate threshold voltage Vth, forward drop Vf, and parasitic capacitance.' },
      { name: 'Pocket OLED Graphic Interface', detail: 'Draws clean vector schematic symbols and I-V characteristic curves directly on screen.' },
    ],
    impact: 'Eliminates datasheet lookups and multimeter guesswork during hardware debugging and prototyping on the lab bench.',
    learn: 'Implemented multi-pin current-limited test sequencing, ADC characterization routines, and compact graphical pinout rendering.',
    stack: ['Embedded C', 'ADC Probing', 'ZIF Test Hardware', 'OLED UI', 'Component Characterization'],
    img: 'assets/images/proj-pocket-tester.jpg',
    cat: 'INSTRUMENTATION',
    status: 'Completed',
    year: '2026',
    comments: [],
  },
  cyberqr: {
    kicker: 'CYBERSECURITY · THREAT DETECTION SUITE',
    title: 'Cybersecurity Suite — QR, Fake Website, URL & Virus Detector',
    lead: 'All-in-one security system identifying fake QR codes, phishing websites, malicious URLs, and virus threats.',
    body: 'Engineered a multi-layer cybersecurity solution capable of scanning QR payloads, detecting spoofed or fake websites, analyzing suspicious URLs, and flagging virus/malware risks in real time before users open them.',
    role: 'Security & Software Architect',
    features: [
      { name: 'QR Payload Pre-Inspection', detail: 'Decodes QR targets locally before launching any browser request to catch tampered payment or login links.' },
      { name: 'Fake & Phishing Website Analysis', detail: 'Inspects lookalike domains, deceptive URL shorteners, SSL anomalies, and phishing indicators.' },
      { name: 'Malicious URL & Virus Screening', detail: 'Checks extracted URLs and payloads against threat rules and malware signatures in real time.' },
      { name: 'Instant Safe / Threat Verdict', detail: 'Displays clear risk classification and domain provenance so everyday users avoid quishing scams.' },
    ],
    impact: 'Protects everyday mobile and QR-payment users from malicious redirects, spoofed portals, and malware downloads.',
    learn: 'Combined QR optical decoding with domain reputation inspection, phishing heuristics, and malware/virus link verification with clear safe/danger feedback.',
    stack: ['Cybersecurity', 'QR & URL Scanner', 'Fake Website Detection', 'Virus & Malware Check'],
    img: 'assets/images/proj-cyber-qr.jpg',
    cat: 'CYBERSECURITY',
    status: 'Completed',
    year: '2025–2026',
    comments: [],
  },
  envrobot: {
    kicker: 'ROBOTICS · AUTONOMOUS MONITORING',
    title: 'Autonomous Environmental Monitoring Robot',
    lead: 'Self-navigating robot sampling ambient environmental data across target areas.',
    body: 'Built an autonomous mobile rover integrated with environmental sensors and obstacle avoidance to patrol spaces and collect continuous air quality, gas, temperature, and humidity measurements across target zones.',
    role: 'Robotics & Embedded Lead',
    features: [
      { name: 'Autonomous Obstacle Avoidance', detail: 'Uses ultrasonic and proximity rangefinding to navigate dynamic indoor and semi-outdoor paths safely.' },
      { name: 'Environmental Sensor Suite', detail: 'Samples air quality, gas concentration, ambient temperature, and relative humidity continuously.' },
      { name: 'Differential Drive Chassis', detail: 'Coordinated PWM motor driver control handles smooth turning, speed scaling, and stable sensor stops.' },
      { name: 'Real-Time Telemetry Logging', detail: 'Streams and timestamps ambient zone readings wirelessly for remote hazard and climate monitoring.' },
    ],
    impact: 'Automates multi-point environmental inspection in industrial or lab spaces without manual handheld walks.',
    learn: 'Integrated autonomous motor pathing with reliable multi-sensor telemetry and power budgeting on a mobile chassis.',
    stack: ['Autonomous Robotics', 'Environmental Sensors', 'Motor Control', 'ESP32 / Arduino Telemetry'],
    img: 'assets/images/proj-env-robot.jpg',
    cat: 'ROBOTICS',
    status: 'Completed',
    year: '2025–2026',
    comments: [],
  },
  drawingrobot: {
    kicker: 'ROBOTICS · AUTOMATED PLOTTER',
    title: 'Automatic Writing & Drawing Robot',
    lead: 'Precision robotic plotter that writes text and sketches vector artwork automatically.',
    body: 'Engineered an automated two-axis writing and drawing robot driven by synchronized stepper/servo motion control and pen-lift actuation to reproduce crisp handwriting and line art directly on paper.',
    role: 'Mechatronics & Control Developer',
    features: [
      { name: 'Precision 2-Axis XY Gantry', detail: 'Linear rails and belt-driven stepper axes deliver smooth repeatable positioning over A4/letter sheets.' },
      { name: 'Automated Z-Axis Pen Lift', detail: 'Calibrated micro-servo lifts and lowers the pen cleanly between strokes without smudging.' },
      { name: 'Vector & Text Path Parser', detail: 'Translates digital text glyphs and SVG/G-code geometry into synchronized stepper coordinates.' },
      { name: 'Motion Acceleration Smoothing', detail: 'Controls cornering speeds and step timing to keep handwritten curves crisp and jitter-free.' },
    ],
    impact: 'Demonstrates CNC motion control, coordinate kinematics, and automated physical drafting in a compact desktop robot.',
    learn: 'Calibrated XY coordinate kinematics, acceleration smoothing, and pen-pressure Z-axis actuation.',
    stack: ['Robotics', 'XY Kinematics', 'Stepper / Servo Control', 'Embedded Firmware'],
    img: 'assets/images/proj-drawing-robot.jpg',
    cat: 'ROBOTICS',
    status: 'Completed',
    year: '2025–2026',
    comments: [],
  },
  acoustic: {
    kicker: 'ACOUSTICS · PORTABLE HARDWARE',
    title: 'Portable Room Acoustic Measuring & Suggestion Device',
    lead: 'Handheld analyzer measuring room acoustics and recommending practical sound improvements.',
    body: 'Built a portable acoustic measuring device that captures ambient sound levels, echo decay, and frequency balance inside a room, then generates tailored suggestions for speaker placement, bass trapping, and acoustic damping.',
    role: 'DSP & Hardware Builder',
    features: [
      { name: 'Calibrated Acoustic Sensing', detail: 'Captures room impulse response, reverberation decay, and decibel noise floor via a precision mic stage.' },
      { name: 'Spectral & Frequency Balance Scan', detail: 'Identifies muddy low-frequency buildup, harsh reflections, and flutter echo across bands.' },
      { name: 'Automated Suggestion Engine', detail: 'Translates measured acoustic flaws into plain actionable tips for panel and furniture placement.' },
      { name: 'Handheld Portable Enclosure', detail: 'Battery-powered standalone analyzer with real-time dB and spectral graphs on an integrated screen.' },
    ],
    impact: 'Makes acoustic room assessment accessible to home studios, classrooms, and listening spaces without bulky pro gear.',
    learn: 'Worked with microphone signal conditioning, FFT/frequency analysis, and actionable acoustic recommendation rules.',
    stack: ['Audio DSP', 'Portable Hardware', 'Microphone Conditioning', 'Acoustic Advisor'],
    img: 'assets/images/proj-acoustic.jpg',
    cat: 'PORTABLE DEVICE',
    status: 'Completed',
    year: '2025–2026',
    comments: [],
  },
  petfeeder: {
    kicker: 'EMBEDDED AUTOMATION · SMART DEVICE',
    title: 'Automatic Pet Feeder',
    lead: 'Scheduled, portion-controlled feeding hardware powered by microcontroller timing.',
    body: 'Created an automated pet feeder featuring programmable feeding intervals, precise servo-driven portion dispensing, and reliable anti-jam mechanical hopper geometry for consistent daily pet care.',
    role: 'Embedded & Mechanical Designer',
    features: [
      { name: 'Programmable Feeding Schedule', detail: 'Real-time clock module triggers reliable feeding meals at exact user-configured times.' },
      { name: 'Controlled Portion Actuation', detail: 'High-torque servo rotates an auger/flap chute for consistent measured kibble dispensing.' },
      { name: 'Anti-Jam Hopper Design', detail: 'Stepped hopper slope and fail-safe stall recovery keep food flow reliable.' },
      { name: 'Status Display & Manual Override', detail: 'Includes on-device controls, next-meal countdown, and low-level indicator feedback.' },
    ],
    impact: 'Keeps pets fed reliably on schedule with consistent portion sizes even when owners are away.',
    learn: 'Designed jam-resistant mechanical dispensing paired with real-time clock scheduling and fail-safe actuation.',
    stack: ['Embedded C', 'Servo Actuation', 'RTC Scheduling', 'Hardware Design'],
    img: 'assets/images/proj-pet-feeder.jpg',
    cat: 'SMART DEVICE',
    status: 'Completed',
    year: '2025',
    comments: [],
  },
  lifi: {
    kicker: 'CAPSTONE · OPTICAL COMMUNICATION',
    title: 'Li-Fi Data Transmission System',
    lead: 'Transmitting digital information over modulated visible light.',
    body: 'Designed as an ECE capstone prototype exploring RF-free wireless communication. Uses a high-speed switched LED transmitter circuit paired with an optically focused photodiode receiver stage and Arduino signal decoding to transfer data across air without Wi-Fi or Bluetooth.',
    role: 'ECE Capstone Lead',
    features: [
      { name: 'High-Speed LED Modulation Stage', detail: 'Switches a collimated white/cyan LED beam rapidly using transistor driver circuitry to encode bits.' },
      { name: 'Photodiode Receiver & Comparator', detail: 'Recovers optical intensity transitions into clean digital logic levels across line-of-sight air gaps.' },
      { name: 'Ambient Light Filtering', detail: 'Focus optics and threshold conditioning reject steady background indoor lighting noise.' },
      { name: 'Live Telemetry Decoding Output', detail: 'Displays decoded packets and signal waveforms cleanly on an Arduino-driven OLED screen.' },
    ],
    impact: 'Demonstrates secure, EMI-free optical wireless data transfer suited for RF-sensitive hospital or avionics environments.',
    learn: 'Practiced optical modulation timing, photodiode biasing, and filtering out ambient indoor light interference.',
    stack: ['Arduino', 'LED Transmitter', 'Photodiode Receiver', 'Optical Communication'],
    img: 'assets/images/proj-lifi.jpg?v=2',
    cat: 'COMMS',
    status: 'Capstone',
    year: '2025–2026',
    comments: [
      { author: 'Jaiganesh R', role: 'Author', text: 'Happy to share circuit schematics or modulation details if you are exploring optical wireless links!' },
    ],
  },
  loopts: {
    kicker: 'CO-FOUNDER & CTO · LOOPTS.IN',
    title: 'Loopts Platform & Tech Stack',
    lead: 'Leading technology architecture and product engineering at Loopts.',
    body: 'As Co-Founder & CTO of Loopts (loopts.in), I oversee end-to-end system architecture, connected product engineering, and technical direction spanning web software interfaces and embedded hardware workflows.',
    role: 'Co-Founder & CTO',
    features: [
      { name: 'End-to-End Product Architecture', detail: 'Designs core frontend, backend API pipelines, and scalable data flows powering loopts.in.' },
      { name: 'Hardware-to-Cloud Integration', detail: 'Connects embedded devices and smart hardware nodes cleanly with browser control surfaces.' },
      { name: 'Rapid Prototyping & Shipping', detail: 'Leads agile engineering cycles from concept validation through reliable live deployment.' },
      { name: 'Technical Strategy & Team Leadership', detail: 'Steers engineering standards, tooling choices, and technical roadmap execution at Loopts.' },
    ],
    impact: 'Powers Loopts core product offerings while aligning engineering execution tightly with customer and startup goals.',
    learn: 'Balancing rapid product iteration with reliable architecture, clear UI/UX, and scalable engineering workflows.',
    stack: ['Technical Architecture', 'Product Engineering', 'Web & API Systems', 'IoT Integration', 'CTO Leadership'],
    img: 'assets/images/proj-loopts.jpg',
    cat: 'STARTUP',
    status: 'Active',
    year: '2025–2026',
    comments: [],
  },
  smarthome: {
    kicker: 'IOT · CONNECTED AUTOMATION',
    title: 'IoT Smart Home Automation',
    lead: 'Relay-driven appliance control from a clean web dashboard.',
    body: 'Built on an ESP32 controller driving an optocoupler-isolated 4-channel relay module with live load power telemetry, automated room schedules, and responsive browser/tablet control.',
    role: 'IoT Systems Builder',
    features: [
      { name: 'ESP32 Wi-Fi Controller Core', detail: 'Hosts asynchronous control endpoints and real-time socket/telemetry status updates.' },
      { name: 'Opto-Isolated 4-Channel Relays', detail: 'Safely switches AC/DC lighting, fans, and sockets with electrical isolation protection.' },
      { name: 'Power Load & State Monitoring', detail: 'Tracks active device states and live wattage consumption charts on a clean dashboard.' },
      { name: 'Responsive Multi-Device Control', detail: 'Enables instant one-tap appliance toggling and scheduled routines from phone or tablet.' },
    ],
    impact: 'Delivers convenient remote home appliance management with live wattage visibility and energy-saving schedules.',
    learn: 'Safe relay isolation, persistent device state sync, and intuitive mobile-friendly control UI.',
    stack: ['ESP32', 'Optocoupler Relays', 'Web Dashboard', 'IoT Telemetry'],
    img: 'assets/images/proj-smart.jpg?v=2',
    cat: 'IOT',
    status: 'Completed',
    year: '2025',
    comments: [],
  },
};

// Archive view controls
document.getElementById('openProjectsArchiveBtn')?.addEventListener('click', () => switchView('archive'));
document.getElementById('csBackToIndex')?.addEventListener('click', () => switchView('archive'));

const archiveSearch = document.getElementById('archiveSearch');
const archTabs = document.querySelectorAll('.arch-tab');
const projectRows = document.querySelectorAll('.project-row');
const archiveCountBadge = document.getElementById('archiveCountBadge');
let activeArchCat = 'all';

function filterArchive() {
  const q = (archiveSearch?.value || '').trim().toLowerCase();
  let visible = 0;
  projectRows.forEach((row) => {
    const catOk = activeArchCat === 'all' || row.dataset.archCat === activeArchCat;
    const textOk = !q || (row.dataset.title || '').includes(q);
    const show = catOk && textOk;
    row.classList.toggle('hidden', !show);
    if (show) visible += 1;
  });
  if (archiveCountBadge) {
    archiveCountBadge.textContent = `${visible} Project${visible === 1 ? '' : 's'}`;
  }
}

archTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    archTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    activeArchCat = tab.dataset.archFilter;
    filterArchive();
  });
});
archiveSearch?.addEventListener('input', filterArchive);

// Open Case Study Detail View
let currentProjectKey = 'lifi';

function openCaseStudy(key) {
  const p = PROJECTS[key];
  if (!p) return;
  currentProjectKey = key;

  document.getElementById('csKicker').textContent = p.kicker;
  document.getElementById('csTitle').textContent = p.title;
  document.getElementById('csLead').textContent = p.lead;
  document.getElementById('csBody').textContent = p.body;
  document.getElementById('csLearnings').textContent = p.learn;
  document.getElementById('csImage').src = p.img;
  document.getElementById('csImage').alt = p.title;
  document.getElementById('csCat').textContent = p.cat;
  document.getElementById('csRole').textContent = p.role || 'Lead Engineer';
  document.getElementById('csStatus').textContent = p.status;
  document.getElementById('csYear').textContent = p.year;
  document.getElementById('csStack').innerHTML = p.stack.map((s) => `<span>${s}</span>`).join('');

  const featuresEl = document.getElementById('csFeatures');
  if (featuresEl) {
    const feats = p.features || [];
    featuresEl.innerHTML = feats
      .map((f, idx) => `
        <div class="cs-feature-card">
          <span class="cs-feat-num">${String(idx + 1).padStart(2, '0')}</span>
          <div>
            <strong>${f.name}</strong>
            <p>${f.detail}</p>
          </div>
        </div>`)
      .join('');
  }
  const impactEl = document.getElementById('csImpact');
  if (impactEl) impactEl.textContent = p.impact || p.learn;

  renderComments();

  // Related projects (pick 3 others)
  const relatedKeys = Object.keys(PROJECTS).filter((k) => k !== key).slice(0, 3);
  document.getElementById('csRelatedGrid').innerHTML = relatedKeys
    .map((rk) => {
      const rp = PROJECTS[rk];
      return `<button class="cs-rel-card" data-open-project="${rk}">
        <img src="${rp.img}" alt="${rp.title}" />
        <small>${rp.cat}</small>
        <strong>${rp.title}</strong>
      </button>`;
    })
    .join('');

  switchView('caseStudy');
}

function renderComments() {
  const p = PROJECTS[currentProjectKey];
  const list = document.getElementById('csCommentsList');
  if (!p || !list) return;
  if (!p.comments.length) {
    list.innerHTML = `<p style="color:#64748b;font-size:0.9rem;">No questions yet — start the discussion above.</p>`;
    return;
  }
  list.innerHTML = p.comments
    .map((c) => `<div class="cs-comment-card">
      <div class="cs-comment-head"><strong>${c.author}</strong>${c.role ? `<span class="cs-author-badge">${c.role}</span>` : ''}</div>
      <p>${c.text}</p>
    </div>`)
    .join('');
}

document.addEventListener('click', (e) => {
  const projBtn = e.target.closest('[data-open-project]');
  if (projBtn) {
    openCaseStudy(projBtn.dataset.openProject);
    return;
  }
  const certBtn = e.target.closest('[data-open-cert]');
  if (certBtn) {
    openAwardDetail(certBtn.dataset.openCert);
  }
});

document.getElementById('csJumpDiscussion')?.addEventListener('click', () => {
  document.getElementById('csDiscussionSection')?.scrollIntoView({ behavior: 'smooth' });
});

document.getElementById('csCommentForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const author = document.getElementById('csAuthorInput')?.value.trim();
  const text = document.getElementById('csQuestionInput')?.value.trim();
  if (!author || !text) return;
  PROJECTS[currentProjectKey].comments.push({ author, role: 'Visitor', text });
  e.target.reset();
  renderComments();
});

// ==========================================================================
// AWARDS & CREDENTIAL DETAIL INTERFACE (Matches djayanth.site/awards/mongodb)
// ==========================================================================
const CERTIFICATES = {
  simats: {
    title: 'SIMATS Engineering — Awards & Hackathons (3)',
    subtitle: 'CM Hackathon 1st Place · Daily Problem-Solving Winner · GreenHack',
    classification: 'AWARD',
    entity: 'SIMATS Engineering College',
    date: '2026 · 3 Verified Credentials',
    items: [
      {
        modTitle: 'CM Hackathon — 1st Place (Equations to Innovation)',
        desc: 'Awarded 1st Place overall at CM Hackathon organized by Dept. of Computational Mathematics, SIMATS Engineering (17 June 2026).',
        img: 'assets/certs/cert-cm-hackathon.jpg',
        pdf: 'assets/certificates/cert-cm-hackathon.pdf',
      },
      {
        modTitle: 'Daily Problem-Solving Challenge — Winner (Team HEXORA)',
        desc: "Recognized as Winner of the Daily Problem-Solving Challenge under Team HEXORA by SIMATS Engineering / Institution's Innovation Council (23 Dec 2026).",
        img: 'assets/certs/cert-simats-hexora.jpg',
        pdf: 'assets/certificates/cert-simats-hexora.jpg',
      },
      {
        modTitle: 'GreenHack — 8-Hour Smart Solutions Hackathon',
        desc: 'Participated in the 8-Hour Green Hack on Smart Solutions organized by Dept. of Green Computing, SIMATS Engineering (20 March 2026).',
        img: 'assets/certs/cert-greenhack.jpg',
        pdf: 'assets/certificates/cert-greenhack.pdf',
      },
    ],
  },
  electrobotica: {
    title: 'Electrobotica — Runner Up',
    subtitle: 'Intra-College Robothon (The Patrol Crew)',
    classification: 'AWARD',
    entity: 'SIMATS Engineering & IEEE Student Branch',
    date: '04 May 2026 · Runner-Up',
    items: [
      {
        modTitle: 'ElectroBotica 2026 — Runner-Up',
        desc: 'Secured Runner-Up position in ElectroBotica 2026 organized by Dept. of VLSI Microelectronics & IEEE CIS.',
        img: 'assets/certs/cert-electrobotica.jpg',
        pdf: 'assets/certificates/cert-electrobotica.pdf',
      },
    ],
  },
  iitm: {
    title: 'AI & ML Certification — IIT Madras',
    subtitle: 'IIT Madras Artificial Intelligence Credentials',
    classification: 'CERTIFICATION',
    entity: 'IIT Madras',
    date: '2025 · Verified',
    items: [
      {
        modTitle: 'Artificial Intelligence & Machine Learning Certification',
        desc: 'Completed foundational Artificial Intelligence & Machine Learning certification from IIT Madras.',
        img: 'assets/certs/cert-iitm.jpg',
        pdf: 'assets/certificates/cert-iitm.pdf',
      },
    ],
  },
  nptel: {
    title: 'NPTEL Certifications (2 Courses · Elite)',
    subtitle: 'IIT Madras & IIT Kharagpur (SWAYAM · Funded by MoE)',
    classification: 'CERTIFICATION',
    entity: 'NPTEL / IIT Madras & IIT Kharagpur',
    date: '2026 · 78% Elite + Silver',
    items: [
      {
        modTitle: 'The Joy of Computing Using Python — Elite + Silver (78%)',
        desc: '12-week IIT Madras NPTEL course (Jul–Oct 2026) completed with 78% consolidated score (Assignments: 22.1/25, Proctored Exam: 55.5/75).',
        img: 'assets/certs/cert-nptel-python.jpg',
        pdf: 'assets/certificates/cert-nptel-python.pdf',
      },
      {
        modTitle: 'Introduction to Internet of Things — Elite + Silver (78%)',
        desc: '12-week IIT Kharagpur NPTEL course (Jan–Apr 2026) covering IoT architectures, sensors, protocols, and cloud telemetry (78% consolidated score).',
        img: 'assets/certs/cert-nptel-iot.jpg',
        pdf: 'assets/certificates/cert-nptel-iot.pdf',
      },
    ],
  },
  'gemini-workspace': {
    title: 'Gemini for Google Workspace',
    subtitle: 'Google Workspace Productivity Credentials',
    classification: 'CERTIFICATION',
    entity: 'Google',
    date: '2025 · Verified',
    items: [
      {
        modTitle: 'Gemini for Google Workspace Certification',
        desc: 'Certified in integrating Gemini tools across Google Workspace collaboration workflows.',
        img: 'assets/certs/cert-gemini-workspace.jpg',
        pdf: 'assets/certificates/cert-gemini-workspace.pdf',
      },
    ],
  },
  'pcb-workshop': {
    title: 'PCB Design Workshop',
    subtitle: 'Printed Circuit Board Schematic & Layout',
    classification: 'WORKSHOP',
    entity: "Surya's MiB Enterprises",
    date: '21 June 2026 · Completed',
    items: [
      {
        modTitle: 'PCB Design Workshop Certificate',
        desc: "Completed PCB Design Workshop guided by Senior PCB Designer at Surya's MiB Enterprises.",
        img: 'assets/certs/cert-pcb-workshop.jpg',
        pdf: 'assets/certificates/cert-pcb-workshop.pdf',
      },
    ],
  },
  'iit-workshop': {
    title: 'KAL-M Robotics Workshop',
    subtitle: "Let's Talk Robotics",
    classification: 'WORKSHOP',
    entity: 'KAL-M Robotics and Innovations Pvt Ltd',
    date: '16 May 2026 · Completed',
    items: [
      {
        modTitle: "KAL-M Robotics Workshop — Let's Talk Robotics",
        desc: "Participated in Let's Talk Robotics organized by KAL-M Robotics and Innovations Pvt Ltd.",
        img: 'assets/certs/cert-iit-workshop.jpg',
        pdf: 'assets/certificates/cert-iit-workshop.pdf',
      },
    ],
  },
  'uiux-workshop': {
    title: 'UI / UX Design Webinar',
    subtitle: 'Interface & Experience Prototyping',
    classification: 'WORKSHOP',
    entity: 'Brand Monk Academy × NSDC',
    date: '06 June 2026 · Completed',
    items: [
      {
        modTitle: 'UI / UX Design Webinar',
        desc: 'Completed UI/UX Webinar certified by Brand Monk Academy and National Skill Development Corporation (NSDC).',
        img: 'assets/certs/cert-uiux-workshop.jpg',
        pdf: 'assets/certificates/cert-uiux-workshop.pdf',
      },
    ],
  },
  'hcl-guvi': {
    title: 'HCL × GUVI Workshop',
    subtitle: 'Industry Skill Development Session',
    classification: 'WORKSHOP',
    entity: 'HCLTech & GUVI',
    date: '2026 · Completed',
    items: [
      {
        modTitle: 'HCL × GUVI Technical Workshop',
        desc: 'Technical workshop participation certified jointly by HCLTech and GUVI.',
        img: 'assets/certs/cert-hcl-guvi.jpg',
        pdf: 'assets/certificates/cert-hcl-guvi.pdf',
      },
    ],
  },
  typewriting: {
    title: 'Typewriting Senior & Junior — Distinction',
    subtitle: 'Tamil Nadu Government Technical Examinations',
    classification: 'CERTIFICATION',
    entity: 'TN Technical Education (DOTE)',
    date: '2024–2025 · Distinction',
    items: [
      {
        modTitle: 'Typewriting Senior — First Class with Distinction',
        desc: 'Passed Typewriting Senior examination conducted by Tamil Nadu Technical Education with Distinction.',
        img: 'assets/certs/cert-typing-senior.jpg',
        pdf: 'assets/certificates/cert-typing-senior.pdf',
      },
      {
        modTitle: 'Typewriting Junior — First Class with Distinction',
        desc: 'Passed Typewriting Junior examination conducted by Tamil Nadu Technical Education with Distinction.',
        img: 'assets/certs/cert-typewriting.jpg',
        pdf: 'assets/certificates/cert-typewriting-junior.pdf',
      },
    ],
  },
  'kare-ai': {
    title: 'Wonders Of AI 4.0 — 24 Hrs Hackathon',
    subtitle: 'Euphoria 2026 · School of Computing (CSE)',
    classification: 'HACKATHON',
    entity: 'Kalasalingam Academy of Research and Education (KARE)',
    date: '25–26 September 2026 · 24 Hrs Hackathon',
    items: [
      {
        modTitle: 'Wonders Of AI 4.0 — 24 Hrs Hackathon (Euphoria 2026)',
        desc: 'Participated in the Wonders Of AI 4.0 — 24-Hour Hackathon during Euphoria 2026 organized by Dept. of CSE, Kalasalingam Academy of Research and Education.',
        img: 'assets/certs/cert-kare-ai.jpg',
        pdf: 'assets/certificates/cert-kare-ai.pdf',
      },
    ],
  },
  cit: {
    title: "CIT Chennai — Tech Fiesta '26 Workshops (3)",
    subtitle: 'Chennai Institute of Technology · 07 August 2026',
    classification: 'WORKSHOP',
    entity: 'Chennai Institute of Technology (CIT Chennai)',
    date: '07 August 2026 · 3 Workshops Completed',
    items: [
      {
        modTitle: 'Raspberry Pi Linux OpenCV Workshop',
        desc: "Participated in the hands-on Raspberry Pi, Linux & OpenCV technical workshop at Tech Fiesta '26, Chennai Institute of Technology (Sponsor: Zapsters).",
        img: 'assets/certs/cert-cit-raspberry.jpg',
        pdf: 'assets/certificates/cert-cit-raspberry.pdf',
      },
      {
        modTitle: 'Private Cloud with OpenStack Workshop',
        desc: "Participated in the Private Cloud with OpenStack technical workshop during Tech Fiesta '26 at Chennai Institute of Technology (Sponsor: Zapsters).",
        img: 'assets/certs/cert-cit-cloud.jpg',
        pdf: 'assets/certificates/cert-cit-cloud.pdf',
      },
      {
        modTitle: 'Blockchains and Smart Contracts Workshop',
        desc: "Completed the Blockchains and Smart Contracts technical workshop conducted as part of Tech Fiesta '26 at Chennai Institute of Technology (Sponsor: CodeChef).",
        img: 'assets/certs/cert-cit-blockchain.jpg',
        pdf: 'assets/certificates/cert-cit-blockchain.pdf',
      },
    ],
  },
};

function openAwardDetail(key) {
  const c = CERTIFICATES[key];
  if (!c) return;
  const items = c.items || [];
  document.getElementById('awardCrumbCurrent').textContent = c.title;
  document.getElementById('awardDetailTitle').textContent = c.title;
  document.getElementById('awardDetailSubtitle').textContent = c.subtitle;
  document.getElementById('awardPdfBtn').href = items[0]?.pdf || '#';
  document.getElementById('awardMetaClass').textContent = c.classification;
  document.getElementById('awardMetaEntity').textContent = c.entity;
  document.getElementById('awardMetaDate').textContent = c.date;

  const listEl = document.getElementById('awardModulesList');
  if (listEl) {
    const rowsHtml = items
      .map((item, idx) => `
        <div class="award-module-row">
          <span class="mod-num">${String(idx + 1).padStart(2, '0')}</span>
          <div class="mod-info">
            <strong>${item.modTitle}</strong>
            <small>${item.desc}</small>
          </div>
          <a href="${item.pdf}" target="_blank" rel="noopener noreferrer" class="mod-verify-btn">Verify PDF ↗</a>
        </div>`)
      .join('');
    const recNum = String(items.length + 1).padStart(2, '0');
    listEl.innerHTML = `${rowsHtml}
      <div class="award-module-row">
        <span class="mod-num">${recNum}</span>
        <div class="mod-info">
          <strong>Recipient Verification</strong>
          <small>Issued to Jaiganesh R — B.E. ECE Undergraduate, SIMATS Engineering College</small>
        </div>
        <span class="mod-verified-tag">VERIFIED ✓</span>
      </div>`;
  }

  const gallery = document.getElementById('awardPreviewGallery');
  if (gallery) {
    gallery.innerHTML = items
      .map((item, idx) => `
        <div class="award-preview-item${idx > 0 ? ' has-divider' : ''}">
          ${items.length > 1 ? `<div class="award-preview-label"><span>${String(idx + 1).padStart(2, '0')}</span><strong>${item.modTitle}</strong></div>` : ''}
          <img src="${item.img}" alt="${item.modTitle}" />
        </div>`)
      .join('');
  }
  switchView('awardDetail');
}

function backToAwards() {
  switchView('home');
  setTimeout(() => document.getElementById('awards')?.scrollIntoView({ behavior: 'smooth' }), 60);
}

document.getElementById('awardBackBtn')?.addEventListener('click', backToAwards);
document.getElementById('awardCrumbArchive')?.addEventListener('click', backToAwards);

const slashItems = document.querySelectorAll('.slash-filters li[data-cert-filter]');
const archiveCards = document.querySelectorAll('.archive-card');
slashItems.forEach((item) => {
  item.addEventListener('click', () => {
    slashItems.forEach((li) => li.classList.remove('filter-active'));
    item.classList.add('filter-active');
    const filter = item.dataset.certFilter;
    archiveCards.forEach((card) => {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.certCat !== filter);
    });
  });
});

// ==========================================================================
// INTERESTS ACCORDION
// ==========================================================================
document.querySelectorAll('.interest-strip .strip-header').forEach((header) => {
  header.addEventListener('click', () => {
    header.closest('.interest-strip')?.classList.toggle('is-open');
  });
});

// ==========================================================================
// NARRATIVE CONTACT FORM, LIVE IST CLOCK & TOAST
// ==========================================================================
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('formStatus');
if (contactForm && formStatus) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('nameInput')?.value.trim() || 'Visitor';
    const topic = document.getElementById('topicInput')?.value.trim() || 'Portfolio Inquiry';
    const email = document.getElementById('emailInput')?.value.trim() || '';
    const message = document.getElementById('messageInput')?.value.trim() || '';
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    const subject = `Portfolio Contact: ${topic} (${name})`;
    const bodyText = `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=jaiganesh3304@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    const mailtoUrl = `mailto:jaiganesh3304@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

    if (submitBtn) submitBtn.disabled = true;
    formStatus.innerHTML = `
      <div class="status-pill status-sending">
        <span class="status-dot-spin" aria-hidden="true"></span>
        <span>Sending your message...</span>
      </div>`;

    try {
      const res = await fetch('https://formsubmit.co/ajax/jaiganesh3304@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          _replyto: email,
          _subject: subject,
          topic,
          message,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const data = await res.json().catch(() => ({}));
      const ok = res.ok && (data.success === true || data.success === 'true');
      if (!ok) {
        const msg = String(data.message || `HTTP ${res.status}`);
        throw new Error(msg);
      }

      formStatus.innerHTML = `
        <div class="status-pill status-success">
          <span class="status-check" aria-hidden="true"><i class="bi bi-check-lg"></i></span>
          <div class="status-copy">
            <strong>Message Sent!</strong>
            <span>Thanks ${name}, I'll reply soon.</span>
          </div>
        </div>`;
      contactForm.reset();
    } catch (err) {
      const errText = String(err?.message || '').toLowerCase();
      const needsActivation = errText.includes('activat');
      const note = needsActivation
        ? 'Check your Gmail once to activate auto-send, or send below:'
        : 'Send straight to my Gmail with one click:';
      formStatus.innerHTML = `
        <div class="status-pill status-ready">
          <span class="status-icon-mail" aria-hidden="true"><i class="bi bi-envelope-check"></i></span>
          <div class="status-copy">
            <strong>Ready to Deliver</strong>
            <span>${note}</span>
          </div>
          <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" class="form-gmail-btn">Open Gmail ↗</a>
        </div>`;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

const liveClock = document.getElementById('liveClock');
function updateClock() {
  if (!liveClock) return;
  const formatted = new Date().toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  liveClock.textContent = `${formatted.toUpperCase()} (IST)`;
}
updateClock();
setInterval(updateClock, 30000);

const yearSpan = document.getElementById('yearSpan');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

// Interactive Mouse-Controlled 3D Skills Cube (Hover + Drag + Press Boost)
const cubeCore = document.getElementById('cubeCore');
const skillsCube = document.getElementById('skillsCube');

if (cubeCore && skillsCube) {
  let rotX = 18;
  let rotY = 24;
  let targetX = 18;
  let targetY = 24;
  let isHovering = false;
  let isDragging = false;
  let dragMoved = false;
  let lastClientX = 0;
  let lastClientY = 0;

  // Run smooth 60fps loop so mouse hover, drag, and gentle auto-orbit blend seamlessly
  skillsCube.style.animation = 'none';

  function updateCubeFrame() {
    if (!isHovering && !isDragging) {
      targetY += 0.55;
      targetX += 0.35;
    }
    rotX += (targetX - rotX) * 0.14;
    rotY += (targetY - rotY) * 0.14;
    skillsCube.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    requestAnimationFrame(updateCubeFrame);
  }
  requestAnimationFrame(updateCubeFrame);

  cubeCore.addEventListener('mouseenter', () => {
    isHovering = true;
  });

  cubeCore.addEventListener('mouseleave', () => {
    isHovering = false;
    isDragging = false;
  });

  cubeCore.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragMoved = false;
    lastClientX = e.clientX;
    lastClientY = e.clientY;
  });

  window.addEventListener('mouseup', () => {
    if (isDragging && !dragMoved) {
      cubeCore.classList.toggle('is-pressed');
    }
    isDragging = false;
  });

  cubeCore.addEventListener('mousemove', (e) => {
    if (isDragging) {
      const dx = e.clientX - lastClientX;
      const dy = e.clientY - lastClientY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
      targetY += dx * 0.75;
      targetX -= dy * 0.75;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      return;
    }

    // Hover mouse steering across 3D axes
    const rect = cubeCore.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetY = nx * 165;
    targetX = -ny * 135;
  });

  // Touch support for mobile/tablet drag
  cubeCore.addEventListener('touchstart', (e) => {
    if (!e.touches.length) return;
    isDragging = true;
    lastClientX = e.touches[0].clientX;
    lastClientY = e.touches[0].clientY;
  }, { passive: true });

  cubeCore.addEventListener('touchmove', (e) => {
    if (!isDragging || !e.touches.length) return;
    const dx = e.touches[0].clientX - lastClientX;
    const dy = e.touches[0].clientY - lastClientY;
    targetY += dx * 0.85;
    targetX -= dy * 0.85;
    lastClientX = e.touches[0].clientX;
    lastClientY = e.touches[0].clientY;
  }, { passive: true });

  cubeCore.addEventListener('touchend', () => {
    isDragging = false;
  });
}

// ==========================================================================
// ADVANCED PORTFOLIO AI ASSISTANT (Multi-Turn Memory + Dynamic Distinct Answers)
// ==========================================================================
const chatFab = document.getElementById('jaiChatFab');
const chatWindow = document.getElementById('jaiChatWindow');
const chatCloseBtn = document.getElementById('chatCloseBtn');
const chatResetBtn = document.getElementById('chatResetBtn');
const chatSettingsDrawer = document.getElementById('chatSettingsDrawer');
const geminiKeyInput = document.getElementById('geminiKeyInput');
const saveGeminiKeyBtn = document.getElementById('saveGeminiKeyBtn');
const geminiKeyStatus = document.getElementById('geminiKeyStatus');
const chatMessages = document.getElementById('jaiChatMessages');
const chatLoader = document.getElementById('jaiChatLoader');
const chatBody = document.getElementById('jaiChatBody');
const chatForm = document.getElementById('jaiChatForm');
const chatInput = document.getElementById('jaiChatInput');
const chatSendBtn = document.getElementById('jaiSendBtn');
const micBtn = document.getElementById('jaiMicBtn');

let chatInitialized = false;
let lastTopic = null;
let lastProjectKey = null;
let lastReplyHtml = '';
const usedVariantByTopic = {};
const conversationHistory = [];

const JAI_PROFILE_CONTEXT = `You are Jaiganesh AI, the official portfolio assistant for Jaiganesh Raja (Jaiganesh R). Answer accurately, naturally, and concisely in first/third person based ONLY on these verified facts:
- Full Name: Jaiganesh Raja (Jaiganesh R)
- Role: Co-Founder & Chief Technology Officer (CTO) at Loopts (https://loopts.in)
- Education: B.E. Electronics & Communication Engineering (2025-2029) at SIMATS Engineering College; HSC (Tamil Nadu State Board, Completed 2025) with 81% marks; Secondary Education / SSLC (Tamil Nadu State Board, Completed 2023) with First Class; Typewriting Senior & Junior (2024-2025) with First Class with Distinction from TN DOTE.
- Skills: Arduino/ESP32 (95%), Typewriting Senior & Junior (95%, Distinction), Li-Fi & RFID (90%), CTO Leadership (90%), Python (80%), Robotics & PCB (80%), AI & ML (75%), C/C++ (75%), Proteus (75%), Embedded C (70%), HTML5 (70%), Figma/Canva (65%), Git/GitHub (60%), MATLAB (60%). Soft skills: Leadership, Management, Critical Thinking, Creativity, Digital Marketing, Negotiation.
- Languages: Tamil (Native), English (Fluent), German (Basic).
- Projects: (1) AI-Based Digital Twin for Predictive Maintenance in Industry, (2) Fluorescence-Based Monitoring Instrument for Biodegradable Biomaterial Degradation, (3) Electromagnetic Hazard Detection & Adaptive Protection System for Implantable Medical Device Users, (4) Pocket Semiconductor Component Tester & Auto Identifier, (5) Cybersecurity Suite (QR, Fake Website, URL & Virus Detector), (6) Autonomous Environmental Monitoring Robot, (7) Automatic Writing & Drawing Robot, (8) Portable Room Acoustic Measuring & Suggestion Device, (9) Automatic Pet Feeder, (10) Li-Fi Data Transmission System (Capstone), (11) Loopts Platform & Tech Stack (loopts.in), (12) IoT Smart Home Automation.
- Awards & Certifications: CM Hackathon 1st Place (Computational Mathematics, SIMATS, 17 June 2026), Electrobotica Runner-Up (IEEE & SIMATS VLSI, 04 May 2026), Daily Problem-Solving Challenge Winner (Team HEXORA, SIMATS, 23 Dec 2026), NPTEL The Joy of Computing Using Python (Elite + Silver, 78%, IIT Madras), AI & ML Certification (IIT Madras), NPTEL Internet of Things (78% Elite), Gemini for Google Workspace, Wonders Of AI 4.0 24-Hr Hackathon (KARE Euphoria 2026), CIT Tech Fiesta '26 Workshops (Raspberry Pi Linux OpenCV, Private Cloud with OpenStack, Blockchains & Smart Contracts), KAL-M Robotics Workshop ("Let's Talk Robotics"), PCB Design Workshop (Surya's MiB Enterprises), UI/UX Design Webinar (Brand Monk Academy x NSDC), HCL x GUVI Workshop, GreenHack Participation (SIMATS), Typewriting Senior & Junior (Distinction).
- Interests: Robotics & Autonomous Systems, Core Electronics & PCB Design, Embedded IoT, Drone Technology & Autonomous Flight, Product Engineering at Loopts, AI & Machine Learning, Black Belt in Karate, Playing Guitar & Music, Traveling & Exploring, and becoming a Pilot (personal dream).
- Contact: Email jaiganesh3304@gmail.com | Phone +91 8248813326 | Address No. 20, A.K.M Street, Guruvarajpet, Tamil Nadu 631101 | LinkedIn https://www.linkedin.com/in/jaiganesh-r-31b00b378/`;

function pickDistinctReply(topicId, variants) {
  const prevIdx = typeof usedVariantByTopic[topicId] === 'number' ? usedVariantByTopic[topicId] : -1;
  const nextIdx = (prevIdx + 1) % variants.length;
  usedVariantByTopic[topicId] = nextIdx;
  return variants[nextIdx];
}

function answerProjectDynamically(key, q) {
  const p = PROJECTS[key];
  if (!p) return null;
  lastTopic = key;
  lastProjectKey = key;
  const pill = `<button type="button" class="jai-msg-pill" data-chat-project="${key}">View Case Study →</button>`;

  if (/\b(how|work|works|working|architecture|feature|features|design|built|build)\b/.test(q) && Array.isArray(p.features) && p.features.length) {
    const f1 = p.features[0];
    const f2 = p.features[1];
    return `<strong>How ${p.title} works:</strong><br/>• <strong>${f1.name}:</strong> ${f1.detail}${f2 ? `<br/>• <strong>${f2.name}:</strong> ${f2.detail}` : ''} ${pill}`;
  }
  if (/\b(tech|stack|component|components|sensor|sensors|hardware|software|tool|tools|used)\b/.test(q)) {
    return `<strong>${p.title} Stack:</strong> ${p.stack.join(', ')}.<br/><strong>Key Engineering Focus:</strong> ${p.learn} ${pill}`;
  }
  if (/\b(why|use|useful|impact|application|benefit|purpose|problem|solve)\b/.test(q)) {
    return `<strong>Impact of ${p.title}:</strong> ${p.impact || p.lead} ${pill}`;
  }
  if (/\b(learn|learned|learning|outcome)\b/.test(q)) {
    return `<strong>What Jaiganesh learned from ${p.title}:</strong> ${p.learn} ${pill}`;
  }

  return pickDistinctReply(`proj_${key}`, [
    `<strong>${p.title}</strong> (${p.cat}): ${p.body} ${pill}`,
    `${p.lead} ${p.impact || ''} <strong>Core Stack:</strong> ${p.stack.slice(0, 4).join(', ')}. ${pill}`,
    p.features?.length
      ? `<strong>Key Highlights of ${p.title}:</strong> ${p.features.map((f) => f.name).join(' · ')}. ${pill}`
      : `${p.body} ${pill}`,
  ]);
}

const PROJECT_MATCHERS = [
  { key: 'digitaltwin', test: (q) => /\b(digital twin|predictive maintenance|predictive|twin|vibration|torque|cnc)\b/.test(q) },
  { key: 'biomaterial', test: (q) => /\b(fluorescence|biomaterial|biodegradable|degradation|scaffold|405)\b/.test(q) },
  { key: 'emhazard', test: (q) => /\b(electromagnetic|emf|emi|hazard|implant|implantable|pacemaker|shielding)\b/.test(q) },
  { key: 'pockettester', test: (q) => /\b(semiconductor|tester|component tester|mosfet|transistor|zif|auto identifier|bjt|pinout)\b/.test(q) },
  { key: 'cyberqr', test: (q) => /\b(cyber|cybersecurity|qr|scam|fake|phishing|url|virus|malware|threat)\b/.test(q) },
  { key: 'envrobot', test: (q) => /\b(environment|environmental|monitoring robot|rover|air quality|pollution|gas)\b/.test(q) },
  { key: 'drawingrobot', test: (q) => /\b(writing|drawing|plotter|sketch|pen|handwriting|gantry)\b/.test(q) },
  { key: 'acoustic', test: (q) => /\b(acoustic|acoustics|sound|room|audio|echo|noise|decibel|reverberation)\b/.test(q) },
  { key: 'petfeeder', test: (q) => /\b(pet|feeder|dog|cat|food|dispenser|kibble)\b/.test(q) },
  { key: 'lifi', test: (q) => /\b(lifi|li-fi|visible light|optical|photodiode|led transmitter|capstone)\b/.test(q) },
  { key: 'smarthome', test: (q) => /\b(smart home|home automation|relay|4-channel)\b/.test(q) },
  { key: 'loopts', test: (q) => /\b(loopt|loopts|company|startup|business|website|loopts\.in)\b/.test(q) },
];

// Granular intent rules ordered from most specific to broadest
const SIMPLE_QA_RULES = [
  // Conversational & Meta
  { test: (q) => /^(hi|hello|hey|hii|hy|good morning|good afternoon|good evening|namaste|vanakkam|yo|sup)[!.?\s]*$/.test(q), id: 'greeting',
    variants: [
      `Hello! How can I assist you today? Ask me anything simple about Jaiganesh — his projects, Loopts, skills, education, or certificates.`,
      `Hi there! You can ask me about Jaiganesh's bio, any of his 12 projects, technical skills, or contact details.`,
      `Hey! Ready to help. What would you like to know about Jaiganesh Raja?`,
    ] },
  { test: (q) => /^(thanks|thank you|thx|ok|okay|cool|nice|great|awesome|got it|bye|goodbye)[!.?\s]*$/.test(q), id: 'courtesy',
    variants: [
      `You're welcome! Ask anytime if you want details on a project, skill, or certificate.`,
      `Glad to help! Let me know if you want to explore any other work by Jaiganesh.`,
    ] },
  { test: (q) => /\b(how are you|who made you|who created you|what are you|your name)\b/.test(q), id: 'botmeta',
    variants: [
      `I'm <strong>Jaiganesh AI</strong>, the portfolio assistant for Jaiganesh Raja — ask me anything about him, his startup Loopts, or his 12 engineering builds!`,
    ] },
  { test: (q) => /\b(date|time|today|day is it)\b/.test(q), id: 'datetime',
    variants: [
      `Current local time in India (IST): <strong>${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}</strong>.`,
    ] },
  // Follow-up pronouns referencing the last discussed project (e.g., "how does it work?", "what stack?", "tell me more")
  { test: (q) => Boolean(lastProjectKey) && /\b(it|its|this|that)\b/.test(q) && /\b(how|work|tech|stack|why|impact|learn|feature|detail|more|explain)\b/.test(q), id: 'project_followup',
    compute: (q) => answerProjectDynamically(lastProjectKey, q) },

  // Direct Contact & Links
  { test: (q) => /\b(phone|mobile|call|number|whatsapp|contact number)\b/.test(q), id: 'phone',
    variants: [
      `You can call or WhatsApp Jaiganesh at <a href="tel:+918248813326"><strong>+91 8248813326</strong></a>.`,
      `His phone number is <a href="tel:+918248813326"><strong>+91 8248813326</strong></a> (Tamil Nadu, India).`,
    ] },
  { test: (q) => /\b(email|mail|gmail|e-mail)\b/.test(q), id: 'email',
    variants: [
      `Jaiganesh's email is <a href="mailto:jaiganesh3304@gmail.com"><strong>jaiganesh3304@gmail.com</strong></a>.`,
      `You can email him directly at <a href="mailto:jaiganesh3304@gmail.com"><strong>jaiganesh3304@gmail.com</strong></a> or scroll to the Contact form.`,
    ] },
  { test: (q) => /\b(linkedin|social|profile link)\b/.test(q), id: 'linkedin',
    variants: [
      `Connect with Jaiganesh on <a href="https://www.linkedin.com/in/jaiganesh-r-31b00b378/" target="_blank" rel="noopener noreferrer"><strong>LinkedIn ↗</strong></a>.`,
    ] },
  { test: (q) => /\b(resume|cv|biodata)\b/.test(q), id: 'resume',
    variants: [
      `Open or download his latest resume here: <a href="assets/Jaiganesh_R_Resume.pdf?v=2" target="_blank" rel="noopener noreferrer"><strong>Jaiganesh_R_Resume.pdf ↗</strong></a>`,
    ] },

  // College vs Location disambiguation BEFORE generic `where`
  { test: (q) => /\b(college|simats|university|degree|branch|dept|department|ece|graduat|2029|study|studying)\b/.test(q), id: 'college',
    variants: [
      `He is pursuing a <strong>B.E. in Electronics &amp; Communication Engineering (2025–2029)</strong> at <strong>SIMATS Engineering College</strong> in Chennai.`,
      `Jaiganesh studies <strong>ECE (2025–2029)</strong> at <strong>SIMATS Engineering College</strong> alongside running Loopts.`,
    ] },
  { test: (q) => /\b(address|city|live|stay|from|location|where|place|hometown|guruvarajpet)\b/.test(q), id: 'location',
    variants: [
      `Jaiganesh is from <strong>Guruvarajpet (No. 20, A.K.M Street, 631101), Tamil Nadu, India</strong>, and studies at SIMATS near Chennai.`,
      `His hometown is <strong>Guruvarajpet, Tamil Nadu (631101)</strong>.`,
    ] },

  // Coding languages vs Spoken languages disambiguation
  { test: (q) => /\b(programming|coding|code|software)\s*(language|languages)\b|\b(what code|which coding)\b/.test(q), id: 'coding_langs',
    variants: [
      `In code, Jaiganesh works primarily with <strong>Python (80%)</strong>, <strong>C / C++ (75%)</strong>, <strong>Embedded C (70%)</strong>, <strong>HTML5 (70%)</strong>, and <strong>MATLAB (60%)</strong>.`,
    ] },
  { test: (q) => /\b(language|languages|speak|tamil|english|german|fluent)\b/.test(q), id: 'languages',
    variants: [
      `Jaiganesh speaks <strong>Tamil</strong> (Native), <strong>English</strong> (Fluent), and <strong>German</strong> (Basic).`,
    ] },

  // Bio & Personal specifics
  { test: (q) => /\b(name|full name|called)\b/.test(q) && !/\b(company|college|project|school|team)\b/.test(q), id: 'name',
    variants: [
      `His full name is <strong>Jaiganesh Raja</strong> (often written as <strong>Jaiganesh R</strong>).`,
    ] },
  { test: (q) => /\b(karate|black belt|martial)\b/.test(q), id: 'karate',
    variants: [
      `Outside engineering, Jaiganesh is a <strong>Black Belt in Karate</strong>!`,
    ] },
  { test: (q) => /\b(drone|uav|quadcopter|aerial)\b/.test(q), id: 'drone',
    variants: [
      `He is enthusiastic about <strong>Drone Technology &amp; Autonomous Flight</strong>, having designed an <strong>AI-Based Autonomous Drone System</strong> concept combining flight control, navigation, and environmental sensing.`,
    ] },
  { test: (q) => /\b(travel|traveling|travelling|trip|explore|places|tour)\b/.test(q), id: 'travel',
    variants: [
      `<strong>Traveling &amp; exploring new places</strong> is one of Jaiganesh's favorite ways to refresh outside the electronics lab.`,
    ] },
  { test: (q) => /\b(pilot|aviation|fly|flight|aircraft|plane|dream|ambition)\b/.test(q), id: 'pilot',
    variants: [
      `Becoming a <strong>pilot</strong> is one of Jaiganesh's personal dreams, inspired by avionics and flight simulation.`,
    ] },
  { test: (q) => /\b(guitar|music|instrument|song)\b/.test(q), id: 'guitar',
    variants: [
      `Yes! Playing acoustic and rhythm <strong>guitar</strong> is one of his favorite creative hobbies.`,
    ] },
  { test: (q) => /\b(why hire|why choose|hire him|strength|strengths|soft skill|leadership|management|marketing|negotiation)\b/.test(q), id: 'strengths',
    variants: [
      `Jaiganesh blends hands-on hardware execution (<strong>12 built projects</strong> &amp; <strong>hackathon wins</strong>) with startup leadership as <strong>CTO at Loopts</strong>, plus strengths in <strong>Management, Critical Thinking, Digital Marketing, and Negotiation</strong>.`,
    ] },
  { test: (q) => /\b(10th|sslc|tenth|2023)\b/.test(q), id: 'sslc',
    variants: [
      `Jaiganesh completed his <strong>Secondary Education (SSLC)</strong> in <strong>2023</strong> with <strong>First Class</strong> under the Tamil Nadu State Board.`,
    ] },
  { test: (q) => /\b(hsc|12th|school|board|mark|marks|percentage|81|score)\b/.test(q) && !/\b(nptel|78)\b/.test(q), id: 'hsc',
    variants: [
      `Jaiganesh scored <strong>81%</strong> in Higher Secondary (HSC, 2025) after completing <strong>SSLC (2023)</strong> with <strong>First Class</strong>.`,
    ] },
  { test: (q) => /\b(typing|typewriting|junior|senior|dote)\b/.test(q), id: 'typing',
    variants: [
      `He earned both <strong>Typewriting Junior &amp; Senior</strong> certifications from TN DOTE with <strong>First Class with Distinction</strong> (<strong>95%</strong> skill level).`,
    ] },
  { test: (q) => /\b(role|job|position|work as|designation|co-founder|cofounder|founder|cto)\b/.test(q), id: 'role',
    variants: [
      `Jaiganesh is the <strong>Co-Founder &amp; CTO of Loopts</strong> (<a href="https://loopts.in" target="_blank" rel="noopener noreferrer">loopts.in</a>) while pursuing B.E. ECE at SIMATS.`,
      `As <strong>CTO at Loopts</strong>, he leads technical architecture, hardware-software integration, and full product delivery.`,
    ] },

  // Individual Projects (dynamically tailored to what you ask about them!)
  ...PROJECT_MATCHERS.map((pm) => ({
    test: pm.test,
    id: pm.key,
    compute: (q) => answerProjectDynamically(pm.key, q),
  })),

  // Project Categories & Counts
  { test: (q) => /\b(how many|count|total|number of)\b/.test(q) && /\b(project|projects|work|works|build|builds)\b/.test(q), id: 'proj_count',
    variants: [
      `Jaiganesh has <strong>12 featured engineering builds</strong> across Robotics, IoT, Industrial AI, Safety/Instrumentation, Cybersecurity, and Loopts. <button type="button" class="jai-msg-pill" data-chat-project="digitaltwin">Open Latest →</button>`,
    ] },
  { test: (q) => /\b(robotics|robot)\b/.test(q) && /\b(project|projects|work|works|list|all|what|build|built)\b/.test(q), id: 'proj_robotics',
    variants: [
      `His robotics builds include the <strong>Autonomous Environmental Monitoring Robot</strong> (self-navigating rover with telemetry) and the <strong>Automatic Writing &amp; Drawing Robot</strong> (XY plotter with Z-axis pen lift). <button type="button" class="jai-msg-pill" data-chat-project="envrobot">View Rover →</button>`,
    ] },
  { test: (q) => /\b(ai|ml|machine learning)\b/.test(q) && /\b(project|projects|work|works|list|all|what|build|built|used)\b/.test(q), id: 'proj_ai',
    variants: [
      `His AI-powered builds include the <strong>AI-Based Digital Twin for Predictive Maintenance</strong>, <strong>Cybersecurity Threat Detector</strong>, and his <strong>AI-Based Autonomous Drone System</strong> concept. <button type="button" class="jai-msg-pill" data-chat-project="digitaltwin">Open Digital Twin →</button>`,
    ] },
  { test: (q) => /\b(iot|hardware|embedded|electronics)\b/.test(q) && /\b(project|projects|work|works|list|all|what|build|built)\b/.test(q), id: 'proj_iot',
    variants: [
      `His embedded IoT &amp; hardware builds include <strong>Li-Fi Data Transmission</strong>, <strong>IoT Smart Home Automation</strong>, <strong>Pocket Semiconductor Tester</strong>, <strong>EM Hazard Protection</strong>, <strong>Fluorescence Biomaterial Monitor</strong>, <strong>Room Acoustic Analyzer</strong>, and <strong>Automatic Pet Feeder</strong>.`,
    ] },

  // Specific Certificates & Awards
  { test: (q) => /\b(cit|fiesta|openstack|blockchain|smart contract|raspberry|opencv)\b/.test(q), id: 'cert_cit',
    variants: [
      `At <strong>CIT Chennai Tech Fiesta '26</strong> (7 Aug 2026), he completed 3 workshops: <strong>Raspberry Pi Linux OpenCV</strong>, <strong>Private Cloud with OpenStack</strong>, and <strong>Blockchains &amp; Smart Contracts</strong>. <button type="button" class="jai-msg-pill" data-chat-nav="awards">View CIT Card →</button>`,
    ] },
  { test: (q) => /\b(kare|kalasalingam|euphoria|wonders)\b/.test(q), id: 'cert_kare',
    variants: [
      `He completed the <strong>Wonders Of AI 4.0 — 24 Hrs Hackathon</strong> during <strong>Euphoria 2026</strong> at Kalasalingam University (25–26 Sep 2026).`,
    ] },
  { test: (q) => /\b(hexora|daily problem|problem solving)\b/.test(q), id: 'cert_hexora',
    variants: [
      `Jaiganesh won the <strong>Daily Problem-Solving Challenge</strong> at SIMATS Engineering under Team <strong>HEXORA</strong> (23 Dec 2026).`,
    ] },
  { test: (q) => /\b(cm hackathon|computational|1st|first place)\b/.test(q), id: 'cmhack',
    variants: [
      `Jaiganesh won <strong>1st Place</strong> at the <strong>Computational Mathematics Hackathon</strong> organized by SIMATS Engineering (17 June 2026).`,
    ] },
  { test: (q) => /\b(electrobotica|runner|robothon|ieee)\b/.test(q), id: 'electrobotica',
    variants: [
      `He secured <strong>Runner-Up</strong> at <strong>ElectroBotica 2026</strong> organized by SIMATS &amp; IEEE Student Branch (4 May 2026).`,
    ] },
  { test: (q) => /\b(nptel|swayam|78)\b/.test(q), id: 'cert_nptel',
    variants: [
      `He holds <strong>2 NPTEL Elite + Silver Certifications (78%)</strong>: <strong>The Joy of Computing Using Python (IIT Madras)</strong> and <strong>Introduction to Internet of Things (IIT Kharagpur)</strong>.`,
    ] },
  { test: (q) => /\b(iitm|iit madras|madras)\b/.test(q), id: 'cert_iitm',
    variants: [
      `He earned an <strong>AI &amp; ML Certification from IIT Madras</strong> plus his <strong>NPTEL IIT Madras Python (78% Elite + Silver)</strong> certification.`,
    ] },
  { test: (q) => /\b(gemini|google)\b/.test(q), id: 'cert_google',
    variants: [
      `He is certified by <strong>Google</strong> in <strong>Gemini for Google Workspace</strong>.`,
    ] },
  { test: (q) => /\b(kal-m|kalm|let's talk robotics)\b/.test(q), id: 'cert_kalm',
    variants: [
      `He participated in the <strong>KAL-M Robotics Workshop ("Let's Talk Robotics")</strong> in May 2026.`,
    ] },
  { test: (q) => /\b(surya|pcb workshop|mib)\b/.test(q), id: 'cert_pcb',
    variants: [
      `He completed the <strong>PCB Design Workshop</strong> certified by <strong>Surya's MiB Enterprises</strong> (June 2026).`,
    ] },
  { test: (q) => /\b(ui\/ux|uiux|brand monk|nsdc|webinar)\b/.test(q), id: 'cert_uiux',
    variants: [
      `He completed the <strong>UI / UX Design Webinar</strong> certified by <strong>Brand Monk Academy &amp; NSDC</strong>.`,
    ] },
  { test: (q) => /\b(hcl|guvi)\b/.test(q), id: 'cert_hcl',
    variants: [
      `He holds a joint technical workshop certificate from <strong>HCLTech &amp; GUVI</strong>.`,
    ] },
  { test: (q) => /\b(greenhack|green hack)\b/.test(q), id: 'cert_greenhack',
    variants: [
      `He completed <strong>GreenHack</strong>, an 8-hour smart solutions hackathon at SIMATS Engineering.`,
    ] },

  // Individual Skill Queries
  { test: (q) => /\b(arduino|esp32)\b/.test(q), id: 'skill_esp32',
    variants: [
      `<strong>Arduino &amp; ESP32</strong> is his top hardware skill (<strong>95% proficiency</strong>) — used in his Smart Home relays, Autonomous Environmental Robot, and Li-Fi link.`,
    ] },
  { test: (q) => /\b(python)\b/.test(q), id: 'skill_python',
    variants: [
      `Jaiganesh has <strong>80% proficiency in Python</strong>, backed by his <strong>NPTEL IIT Madras — Joy of Computing Using Python (78% Elite + Silver)</strong> certification.`,
    ] },
  { test: (q) => /\b(proteus)\b/.test(q), id: 'skill_proteus',
    variants: [
      `He simulates schematics and PCB hardware logic in <strong>Proteus (75% proficiency)</strong>.`,
    ] },
  { test: (q) => /\b(matlab)\b/.test(q), id: 'skill_matlab',
    variants: [
      `He uses <strong>MATLAB (60% proficiency)</strong> for signal and waveform analysis.`,
    ] },
  { test: (q) => /\b(pcb|robotics)\b/.test(q), id: 'skill_robotics',
    variants: [
      `<strong>Robotics &amp; PCB Design is at 80%</strong> — backed by hands-on hardware builds and his PCB Design Workshop.`,
    ] },
  { test: (q) => /\b(c\+\+|embedded c|\bc language)\b/.test(q), id: 'skill_c',
    variants: [
      `He programs microcontrollers in <strong>C / C++ (75%)</strong> and <strong>Embedded C (70%)</strong>.`,
    ] },
  { test: (q) => /\b(figma|canva|html|html5|git|github)\b/.test(q), id: 'skill_webtools',
    variants: [
      `His web &amp; design tools include <strong>HTML5 (70%)</strong>, <strong>Figma / Canva (65%)</strong>, and <strong>Git &amp; GitHub (60%)</strong>.`,
    ] },
  { test: (q) => /\b(aiml|ai[\s\/&]+ml|ai and ml|machine learning|artificial intelligence)\b/.test(q), id: 'aiml',
    variants: [
      `Jaiganesh holds an <strong>AI &amp; ML certification from IIT Madras</strong> (<strong>75% proficiency</strong>) and applies ML in his <strong>AI Digital Twin</strong> and <strong>Cybersecurity Suite</strong>.`,
    ] },

  // Broad Section Summaries
  { test: (q) => /\b(project|projects|work|works|built|build|made|portfolio|latest)\b/.test(q), id: 'projects',
    variants: [
      `His latest builds include the <strong>AI-Based Digital Twin</strong>, <strong>Fluorescence Biomaterial Monitor</strong>, <strong>EM Hazard Protection System</strong>, and <strong>Pocket Semiconductor Tester</strong> — 12 projects total! <button type="button" class="jai-msg-pill" data-chat-project="digitaltwin">Open Latest →</button>`,
      `Across <strong>12 builds</strong>, he has engineered projects in <strong>Robotics</strong> (Env Rover, Writing/Drawing Robot), <strong>Security</strong> (QR/URL Detector), <strong>Instrumentation</strong> (Pocket Tester, Acoustic Analyzer, Fluorescence Monitor), and <strong>IoT/AI</strong> (Digital Twin, Li-Fi, Smart Home, Loopts).`,
      `Want a closer look at any build? Try asking <em>"How does Digital Twin work?"</em>, <em>"Tell me about Li-Fi"</em>, or <em>"What is his Cybersecurity project?"</em>.`,
    ] },
  { test: (q) => /\b(skill|skills|stack|tech|technologies|tool|tools)\b/.test(q), id: 'skills',
    variants: [
      `<strong>Core Tech Stack:</strong><br/>• <strong>Hardware &amp; Comms:</strong> Arduino/ESP32 (95%), Li-Fi &amp; RFID (90%), Robotics &amp; PCB (80%), Proteus (75%)<br/>• <strong>Code &amp; AI:</strong> Python (80%), AI &amp; ML (75%), C/C++ (75%), Embedded C (70%), HTML5 (70%), MATLAB (60%)<br/>• <strong>Leadership &amp; Typing:</strong> Typewriting Distinction (95%), CTO Leadership (90%)`,
      `He blends <strong>95% Arduino/ESP32</strong> hardware skills with <strong>80% Python</strong>, <strong>80% Robotics &amp; PCB</strong>, <strong>75% AI/ML &amp; C++</strong>, and <strong>90% CTO Leadership</strong> at Loopts.`,
    ] },
  { test: (q) => /\b(award|awards|cert|certificate|certificates|hackathon|win|won|prize|achievement|achievements)\b/.test(q), id: 'awards',
    variants: [
      `He won <strong>1st Place at CM Hackathon</strong>, <strong>Winner at Daily Problem-Solving Challenge (HEXORA)</strong>, and <strong>Runner-Up at Electrobotica</strong>, alongside certifications from <strong>IIT Madras, NPTEL (IoT &amp; Python 78% Elite), Google, CIT Chennai, KARE, KAL-M Robotics, HCL × GUVI, and TN Govt</strong>. <button type="button" class="jai-msg-pill" data-chat-nav="awards">Open Awards →</button>`,
      `Grouped across 12 institutions: hackathon wins at <strong>SIMATS &amp; IEEE</strong> plus verified technical credentials from <strong>IIT Madras, NPTEL, Google, CIT Chennai, KARE, and TN DOTE</strong>. <button type="button" class="jai-msg-pill" data-chat-nav="awards">Inspect All →</button>`,
    ] },
  { test: (q) => /\b(education|edu|qualification|academic|studies|schooling)\b/.test(q), id: 'education',
    variants: [
      `<strong>Education Timeline:</strong><br/>• <strong>2025–2029:</strong> B.E. ECE at SIMATS Engineering College (In Progress)<br/>• <strong>2025:</strong> Higher Secondary (HSC) — <strong>81%</strong> (TN State Board)<br/>• <strong>2023:</strong> Secondary Education (SSLC) — <strong>First Class</strong>`,
      `He is pursuing <strong>B.E. ECE (2025–2029)</strong> at SIMATS Engineering College after scoring <strong>81% in HSC (2025)</strong> and completing <strong>SSLC (2023) with First Class</strong>.`,
    ] },
  { test: (q) => /\b(interest|interests|hobby|hobbies|like|likes|passion|free time)\b/.test(q), id: 'interests',
    variants: [
      `Outside class and Loopts, he enjoys <strong>Robotics, PCB Design, IoT, AI/ML</strong>, <strong>playing guitar</strong>, <strong>traveling</strong>, <strong>Karate (Black Belt)</strong>, and working toward his dream of <strong>becoming a pilot</strong>.`,
    ] },
  { test: (q) => /\b(contact|reach|hire|intern|internship|connect)\b/.test(q), id: 'contact',
    variants: [
      `Reach him via email (<a href="mailto:jaiganesh3304@gmail.com">jaiganesh3304@gmail.com</a>), phone (<strong>+91 8248813326</strong>), or <a href="https://www.linkedin.com/in/jaiganesh-r-31b00b378/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>.`,
      `Message him directly from the Contact section below, email <a href="mailto:jaiganesh3304@gmail.com">jaiganesh3304@gmail.com</a>, or call <strong>+91 8248813326</strong>.`,
    ] },
  { test: (q) => /\b(who|about|yourself|myself|bio|introduce|summarize|summary|profile|jaiganesh|jai|him|he)\b/.test(q), id: 'about',
    variants: [
      `<strong>Jaiganesh Raja</strong> is Co-Founder &amp; CTO at <strong>Loopts</strong> (<a href="https://loopts.in" target="_blank" rel="noopener noreferrer">loopts.in</a>) and a B.E. ECE student at SIMATS Engineering College building autonomous robotics, IoT instruments, cybersecurity systems, and AI/ML solutions.`,
      `In simple terms: he's an ECE engineering student &amp; startup CTO who designs real hardware (PCBs, ESP32 devices, robots, optical links) and connects it with clean software and AI.`,
      `Key highlights: <strong>Co-Founder &amp; CTO @ Loopts</strong> · <strong>12 Engineering Projects</strong> · <strong>CM Hackathon 1st Place</strong> · <strong>IIT Madras AI/ML &amp; NPTEL Elite 78%</strong> · <strong>Black Belt in Karate</strong>.`,
    ] },
];

const TOPIC_FOLLOWUPS = {
  phone: 'He is based in Tamil Nadu (IST timezone) and responds on calls or WhatsApp.',
  email: 'You can also scroll down to the Contact form to compose and send an email directly.',
  location: 'Guruvarajpet is in Tamil Nadu; he studies at SIMATS Engineering College near Chennai.',
  hsc: 'Before HSC (81% in 2025), he completed his Secondary Education (SSLC) in 2023 with First Class.',
  college: 'He graduates in 2029 with a B.E. in Electronics & Communication Engineering.',
  loopts: 'Check out his startup work live at <a href="https://loopts.in" target="_blank" rel="noopener noreferrer">loopts.in</a>.',
  projects: 'Ask about any single project — like Digital Twin, Fluorescence Monitor, EM Hazard Protection, Pocket Tester, or Li-Fi!',
  skills: 'Ask about a specific tool (like Python, ESP32, Proteus, or AI/ML) for deeper project context.',
  awards: 'Click any organization card in the Awards section to view all certificates from that institution.',
  about: 'Ask anything specific — like his phone number, HSC marks, projects, Loopts role, guitar hobby, or pilot dream!',
};

function renderWelcomeScreen() {
  if (!chatMessages) return;
  lastTopic = null;
  lastProjectKey = null;
  lastReplyHtml = '';
  chatMessages.innerHTML = `
    <div class="jai-welcome-card">
      <h4>Hi there!</h4>
      <p>I'm Jaiganesh's AI Portfolio Assistant. What would you like to know today?</p>
    </div>
    <div class="jai-quick-grid">
      <button type="button" class="jai-quick-btn" data-chat-q="Who is Jaiganesh Raja?"><i class="bi bi-person"></i>Tell me about Jaiganesh</button>
      <button type="button" class="jai-quick-btn" data-chat-q="What is his latest project?"><i class="bi bi-rocket"></i>Latest Project</button>
      <button type="button" class="jai-quick-btn" data-chat-q="What is his tech stack?"><i class="bi bi-code-slash"></i>Tech Stack</button>
      <button type="button" class="jai-quick-btn" data-chat-q="How can I contact Jaiganesh?"><i class="bi bi-envelope"></i>Contact Information</button>
    </div>
  `;
}

function updateKeyStatus() {
  const k = localStorage.getItem('jai-gemini-key') || '';
  if (geminiKeyInput && k) geminiKeyInput.value = k;
  if (geminiKeyStatus) {
    geminiKeyStatus.textContent = k
      ? 'Active Mode: Live Google Gemini 2.5 Flash + Portfolio Knowledge'
      : 'Active Mode: Built-in Portfolio Knowledge Engine';
  }
}
updateKeyStatus();

saveGeminiKeyBtn?.addEventListener('click', () => {
  const key = (geminiKeyInput?.value || '').trim();
  if (key) localStorage.setItem('jai-gemini-key', key);
  else localStorage.removeItem('jai-gemini-key');
  updateKeyStatus();
  chatSettingsDrawer?.setAttribute('hidden', '');
});

function openChat() {
  if (!chatWindow || !chatFab) return;
  chatWindow.classList.add('open');
  chatWindow.setAttribute('aria-hidden', 'false');
  chatFab.setAttribute('aria-expanded', 'true');

  if (!chatInitialized) {
    chatInitialized = true;
    chatLoader?.removeAttribute('hidden');
    if (chatMessages) chatMessages.innerHTML = '';
    setTimeout(() => {
      chatLoader?.setAttribute('hidden', '');
      renderWelcomeScreen();
    }, 350);
  }
  setTimeout(() => chatInput?.focus(), 200);
}

function closeChat() {
  if (!chatWindow || !chatFab) return;
  chatWindow.classList.remove('open');
  chatWindow.setAttribute('aria-hidden', 'true');
  chatFab.setAttribute('aria-expanded', 'false');
}

function trySafeArithmetic(q) {
  const m = q.match(/^(?:what is|calculate|calc|solve)?\s*(-?\d+(?:\.\d+)?)\s*([+\-*/x×÷])\s*(-?\d+(?:\.\d+)?)\s*\??$/i);
  if (!m) return null;
  const a = parseFloat(m[1]);
  const op = m[2];
  const b = parseFloat(m[3]);
  let ans = null;
  if (op === '+') ans = a + b;
  else if (op === '-') ans = a - b;
  else if (op === '*' || op.toLowerCase() === 'x' || op === '×') ans = a * b;
  else if ((op === '/' || op === '÷') && b !== 0) ans = +(a / b).toFixed(4);
  if (ans === null || Number.isNaN(ans)) return null;
  return `The answer is <strong>${ans}</strong>.`;
}

function scoreFallbackKnowledge(q) {
  const stopWords = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'what', 'which', 'about', 'tell', 'have', 'has', 'are', 'you', 'your', 'his', 'him', 'how', 'does', 'did', 'can', 'why', 'some', 'any', 'know', 'more', 'info', 'please', 'show', 'explain', 'give', 'much', 'many', 'thing', 'things']);
  const words = q.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3 && !stopWords.has(w));
  if (!words.length) return null;
  const wordRegexes = words.map((w) => ({
    w,
    re: new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`),
  }));

  let bestProjKey = null;
  let bestProjScore = 0;
  for (const [k, p] of Object.entries(PROJECTS)) {
    const featText = (p.features || []).map((f) => `${f.name} ${f.detail}`).join(' ');
    const haystack = `${p.title} ${p.kicker} ${p.lead} ${p.body} ${p.impact || ''} ${featText} ${p.stack.join(' ')}`.toLowerCase();
    let score = 0;
    wordRegexes.forEach(({ w, re }) => {
      if (re.test(haystack)) score += w.length >= 5 ? 2 : 1;
    });
    if (score > bestProjScore) {
      bestProjScore = score;
      bestProjKey = k;
    }
  }
  if (bestProjScore >= 2 && bestProjKey) {
    return answerProjectDynamically(bestProjKey, q);
  }

  let bestCertKey = null;
  let bestCertScore = 0;
  for (const [k, c] of Object.entries(CERTIFICATES)) {
    const itemsText = (c.items || []).map((i) => `${i.modTitle} ${i.desc}`).join(' ');
    const haystack = `${c.title} ${c.subtitle} ${c.entity} ${itemsText}`.toLowerCase();
    let score = 0;
    wordRegexes.forEach(({ w, re }) => {
      if (re.test(haystack)) score += w.length >= 5 ? 2 : 1;
    });
    if (score > bestCertScore) {
      bestCertScore = score;
      bestCertKey = k;
    }
  }
  if (bestCertScore >= 2 && bestCertKey) {
    const c = CERTIFICATES[bestCertKey];
    lastTopic = 'awards';
    return `<strong>${c.title}</strong> (${c.entity} · ${c.date}): ${c.items?.[0]?.desc || c.subtitle} <button type="button" class="jai-msg-pill" data-chat-nav="awards">Open Awards →</button>`;
  }
  return null;
}

function finalizeFreshReply(candidate, q) {
  if (candidate && candidate === lastReplyHtml) {
    if (lastProjectKey && PROJECTS[lastProjectKey]) {
      const p = PROJECTS[lastProjectKey];
      const alt = `More on <strong>${p.title}</strong>: ${p.learn} (Role: <strong>${p.role || 'Lead Engineer'}</strong>).`;
      if (alt !== lastReplyHtml) {
        lastReplyHtml = alt;
        return alt;
      }
    }
    const backup = TOPIC_FOLLOWUPS[lastTopic] || `Want me to show one of his other 12 projects or check his skills & certificates?`;
    lastReplyHtml = backup;
    return backup;
  }
  lastReplyHtml = candidate;
  return candidate;
}

function scoreLocalKnowledge(query) {
  const q = query.toLowerCase().trim();

  if (q === '/settings' || q === '/key') {
    if (chatSettingsDrawer?.hasAttribute('hidden')) chatSettingsDrawer.removeAttribute('hidden');
    else chatSettingsDrawer?.setAttribute('hidden', '');
    return 'Toggled optional Gemini API settings above.';
  }

  const mathAns = trySafeArithmetic(q);
  if (mathAns) return finalizeFreshReply(mathAns, q);

  if (/^(more|tell me more|details|explain|elaborate|what else|anything else|next)$/.test(q)) {
    if (lastProjectKey && PROJECTS[lastProjectKey]) {
      const p = PROJECTS[lastProjectKey];
      return finalizeFreshReply(`<strong>${p.title} — Impact &amp; Learnings:</strong> ${p.impact || ''} ${p.learn}`, q);
    }
    if (lastTopic && TOPIC_FOLLOWUPS[lastTopic]) {
      return finalizeFreshReply(TOPIC_FOLLOWUPS[lastTopic], q);
    }
  }

  for (const rule of SIMPLE_QA_RULES) {
    if (rule.test(q)) {
      lastTopic = rule.id;
      const ans = rule.compute ? rule.compute(q) : pickDistinctReply(rule.id, rule.variants);
      if (ans) return finalizeFreshReply(ans, q);
    }
  }

  const scored = scoreFallbackKnowledge(q);
  if (scored) return finalizeFreshReply(scored, q);

  lastTopic = 'about';
  return finalizeFreshReply(
    pickDistinctReply('fallback_smart', [
      `I don't have a specific record for <em>"${query.replace(/[<>&]/g, '')}"</em> — you can ask me about Jaiganesh's <strong>bio, Loopts role, any of his 12 projects, skills, or certificates</strong>!`,
      `I'm focused on Jaiganesh Raja's portfolio: try asking about his <strong>Digital Twin, Fluorescence Monitor, Robotics builds, Arduino/Python stack, or SIMATS/NPTEL/CIT awards</strong>.`,
      `Want a quick overview? Try asking <em>"Who is Jaiganesh?"</em>, <em>"How does Li-Fi work?"</em>, or <em>"What are his hackathon wins?"</em>.`,
    ]),
    q
  );
}

async function getSmartReply(query) {
  const apiKey = (localStorage.getItem('jai-gemini-key') || '').trim();
  if (!apiKey) {
    return scoreLocalKnowledge(query);
  }

  try {
    conversationHistory.push({ role: 'user', parts: [{ text: query }] });
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: JAI_PROFILE_CONTEXT }] },
          contents: conversationHistory.slice(-8),
        }),
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response');
    conversationHistory.push({ role: 'model', parts: [{ text }] });
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  } catch (err) {
    return `${scoreLocalKnowledge(query)}<br/><small style="color:#64748b;">(Live Gemini fallback used local verified knowledge)</small>`;
  }
}

function appendChatMessage(html, sender) {
  if (!chatMessages) return;
  const div = document.createElement('div');
  div.className = `jai-msg ${sender}`;
  div.innerHTML = html;
  chatMessages.appendChild(div);
  if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
}

async function handleUserPrompt(text) {
  const clean = text.trim();
  if (!clean) return;
  const safe = clean.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  appendChatMessage(safe, 'user');

  const typing = document.createElement('div');
  typing.className = 'jai-typing';
  typing.innerHTML = '<span></span><span></span><span></span>';
  chatMessages?.appendChild(typing);
  if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;

  const replyHtml = await getSmartReply(clean);
  typing.remove();
  appendChatMessage(replyHtml, 'bot');
}

chatFab?.addEventListener('click', () => {
  if (chatWindow?.classList.contains('open')) closeChat();
  else openChat();
});
chatCloseBtn?.addEventListener('click', closeChat);
chatResetBtn?.addEventListener('click', renderWelcomeScreen);

function syncChatInputState() {
  if (!chatInput) return;
  chatInput.style.height = 'auto';
  chatInput.style.height = `${Math.min(chatInput.scrollHeight, 112)}px`;
  if (chatSendBtn) chatSendBtn.disabled = !chatInput.value.trim();
}

chatInput?.addEventListener('input', syncChatInputState);
chatInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    chatForm?.requestSubmit();
  }
});

chatForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = chatInput?.value || '';
  if (!val.trim()) return;
  chatInput.value = '';
  syncChatInputState();
  handleUserPrompt(val);
});

chatMessages?.addEventListener('click', (e) => {
  const qBtn = e.target.closest('[data-chat-q]');
  if (qBtn) {
    handleUserPrompt(qBtn.dataset.chatQ);
    return;
  }
  const projBtn = e.target.closest('[data-chat-project]');
  if (projBtn) {
    closeChat();
    openCaseStudy(projBtn.dataset.chatProject);
    return;
  }
  const navBtn = e.target.closest('[data-chat-nav]');
  if (navBtn) {
    closeChat();
    switchView('home');
    setTimeout(() => {
      document.getElementById(navBtn.dataset.chatNav)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }
});

// Optional browser voice input support
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
if (micBtn && SpeechRec) {
  const rec = new SpeechRec();
  rec.lang = 'en-IN';
  micBtn.addEventListener('click', () => {
    micBtn.classList.add('listening');
    rec.start();
  });
  rec.onresult = (evt) => {
    const transcript = evt.results[0]?.[0]?.transcript || '';
    if (transcript && chatInput) {
      chatInput.value = transcript;
      syncChatInputState();
      chatInput.focus();
    }
  };
  rec.onend = () => micBtn.classList.remove('listening');
  rec.onerror = () => micBtn.classList.remove('listening');
} else if (micBtn) {
  micBtn.style.display = 'none';
}

// ==========================================================================
// ABOUT PORTRAIT: REALISTIC 3D DEPTH PARALLAX & SPECULAR STUDIO LIGHTING
// ==========================================================================
const aboutPortrait = document.getElementById('aboutPortrait');
if (aboutPortrait && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let targetRx = 0, targetRy = 0, curRx = 0, curRy = 0;
  let targetPx = 0, targetPy = 0, curPx = 0, curPy = 0;
  let portraitActive = false;
  let portraitRaf = null;

  function tickPortrait() {
    curRx += (targetRx - curRx) * 0.12;
    curRy += (targetRy - curRy) * 0.12;
    curPx += (targetPx - curPx) * 0.12;
    curPy += (targetPy - curPy) * 0.12;

    aboutPortrait.style.setProperty('--rx', `${curRx.toFixed(2)}deg`);
    aboutPortrait.style.setProperty('--ry', `${curRy.toFixed(2)}deg`);
    aboutPortrait.style.setProperty('--px', `${curPx.toFixed(2)}px`);
    aboutPortrait.style.setProperty('--py', `${curPy.toFixed(2)}px`);

    const settled =
      !portraitActive &&
      Math.abs(curRx) < 0.03 &&
      Math.abs(curRy) < 0.03 &&
      Math.abs(curPx) < 0.05 &&
      Math.abs(curPy) < 0.05;

    if (settled) {
      aboutPortrait.classList.remove('is-pointer-active');
      aboutPortrait.style.removeProperty('--rx');
      aboutPortrait.style.removeProperty('--ry');
      aboutPortrait.style.removeProperty('--px');
      aboutPortrait.style.removeProperty('--py');
      portraitRaf = null;
      return;
    }
    portraitRaf = requestAnimationFrame(tickPortrait);
  }

  function ensurePortraitRaf() {
    if (!portraitRaf) portraitRaf = requestAnimationFrame(tickPortrait);
  }

  aboutPortrait.addEventListener('pointerenter', () => {
    portraitActive = true;
    aboutPortrait.classList.add('is-pointer-active');
    ensurePortraitRaf();
  });

  aboutPortrait.addEventListener('pointermove', (e) => {
    const rect = aboutPortrait.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    targetRy = nx * 10;
    targetRx = -ny * 8.5;
    targetPx = nx * 14;
    targetPy = ny * 14;
    ensurePortraitRaf();
  });

  aboutPortrait.addEventListener('pointerleave', () => {
    portraitActive = false;
    targetRx = 0;
    targetRy = 0;
    targetPx = 0;
    targetPy = 0;
    ensurePortraitRaf();
  });
}

import {
  CareerTier,
  HackathonPlanDraft,
  JobListing,
  QuizAnswers,
  QuizMatchResult,
  SocialPost,
  TierId,
} from '../types/portal';

export const HERO_SPECTRUM_IMAGE = '/src/assets/images/hero_career_spectrum_1796390708732.jpg';
export const STUDENT_PLANNING_IMAGE = '/src/assets/images/student_career_planning_1796390709832.jpg';

export const CAREER_TIERS: CareerTier[] = [
  {
    id: 'tier-1',
    tierNumber: '01',
    name: 'Essential & Field Operations',
    shortLabel: 'Watchman & Worker',
    tagline: 'Immediate entry jobs with zero prior degree needed—built for steady income and flexible shifts.',
    exampleRoles: ['Watchman', 'Campus Security', 'Warehouse Worker', 'Ground Helper'],
    typicalPayBand: '₹12,000 – ₹19,000 / mo',
    entryQualification: '10th / 12th Pass or Active Student ID',
    schedulePattern: 'Morning, Evening, or Night Shift (6–8 hrs)',
    idealFor: 'Students seeking quick weekly/monthly pay, night-shift study compatibility, or zero-experience starts.',
    dailyReality:
      'Gate log management, perimeter checks, parcel sorting, inventory movement, or campus facility support with clear shift handovers.',
    nextStepSummary: '6–12 months builds reliability for Shift Supervisor or Facility Coordinator (Tier 3).',
  },
  {
    id: 'tier-2',
    tierNumber: '02',
    name: 'Driver, Transit & Retail Floor',
    shortLabel: 'Driver & Service',
    tagline: 'Active mobility and customer-facing jobs across delivery fleets, campus transport, and retail.',
    exampleRoles: ['Two-Wheeler Rider', 'Campus Van Driver', 'Light Truck Driver', 'Retail Associate'],
    typicalPayBand: '₹15,000 – ₹26,000 / mo',
    entryQualification: 'Valid Driving License (for Transit) or 12th Pass',
    schedulePattern: 'Split Student Shifts, Weekends, or Full Day',
    idealFor: 'Students with a two-wheeler or four-wheeler license, or strong communication skills for store floors.',
    dailyReality:
      'Scheduled route pickups, vehicle safety checklists, digital proof-of-delivery, or assisting walk-in store customers and billing.',
    nextStepSummary: 'Transitions smoothly into Fleet Dispatch Coordinator or Store Team Lead (Tier 3).',
  },
  {
    id: 'tier-3',
    tierNumber: '03',
    name: 'Skilled Technical & Supervisory',
    shortLabel: 'Supervisor & Tech',
    tagline: 'Coordinate frontline crews, manage dispatch logs, handle technical repairs, or run front-desk desks.',
    exampleRoles: ['Shift Supervisor', 'Fleet Coordinator', 'Front-Desk Executive', 'Field Technician'],
    typicalPayBand: '₹24,000 – ₹42,000 / mo',
    entryQualification: 'Diploma, ITI, Graduate, or 1+ yr Tier 1–2 Experience',
    schedulePattern: 'Fixed Day or Rotating Supervisory Roster',
    idealFor: 'Final-year students, diploma holders, or experienced workers ready to lead 5–15 person shifts.',
    dailyReality:
      'Tracking attendance and safety compliance, balancing delivery routes, resolving escalated issues, and reporting daily KPIs.',
    nextStepSummary: 'Direct stepping stone to Assistant Manager and Operations Manager (Tier 4).',
  },
  {
    id: 'tier-4',
    tierNumber: '04',
    name: 'Management & Leadership',
    shortLabel: 'Manager & Head',
    tagline: 'Own branch P&L, workforce planning, vendor contracts, and multi-shift facility operations.',
    exampleRoles: ['Assistant Store Manager', 'Operations Manager', 'Warehouse Manager', 'Area Manager'],
    typicalPayBand: '₹45,000 – ₹95,000+ / mo',
    entryQualification: 'Bachelor’s Degree / MBA or Proven Tier 3 Leadership',
    schedulePattern: 'Full-Time Leadership (45–50 hrs/wk)',
    idealFor: 'Graduates, management trainees, and seasoned supervisors aiming for long-term leadership careers.',
    dailyReality:
      'Budget ownership, hiring and rostering shift leads, optimizing turnaround speed, and coaching teams across multiple locations.',
    nextStepSummary: 'Scales into Regional Head, Head of Logistics, or General Management.',
  },
];

export const TIER_MAP: Record<TierId, CareerTier> = CAREER_TIERS.reduce(
  (acc, tier) => {
    acc[tier.id] = tier;
    return acc;
  },
  {} as Record<TierId, CareerTier>
);

export const JOB_LISTINGS: JobListing[] = [
  {
    id: 'job-watchman-campus',
    title: 'Campus Gate Night Watchman',
    tierId: 'tier-1',
    categoryLabel: 'Security & Watchman',
    employer: 'Northbridge Educational Trust',
    location: 'North Campus Gate, Pune',
    shiftType: 'Night Shift',
    hoursPerWeek: '42 hrs / wk',
    studentFriendly: true,
    payDisplay: '₹15,500 – ₹18,000 / mo',
    payMinMonthly: 15500,
    payMaxMonthly: 18000,
    environment: 'outdoor',
    requiredCredential: 'school',
    summary:
      'Monitor main campus entry gate during quiet night hours, maintain visitor vehicle register, and coordinate with hostel wardens. Ideal for evening/distance learners.',
    dailyDuties: [
      'Verify student and staff ID badges at Gate 2 between 9:00 PM and 5:00 AM.',
      'Log late-night maintenance vehicles and delivery drop-offs in the digital tablet register.',
      'Perform two scheduled perimeter walks per shift and lock library annexes.',
    ],
    requirements: [
      '10th or 12th pass with clean background record',
      'Alert, punctual, and comfortable with night shift hours',
      'Basic smartphone familiarity for digital gate logs',
    ],
    documentsNeeded: ['Government Photo ID', 'Current Address Proof', '2 Passport Photos'],
    growthNextRole: 'Senior Security Supervisor',
    growthTargetTier: 'tier-3',
    postedLabel: 'Posted 1 day ago',
  },
  {
    id: 'job-watchman-hostel',
    title: 'Residential Hostel Security Guard',
    tierId: 'tier-1',
    categoryLabel: 'Security & Watchman',
    employer: 'Metro Student Living',
    location: 'Kothrud Hostel Block, Pune',
    shiftType: 'Flexible Student',
    hoursPerWeek: '28 hrs / wk',
    studentFriendly: true,
    payDisplay: '₹12,500 – ₹14,500 / mo',
    payMinMonthly: 12500,
    payMaxMonthly: 14500,
    environment: 'outdoor',
    requiredCredential: 'school',
    summary:
      'Part-time evening desk and gate guard role tailored for college students who want steady income without missing morning classes.',
    dailyDuties: [
      'Greet students and verified guests at the hostel reception gate from 5:00 PM to 10:00 PM.',
      'Issue temporary visitor passes and hold courier parcels safely until pickup.',
      'Check CCTV monitor screen and report any maintenance faults to the caretaker.',
    ],
    requirements: [
      'Enrolled college student or 12th pass',
      'Polite communication in local language and basic English',
      'Available at least 5 evenings a week',
    ],
    documentsNeeded: ['College ID or 12th Marksheet', 'Aadhaar / Photo ID'],
    growthNextRole: 'Hostel Facility Coordinator',
    growthTargetTier: 'tier-3',
    postedLabel: 'Posted 2 days ago',
  },
  {
    id: 'job-worker-warehouse',
    title: 'E-Commerce Warehouse Picker & Packer',
    tierId: 'tier-1',
    categoryLabel: 'Worker & Fulfillment',
    employer: 'QuickCart Fulfillment Hub',
    location: 'Chakan Logistics Zone',
    shiftType: 'Flexible Student',
    hoursPerWeek: '24–36 hrs / wk',
    studentFriendly: true,
    payDisplay: '₹14,000 – ₹17,500 / mo',
    payMinMonthly: 14000,
    payMaxMonthly: 17500,
    environment: 'outdoor',
    requiredCredential: 'school',
    summary:
      'Pick daily household and stationery orders from labeled racks, scan barcodes, and pack boxes neatly for morning dispatch vans.',
    dailyDuties: [
      'Use a handheld barcode scanner to locate items across Aisle A–F.',
      'Pack fragile and boxed orders cleanly with tamper-evident tape.',
      'Stack sorted crates on designated route pallets before cutoff.',
    ],
    requirements: [
      'No prior experience required; 2-day paid onboarding included',
      'Able to stand and lift up to 12 kg boxes safely',
      'Weekend availability preferred',
    ],
    documentsNeeded: ['Photo ID', 'Bank Passbook / UPI Account for Direct Pay'],
    growthNextRole: 'Warehouse Shift Supervisor',
    growthTargetTier: 'tier-3',
    postedLabel: 'Posted today',
  },
  {
    id: 'job-worker-auditorium',
    title: 'Campus Event & Ground Support Worker',
    tierId: 'tier-1',
    categoryLabel: 'Worker & Utility',
    employer: 'CityTech Convention Center',
    location: 'Central University District',
    shiftType: 'Day Shift',
    hoursPerWeek: '20–30 hrs / wk',
    studentFriendly: true,
    payDisplay: '₹650 / shift · ~₹14,500 / mo',
    payMinMonthly: 13000,
    payMaxMonthly: 16000,
    environment: 'outdoor',
    requiredCredential: 'school',
    summary:
      'Set up seating, audio-visual stands, directional signage, and supply crates for college seminars, career fairs, and community events.',
    dailyDuties: [
      'Arrange hall chairs, registration tables, and stage backdrops per floor plan.',
      'Restock drinking water stations and printed handouts during breaks.',
      'Clear and inventory equipment carts after event close.',
    ],
    requirements: [
      'Reliable team player with good physical stamina',
      'Flexible between Friday–Sunday event schedules',
    ],
    documentsNeeded: ['Student ID or Photo ID'],
    growthNextRole: 'Event Operations Lead',
    growthTargetTier: 'tier-3',
    postedLabel: 'Posted 3 days ago',
  },
  {
    id: 'job-driver-parcel',
    title: 'Campus Document & Parcel Rider',
    tierId: 'tier-2',
    categoryLabel: 'Driver & Delivery',
    employer: 'SwiftDrop Local Logistics',
    location: 'Shivajinagar & Camp Circuit',
    shiftType: 'Flexible Student',
    hoursPerWeek: '20–25 hrs / wk',
    studentFriendly: true,
    payDisplay: '₹16,000 – ₹21,000 / mo + fuel',
    payMinMonthly: 16000,
    payMaxMonthly: 21000,
    environment: 'driving',
    requiredCredential: 'license',
    summary:
      'Short-radius two-wheeler delivery of university documents, lab samples, and book parcels between local offices and campuses.',
    dailyDuties: [
      'Complete 18–25 scheduled point-to-point drops within a 6 km radius.',
      'Capture digital signature or OTP confirmation on the rider app.',
      'Return undelivered packets to the hub desk at shift end.',
    ],
    requirements: [
      'Valid Two-Wheeler Driving License & helmet',
      'Own scooter/bike with valid insurance (fuel allowance paid weekly)',
      'Good familiarity with city shortcuts',
    ],
    documentsNeeded: ['Driving License', 'Vehicle RC & Insurance', 'Photo ID'],
    growthNextRole: 'Fleet Route Coordinator',
    growthTargetTier: 'tier-3',
    postedLabel: 'Posted today',
  },
  {
    id: 'job-driver-shuttle',
    title: 'College Campus Shuttle & Van Driver',
    tierId: 'tier-2',
    categoryLabel: 'Driver & Transit',
    employer: 'Apex Campus Mobility',
    location: 'Hinjewadi – Main Campus Loop',
    shiftType: 'Day Shift',
    hoursPerWeek: '44 hrs / wk',
    studentFriendly: false,
    payDisplay: '₹22,000 – ₹26,000 / mo',
    payMinMonthly: 22000,
    payMaxMonthly: 26000,
    environment: 'driving',
    requiredCredential: 'license',
    summary:
      'Operate a 14-seater electric campus shuttle transporting students and faculty along a fixed 4-stop morning and afternoon loop.',
    dailyDuties: [
      'Conduct morning tire, brake, and battery charge inspection before first trip.',
      'Maintain strict departure timings across four designated campus stops.',
      'Log daily odometer reading and passenger headcount in the fleet log.',
    ],
    requirements: [
      'Valid LMV / Commercial Transport Driving License (2+ yrs clean record)',
      'Calm, safety-first driving habits in peak campus traffic',
    ],
    documentsNeeded: ['Commercial/LMV License', 'Police Verification', 'Medical Fitness Note'],
    growthNextRole: 'Transport & Fleet Supervisor',
    growthTargetTier: 'tier-3',
    postedLabel: 'Posted 2 days ago',
  },
  {
    id: 'job-driver-commercial',
    title: 'City Supply Light Van Driver',
    tierId: 'tier-2',
    categoryLabel: 'Driver & Logistics',
    employer: 'FreshMart Regional Supply',
    location: 'Market Yard to Retail Stores',
    shiftType: 'Day Shift',
    hoursPerWeek: '48 hrs / wk',
    studentFriendly: false,
    payDisplay: '₹21,000 – ₹25,500 / mo',
    payMinMonthly: 21000,
    payMaxMonthly: 25500,
    environment: 'driving',
    requiredCredential: 'license',
    summary:
      'Drive a compact goods carrier delivering packaged groceries and dairy crates to 6 neighborhood stores every morning.',
    dailyDuties: [
      'Verify crate count against store invoice at loading bay.',
      'Drive safely on early-morning city routes and assist store unload.',
      'Collect signed delivery challans and empty return crates.',
    ],
    requirements: [
      'Valid LMV-TR or Light Commercial Driving License',
      'Punctual 6:00 AM reporting time',
    ],
    documentsNeeded: ['Driving License', 'Aadhaar Card', 'Bank Account Details'],
    growthNextRole: 'Hub Dispatch Coordinator',
    growthTargetTier: 'tier-3',
    postedLabel: 'Posted 4 days ago',
  },
  {
    id: 'job-retail-associate',
    title: 'Retail Floor & Billing Associate',
    tierId: 'tier-2',
    categoryLabel: 'Retail & Service',
    employer: 'UrbanMart Express',
    location: 'FC Road Store, Pune',
    shiftType: 'Flexible Student',
    hoursPerWeek: '24 hrs / wk',
    studentFriendly: true,
    payDisplay: '₹15,000 – ₹18,500 / mo',
    payMinMonthly: 15000,
    payMaxMonthly: 18500,
    environment: 'desk',
    requiredCredential: 'school',
    summary:
      'Help shoppers find products, restock fast-moving shelves, and operate the POS billing counter during busy evening college hours.',
    dailyDuties: [
      'Operate touchscreen POS checkout and handle UPI/card receipts accurately.',
      'Refill display racks and verify price tags before weekend rush.',
      'Assist store supervisor with evening stock tally.',
    ],
    requirements: [
      '12th pass or current undergraduate student',
      'Friendly customer service attitude and basic math accuracy',
    ],
    documentsNeeded: ['Student ID / 12th Certificate', 'Photo ID'],
    growthNextRole: 'Assistant Store Manager',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted 1 day ago',
  },
  {
    id: 'job-sup-warehouse',
    title: 'Night Warehouse Shift Supervisor',
    tierId: 'tier-3',
    categoryLabel: 'Operations & Supervision',
    employer: 'QuickCart Fulfillment Hub',
    location: 'Chakan Logistics Zone',
    shiftType: 'Night Shift',
    hoursPerWeek: '45 hrs / wk',
    studentFriendly: false,
    payDisplay: '₹28,000 – ₹34,000 / mo',
    payMinMonthly: 28000,
    payMaxMonthly: 34000,
    environment: 'leadership',
    requiredCredential: 'diploma',
    summary:
      'Lead a 14-person team of pickers, packers, and loaders to hit 99% on-time morning truck departures.',
    dailyDuties: [
      'Assign picking zones at shift start and balance workload across aisles.',
      'Audit packed crate accuracy and enforce warehouse safety gear rules.',
      'Submit end-of-shift dispatch summary to the Warehouse Manager.',
    ],
    requirements: [
      'Diploma/Graduate OR 1+ year experience in warehouse/worker roles',
      'Comfort with Excel/Google Sheets and barcode inventory systems',
    ],
    documentsNeeded: ['Qualification Certificate', 'Experience Letter (if applicable)', 'Photo ID'],
    growthNextRole: 'Warehouse Floor Manager',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted 2 days ago',
  },
  {
    id: 'job-coord-fleet',
    title: 'Fleet & Route Dispatch Coordinator',
    tierId: 'tier-3',
    categoryLabel: 'Logistics Coordination',
    employer: 'SwiftDrop Local Logistics',
    location: 'Shivajinagar Dispatch Desk',
    shiftType: 'Day Shift',
    hoursPerWeek: '42 hrs / wk',
    studentFriendly: true,
    payDisplay: '₹25,000 – ₹31,000 / mo',
    payMinMonthly: 25000,
    payMaxMonthly: 31000,
    environment: 'desk',
    requiredCredential: 'diploma',
    summary:
      'Coordinate 25+ two-wheeler riders and van drivers from the dispatch desk, re-routing urgent pickups and tracking delivery SLAs.',
    dailyDuties: [
      'Assign incoming delivery batches on the live dispatch dashboard.',
      'Call riders to resolve address issues or traffic delays quickly.',
      'Verify daily cash-on-delivery and fuel log reconciliations.',
    ],
    requirements: [
      'Graduate or final-year student with strong spreadsheet & map skills',
      'Calm problem-solver under busy morning dispatch windows',
    ],
    documentsNeeded: ['Degree / College Bonafide', 'Photo ID'],
    growthNextRole: 'City Hub Operations Manager',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted today',
  },
  {
    id: 'job-exec-frontdesk',
    title: 'Student Helpdesk & Office Coordinator',
    tierId: 'tier-3',
    categoryLabel: 'Administration & Desk',
    employer: 'SkillBridge Learning Center',
    location: 'Deccan Gymkhana, Pune',
    shiftType: 'Flexible Student',
    hoursPerWeek: '30 hrs / wk',
    studentFriendly: true,
    payDisplay: '₹22,000 – ₹27,000 / mo',
    payMinMonthly: 22000,
    payMaxMonthly: 27000,
    environment: 'desk',
    requiredCredential: 'diploma',
    summary:
      'Manage front-desk student inquiries, schedule lab classrooms, coordinate security/housekeeping vendors, and maintain attendance records.',
    dailyDuties: [
      'Welcome walk-in learners and guide them to counselors or exam rooms.',
      'Coordinate daily facility checklist with watchman and housekeeping staff.',
      'Update batch schedules and fee receipts in the center portal.',
    ],
    requirements: [
      'Diploma or Bachelor’s student with clear spoken and written communication',
      'Proficient with spreadsheets, email, and calendar scheduling',
    ],
    documentsNeeded: ['Resume / Bio', 'Education Proof', 'Photo ID'],
    growthNextRole: 'Center Operations Manager',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted 3 days ago',
  },
  {
    id: 'job-tech-field',
    title: 'Solar & Smart Meter Field Technician',
    tierId: 'tier-3',
    categoryLabel: 'Skilled Technical',
    employer: 'GreenGrid Energy Services',
    location: 'Pimpri-Chinchwad Industrial Belt',
    shiftType: 'Day Shift',
    hoursPerWeek: '44 hrs / wk',
    studentFriendly: false,
    payDisplay: '₹27,000 – ₹36,000 / mo',
    payMinMonthly: 27000,
    payMaxMonthly: 36000,
    environment: 'outdoor',
    requiredCredential: 'diploma',
    summary:
      'Install, test, and troubleshoot rooftop solar inverters and smart electric meters across commercial campuses and housing societies.',
    dailyDuties: [
      'Perform voltage checks, wiring terminations, and inverter pairing.',
      'Upload installation test photos and serial numbers via field app.',
      'Train building watchmen and facility staff on basic breaker safety.',
    ],
    requirements: [
      'ITI Electrician or Diploma in Electrical / Electronics',
      'Two-wheeler license preferred for site visits',
    ],
    documentsNeeded: ['ITI / Diploma Certificate', 'Driving License', 'Photo ID'],
    growthNextRole: 'Field Operations Manager',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted 5 days ago',
  },
  {
    id: 'job-mgr-store-asst',
    title: 'Assistant Store Manager (Management Trainee)',
    tierId: 'tier-4',
    categoryLabel: 'Retail Management',
    employer: 'UrbanMart Express',
    location: 'Viman Nagar Flagship Store',
    shiftType: 'Full-Time',
    hoursPerWeek: '48 hrs / wk',
    studentFriendly: false,
    payDisplay: '₹42,000 – ₹54,000 / mo',
    payMinMonthly: 42000,
    payMaxMonthly: 54000,
    environment: 'leadership',
    requiredCredential: 'degree',
    summary:
      'Shadow and co-lead a 22-person retail store team—managing shift rosters, inventory shrinkage, visual merchandising, and daily sales targets.',
    dailyDuties: [
      'Build weekly shift schedules for cashiers, floor associates, and store security.',
      'Analyze fast-moving vs. slow-moving SKU reports and place restock orders.',
      'Coach new student part-timers and resolve customer escalations.',
    ],
    requirements: [
      'Bachelor’s degree (BBA/BCom/Any stream) or 2+ years retail supervisor experience',
      'Strong analytical, people-coaching, and P&L awareness',
    ],
    documentsNeeded: ['Degree Certificate', 'Resume', 'Photo ID'],
    growthNextRole: 'Multi-Store Area Manager',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted 1 day ago',
  },
  {
    id: 'job-mgr-ops',
    title: 'City Hub Operations Manager',
    tierId: 'tier-4',
    categoryLabel: 'Operations Management',
    employer: 'SwiftDrop Local Logistics',
    location: 'Pune Central Hub',
    shiftType: 'Full-Time',
    hoursPerWeek: '48 hrs / wk',
    studentFriendly: false,
    payDisplay: '₹58,000 – ₹78,000 / mo',
    payMinMonthly: 58000,
    payMaxMonthly: 78000,
    environment: 'leadership',
    requiredCredential: 'degree',
    summary:
      'Own end-to-end hub performance—leading dispatch coordinators, 60+ drivers, gate security, and hub cost metrics across the city.',
    dailyDuties: [
      'Review morning dispatch completion rates, fuel cost per parcel, and fleet uptime.',
      'Conduct weekly reviews with shift supervisors and driver captains.',
      'Negotiate vendor contracts for vehicle maintenance and hub security.',
    ],
    requirements: [
      'Graduate / MBA in Operations or 3+ years logistics team management',
      'Advanced Excel/BI dashboard fluency and crisis leadership',
    ],
    documentsNeeded: ['Resume', 'Degree & Prior Employment Verification'],
    growthNextRole: 'Regional Operations Head',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted 2 days ago',
  },
  {
    id: 'job-mgr-warehouse',
    title: 'Distribution Warehouse Manager',
    tierId: 'tier-4',
    categoryLabel: 'Supply Chain Management',
    employer: 'QuickCart Fulfillment Hub',
    location: 'Chakan Logistics Zone',
    shiftType: 'Full-Time',
    hoursPerWeek: '48 hrs / wk',
    studentFriendly: false,
    payDisplay: '₹65,000 – ₹88,000 / mo',
    payMinMonthly: 65000,
    payMaxMonthly: 88000,
    environment: 'leadership',
    requiredCredential: 'degree',
    summary:
      'Direct a 40,000 sq. ft. fulfillment facility employing 85 workers, watchmen, and shift supervisors across 24/7 operations.',
    dailyDuties: [
      'Lead daily standups with day and night shift supervisors.',
      'Manage monthly facility budget, safety audits, and hiring pipelines.',
      'Optimize rack layout and picking SLA from order receipt to loading dock.',
    ],
    requirements: [
      'Bachelor’s/Master’s in Supply Chain, Engineering, or Business',
      'Proven leadership overseeing large frontline teams',
    ],
    documentsNeeded: ['Detailed CV', 'Academic & Leadership References'],
    growthNextRole: 'VP of Regional Fulfillment',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted 4 days ago',
  },
  {
    id: 'job-mgr-area',
    title: 'Regional Fleet & Area Manager',
    tierId: 'tier-4',
    categoryLabel: 'Executive Leadership',
    employer: 'Apex Campus Mobility',
    location: 'West Region (Multi-Campus)',
    shiftType: 'Full-Time',
    hoursPerWeek: '50 hrs / wk',
    studentFriendly: false,
    payDisplay: '₹72,000 – ₹95,000 / mo',
    payMinMonthly: 72000,
    payMaxMonthly: 95000,
    environment: 'leadership',
    requiredCredential: 'degree',
    summary:
      'Oversee transport operations across 5 university campuses—managing driver safety programs, electric fleet expansion, and campus contracts.',
    dailyDuties: [
      'Partner with university registrars on annual shuttle capacity planning.',
      'Audit route profitability, driver retention, and zero-incident safety metrics.',
      'Mentor hub coordinators and assistant managers into senior roles.',
    ],
    requirements: [
      'Bachelor’s or MBA with 3+ years multi-site operations leadership',
      'Strong stakeholder communication and financial modeling skills',
    ],
    documentsNeeded: ['Executive CV', 'Degree Credentials', 'Photo ID'],
    growthNextRole: 'Director of Mobility Operations',
    growthTargetTier: 'tier-4',
    postedLabel: 'Posted 3 days ago',
  },
];

const CREDENTIAL_RANK: Record<string, number> = {
  school: 1,
  license: 2,
  diploma: 2,
  degree: 3,
};

export function scoreJobMatches(jobs: JobListing[], answers: QuizAnswers): QuizMatchResult[] {
  const userCredRank = CREDENTIAL_RANK[answers.credential] ?? 1;

  const scored = jobs.map((job) => {
    let score = 40;
    const reasons: string[] = [];

    // 1. Availability match
    if (answers.availability === 'part-time-day') {
      if (job.studentFriendly && job.shiftType !== 'Night Shift') {
        score += 22;
        reasons.push('Fits part-time daytime or flexible student hours');
      } else if (job.shiftType === 'Day Shift') {
        score += 10;
      }
    } else if (answers.availability === 'night-weekend') {
      if (job.shiftType === 'Night Shift' || job.studentFriendly) {
        score += 22;
        reasons.push('Works around daytime classes with night or flexible shifts');
      }
    } else if (answers.availability === 'full-time') {
      if (job.shiftType === 'Full-Time' || job.shiftType === 'Day Shift') {
        score += 22;
        reasons.push('Full-time schedule with maximum monthly earning potential');
      }
    }

    // 2. Environment match
    if (answers.environment && job.environment === answers.environment) {
      score += 24;
      const envLabels: Record<string, string> = {
        outdoor: 'Matches your active, hands-on field or security preference',
        driving: 'Matches your driving and transit preference',
        desk: 'Matches your preference for desk, retail, or coordination work',
        leadership: 'Aligns directly with team leadership and management',
      };
      reasons.push(envLabels[job.environment]);
    } else if (
      answers.environment === 'leadership' &&
      (job.tierId === 'tier-3' || job.tierId === 'tier-4')
    ) {
      score += 14;
      reasons.push('Includes crew supervision or operational leadership duties');
    }

    // 3. Credential eligibility check
    const jobCredRank = CREDENTIAL_RANK[job.requiredCredential] ?? 1;
    if (job.requiredCredential === 'license') {
      if (answers.credential === 'license') {
        score += 18;
        reasons.push('Uses your valid driving license for higher transit pay');
      } else {
        score -= 22;
      }
    } else if (userCredRank >= jobCredRank) {
      score += 14;
      if (job.requiredCredential === 'school') {
        reasons.push('Accessible entry requirements with quick onboarding');
      } else if (job.requiredCredential === 'degree' && answers.credential === 'degree') {
        reasons.push('Matches your degree qualification for management tracks');
      }
    } else {
      score -= 18;
    }

    // 4. Career goal alignment
    if (answers.goal === 'quick-income' && (job.tierId === 'tier-1' || job.tierId === 'tier-2')) {
      score += 14;
      reasons.push('Fast hiring cycle for immediate monthly income');
    } else if (answers.goal === 'skill-building' && (job.tierId === 'tier-2' || job.tierId === 'tier-3')) {
      score += 14;
      reasons.push(`Clear growth path toward ${job.growthNextRole}`);
    } else if (answers.goal === 'management-track' && (job.tierId === 'tier-3' || job.tierId === 'tier-4')) {
      score += 16;
      reasons.push('Direct supervisory or management-level ownership');
    }

    const clamped = Math.max(25, Math.min(98, score));
    const matchLabel = clamped >= 80 ? 'Strong Match' : clamped >= 65 ? 'Good Match' : 'Possible Fit';

    if (reasons.length === 0) {
      reasons.push(`Clear stepping stone toward ${job.growthNextRole}`);
    }

    return {
      job,
      score: clamped,
      matchLabel,
      reasons: reasons.slice(0, 3),
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 6);
}

export const DEFAULT_PLAN_DRAFT: HackathonPlanDraft = {
  projectTitle: 'StepUp — Unified Student Job & Career Tier Portal',
  tagline: 'Connecting students to every level of dignified work—from watchman and driver to operations manager.',
  hackathonName: 'Online Innovation Hackathon — Round 1 Submission',
  trackName: 'EdTech, Employment & Social Impact',
  teamName: 'Team StepUp',
  leaderName: 'Student Team Lead',
  teamMembers: 'Frontend & UX Lead, Data & Logic Lead',
  collegeName: 'Department of Computer Science & Engineering',
  submissionDate: 'Round 1 Plan Dossier · 2026',
  problemStatement:
    'Millions of students need income to support their education, yet existing job portals ignore everyday frontline roles (watchman, warehouse worker, delivery driver) or fail to show how those entry jobs connect upward to supervisory and management careers. Without pay transparency, shift clarity, and eligibility guidance, students miss accessible local opportunities.',
  proposedSolution:
    'StepUp brings every job tier into one crisp, student-accessible platform organized across four clear Career Tiers: Essential & Field (Watchman/Worker), Driver & Retail, Skilled & Supervisory, and Management & Leadership. Students can filter openings by flexible shifts, inspect real duties and pay bands, take a 4-step Job Matcher Quiz, submit quick applications, and see the exact career ladder from an entry shift to a manager role.',
  targetUsers:
    '1) College and vocational students looking for part-time, night-shift, or full-time income without degree barriers. 2) Graduates and diploma holders targeting supervisory and management trainee roles. 3) Local campus, logistics, and retail employers seeking reliable student talent.',
  futureScope:
    'Phase 2 will introduce verified employer onboarding, multilingual voice-assisted job search (Hindi/regional languages), Aadhaar/campus-ID trust badges, and direct SMS/WhatsApp shift alerts for students without constant broadband access.',
};

export const SAMPLE_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'sample-post-1',
    authorType: 'employee',
    authorName: 'Pranav Deshmukh',
    authorHeadline: 'SY BCom Student · Campus Shuttle & Van Driver',
    locationLabel: 'Kothrud, Pune',
    opportunityIntent: 'finding',
    postKind: 'Qualification',
    credentialTitle: 'LMV Commercial Driving License & Defensive Driving Certificate',
    issuerOrContext: 'Regional Transport Office · Completed 2025',
    caption:
      'Completed my defensive driving workshop alongside college. Available for morning campus shuttle or local light-van delivery shifts around Kothrud and Shivajinagar.',
    likes: 18,
    likedByMe: false,
    createdAtLabel: '2 hours ago',
    isUserCreated: false,
  },
  {
    id: 'sample-post-2',
    authorType: 'employee',
    authorName: 'Sanket Jadhav',
    authorHeadline: 'Night Security & Gate Watchman · Distance Learner',
    locationLabel: 'Deccan, Pune',
    opportunityIntent: 'finding',
    postKind: 'Certificate',
    credentialTitle: 'Basic Fire Safety & First-Aid Responder Certificate',
    issuerOrContext: 'Civic Safety Training Institute · 2026',
    caption:
      'Uploaded my new fire-safety training certificate to my profile. Looking for residential hostel or night gate watchman duties with quiet hours for exam prep.',
    likes: 24,
    likedByMe: false,
    createdAtLabel: 'Yesterday',
    isUserCreated: false,
  },
  {
    id: 'sample-post-3',
    authorType: 'company',
    authorName: 'QuickCart Fulfillment Hub',
    authorHeadline: 'Regional Logistics & E-Commerce Warehouse',
    locationLabel: 'Chakan Logistics Zone',
    opportunityIntent: 'giving',
    postKind: 'Hiring Update',
    credentialTitle: 'ISO Warehouse Safety & Student Shift-Friendly Workplace',
    issuerOrContext: 'Workplace Safety Audit · 2026',
    caption:
      'Two of our weekend student pickers were promoted to Night Shift Supervisors this month! Looking for 4 more part-time workers and a Floor Operations Manager.',
    likes: 31,
    likedByMe: false,
    createdAtLabel: '2 days ago',
    isUserCreated: false,
  },
  {
    id: 'sample-post-4',
    authorType: 'household',
    authorName: 'Desai Family & Green Park Society',
    authorHeadline: 'Residential Society · 12 Independent Houses',
    locationLabel: 'Model Colony, Pune',
    opportunityIntent: 'giving',
    postKind: 'Hiring Update',
    credentialTitle: 'Verified Residential Gate & Senior Care Support',
    issuerOrContext: 'Registered Housing Committee',
    caption:
      'Our society appreciates reliable student gate watchmen and morning drivers. We provide fixed break hours, clean rest room access, and on-time monthly UPI pay.',
    likes: 15,
    likedByMe: false,
    createdAtLabel: '3 days ago',
    isUserCreated: false,
  },
];

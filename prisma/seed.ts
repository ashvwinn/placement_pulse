import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(23, 59, 0, 0);
  return date;
}

const seedOpportunities = [
  {
    company: "Infosys",
    role: "Systems Engineer (SE)",
    packageLpa: 3.6,
    packageText: "3.6 LPA (up to 9.5 LPA via Specialist Programmer upgrade)",
    eligibleBranches: JSON.stringify(["CSE", "IT", "ECE", "EE", "ME"]),
    minCgpa: 6.5,
    maxBacklogs: 0,
    registrationDeadline: daysFromNow(2),
    driveDate: daysFromNow(6),
    location: "Mysore / Pan India",
    applyLink: "https://surveys.infosysapps.com/campus-drive-demo",
    summary:
      "Campus recruitment drive for 2026 graduating B.Tech batch. Online aptitude and coding test followed by technical & HR interview.",
    rawEmail: `Subject: Campus Placement Drive - Infosys (Systems Engineer) | Poornima University

Dear Students,

Training & Placement Cell, Poornima University is pleased to announce the campus placement drive by Infosys for the role of Systems Engineer.

Package: 3.6 LPA (opportunity to upgrade to DSE 6.25 LPA / SP 9.5 LPA)
Eligible Branches: B.Tech CSE, IT, ECE, EE, ME
Eligibility Criteria: Minimum 6.5 CGPA, No active backlogs
Job Location: Mysore / Pan India
Last Date to Register: 2 days from today at 11:59 PM
Drive Date: 6 days from today

Registration Link: https://surveys.infosysapps.com/campus-drive-demo

Regards,
Training & Placement Cell
Poornima University, Jaipur`,
    status: "PUBLISHED",
  },
  {
    company: "TCS",
    role: "TCS Digital / Ninja Developer",
    packageLpa: 7.0,
    packageText: "7.0 LPA (Digital) / 3.36 LPA (Ninja)",
    eligibleBranches: JSON.stringify(["CSE", "IT", "AI/DS", "ECE"]),
    minCgpa: 7.0,
    maxBacklogs: 0,
    registrationDeadline: daysFromNow(5),
    driveDate: daysFromNow(12),
    location: "Noida / Pune / Bengaluru",
    applyLink: "https://nextstep.tcs.com/campus-demo",
    summary:
      "TCS National Qualifier Test (NQT) campus drive for Digital and Ninja profiles. Candidates scoring high in coding section will be shortlisted for Digital.",
    rawEmail: `Subject: TCS Campus Hiring 2026 - Digital & Ninja Profiles

Dear Final Year Students,

Tata Consultancy Services (TCS) is conducting a campus placement drive for Poornima University students.

Role: TCS Digital / Ninja Developer
CTC: 7.0 LPA for Digital, 3.36 LPA for Ninja
Eligible Branches: CSE, IT, AI/DS, ECE
Minimum CGPA: 7.0 with 0 active backlogs
Location: Noida, Pune, Bengaluru
Apply at: https://nextstep.tcs.com/campus-demo

Best Wishes,
T&P Cell, Poornima University`,
    status: "PUBLISHED",
  },
  {
    company: "Celebal Technologies",
    role: "Associate Software Engineer (Cloud & Data)",
    packageLpa: 6.5,
    packageText: "6.5 LPA (6-month internship at 20k/month stipend)",
    eligibleBranches: JSON.stringify(["CSE", "IT", "AI/DS"]),
    minCgpa: 7.5,
    maxBacklogs: 0,
    registrationDeadline: daysFromNow(1),
    driveDate: daysFromNow(4),
    location: "Jaipur (On-site)",
    applyLink: "https://celebaltech.com/careers/campus-pu",
    summary:
      "Jaipur-based Microsoft Solutions Partner hiring Associate Software Engineers in Cloud, Data Engineering, and Generative AI tracks.",
    rawEmail: `Subject: Urgent: Celebal Technologies On-Campus Drive (Jaipur)

Dear Students,

Celebal Technologies is visiting Poornima University for hiring Associate Software Engineers.

Role: Associate Software Engineer (Cloud & Data)
Package: 6.5 LPA (Internship stipend 20,000/month)
Location: Jaipur (On-site)
Eligible Branches: B.Tech CSE, IT, AI/DS
Criteria: Minimum 7.5 CGPA, 0 active backlogs
Registration closes tomorrow night!

Apply Link: https://celebaltech.com/careers/campus-pu

T&P Cell, Poornima University`,
    status: "PUBLISHED",
  },
  {
    company: "RTDS (Real Time Data Services)",
    role: "Software Engineer Trainee",
    packageLpa: 5.5,
    packageText: "5.5 LPA",
    eligibleBranches: JSON.stringify(["CSE", "IT", "ECE"]),
    minCgpa: 6.0,
    maxBacklogs: 1,
    registrationDeadline: daysFromNow(9),
    driveDate: daysFromNow(15),
    location: "Gurugram",
    applyLink: "https://rtds.com/campus-register",
    summary:
      "Hiring full-stack and backend trainees with strong fundamentals in JavaScript, SQL, and Cloud Hosting.",
    rawEmail: `Subject: Placement Drive - Real Time Data Services (RTDS)

Hello Students,

RTDS is hiring Software Engineer Trainees for their Gurugram office.

Package: 5.5 LPA
Branches: CSE, IT, ECE
Eligibility: 6.0 CGPA, up to 1 active backlog allowed (must clear before joining)
Location: Gurugram
Register here: https://rtds.com/campus-register

Regards,
Placement Cell`,
    status: "PUBLISHED",
  },
  {
    company: "Juspay",
    role: "SDE - 1 (Functional Programming / Backend)",
    packageLpa: 18.0,
    packageText: "18.0 LPA - 21.0 LPA",
    eligibleBranches: JSON.stringify(["CSE", "IT", "AI/DS"]),
    minCgpa: 8.0,
    maxBacklogs: 0,
    registrationDeadline: daysFromNow(14),
    driveDate: daysFromNow(21),
    location: "Bengaluru",
    applyLink: "https://juspay.in/careers/campus-2026",
    summary:
      "High-package product engineering drive featuring an online DSA coding challenge followed by a 2-day hackathon round.",
    rawEmail: `Subject: Super Dream Offer - Juspay SDE-1 Hiring Challenge

Dear Students,

Juspay is inviting applications for SDE-1 roles from Poornima University.

Package: 18.0 LPA to 21.0 LPA
Eligible Branches: CSE, IT, AI/DS
Minimum CGPA: 8.0, Zero backlogs
Location: Bengaluru
Selection Process: Online DSA Test -> Hackathon -> Technical Interviews
Apply Link: https://juspay.in/careers/campus-2026

Regards,
T&P Cell, Poornima University`,
    status: "PUBLISHED",
  },
  {
    company: "Bosch Global Software Technologies",
    role: "Embedded & Automotive Software Engineer",
    packageLpa: 5.0,
    packageText: "5.0 LPA",
    eligibleBranches: JSON.stringify(["ECE", "EE", "CSE"]),
    minCgpa: 7.0,
    maxBacklogs: 0,
    registrationDeadline: daysFromNow(-3),
    driveDate: daysFromNow(-1),
    location: "Bengaluru / Coimbatore",
    applyLink: "https://bosch-software.com/campus-drive",
    summary:
      "Core engineering role focused on C/C++, embedded systems, and automotive ECUs.",
    rawEmail: `Subject: Bosch Global Software Campus Drive

Dear Students,

Bosch Global Software Technologies is hiring Embedded & Automotive Software Engineers.

Package: 5.0 LPA
Eligible Branches: ECE, EE, CSE
Minimum CGPA: 7.0, 0 active backlogs
Location: Bengaluru / Coimbatore

Regards,
T&P Cell`,
    status: "PUBLISHED",
  },
];

async function main() {
  const existing = await prisma.opportunity.count();
  if (existing > 0) {
    console.log(`Database already has ${existing} opportunities. Skipping seed.`);
    return;
  }

  for (const opp of seedOpportunities) {
    await prisma.opportunity.create({ data: opp });
  }
  console.log(`Seeded ${seedOpportunities.length} sample placement opportunities.`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

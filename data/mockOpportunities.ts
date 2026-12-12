// Mock data for the UI demo. Dates, perks and eligibility notes are illustrative.
// Source URLs point to the real official sites so the "Source" buttons work.

export type Category = "admission" | "scholarship" | "internship" | "hackathon";
export type ProfileId = "fsc" | "cs";

export type Opportunity = {
  id: string;
  category: Category;
  title: string;
  org: string;
  location: string;
  perk: string;
  deadline: string; // YYYY-MM-DD
  match: Record<ProfileId, number>; // 0 = not eligible, 40–74 partial, 75+ strong
  why: Record<ProfileId, string>;
  documents: string[];
  url: string;
};

// Live scan contract shared by app/api/scan/route.ts and the UI.
export type ScanCategory = "all" | "admissions" | "scholarships" | "internships" | "hackathons";

export type ScanItem = {
  id: string;
  title: string;
  category: Category;
  deadline: string | null; // YYYY-MM-DD, or null when the page states no date
  eligibility: string;
  checklist: string[];
  sourceUrl: string;
  match: number; // for the scanned profile only, same scale as Opportunity.match
};

export type ScanResponse = { items: ScanItem[]; cached: boolean; creditsConsumed: number | null };

export const profiles: Record<ProfileId, { label: string; detail: string }> = {
  fsc: { label: "Pre-Uni FSc", detail: "FSc Pre-Eng · Part II · 88% · Lahore" },
  cs: { label: "CS Undergrad", detail: "BSCS · 6th semester · CGPA 3.4 · Islamabad" },
};

export const categoryLabels: Record<Category, string> = {
  admission: "Admission",
  scholarship: "Scholarship",
  internship: "Internship",
  hackathon: "Hackathon",
};

export const mockOpportunities: Opportunity[] = [
  {
    id: "nust-net",
    category: "admission",
    title: "NUST Undergraduate Admissions, NET Series 2",
    org: "NUST",
    location: "Islamabad",
    perk: "BS Engineering, Computing & Business",
    deadline: "2027-01-20",
    match: { fsc: 94, cs: 0 },
    why: { fsc: "FSc Pre-Eng with 60%+ in Matric and Part I", cs: "Only for students starting a first degree" },
    documents: ["CNIC or B-Form", "Matric certificate", "FSc Part I result card", "Passport-size photo", "NET fee challan"],
    url: "https://ugadmissions.nust.edu.pk",
  },
  {
    id: "fast-bs",
    category: "admission",
    title: "FAST-NUCES BS Computing Admissions, Fall 2027",
    org: "FAST-NUCES",
    location: "Lahore, Islamabad, Karachi, Peshawar",
    perk: "BS CS, AI, Data Science, Software Engineering",
    deadline: "2027-02-12",
    match: { fsc: 89, cs: 0 },
    why: { fsc: "Pre-Eng with Math qualifies for computing", cs: "You are already enrolled in a BS" },
    documents: ["CNIC or B-Form", "Matric certificate", "FSc Part I marks", "Entry test slip", "Photo (white background)"],
    url: "https://admissions.nu.edu.pk",
  },
  {
    id: "lums-ms-cs",
    category: "admission",
    title: "LUMS MS Computer Science, Fall 2027",
    org: "LUMS SBASSE",
    location: "Lahore",
    perk: "Research track, TA-ships available",
    deadline: "2027-03-05",
    match: { fsc: 0, cs: 45 },
    why: { fsc: "Needs a 16-year bachelor's degree", cs: "Final-year students apply; you are a year early" },
    documents: ["Transcript", "Expected-completion letter", "GAT or GRE score", "Two recommendation letters", "Statement of purpose"],
    url: "https://admission.lums.edu.pk",
  },
  {
    id: "lums-nop",
    category: "scholarship",
    title: "LUMS National Outreach Programme",
    org: "LUMS",
    location: "Lahore, residential",
    perk: "Up to 100% tuition + hostel",
    deadline: "2026-12-18",
    match: { fsc: 91, cs: 0 },
    why: { fsc: "70%+ in Matric with financial need", cs: "For students entering first-year undergrad" },
    documents: ["Matric result card", "FSc Part I result card", "Household income certificate", "Utility bills (3 months)", "Guardian's CNIC"],
    url: "https://nop.lums.edu.pk",
  },
  {
    id: "hec-nbs",
    category: "scholarship",
    title: "HEC Need-Based Scholarship",
    org: "Higher Education Commission",
    location: "Partner universities, nationwide",
    perk: "Full tuition + living stipend",
    deadline: "2027-01-31",
    match: { fsc: 50, cs: 84 },
    why: { fsc: "Apply once admitted to a partner university", cs: "Enrolled BS student; income criteria apply" },
    documents: ["Student ID card", "Latest transcript", "Income certificate", "Guardian's CNIC", "Utility bills"],
    url: "https://www.hec.gov.pk",
  },
  {
    id: "global-ugrad",
    category: "scholarship",
    title: "Global UGRAD Exchange, 2027–28",
    org: "USEFP",
    location: "United States, one semester",
    perk: "Fully funded: travel, tuition, housing",
    deadline: "2027-01-08",
    match: { fsc: 0, cs: 82 },
    why: { fsc: "Must be enrolled in a bachelor's program", cs: "3rd-year undergrad with strong grades" },
    documents: ["Passport or application receipt", "Transcript", "Enrollment letter", "Two essays", "Recommendation letter"],
    url: "https://www.usefpakistan.org",
  },
  {
    id: "systems-intern",
    category: "internship",
    title: "Systems Ltd Summer Internship",
    org: "Systems Limited",
    location: "Lahore, Karachi, Islamabad",
    perk: "Paid, 8 weeks",
    deadline: "2027-03-15",
    match: { fsc: 0, cs: 90 },
    why: { fsc: "Requires university enrollment", cs: "BS CS, 3rd year, CGPA 3.0+" },
    documents: ["One-page CV", "Latest transcript", "CNIC", "Enrollment letter", "GitHub or portfolio link"],
    url: "https://www.systemsltd.com/careers",
  },
  {
    id: "10pearls-intern",
    category: "internship",
    title: "10Pearls Software Engineering Internship",
    org: "10Pearls",
    location: "Karachi, Lahore, Islamabad (hybrid)",
    perk: "Paid, 10 weeks",
    deadline: "2027-02-26",
    match: { fsc: 0, cs: 84 },
    why: { fsc: "Requires university enrollment", cs: "Strong fit for 3rd-year CS students" },
    documents: ["One-page CV", "Transcript", "CNIC", "Cover letter"],
    url: "https://10pearls.com/careers",
  },
  {
    id: "gsoc",
    category: "internship",
    title: "Google Summer of Code 2027",
    org: "Google",
    location: "Remote",
    perk: "Stipend, 12+ weeks of open source",
    deadline: "2027-04-06",
    match: { fsc: 42, cs: 80 },
    why: { fsc: "Must be 18+ when you register", cs: "Open-source beginners welcome" },
    documents: ["Project proposal", "CV", "GitHub profile link", "Proof of age (CNIC or passport)"],
    url: "https://summerofcode.withgoogle.com",
  },
  {
    id: "space-apps",
    category: "hackathon",
    title: "NASA Space Apps Challenge, Pakistan",
    org: "NASA + local hosts",
    location: "Islamabad, Lahore, Karachi, online",
    perk: "Global judging + local prizes",
    deadline: "2026-12-16",
    match: { fsc: 78, cs: 86 },
    why: { fsc: "Open to all ages; under-18s need consent", cs: "Teams of up to 6, any discipline" },
    documents: ["Team registration", "Guardian consent (under 18)", "CNIC or B-Form", "Project pitch deck"],
    url: "https://www.spaceappschallenge.org",
  },
  {
    id: "softec",
    category: "hackathon",
    title: "Softec '27 Hackathon",
    org: "FAST-NUCES Lahore",
    location: "Lahore",
    perk: "Cash prizes + industry judges",
    deadline: "2027-02-05",
    match: { fsc: 0, cs: 88 },
    why: { fsc: "University teams only", cs: "Teams of 2–4 university students" },
    documents: ["Team registration form", "Student ID cards", "Registration fee receipt"],
    url: "https://softecnu.org",
  },
  {
    id: "imagine-cup",
    category: "hackathon",
    title: "Microsoft Imagine Cup 2027",
    org: "Microsoft",
    location: "Online, then global finals",
    perk: "Cash prizes + mentorship",
    deadline: "2027-01-14",
    match: { fsc: 40, cs: 72 },
    why: { fsc: "Students 16+ can enter with a working MVP", cs: "Student startup teams of 1–4" },
    documents: ["Pitch deck", "Demo video", "Student verification", "Team member details"],
    url: "https://imaginecup.microsoft.com",
  },
];

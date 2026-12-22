export const URGENCY_OPTIONS = [
  "Today",
  "This week",
  "This month",
  "Flexible",
] as const;

export const FALLBACK_CARE_TYPES = [
  {
    id: "",
    name: "Elderly Care",
    description:
      "Daily support, companionship & personal hygiene for seniors",
    isRestricted: false,
  },
  {
    id: "",
    name: "Post-Surgery Nursing",
    description: "Wound care, medication & recovery monitoring",
    isRestricted: true,
  },
  {
    id: "",
    name: "Pediatric Care",
    description: "Specialist care for children and newborns",
    isRestricted: false,
  },
  {
    id: "",
    name: "Physiotherapy",
    description: "Mobility recovery and rehabilitation at home",
    isRestricted: true,
  },
  {
    id: "",
    name: "Mental Health Support",
    description: "Counselling and emotional support services",
    isRestricted: true,
  },
  {
    id: "",
    name: "Other / Not sure",
    description: "Tell us more and we'll find the right match",
    isRestricted: false,
  },
] as const;

export const NIGERIAN_STATES = [
  "Lagos",
  "Abuja",
  "Rivers",
  "Oyo",
  "Ogun",
  "Enugu",
  "Kano",
  "Kaduna",
  "Delta",
  "Anambra",
  "Edo",
  "Akwa Ibom",
  "Cross River",
  "Kwara",
  "Ondo",
  "Osun",
  "Imo",
  "Abia",
  "Plateau",
  "Benue",
] as const;

export const LGA_SUGGESTIONS: Record<string, readonly string[]> = {
  Lagos: [
    "Victoria Island",
    "Lekki",
    "Ikoyi",
    "Ikeja",
    "Isolo",
    "Surulere",
    "Yaba",
    "Eti-Osa",
    "Ikorodu",
    "Alimosho",
  ],
  Abuja: ["Wuse", "Maitama", "Garki", "Gwarinpa", "Asokoro", "Lugbe", "Kubwa"],
  Rivers: ["Port Harcourt", "Obio-Akpor", "Eleme", "Bonny"],
  Oyo: ["Ibadan North", "Ibadan South-West", "Akinyele", "Egbeda"],
  Ogun: ["Abeokuta South", "Ado-Odo/Ota", "Sagamu", "Obafemi Owode"],
  Enugu: ["Enugu North", "Enugu South", "Enugu East", "Nsukka"],
};

export const RELATIONSHIP_OPTIONS = [
  "Mother",
  "Father",
  "Spouse",
  "Grandparent",
  "Child",
  "Self",
  "Sibling",
] as const;

export const CARE_NEED_SUGGESTIONS = [
  "Daily medication reminders",
  "Mobility assistance",
  "Post-surgery wound care",
  "Blood pressure & vitals monitoring",
  "Dementia & memory support",
  "Companionship & meal prep",
] as const;

export const ONBOARDING_SKIP_STORAGE_KEY = "curantis:onboarding-skipped";
export const ONBOARDING_DRAFT_STORAGE_KEY = "curantis:onboarding-draft";

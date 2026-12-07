export const en = {
  meta: { htmlLang: "en-IN", label: "English", short: "EN" },
  nav: {
    home: "Home",
    about: "About",
    divisions: "Divisions",
    machinery: "Machinery",
    services: "Services",
    contact: "Contact",
    book: "Book a service",
    admin: "Admin",
  },
  hero: {
    eyebrow: "Dinara, Rohtas, Bihar",
    title: "Building Rural Progress",
    subtitle:
      "Agriculture, machinery, engineering, agro trading and infrastructure services from one family-run enterprise.",
    primaryCta: "Book a machine",
    secondaryCta: "Our divisions",
    note: "Rates and availability are confirmed by our team after your enquiry.",
  },
  divisions: {
    title: "Our divisions",
    subtitle: "One family business, five working divisions.",
    items: {
      AGRO: {
        name: "KUSHWAHA AGRO",
        summary: "Wheat and paddy cultivation on leased land, with crop-cycle and harvest records.",
      },
      MACHINERY: {
        name: "KUSHWAHA MACHINERY",
        summary: "Tractor, JCB, loader, rotavator, cultivator and straw reaper on hire.",
      },
      ENGINEERING: {
        name: "KUSHWAHA ENGINEERING",
        summary: "Welding and fabrication at our roadside workshop: trolley and equipment repair, gates, grills, frames.",
      },
      TRADE: {
        name: "KUSHWAHA AGRO TRADE",
        summary: "Grain, bhusa and fodder trading with stock held in our own storage.",
      },
      INFRA: {
        name: "KUSHWAHA INFRA",
        summary: "JCB excavation, soil loading, land levelling, pond digging and drainage support.",
      },
    },
  },
  machinery: {
    title: "Machinery and equipment",
    subtitle: "Book by the day or by the job. The team confirms rate and availability.",
    empty: "No machines are published yet. The administrator adds equipment from the admin dashboard.",
    bookThis: "Enquire about this machine",
    specs: "Specifications",
    rateOnRequest: "Rate on request",
    availability: {
      AVAILABLE: "Available",
      BOOKED: "Booked",
      MAINTENANCE: "Under maintenance",
      INACTIVE: "Not in service",
    },
  },
  booking: {
    title: "Book a machine or service",
    subtitle:
      "Send us the work you need. We confirm the rate, the machine and the date by phone. Nothing is reserved until we confirm.",
    fields: {
      customerName: "Your name",
      phone: "Mobile number",
      village: "Village",
      serviceCategory: "Division",
      machineOrService: "Machine or service",
      preferredDate: "Preferred date",
      landArea: "Land area or work quantity",
      serviceLocation: "Work location",
      instructions: "Anything else we should know",
      consent: "I agree to be contacted by phone about this enquiry.",
    },
    hints: {
      phone: "10-digit Indian mobile number",
      landArea: "For example: 3 acres, or 200 feet of boundary",
      serviceLocation: "Village, block or landmark",
    },
    submit: "Send enquiry",
    submitting: "Sending…",
    successTitle: "Enquiry received",
    successBody: "Your reference number is {reference}. Our team will call you to confirm.",
    another: "Send another enquiry",
    validation: {
      nameRequired: "Please enter your name.",
      phoneRequired: "Please enter your mobile number.",
      phoneInvalid: "Enter a valid 10-digit Indian mobile number.",
      consentRequired: "Please accept the contact consent.",
      categoryRequired: "Choose a division.",
    },
    selectPlaceholder: "Select…",
  },
  contact: {
    title: "Contact",
    subtitle: "Call, message or visit the workshop.",
    phone: "Phone",
    whatsapp: "WhatsApp",
    email: "Email",
    address: "Address",
    hours: "Workshop hours",
    unset: "Not published yet",
  },
  about: {
    title: "About KUSHWAHA GROUP",
    body: [
      "KUSHWAHA GROUP is a family-owned enterprise working out of Dinara in Rohtas district, Bihar. We farm leased land, hire out our machinery, run a roadside welding and fabrication workshop, trade grain and fodder, and take on JCB and earthwork contracts.",
      "We keep the divisions under one brand because the same machines, the same workshop and the same people serve all of them. That is also why our records are kept in one place: what a machine earns on a field is the same machine that earns on a site.",
      "Details that change — rates, horsepower, acreage, availability — are maintained by the owner in the admin dashboard, so this website always shows what the business has entered, never a guess.",
    ],
  },
  services: {
    title: "Services",
    subtitle: "What each division does, and what we do not do.",
    note: "Welding is carried out at our workshop. On-site welding is offered only when the owner enables it.",
  },
  footer: {
    rights: "All rights reserved.",
    divisions: "Divisions",
    company: "Company",
    contact: "Contact",
    language: "Language",
    legal: "Rates, availability and specifications are confirmed by the owner before work is scheduled.",
  },
  common: {
    loading: "Loading…",
    error: "Something went wrong. Please try again.",
    retry: "Try again",
    back: "Back",
    required: "Required",
    notFound: "Page not found",
    notFoundBody: "The page you asked for does not exist.",
    home: "Go to homepage",
    readMore: "Read more",
  },
};

/** Structural contract every locale must satisfy. */
export type Dictionary = typeof en;

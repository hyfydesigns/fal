// Built-in content, used until a page is first saved in the admin.
import type { ContentKey } from "./schema.ts";

export type Img = { src: string; alt: string };
const noImage: Img = { src: "", alt: "" };

export const defaults = {
  site: {
    name: "First Advantage Learning",
    tagline: "Empowering Minds",
    logo: { src: "/logo.png", alt: "First Advantage Learning: Empowering Minds" } as Img,
    phone: "(281) 888-3452",
    email: "info@firstadvantagelearning.com",
    street: "13202 White Heather Dr",
    cityStateZip: "Houston, TX 77045",
    hours: [{ days: "Monday to Friday", time: "6:00 AM to 6:30 PM" }],
    license: "Texas licensed child care center, license 1788523",
    announcementOn: true,
    announcement: "Now enrolling. Space is limited.",
    announcementLink: "/tour",
    nav: [
      { label: "Programs", href: "/programs" },
      { label: "Services", href: "/services" },
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
    ],
    tourButton: "Schedule a tour",
    footerText: "Child care and early learning in southwest Houston, from infants through school age.",
    social: [{ label: "Facebook", href: "https://www.facebook.com/FALearningTX/" }],
    notifyEmail: "",
  },
  home: {
    heading: "Every child deserves a first advantage.",
    intro:
      "We care for and teach Houston children from 6 weeks to 13 years old, with a safe, nurturing place to grow and a strong start in reading.",
    primaryLabel: "Schedule a tour",
    secondaryLabel: "See our programs",
    pieces: [
      { title: "Infants", note: "From 6 weeks", href: "/programs#infants" },
      { title: "Toddlers", note: "1 to 3 years", href: "/programs#toddlers" },
      { title: "Preschool", note: "3 to 5 years", href: "/programs#preschool" },
      { title: "School age", note: "Up to 13 years", href: "/programs#before-and-after-school" },
    ],
    facts: [
      { label: "Ages", value: "6 weeks to 13 years" },
      { label: "Open", value: "Weekdays, 6:00 AM to 6:30 PM" },
      { label: "Meals", value: "Breakfast, lunch and snacks" },
      { label: "Payment help", value: "Child care subsidies accepted" },
    ],
    approachHeading: "How children learn here",
    approachIntro:
      "Our research-based curriculum looks after the whole child: early reading, big feelings, and plenty of play.",
    approach: [
      {
        title: "Reading comes early",
        text: "We build early literacy skills by age 3, so children have what they need to become fluent readers.",
      },
      {
        title: "Feelings matter",
        text: "Social and emotional learning is part of the day, alongside the skills children need to get along with others.",
      },
      {
        title: "Play does the teaching",
        text: "Faith-based, play-based activities bring together math, language, science, art, music and movement.",
      },
    ],
    servicesHeading: "Care that fits a working family",
    servicesIntro: "Early openings, flexible schedules and help with the everyday things.",
    servicesLink: "See all services",
    galleryHeading: "A look inside",
    gallery: [] as { photo: Img }[],
    reviewsHeading: "What parents say",
    reviews: [] as { quote: string; name: string }[],
    ctaHeading: "Come see it for yourself",
    ctaText: "Pick a day, meet the staff, and ask us anything.",
    ctaLabel: "Schedule a tour",
    seoTitle: "First Advantage Learning | Child care in Houston, TX",
    seoDescription:
      "Child care and early learning in Houston, TX 77045 for children 6 weeks to 13 years. Infant, toddler, preschool, after school and summer programs.",
  },
  programs: {
    heading: "Programs for every age",
    intro: "Children can start with us as babies and stay through their school years. Find your child's age below.",
    items: [
      {
        title: "Infants",
        ages: "6 weeks to 12 months",
        text: "A clean, safe and nurturing place for your baby's first year, where early language begins long before first words.",
        points: [{ text: "Safe, nurturing care" }, { text: "Early language and literacy" }],
        photo: noImage,
      },
      {
        title: "Toddlers",
        ages: "1 to 3 years",
        text: "Toddlers want to do everything themselves. We give them room to explore while they build the early literacy skills that make reading easier later.",
        points: [{ text: "Early literacy skills by age 3" }, { text: "Help with potty training" }, { text: "Learning through play" }],
        photo: noImage,
      },
      {
        title: "Preschool",
        ages: "3 to 5 years",
        text: "Children get ready for school with a curriculum that covers literacy, math, language, science, art, music and movement.",
        points: [
          { text: "Getting ready for school" },
          { text: "Social and emotional learning" },
          { text: "Confidence and problem solving" },
        ],
        photo: noImage,
      },
      {
        title: "Before and after school",
        ages: "School age, up to 13 years",
        text: "A safe place to be before the first bell and after the last one, with educational support along the way.",
        points: [{ text: "Care before and after the school day" }, { text: "School transportation" }],
        photo: noImage,
      },
      {
        title: "Summer program",
        ages: "School age",
        text: "Summer camp gives children a safe place to keep learning while school is out.",
        points: [{ text: "Care while school is out" }, { text: "Learning that carries into the fall" }],
        photo: noImage,
      },
      {
        title: "One-on-one tutoring",
        ages: "School age",
        text: "Individual help for school-age students who need extra support or are ready to move ahead.",
        points: [{ text: "One student at a time" }, { text: "Help matched to your child" }],
        photo: noImage,
      },
    ],
    ctaHeading: "Not sure which program fits?",
    ctaText: "Visit us and we'll talk through your child's age, schedule and needs.",
    ctaLabel: "Schedule a tour",
    seoTitle: "Programs | First Advantage Learning, Houston",
    seoDescription: "Infant, toddler, preschool, before and after school, summer and tutoring programs in Houston, TX.",
  },
  services: {
    heading: "Services for your family",
    intro: "Here is how we help with schedules, meals, rides and the cost of care.",
    groups: [
      {
        title: "Schedules",
        items: [
          { title: "Full-time care", text: "Weekday care from 6:00 AM to 6:30 PM." },
          { title: "Part-time care", text: "For families who don't need every day." },
          { title: "Drop-in and single days", text: "For the days when plans change. Call ahead to check space." },
          { title: "Before and after school", text: "Care on both sides of the school day." },
        ],
      },
      {
        title: "Everyday help",
        items: [
          { title: "Meals", text: "Breakfast, lunch and snacks are served." },
          { title: "School transportation", text: "Rides for school-age children. Ask us which schools we serve." },
          { title: "Potty training", text: "We help toddlers through it." },
        ],
      },
      {
        title: "Support for every learner",
        items: [
          { title: "English and Spanish", text: "Both languages are spoken here." },
          { title: "Children with disabilities", text: "We offer programs for all learners. Tell us what your child needs." },
          { title: "One-on-one tutoring", text: "Individual help for school-age students." },
        ],
      },
      {
        title: "Paying for care",
        items: [
          { title: "Child care subsidies", text: "We accept child care subsidies. Call us to confirm your program." },
          { title: "Tuition", text: "Cost depends on your child's age and schedule. Call us for current rates." },
        ],
      },
    ],
    faqHeading: "Common questions",
    faqs: [
      { question: "What ages do you accept?", answer: "Children from 6 weeks to 13 years old." },
      { question: "What are your hours?", answer: "We are open Monday to Friday, 6:00 AM to 6:30 PM." },
      { question: "Do you serve meals?", answer: "Yes. We serve breakfast, lunch and snacks." },
      { question: "Do you accept child care subsidies?", answer: "Yes. Call us and we will confirm whether your program applies." },
      { question: "Are you licensed?", answer: "Yes. We are a Texas licensed child care center, license number 1788523." },
      { question: "How do I enroll?", answer: "Start with a tour. You can see the classrooms, ask questions, and find out the next steps." },
    ],
    ctaHeading: "Have a question we didn't answer?",
    ctaText: "Come visit, look around and ask us in person.",
    ctaLabel: "Schedule a tour",
    seoTitle: "Services | First Advantage Learning, Houston",
    seoDescription: "Full-time, part-time and drop-in child care in Houston with meals, school transportation and subsidies accepted.",
  },
  about: {
    heading: "We empower young minds",
    intro:
      "First Advantage Learning gives every child a safe, nurturing environment that fosters early literacy and positive social and emotional learning.",
    storyHeading: "Why we're here",
    story:
      "First Advantage Learning was created out of dedication to quality child care and to early reading. We believe a child who builds literacy skills by age 3 has a real advantage when school begins.\n\nOur programs start with infants and continue through school age, so brothers and sisters can be in one place.\n\nAlong the way we help children build confidence, academics and problem-solving skills they can use for life.",
    photo: noImage,
    valuesHeading: "What we believe",
    values: [
      { title: "Safety first", text: "Children learn best when they feel secure, in a place that is clean and cared for." },
      { title: "Early literacy", text: "Reading opens every other subject, so we start with it early." },
      { title: "The whole child", text: "Our curriculum teaches social, emotional and behavioral skills alongside academics." },
      { title: "Faith and play", text: "Faith-based teaching and hands-on play shape how we spend our days." },
    ],
    teamHeading: "Who you'll meet",
    team: [
      {
        name: "Ms. Elsie",
        role: "Teacher and caregiver",
        bio: "Ms. Elsie has cared for children for more than 24 years. Her training includes early childhood education, teaching, first aid and CPR.",
        photo: noImage,
      },
    ],
    licenseHeading: "Licensed by the State of Texas",
    licenseText: "We are a licensed child care center in Harris County, license number 1788523, licensed for up to 115 children.",
    licenseLinkLabel: "Search Texas child care records",
    licenseLink: "https://childcare.hhs.texas.gov/Public/ChildCareSearch",
    ctaHeading: "Come see it for yourself",
    ctaText: "Pick a day, meet the staff, and ask us anything.",
    ctaLabel: "Schedule a tour",
    seoTitle: "About Us | First Advantage Learning, Houston",
    seoDescription: "Our mission, approach and team at First Advantage Learning, a licensed child care center in Houston, TX.",
  },
  tour: {
    heading: "Schedule a tour",
    intro: "Choose a day and time that works for you. We'll contact you to confirm.",
    expectHeading: "What happens on a tour",
    expect: [
      { title: "See the classrooms", text: "Look around the rooms your child would use." },
      { title: "Meet the staff", text: "Talk with the people who would care for your child." },
      { title: "Get your answers", text: "Ask about schedules, cost, subsidies and open spaces." },
    ],
    buttonLabel: "Request this tour",
    successHeading: "Your tour is requested",
    successText: "Thank you. We'll call or email you to confirm. If your plans change, just give us a call.",
    unavailableText: "There are no open tour times online right now. Please call us and we'll find a time.",
    seoTitle: "Schedule a Tour | First Advantage Learning, Houston",
    seoDescription: "Choose a day and time to visit First Advantage Learning at 13202 White Heather Dr, Houston, TX 77045.",
  },
  contact: {
    heading: "Contact us",
    intro: "Call, email or send a message. If you'd like to visit, you can schedule a tour online.",
    formHeading: "Send a message",
    buttonLabel: "Send message",
    successHeading: "Message sent",
    successText: "Thank you for writing. We'll get back to you soon.",
    directionsLabel: "Get directions",
    showMap: true,
    seoTitle: "Contact Us | First Advantage Learning, Houston",
    seoDescription: "Call (281) 888-3452 or visit First Advantage Learning at 13202 White Heather Dr, Houston, TX 77045.",
  },
  tourSettings: {
    enabled: true,
    days: [1, 2, 3, 4, 5],
    times: [{ time: "09:30" }, { time: "10:30" }, { time: "15:30" }],
    closed: [
      { date: "2026-12-24", note: "Christmas Eve" },
      { date: "2026-12-25", note: "Christmas Day" },
      { date: "2027-01-01", note: "New Year's Day" },
    ],
    capacity: 1,
    noticeHours: 24,
    daysAhead: 30,
  },
} satisfies Record<ContentKey, Record<string, unknown>>;

export type Content = typeof defaults;

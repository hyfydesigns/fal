// Describes every editable piece of the site. The admin builds its forms from this file,
// and saved content is cleaned against it, so a field added here is editable right away.

export type Field =
  | { type: "text" | "textarea" | "link" | "date" | "time"; name: string; label: string; help?: string }
  | { type: "number"; name: string; label: string; help?: string; min: number; max: number }
  | { type: "image"; name: string; label: string; help?: string }
  | { type: "toggle"; name: string; label: string; help?: string }
  | { type: "weekdays"; name: string; label: string; help?: string }
  | { type: "list"; name: string; label: string; help?: string; itemLabel: string; max: number; fields: Field[] };

export type Section = { title: string; fields: Field[] };
export type PageSchema = { title: string; description: string; path: string; sections: Section[] };

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const text = (name: string, label: string, help?: string): Field => ({ type: "text", name, label, help });
const area = (name: string, label: string, help?: string): Field => ({ type: "textarea", name, label, help });
const link = (name: string, label: string): Field => ({
  type: "link", name, label, help: "A page on this site (/tour) or a full address (https://…).",
});
const image = (name: string, label: string, help?: string): Field => ({ type: "image", name, label, help });
const list = (name: string, label: string, itemLabel: string, fields: Field[], max = 30, help?: string): Field => ({
  type: "list", name, label, itemLabel, fields, max, help,
});

const intro: Section = { title: "Top of page", fields: [text("heading", "Heading"), area("intro", "Introduction")] };
const seo: Section = {
  title: "Search engines",
  fields: [text("seoTitle", "Page title"), area("seoDescription", "Description", "One or two sentences shown in search results.")],
};
const cta: Section = {
  title: "Tour invitation",
  fields: [text("ctaHeading", "Heading"), area("ctaText", "Text"), text("ctaLabel", "Button label")],
};

export const schema = {
  site: {
    title: "Business details",
    description: "Logo, phone, address, hours, menu and footer. Used on every page.",
    path: "/",
    sections: [
      {
        title: "Business",
        fields: [
          text("name", "Name"),
          text("tagline", "Tagline"),
          image("logo", "Logo"),
          text("phone", "Phone"),
          text("email", "Email"),
          text("street", "Street address"),
          text("cityStateZip", "City, state and ZIP"),
          list("hours", "Opening hours", "Row", [text("days", "Days"), text("time", "Hours")], 7),
          text("license", "License line", "Shown in the footer."),
        ],
      },
      {
        title: "Announcement bar",
        fields: [
          { type: "toggle", name: "announcementOn", label: "Show the announcement bar" },
          text("announcement", "Message"),
          link("announcementLink", "Link"),
        ],
      },
      {
        title: "Menu and footer",
        fields: [
          list("nav", "Menu links", "Link", [text("label", "Label"), link("href", "Goes to")], 8),
          text("tourButton", "Tour button label"),
          area("footerText", "Footer text"),
          list("social", "Social links", "Link", [text("label", "Label"), link("href", "Address")], 6),
        ],
      },
      {
        title: "Notifications",
        fields: [
          text("notifyEmail", "Send new tour requests and messages to",
            "Never shown on the site. Uses the business email if left empty."),
        ],
      },
    ],
  },
  home: {
    title: "Home",
    description: "The first page families see.",
    path: "/",
    sections: [
      {
        title: "Opening",
        fields: [
          text("heading", "Heading"),
          area("intro", "Introduction"),
          text("primaryLabel", "Main button label"),
          text("secondaryLabel", "Second button label"),
          list("pieces", "Puzzle pieces", "Piece",
            [text("title", "Title"), text("note", "Note"), link("href", "Goes to")], 4, "Four pieces fill the puzzle."),
        ],
      },
      { title: "Key facts", fields: [list("facts", "Facts", "Fact", [text("label", "Label"), text("value", "Value")], 4)] },
      {
        title: "How we teach",
        fields: [
          text("approachHeading", "Heading"),
          area("approachIntro", "Introduction"),
          list("approach", "Points", "Point", [text("title", "Title"), area("text", "Text")], 6),
        ],
      },
      {
        title: "Services preview",
        fields: [text("servicesHeading", "Heading"), area("servicesIntro", "Introduction"), text("servicesLink", "Link label")],
      },
      {
        title: "Photos",
        fields: [
          text("galleryHeading", "Heading"),
          list("gallery", "Photos", "Photo", [image("photo", "Photo")], 12, "This section appears once you add a photo."),
        ],
      },
      {
        title: "Parent reviews",
        fields: [
          text("reviewsHeading", "Heading"),
          list("reviews", "Reviews", "Review", [area("quote", "Review"), text("name", "Parent name")], 12,
            "This section appears once you add a review."),
        ],
      },
      cta,
      seo,
    ],
  },
  programs: {
    title: "Programs",
    description: "Age groups, after school, summer and tutoring.",
    path: "/programs",
    sections: [
      intro,
      {
        title: "Programs",
        fields: [
          list("items", "Programs", "Program", [
            text("title", "Name"),
            text("ages", "Ages"),
            area("text", "Description"),
            list("points", "Highlights", "Highlight", [text("text", "Text")], 8),
            image("photo", "Photo"),
          ], 16),
        ],
      },
      cta,
      seo,
    ],
  },
  services: {
    title: "Services",
    description: "Schedules, meals, transportation, payment help and common questions.",
    path: "/services",
    sections: [
      intro,
      {
        title: "Service groups",
        fields: [
          list("groups", "Groups", "Group", [
            text("title", "Group name"),
            list("items", "Services", "Service", [text("title", "Name"), area("text", "Description")], 12),
          ], 8),
        ],
      },
      {
        title: "Common questions",
        fields: [
          text("faqHeading", "Heading"),
          list("faqs", "Questions", "Question", [text("question", "Question"), area("answer", "Answer")], 24),
        ],
      },
      cta,
      seo,
    ],
  },
  about: {
    title: "About Us",
    description: "Mission, approach, team and licensing.",
    path: "/about",
    sections: [
      intro,
      {
        title: "Our story",
        fields: [
          text("storyHeading", "Heading"),
          area("story", "Text", "Leave an empty line between paragraphs."),
          image("photo", "Photo"),
        ],
      },
      {
        title: "What we believe",
        fields: [
          text("valuesHeading", "Heading"),
          list("values", "Beliefs", "Belief", [text("title", "Title"), area("text", "Text")], 8),
        ],
      },
      {
        title: "Team",
        fields: [
          text("teamHeading", "Heading"),
          list("team", "People", "Person",
            [text("name", "Name"), text("role", "Role"), area("bio", "Bio"), image("photo", "Photo")], 24,
            "This section appears once you add a person."),
        ],
      },
      {
        title: "Licensing",
        fields: [
          text("licenseHeading", "Heading"),
          area("licenseText", "Text"),
          text("licenseLinkLabel", "Link label"),
          link("licenseLink", "Link"),
        ],
      },
      cta,
      seo,
    ],
  },
  tour: {
    title: "Tour",
    description: "The words on the tour booking page.",
    path: "/tour",
    sections: [
      intro,
      {
        title: "What to expect",
        fields: [
          text("expectHeading", "Heading"),
          list("expect", "Points", "Point", [text("title", "Title"), area("text", "Text")], 8),
        ],
      },
      {
        title: "Form messages",
        fields: [
          text("buttonLabel", "Button label"),
          text("successHeading", "Heading after booking"),
          area("successText", "Text after booking"),
          area("unavailableText", "Text when no times are open"),
        ],
      },
      seo,
    ],
  },
  contact: {
    title: "Contact Us",
    description: "The words on the contact page. Phone and address live in Business details.",
    path: "/contact",
    sections: [
      intro,
      {
        title: "Message form",
        fields: [
          text("formHeading", "Heading"),
          text("buttonLabel", "Button label"),
          text("successHeading", "Heading after sending"),
          area("successText", "Text after sending"),
        ],
      },
      {
        title: "Map",
        fields: [text("directionsLabel", "Directions link label"), { type: "toggle", name: "showMap", label: "Show the map" }],
      },
      seo,
    ],
  },
  tourSettings: {
    title: "Tour times",
    description: "Which days and times families can book.",
    path: "/tour",
    sections: [
      {
        title: "When tours run",
        fields: [
          { type: "toggle", name: "enabled", label: "Accept online tour bookings" },
          { type: "weekdays", name: "days", label: "Tour days" },
          list("times", "Tour times", "Time", [{ type: "time", name: "time", label: "Starts at" }], 24),
          list("closed", "Closed dates", "Date",
            [{ type: "date", name: "date", label: "Date" }, text("note", "Reason (staff only)")], 100,
            "Holidays and other days with no tours."),
        ],
      },
      {
        title: "Booking limits",
        fields: [
          { type: "number", name: "capacity", label: "Families per time", min: 1, max: 50 },
          { type: "number", name: "noticeHours", label: "Hours of notice needed", min: 0, max: 336 },
          { type: "number", name: "daysAhead", label: "How many days ahead families can book", min: 1, max: 180 },
        ],
      },
    ],
  },
} satisfies Record<string, PageSchema>;

export type ContentKey = keyof typeof schema;
export const isContentKey = (key: string): key is ContentKey => Object.hasOwn(schema, key);
export const pageSchema = (key: ContentKey): PageSchema => schema[key];

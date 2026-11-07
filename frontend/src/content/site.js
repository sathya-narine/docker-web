// Central place for township content. Edit this file to update text, phone
// numbers, or links without touching page layout code.

export const LEGACY_SITE = 'https://www.claybankstownship.org';

export const township = {
  name: 'Claybanks Township',
  county: 'Oceana County, Michigan',
  established: 1855,
  hall: {
    name: 'Claybanks Township Hall',
    street: '7577 W. Cleveland Rd.',
    city: 'New Era',
    state: 'MI',
    zip: '49446',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=7577+W+Cleveland+Rd+New+Era+MI+49446',
  },
  phone: { display: '231-861-1065', tel: '+12318611065', note: 'Zoning and assessing' },
  officeHours: 'Mondays, 10:00 a.m. to 12:00 p.m.',
  boardMeetings: 'Second Monday of each month at 7:00 p.m. at the Township Hall',
};

export const treasurer = {
  title: 'Claybanks Township Treasurer',
  street: '6741 W. Winston Road',
  city: 'Montague, MI 49437',
  email: 'claybankstownshiptreasurer@gmail.com',
  payOnline: 'https://www.govpaynow.com/gps/user/plc/4385',
  searchRecords: 'https://accessmygov.com/?uid=1658',
};

// NOTE: The current website lists two different park contacts (homepage vs.
// park page). Confirm with the township which is correct before launch.
export const park = {
  manager: 'Jesse Cisneros',
  email: 'park@claybankstownship.org',
  phone: { display: '(231) 861-8885', tel: '+12318618885' },
  season: 'May 1 through September 14',
  shoreline: '2,700 feet of Lake Michigan shoreline',
  acres: 90,
  campingUrl: `${LEGACY_SITE}/claybanks-township-park/camping-at-claybanks-township-park/`,
  directionsUrl: `${LEGACY_SITE}/claybanks-township-park/directions-to-claybanks-township-park/`,
};

export const governmentDocuments = [
  {
    title: 'Meeting minutes',
    description: 'Approved minutes from Township Board meetings.',
    href: `${LEGACY_SITE}/meeting-minutes/`,
  },
  {
    title: 'Proposed amendments',
    description: 'Ordinance amendments currently under consideration.',
    href: `${LEGACY_SITE}/proposed-amendments/`,
  },
  {
    title: 'Budget 2026',
    description: 'The adopted township budget for 2026.',
    href: `${LEGACY_SITE}/budget-2026/`,
  },
  {
    title: 'Zoning ordinance, master plan and application forms',
    description: 'Land-use rules, long-range planning, and permit applications.',
    href: `${LEGACY_SITE}/documents-forms/`,
  },
  {
    title: 'Road Commission',
    description: 'Road maintenance information and contacts.',
    href: `${LEGACY_SITE}/road-commission/`,
  },
];

export const elections2026 = [
  { label: 'August primary', date: '2026-08-04' },
  { label: 'November general election', date: '2026-11-03' },
];

export const contactRecipients = [
  { value: 'general', label: 'General question' },
  { value: 'park', label: 'Park and camping' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'clerk', label: 'Clerk (elections, records)' },
  { value: 'treasurer', label: 'Treasurer (taxes)' },
  { value: 'zoning', label: 'Zoning and assessing' },
];

export const navItems = [
  { to: '/', label: 'Home' },
  { to: '/government', label: 'Government' },
  { to: '/elections', label: 'Elections' },
  { to: '/taxes', label: 'Taxes' },
  { to: '/park', label: 'Township Park' },
  { to: '/cemeteries', label: 'Cemeteries' },
  { to: '/news', label: 'News' },
  { to: '/contact', label: 'Contact' },
];

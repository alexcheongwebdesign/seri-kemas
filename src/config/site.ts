// Business and market settings. Everything a new deployment needs to change
// lives in this file (plus services.ts for service copy). See HANDOFF.md.

export type PropertyType = { id: string; label: string; audience: 'home' | 'business' }

export type CoverageArea = {
  name: string
  /** Other names people search for, matched case-insensitively. */
  aliases?: string[]
  /** Exact postcodes confirmed for this area. */
  postcodes: string[]
  /** Approximate centre, [latitude, longitude], for the coverage map. */
  at?: [number, number]
}

export type CoverageGroup = { region: string; areas: CoverageArea[] }

const env = import.meta.env as Record<string, string | undefined>

export const site = {
  businessName: 'Seri Kemas Cleaning',
  shortName: 'Seri Kemas',
  tagline: 'Home and office cleaning across Kuala Lumpur and the Klang Valley',
  marketLabel: 'Kuala Lumpur and the Klang Valley',
  country: 'Malaysia',
  locale: 'en-MY',

  /** Live domain, e.g. "https://serikemas.com.my". Leave empty for the portfolio build:
   *  canonicals and the sitemap are only produced when this is set. */
  siteUrl: '',
  /** Portfolio deployment stays out of search results. Set to false for a live client site. */
  noindex: true,

  // Delivery channels. Each can also be set at build time with an environment
  // variable (VITE_PHONE, VITE_WHATSAPP, VITE_EMAIL, VITE_FORM_ENDPOINT) so the
  // same code serves the summary-only portfolio build and a connected client build.
  contact: {
    /** Display phone, e.g. "+60 3-1234 5678". Empty hides it. */
    phone: env.VITE_PHONE ?? '',
    /** WhatsApp number in international format without "+" or spaces, e.g. "60123456789". Empty hides WhatsApp. */
    whatsapp: env.VITE_WHATSAPP ?? '',
    /** Enquiry inbox. Empty hides email. */
    email: env.VITE_EMAIL ?? '',
    /** Opening hours. Shown only once the business confirms them. */
    hours: '',
  },

  /** POST endpoint that accepts an enquiry as JSON. Empty means no online sending. */
  formEndpoint: env.VITE_FORM_ENDPOINT ?? '',

  /** Customer terms. Each is shown only when filled in and approved by the business. */
  policies: {
    reschedule: '',
    cancellation: '',
    satisfaction: '',
  },

  postcode: {
    label: 'Postcode',
    pattern: /^\d{5}$/,
    hint: '5 digits, for example 47400',
  },

  propertyTypes: [
    { id: 'condo', label: 'Condo or apartment', audience: 'home' },
    { id: 'landed', label: 'Landed house (terrace, semi-D, bungalow)', audience: 'home' },
    { id: 'townhouse', label: 'Townhouse', audience: 'home' },
    { id: 'office', label: 'Office', audience: 'business' },
    { id: 'shop', label: 'Shop or showroom', audience: 'business' },
    { id: 'clinic', label: 'Clinic or studio', audience: 'business' },
  ] satisfies PropertyType[],

  homeSizes: ['Studio or 1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms', '5 or more bedrooms'],
  businessSizes: ['Under 1,000 sq ft', '1,000 to 2,500 sq ft', '2,500 to 5,000 sq ft', 'Over 5,000 sq ft'],

  coverage: [
    {
      region: 'Kuala Lumpur',
      areas: [
        { name: 'KLCC and Bukit Bintang', at: [3.154, 101.713], aliases: ['KLCC', 'Bukit Bintang', 'City Centre', 'KL City'], postcodes: ['50088', '50450', '55100'] },
        { name: 'Bangsar', at: [3.129, 101.671], aliases: ['Bangsar Baru', 'Bangsar South'], postcodes: ['59000', '59100', '59200'] },
        { name: 'Mont Kiara', at: [3.17, 101.652], aliases: ['Mont Kiara', 'Sri Hartamas', 'Solaris'], postcodes: ['50480'] },
        { name: 'Damansara Heights', at: [3.15, 101.662], aliases: ['Bukit Damansara', 'Damansara Town Centre'], postcodes: ['50490'] },
        { name: 'Taman Tun Dr Ismail', at: [3.144, 101.629], aliases: ['TTDI'], postcodes: ['60000'] },
        { name: 'Brickfields and KL Sentral', at: [3.131, 101.686], aliases: ['Brickfields', 'KL Sentral'], postcodes: ['50470'] },
        { name: 'Cheras', at: [3.096, 101.744], aliases: ['Taman Connaught', 'Taman Midah'], postcodes: ['56000', '56100'] },
        { name: 'Bukit Jalil and Sri Petaling', at: [3.061, 101.688], aliases: ['Bukit Jalil', 'Sri Petaling'], postcodes: ['57000'] },
        { name: 'Old Klang Road', at: [3.096, 101.671], aliases: ['OKR', 'Jalan Klang Lama'], postcodes: ['58000', '58100', '58200'] },
        { name: 'Kepong', at: [3.213, 101.636], aliases: ['Desa ParkCity', 'Menjalara'], postcodes: ['52100', '52200'] },
        { name: 'Setapak and Wangsa Maju', at: [3.202, 101.732], aliases: ['Setapak', 'Wangsa Maju'], postcodes: ['53300'] },
        { name: 'Sentul', at: [3.185, 101.692], aliases: [], postcodes: ['51000', '51100'] },
      ],
    },
    {
      region: 'Petaling Jaya and Damansara',
      areas: [
        { name: 'Petaling Jaya (SS2 and Damansara Utama)', at: [3.118, 101.623], aliases: ['PJ', 'SS2', 'Damansara Utama', 'Uptown'], postcodes: ['47300', '47400'] },
        { name: 'Petaling Jaya (Sections 14 and 17)', at: [3.108, 101.639], aliases: ['Section 14', 'Section 17', 'Seksyen 14', 'Seksyen 17'], postcodes: ['46100', '46400'] },
        { name: 'Bandar Utama', at: [3.146, 101.615], aliases: ['BU', '1 Utama'], postcodes: ['47800'] },
        { name: 'Kota Damansara', at: [3.169, 101.587], aliases: [], postcodes: ['47810'] },
        { name: 'Ara Damansara and Kelana Jaya', at: [3.105, 101.59], aliases: ['Ara Damansara', 'Kelana Jaya'], postcodes: ['47301'] },
        { name: 'Sungai Buloh', at: [3.206, 101.58], aliases: [], postcodes: ['47000'] },
      ],
    },
    {
      region: 'Subang, Puchong and Shah Alam',
      areas: [
        { name: 'Subang Jaya', at: [3.076, 101.586], aliases: ['SS15', 'SS19'], postcodes: ['47500'] },
        { name: 'USJ', at: [3.043, 101.581], aliases: ['UEP Subang Jaya'], postcodes: ['47600', '47610', '47620', '47630', '47640', '47650'] },
        { name: 'Puchong', at: [3.025, 101.618], aliases: ['Bandar Puteri Puchong', 'IOI Puchong'], postcodes: ['47100', '47150', '47160', '47170', '47180'] },
        { name: 'Shah Alam', at: [3.073, 101.519], aliases: ['Seksyen 7', 'Section 7'], postcodes: ['40000', '40100', '40150', '40460'] },
        { name: 'Setia Alam', at: [3.107, 101.462], aliases: [], postcodes: ['40170'] },
      ],
    },
    {
      region: 'South and East Klang Valley',
      areas: [
        { name: 'Ampang', at: [3.15, 101.762], aliases: ['Ampang Jaya'], postcodes: ['68000'] },
        { name: 'Seri Kembangan', at: [3.022, 101.707], aliases: ['Serdang', 'Taman Equine'], postcodes: ['43300'] },
        { name: 'Cyberjaya', at: [2.922, 101.655], aliases: [], postcodes: ['63000'] },
        { name: 'Putrajaya', at: [2.926, 101.696], aliases: [], postcodes: ['62000', '62250', '62502'] },
        { name: 'Kajang', at: [2.993, 101.788], aliases: [], postcodes: ['43000'] },
        { name: 'Bangi', at: [2.92, 101.772], aliases: ['Bandar Baru Bangi'], postcodes: ['43650'] },
      ],
    },
  ] satisfies CoverageGroup[],

  /** Places just outside the regular map. We go there for regular plans and
   *  larger jobs once we have checked team travel, so these always need confirming. */
  nearby: [
    { name: 'Klang', aliases: ['Bandar Botanic', 'Bukit Tinggi'], postcodes: ['41000', '41050', '41100', '41150', '41200', '41300'], at: [3.0440, 101.4450] },
    { name: 'Rawang', aliases: [], postcodes: ['48000'], at: [3.3200, 101.5750] },
    { name: 'Selayang and Batu Caves', aliases: ['Selayang', 'Batu Caves'], postcodes: ['68100'], at: [3.2450, 101.6560] },
    { name: 'Semenyih', aliases: [], postcodes: ['43500'], at: [2.9520, 101.8430] },
    { name: 'Sepang and Dengkil', aliases: ['Dengkil', 'Salak Tinggi'], postcodes: ['43800', '43900'], at: [2.8600, 101.6800] },
  ] satisfies CoverageArea[],
}

export type Site = typeof site

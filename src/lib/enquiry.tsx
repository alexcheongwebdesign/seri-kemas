import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Frequency } from '../config/packages'

export type Booking = {
  frequency: Frequency | ''
  propertyType: string
  size: string
  cleaners: number
  hours: number
  extras: string[]
  supplies: 'team' | 'own' | ''
  date: string
  time: string
  note: string
}

export type QuoteAnswers = {
  service: string
  details: Record<string, string | string[]>
  date: string
  note: string
}

export type Contact = {
  name: string
  replyBy: 'whatsapp' | 'phone' | 'email'
  phone: string
  email: string
}

export type Enquiry = {
  /** Area or postcode typed anywhere on the site. */
  location: string
  /** Last service the visitor picked anywhere on the site. */
  service: string
  booking: Booking
  quote: QuoteAnswers
  contact: Contact
}

export const emptyBooking: Booking = {
  frequency: '', propertyType: '', size: '', cleaners: 0, hours: 0, extras: [], supplies: '', date: '', time: '', note: '',
}
export const emptyQuote: QuoteAnswers = { service: '', details: {}, date: '', note: '' }
export const emptyContact: Contact = { name: '', replyBy: 'whatsapp', phone: '', email: '' }

const empty: Enquiry = { location: '', service: '', booking: emptyBooking, quote: emptyQuote, contact: emptyContact }

type Ctx = {
  enquiry: Enquiry
  setLocation: (v: string) => void
  setService: (v: string) => void
  updateBooking: (p: Partial<Booking>) => void
  updateQuote: (p: Partial<QuoteAnswers>) => void
  updateContact: (p: Partial<Contact>) => void
  resetBooking: () => void
  resetQuote: () => void
}

const EnquiryContext = createContext<Ctx | null>(null)

/** Holds answers in memory for this visit only. Nothing is written to storage. */
export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [enquiry, set] = useState<Enquiry>(empty)
  return (
    <EnquiryContext.Provider
      value={{
        enquiry,
        setLocation: (location) => set((e) => ({ ...e, location })),
        setService: (service) => set((e) => ({ ...e, service })),
        updateBooking: (p) => set((e) => ({ ...e, booking: { ...e.booking, ...p } })),
        updateQuote: (p) => set((e) => ({ ...e, quote: { ...e.quote, ...p } })),
        updateContact: (p) => set((e) => ({ ...e, contact: { ...e.contact, ...p } })),
        resetBooking: () => set((e) => ({ ...e, booking: emptyBooking })),
        resetQuote: () => set((e) => ({ ...e, quote: emptyQuote })),
      }}
    >
      {children}
    </EnquiryContext.Provider>
  )
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext)
  if (!ctx) throw new Error('useEnquiry must be used inside EnquiryProvider')
  return ctx
}

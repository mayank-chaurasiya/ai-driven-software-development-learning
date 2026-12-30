export const people = {
  buyer: { name: 'Arjun Mehta', role: 'Buyer' },
  seller: { name: 'Priya Sharma', role: 'Seller' },
  owner: { name: 'Vikram Singh', role: 'Machine Owner' },
  worker: { name: 'Anita Patel', role: 'Worker' },
}
export const companies = {
  green: 'Green Valley Farms',
  harvest: 'Harvest Foods',
}
export type Persona = keyof typeof people
export type Company = keyof typeof companies
export type ResponseMode = 'normal' | 'empty' | 'error'
export type Session = {
  signedIn: boolean
  company: Company
  companyRole: Exclude<Persona, 'worker'>
  personal: boolean
  mode: ResponseMode
}

export const defaultSession: Session = {
  signedIn: true, company: 'green', companyRole: 'buyer', personal: false, mode: 'normal',
}

export function identity(session: Session) {
  const persona: Persona = session.personal ? 'worker' : session.companyRole
  const companyId = session.personal ? null : session.company
  return {
    persona, companyId,
    companyName: companyId ? companies[companyId] : 'Personal / No Company',
    ...people[persona],
  }
}

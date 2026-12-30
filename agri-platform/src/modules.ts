import { Boxes, FileText, Leaf, ShoppingCart, Tractor, Truck, UsersRound, Wallet } from 'lucide-react'

export const modules = [
  { id: 'core', group: 1, name: 'Platform core', icon: Boxes,
    description: 'Manage your company, users, and access settings.' },
  { id: 'catalogue', group: 2, name: 'Food catalogue', icon: Leaf,
    description: 'Browse produce, prices, and available stock.' },
  { id: 'orders', group: 3, name: 'Orders', icon: ShoppingCart,
    description: 'Place and track purchase and sales orders.' },
  { id: 'documents', group: 4, name: 'Trade documents', icon: FileText,
    description: 'Organize contracts, certificates, and permits.' },
  { id: 'logistics', group: 5, name: 'Logistics', icon: Truck,
    description: 'Plan shipments and track deliveries.' },
  { id: 'manpower', group: 6, name: 'Manpower', icon: UsersRound,
    description: 'Find workers and manage job assignments.' },
  { id: 'machinery', group: 7, name: 'Machinery', icon: Tractor,
    description: 'List, rent, and manage farm equipment.' },
  { id: 'billing', group: 8, name: 'Payments and invoices', icon: Wallet,
    description: 'Track payments, invoices, and outstanding balances.' },
] as const

export type AgriModule = typeof modules[number]
export type ModuleId = AgriModule['id']

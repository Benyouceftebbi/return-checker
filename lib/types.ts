// Database schema types for returned orders management

export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "manager" | "staff"
  createdAt: string
  updatedAt: string
}

export interface ReturnedOrder {
  id: string
  trackingNumber: string
  customerId: string
  customerName: string
  customerEmail: string
  productId: string
  productName: string
  returnDate: string
  status: "retour" | "retour_encaisse"
  barcode: string
  returnValue: number
  notes?: string
  scannedAt?: string
  scannedBy?: string
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  name: string
  sku: string
  price: number
  category: string
  barcode: string
  createdAt: string
  updatedAt: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  address: string
  createdAt: string
  updatedAt: string
}

export interface ReturnStatusHistory {
  id: string
  returnId: string
  previousStatus: string
  newStatus: string
  changedBy: string
  changedAt: string
  notes?: string
}

// Filter and search types
export interface OrderFilters {
  status?: string
  dateFrom?: string
  dateTo?: string
  deliveryCompany?: string
  searchTerm?: string
}

export interface DashboardStats {
  totalReturns: number
  retourReturns: number
  retourEncaisseReturns: number
  totalValue: number
  averageProcessingTime: number
}

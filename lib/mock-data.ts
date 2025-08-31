import type { ReturnedOrder, Customer, Product, User, DashboardStats } from "./types"

// Mock users
export const mockUsers: User[] = [
  {
    id: "user-1",
    email: "admin@shop.com",
    name: "Admin User",
    role: "admin",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
]

// Mock customers
export const mockCustomers: Customer[] = [
  {
    id: "cust-1",
    name: "John Smith",
    email: "john.smith@email.com",
    phone: "+1234567890",
    address: "123 Main St, City, State 12345",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "cust-2",
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phone: "+1234567891",
    address: "456 Oak Ave, City, State 12346",
    createdAt: "2024-01-02T00:00:00Z",
    updatedAt: "2024-01-02T00:00:00Z",
  },
  {
    id: "cust-3",
    name: "Mike Davis",
    email: "mike.davis@email.com",
    phone: "+1234567892",
    address: "789 Pine St, City, State 12347",
    createdAt: "2024-01-03T00:00:00Z",
    updatedAt: "2024-01-03T00:00:00Z",
  },
  {
    id: "cust-4",
    name: "Emily Wilson",
    email: "emily.wilson@email.com",
    phone: "+1234567893",
    address: "321 Elm St, City, State 12348",
    createdAt: "2024-01-04T00:00:00Z",
    updatedAt: "2024-01-04T00:00:00Z",
  },
  {
    id: "cust-5",
    name: "David Brown",
    email: "david.brown@email.com",
    phone: "+1234567894",
    address: "654 Maple Ave, City, State 12349",
    createdAt: "2024-01-05T00:00:00Z",
    updatedAt: "2024-01-05T00:00:00Z",
  },
]

// Mock products
export const mockProducts: Product[] = [
  {
    id: "prod-1",
    name: "Wireless Headphones",
    sku: "WH-001",
    price: 99.99,
    category: "Electronics",
    barcode: "1234567890123",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "prod-2",
    name: "Smartphone Case",
    sku: "SC-002",
    price: 24.99,
    category: "Accessories",
    barcode: "1234567890124",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "prod-3",
    name: "Laptop Charger",
    sku: "LC-003",
    price: 49.99,
    category: "Electronics",
    barcode: "1234567890125",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "prod-4",
    name: "Bluetooth Speaker",
    sku: "BS-004",
    price: 79.99,
    category: "Electronics",
    barcode: "1234567890126",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "prod-5",
    name: "Gaming Mouse",
    sku: "GM-005",
    price: 59.99,
    category: "Electronics",
    barcode: "1234567890127",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
]

// Mock returned orders with proper relationships
export const mockReturnedOrders: ReturnedOrder[] = [
  {
    id: "ret-1",
    trackingNumber: "TRK-001",
    customerId: "cust-1",
    customerName: "John Smith",
    customerEmail: "john.smith@email.com",
    productId: "prod-1",
    productName: "Wireless Headphones",
    returnDate: "2024-01-15",
    status: "retour",
    barcode: "1234567890123",
    returnValue: 99.99,
    notes: "Customer reported crackling sound in left ear",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "ret-2",
    trackingNumber: "TRK-002",
    customerId: "cust-2",
    customerName: "Sarah Johnson",
    customerEmail: "sarah.johnson@email.com",
    productId: "prod-2",
    productName: "Smartphone Case",
    returnDate: "2024-01-14",
    status: "retour_encaisse",
    barcode: "1234567890124",
    returnValue: 24.99,
    scannedAt: "2024-01-16T14:30:00Z",
    scannedBy: "admin@shop.com",
    createdAt: "2024-01-14T09:00:00Z",
    updatedAt: "2024-01-16T14:30:00Z",
  },
  {
    id: "ret-3",
    trackingNumber: "TRK-003",
    customerId: "cust-3",
    customerName: "Mike Davis",
    customerEmail: "mike.davis@email.com",
    productId: "prod-3",
    productName: "Laptop Charger",
    returnDate: "2024-01-13",
    status: "retour",
    barcode: "1234567890125",
    returnValue: 49.99,
    notes: "Customer expected USB-C, received USB-A",
    createdAt: "2024-01-13T11:00:00Z",
    updatedAt: "2024-01-13T11:00:00Z",
  },
  {
    id: "ret-4",
    trackingNumber: "TRK-004",
    customerId: "cust-4",
    customerName: "Emily Wilson",
    customerEmail: "emily.wilson@email.com",
    productId: "prod-4",
    productName: "Bluetooth Speaker",
    returnDate: "2024-01-12",
    status: "retour_encaisse",
    barcode: "1234567890126",
    returnValue: 79.99,
    scannedAt: "2024-01-15T16:45:00Z",
    scannedBy: "admin@shop.com",
    createdAt: "2024-01-12T13:00:00Z",
    updatedAt: "2024-01-15T16:45:00Z",
  },
  {
    id: "ret-5",
    trackingNumber: "TRK-005",
    customerId: "cust-5",
    customerName: "David Brown",
    customerEmail: "david.brown@email.com",
    productId: "prod-5",
    productName: "Gaming Mouse",
    returnDate: "2024-01-11",
    status: "retour",
    barcode: "1234567890127",
    returnValue: 59.99,
    notes: "Left click button not working properly",
    createdAt: "2024-01-11T15:00:00Z",
    updatedAt: "2024-01-11T15:00:00Z",
  },
]

// Calculate dashboard stats from mock data
export const calculateDashboardStats = (orders: ReturnedOrder[]): DashboardStats => {
  const totalReturns = orders.length
  const retourReturns = orders.filter((o) => o.status === "retour").length
  const retourEncaisseReturns = orders.filter((o) => o.status === "retour_encaisse").length
  const totalValue = orders.reduce((sum, order) => sum + order.returnValue, 0)

  // Mock average processing time (in hours)
  const averageProcessingTime = 24

  return {
    totalReturns,
    retourReturns,
    retourEncaisseReturns,
    totalValue,
    averageProcessingTime,
  }
}

"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { collection, onSnapshot, query, where } from "firebase/firestore"
import { signOut } from "firebase/auth"
import { auth, db, functions } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LogOut, Search, Package, AlertCircle, CheckCircle, Clock, DollarSign, Camera, Loader2 } from "lucide-react"
import type { ReturnedOrder, DashboardStats } from "@/lib/types"
import { httpsCallable } from "firebase/functions"

export function ReturnedOrdersDashboard() {
  const [orders, setOrders] = useState<ReturnedOrder[]>([])
  const [filteredOrders, setFilteredOrders] = useState<ReturnedOrder[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [userEmail, setUserEmail] = useState("")
  const [userId, setUserId] = useState("")
  const [stats, setStats] = useState<DashboardStats>({
    totalReturns: 0,
    retourReturns: 0,
    retourEncaisseReturns: 0,
    totalValue: 0,
  })
  const [barcodeInput, setBarcodeInput] = useState("")
  const [scannedTrackingNumbers, setScannedTrackingNumbers] = useState<string[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    const email = localStorage.getItem("userEmail")
    const uid = localStorage.getItem("userId")

    if (!isAuthenticated || !uid) {
      router.push("/")
      return
    }

    setUserEmail(email || "")
    setUserId(uid)

    const trackingRef = collection(db, `Shops/${uid}/Tracking`)
    const returnQuery = query(trackingRef, where("lastStatus", "in", ["returning-to-center", "retour_encaisse"]))

    const unsubscribe = onSnapshot(returnQuery, (snapshot) => {
      const trackingData: ReturnedOrder[] = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        trackingData.push({
          id: doc.id,
          trackingNumber: data.tracking || data.trackingId || doc.id,
          customerName: data.data.client || "Unknown Customer",
          customerEmail: data.data.phone || "",
          productName: data.reference || "Unknown Product",
          returnDate: data.created_at
            ? new Date(data.lastUpdated).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0],
          returnValue: Number.parseFloat(data.data.montant || "0"),
          status: data.lastStatus === "returning-to-center" ? "retour" : "retour_encaisse",
          scannedAt: data.scannedAt,
          scannedBy: data.scannedBy,
          updatedAt: data.lastUpdated || data.created_at,
        })
      })
      setOrders(trackingData)
    })

    return () => unsubscribe()
  }, [router])

  useEffect(() => {
    let filtered = orders

    if (searchTerm) {
      filtered = filtered.filter(
        (order) =>
          order.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.productName.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.status === statusFilter)
    }

    setFilteredOrders(filtered)
  }, [orders, searchTerm, statusFilter])

  useEffect(() => {
    const totalReturns = orders.length
    const retourReturns = orders.filter((order) => order.status === "retour").length
    const retourEncaisseReturns = orders.filter((order) => order.status === "retour_encaisse").length
    const totalValue = orders.reduce((sum, order) => sum + order.returnValue, 0)

    setStats({
      totalReturns,
      retourReturns,
      retourEncaisseReturns,
      totalValue,
    })
  }, [orders])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      localStorage.removeItem("isAuthenticated")
      localStorage.removeItem("userEmail")
      localStorage.removeItem("userId")
      router.push("/")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const handleBarcodeScanned = (barcode: string) => {
    const order = orders.find((o) => o.trackingNumber === barcode)
    if (order && order.status === "retour" && !scannedTrackingNumbers.includes(barcode)) {
      setScannedTrackingNumbers((prev) => [...prev, barcode])
      setBarcodeInput("")
      playSuccessSound()
      console.log(`[v0] Tracking ${barcode} added to scan list`)
    } else if (order && order.status === "retour_encaisse") {
      console.log(`[v0] Order ${barcode} already processed`)
    } else if (scannedTrackingNumbers.includes(barcode)) {
      console.log(`[v0] Tracking ${barcode} already scanned`)
    } else {
      console.log(`[v0] Order not found or invalid: ${barcode}`)
    }
  }

  const playSuccessSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.2)
    } catch (error) {
      console.log("[v0] Audio not supported or failed to play")
    }
  }

  const handleBarcodeInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setBarcodeInput(value)

    if (value.trim().length >= 6) {
      handleBarcodeScanned(value.trim())
    }
  }

  const scanReturnedParcels = httpsCallable(functions, "scanReturnedParcels");

  // your handler
  const handleProcessScannedOrders = async () => {
    if (scannedTrackingNumbers.length === 0) return;
  
    setIsProcessing(true);
    try {
      const res = await scanReturnedParcels({
        trackingNumbers: scannedTrackingNumbers,
        userId,
        scannedBy: userEmail,
      });
  
      const result = res.data as {
        success: boolean;
        error?: string;
        updatedCount?: number;
        missingIds?: string[];
        invalidIds?: string[];
      };
  
      if (result?.success) {
        // ✅ 1. مسح الـ scanner input
        setScannedTrackingNumbers([]);
  
        // ✅ 2. تحديث البيانات في الواجهة
        setOrders((prev: any[]) =>
          prev.map((item) =>
            scannedTrackingNumbers.includes(item.id)
              ? {
                  ...item,
                  lastStatus: "retour_encaisse",
                  updatedAt: new Date().toISOString(), // أو new Date() مباشرة
                }
              : item
          )
        );
  
        console.log(
          "[v0] Successfully processed scanned orders via callable:",
          result
        );
      } else {
        throw new Error(result?.error || "Failed to process orders");
      }
    } catch (error) {
      console.error("Error processing scanned orders:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "retour_encaisse":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "retour":
        return <Clock className="w-4 h-4 text-orange-600" />
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "retour_encaisse":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Retour Encaissé</Badge>
      case "retour":
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">Retour</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-slate-900">Returns Manager</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">{userEmail}</span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Returns</p>
                  <p className="text-3xl font-bold text-slate-900">{stats.totalReturns}</p>
                </div>
                <Package className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Retour</p>
                  <p className="text-3xl font-bold text-orange-600">{stats.retourReturns}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Retour Encaissé</p>
                  <p className="text-3xl font-bold text-green-600">{stats.retourEncaisseReturns}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Value</p>
                  <p className="text-3xl font-bold text-blue-600">DZD{stats.totalValue.toFixed(2)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Barcode Scanner
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Scan tracking number barcode here..."
                  value={barcodeInput}
                  onChange={handleBarcodeInputChange}
                  className="text-lg font-mono"
                  autoFocus
                />
              </div>
            </div>

            {scannedTrackingNumbers.length > 0 && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Scanned Tracking Numbers:</h4>
                <div className="flex flex-wrap gap-2 mb-3">
                  {scannedTrackingNumbers.map((tracking, index) => (
                    <Badge key={index} className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                      {tracking}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700">
                    {scannedTrackingNumbers.length} item(s) ready to process
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setScannedTrackingNumbers([])}>
                      Clear All
                    </Button>
                    <Button
                      onClick={handleProcessScannedOrders}
                      className="bg-green-600 hover:bg-green-700"
                      size="sm"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        "Process Scan"
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Controls */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Returned Orders Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    placeholder="Search by tracking, customer, or product..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="retour">Retour</SelectItem>
                  <SelectItem value="retour_encaisse">Retour Encaissé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Tracking</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Return Date</TableHead>
                  <TableHead>Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow
                    key={order.id}
                    className={
                      scannedTrackingNumbers.includes(order.trackingNumber)
                        ? "bg-blue-50 border-l-4 border-l-blue-500"
                        : ""
                    }
                  >
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(order.status)}
                        {getStatusBadge(order.status)}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium font-mono">{order.trackingNumber}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-sm text-slate-500">{order.customerEmail}</div>
                      </div>
                    </TableCell>
                    <TableCell>{order.productName}</TableCell>
                    <TableCell>{order.returnDate}</TableCell>
                    <TableCell className="font-medium">DZD{order.returnValue.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {filteredOrders.length === 0 && (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600">No returned orders found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

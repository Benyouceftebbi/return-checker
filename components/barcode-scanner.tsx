"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { X, Scan, Camera } from "lucide-react"

interface BarcodeScannerProps {
  onScan: (barcode: string) => void
  onClose: () => void
}

export function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const [manualBarcode, setManualBarcode] = useState("")
  const [isScanning, setIsScanning] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualBarcode.trim()) {
      onScan(manualBarcode.trim())
      setManualBarcode("")
    }
  }

  const startCamera = async () => {
    try {
      setIsScanning(true)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (error) {
      console.error("Error accessing camera:", error)
      setIsScanning(false)
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
    }
    setIsScanning(false)
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  // Mock barcode detection for demo
  const simulateBarcodeDetection = () => {
    const mockBarcodes = ["1234567890123", "1234567890125", "1234567890127"]
    const randomBarcode = mockBarcodes[Math.floor(Math.random() * mockBarcodes.length)]
    onScan(randomBarcode)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center space-x-2">
            <Scan className="w-5 h-5" />
            <span>Scan Barcode</span>
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Camera Section */}
          <div className="space-y-4">
            <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center relative overflow-hidden">
              {isScanning ? (
                <>
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute inset-0 border-2 border-blue-500 rounded-lg">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-32 border-2 border-red-500 rounded-lg"></div>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <Camera className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm text-slate-600">Camera preview will appear here</p>
                </div>
              )}
            </div>

            <div className="flex space-x-2">
              {!isScanning ? (
                <Button onClick={startCamera} className="flex-1">
                  <Camera className="w-4 h-4 mr-2" />
                  Start Camera
                </Button>
              ) : (
                <>
                  <Button onClick={stopCamera} variant="outline" className="flex-1 bg-transparent">
                    Stop Camera
                  </Button>
                  <Button onClick={simulateBarcodeDetection} className="flex-1">
                    Simulate Scan
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Manual Entry */}
          <div className="border-t pt-4">
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">Or enter barcode manually:</label>
                <Input
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                  placeholder="Enter barcode number"
                  className="font-mono"
                />
              </div>
              <Button type="submit" className="w-full" disabled={!manualBarcode.trim()}>
                Process Barcode
              </Button>
            </form>
          </div>

          {/* Demo Barcodes */}
          <div className="bg-slate-50 p-3 rounded-lg">
            <p className="text-xs font-medium text-slate-700 mb-2">Demo barcodes:</p>
            <div className="space-y-1">
              {["1234567890123", "1234567890125", "1234567890127"].map((barcode) => (
                <button
                  key={barcode}
                  onClick={() => onScan(barcode)}
                  className="block w-full text-left text-xs font-mono text-slate-600 hover:text-blue-600 hover:bg-white px-2 py-1 rounded"
                >
                  {barcode}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

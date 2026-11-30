"use client"

import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { TankOperation, TankProduct } from "@/lib/handover-types"

interface TankOperationTableProps {
  tanks: TankOperation[]
  tankProducts: TankProduct[]
  onAdd: () => void
  onRemove: (idx: number) => void
  onUpdate: (idx: number, field: keyof TankOperation, value: string) => void
  onUpdateNumber: (idx: number, value: string) => void
}

export function TankOperationTable({
  tanks,
  tankProducts,
  onAdd,
  onRemove,
  onUpdate,
  onUpdateNumber,
}: TankOperationTableProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          <Plus className="h-3.5 w-3.5 mr-1" /> Tangki
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-xs border-collapse">
          <thead>
            <tr className="bg-muted/50">
              <th className="border px-2 py-1.5 text-left font-medium">No. Tangki</th>
              <th className="border px-2 py-1.5 text-left font-medium">Produk</th>
              <th className="border px-2 py-1.5 text-left font-medium">MOV-OUT</th>
              <th className="border px-2 py-1.5 text-left font-medium">MOV-IN</th>
              <th className="border px-2 py-1.5 text-left font-medium">VALVE MANUAL-OUT</th>
              <th className="border px-2 py-1.5 text-left font-medium">VALVE MANUAL-IN</th>
              <th className="border px-2 py-1.5 text-left font-medium">Keterangan</th>
              <th className="border px-1 py-1.5 w-8"></th>
            </tr>
          </thead>
          <tbody>
            {tanks.length === 0 ? (
              <tr>
                <td colSpan={8} className="border px-4 py-3 text-center text-muted-foreground">
                  Belum ada data
                </td>
              </tr>
            ) : (
              tanks.map((tank, idx) => (
                <tr key={tank.id || idx}>
                  <td className="border px-1 py-1">
                    <select
                      aria-label="No. Tangki"
                      className="h-7 w-full rounded-md border border-input bg-background px-1 text-xs"
                      value={tank.noTangki}
                      onChange={(e) => onUpdateNumber(idx, e.target.value)}
                    >
                      <option value="">Pilih</option>
                      {tankProducts.map((product) => (
                        <option key={product.no_tanki} value={product.no_tanki}>
                          {product.no_tanki}
                        </option>
                      ))}
                      {tank.noTangki && !tankProducts.some((product) => product.no_tanki === tank.noTangki) && (
                        <option value={tank.noTangki}>{tank.noTangki}</option>
                      )}
                    </select>
                  </td>
                  <td className="border px-1 py-1">
                    <Input
                      className="h-7 text-xs"
                      value={tank.namaProduk}
                      onChange={(e) => onUpdate(idx, "namaProduk", e.target.value)}
                      placeholder="Otomatis"
                    />
                  </td>
                  <td className="border px-1 py-1">
                    <Input
                      className="h-7 text-xs"
                      value={tank.movOut}
                      onChange={(e) => onUpdate(idx, "movOut", e.target.value)}
                      placeholder="-"
                    />
                  </td>
                  <td className="border px-1 py-1">
                    <Input
                      className="h-7 text-xs"
                      value={tank.movIn}
                      onChange={(e) => onUpdate(idx, "movIn", e.target.value)}
                      placeholder="-"
                    />
                  </td>
                  <td className="border px-1 py-1">
                    <Input
                      className="h-7 text-xs"
                      value={tank.valveManualOut}
                      onChange={(e) => onUpdate(idx, "valveManualOut", e.target.value)}
                      placeholder="-"
                    />
                  </td>
                  <td className="border px-1 py-1">
                    <Input
                      className="h-7 text-xs"
                      value={tank.valveManualIn}
                      onChange={(e) => onUpdate(idx, "valveManualIn", e.target.value)}
                      placeholder="-"
                    />
                  </td>
                  <td className="border px-1 py-1">
                    <Input
                      className="h-7 text-xs"
                      value={tank.keterangan}
                      onChange={(e) => onUpdate(idx, "keterangan", e.target.value)}
                      placeholder="Keterangan"
                    />
                  </td>
                  <td className="border px-1 py-1 text-center">
                    <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => onRemove(idx)}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

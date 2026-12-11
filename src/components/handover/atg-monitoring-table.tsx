"use client"

import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ATG_HOUR_FIELDS, type AtgField, type AtgMonitoring, type TankProduct } from "@/lib/handover-types"

interface AtgMonitoringTableProps {
  rows: AtgMonitoring[]
  tankProducts: TankProduct[]
  onAdd: () => void
  onFillDefault: () => void
  onRemove: (idx: number) => void
  onUpdate: (idx: number, field: AtgField, value: string) => void
  onUpdateNumber: (idx: number, value: string) => void
}

export function AtgMonitoringTable({
  rows,
  tankProducts,
  onAdd,
  onFillDefault,
  onRemove,
  onUpdate,
  onUpdateNumber,
}: AtgMonitoringTableProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onFillDefault}>
          Isi Otomatis 1-14
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          <Plus className="h-3.5 w-3.5 mr-1" /> Tambah
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-xs border-collapse">
          <thead>
            <tr className="bg-muted/50">
              <th className="border px-2 py-1.5 text-left font-medium">No Tangki</th>
              <th className="border px-2 py-1.5 text-left font-medium">Produk</th>
              {ATG_HOUR_FIELDS.map((field, index) => (
                <th key={field} className="border px-2 py-1.5 text-left font-medium">
                  Jam {index + 1}
                </th>
              ))}
              <th className="border px-1 py-1.5 w-8"></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={11} className="border px-4 py-3 text-center text-muted-foreground">
                  Belum ada data. Klik &quot;Isi Otomatis 1-14&quot;.
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row.id || idx}>
                  <td className="border px-1 py-1">
                    <select
                      aria-label="No Tangki ATG"
                      className="h-7 w-full rounded-md border border-input bg-background px-1 text-xs"
                      value={row.noTangki}
                      onChange={(e) => onUpdateNumber(idx, e.target.value)}
                    >
                      <option value="">Pilih</option>
                      {tankProducts.map((product) => (
                        <option key={product.no_tanki} value={product.no_tanki}>
                          {product.no_tanki}
                        </option>
                      ))}
                      {row.noTangki && !tankProducts.some((product) => product.no_tanki === row.noTangki) && (
                        <option value={row.noTangki}>{row.noTangki}</option>
                      )}
                    </select>
                  </td>
                  <td className="border px-1 py-1">
                    <Input
                      className="h-7 text-xs"
                      value={row.produk}
                      onChange={(e) => onUpdate(idx, "produk", e.target.value)}
                      placeholder="Otomatis"
                    />
                  </td>
                  {ATG_HOUR_FIELDS.map((field) => (
                    <td key={field} className="border px-1 py-1">
                      <Input
                        className="h-7 text-xs"
                        inputMode="decimal"
                        value={row[field]}
                        onChange={(e) => onUpdate(idx, field, e.target.value)}
                        placeholder="-"
                      />
                    </td>
                  ))}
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

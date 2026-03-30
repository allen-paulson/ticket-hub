'use client'
import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'

interface FakePaymentModalProps {
  onSuccess: (bookingId: string) => void
  onClose: () => void
  showtimeId: string
  seatIds: string[]
  totalAmount: number
}

type PaymentState = 'processing' | 'error'

export default function FakePaymentModal({
  onSuccess,
  onClose,
  showtimeId,
  seatIds,
  totalAmount,
}: FakePaymentModalProps) {
  const [state, setState] = useState<PaymentState>('processing')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ showtimeId, seatIds }),
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({ error: 'Booking failed' }))
          setErrorMessage(data.error ?? 'Booking failed. Please try again.')
          setState('error')
          return
        }

        const data = await res.json()
        onSuccess(data.bookingId)
      } catch {
        setErrorMessage('Network error. Please try again.')
        setState('error')
      }
    }, 1500)

    return () => clearTimeout(timer)
  }, [showtimeId, seatIds, onSuccess]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {state === 'processing' ? 'Processing Payment' : 'Payment Failed'}
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 text-center">
          {state === 'processing' && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
              </div>
              <div>
                <p className="font-medium">Processing payment...</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Amount: {formatCurrency(totalAmount)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  (Demo mode — no real payment)
                </p>
              </div>
            </div>
          )}

          {state === 'error' && (
            <div className="space-y-4">
              <div className="text-destructive text-4xl">✗</div>
              <div>
                <p className="font-medium text-destructive">Payment Failed</p>
                <p className="text-sm text-muted-foreground mt-1">{errorMessage}</p>
              </div>
              <Button onClick={onClose} variant="outline" className="w-full">
                Close
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

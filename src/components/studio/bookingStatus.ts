export type BookingStatus = 'new' | 'noReply' | 'considering' | 'contacted' | 'booked' | 'closed'

export const BOOKING_STATUSES: { value: BookingStatus; label: string }[] = [
  { value: 'new', label: 'ახალი' },
  { value: 'noReply', label: 'დავეკონტაქტეთ, პასუხი არ გაუცია' },
  { value: 'considering', label: 'მოიფიქრებს' },
  { value: 'contacted', label: 'დავუკავშირდით' },
  { value: 'booked', label: 'ჩაწერილია' },
  { value: 'closed', label: 'დახურული' },
]

export function isBookingStatus(value: unknown): value is BookingStatus {
  return BOOKING_STATUSES.some((status) => status.value === value)
}

// HW-Б1: расчёт мест одного сеанса.
// Экспортируйте countTakenSeats(bookings, slot) и getFreeSeats(bookings, slot).
// Модуль используют сервер (проверка POST) и браузер (показ остатка).
// Здесь не должно быть DOM, HTTP и изменения переданного массива.
import type { Booking, BookingSlot } from './booking.ts';
import { SLOT_CAPACITY } from './slots.ts';

export function countTakenSeats(bookings: readonly Booking[], slot: BookingSlot): number {
  let seats = 0;
  for (const booking of bookings) {
    if (booking.slot === slot && booking.status !== 'cancelled') seats += booking.seats;
  }
  return seats;
}

export function getFreeSeats(bookings: readonly Booking[], slot: BookingSlot): number {
  return SLOT_CAPACITY[slot] - countTakenSeats(bookings, slot);
}

import { randomUUID } from 'node:crypto';
import { getFreeSeats } from '../shared/availability.ts';
import type { Booking } from '../shared/booking.ts';
import { isBookingSlot } from '../shared/booking.ts';
import { MAX_SEATS_PER_BOOKING } from '../shared/slots.ts';
import { store } from './store.ts';
import { HttpError } from './http.ts';

// Чтение уже работает. Параметр url понадобится только для бонуса Д1.
export async function listBookings(url: URL): Promise<Booking[]> {
  const slots = url.searchParams.getAll('slot');
  if (slots.length === 0) return store.list();

  const [slot] = slots;
  if (slots.length !== 1 || !isBookingSlot(slot)) {
    throw new HttpError(400, 'INVALID_FILTER', 'Укажите один допустимый сеанс.');
  }
  const bookings = await store.list();
  return bookings.filter((booking) => booking.slot === slot);
}

// HW-Б2: создание заявки. Тело запроса — недоверенный unknown.
// Проверьте поля и свободные места сеанса; запись выполняет store.edit.
export async function createBooking(body: unknown): Promise<Booking> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'INVALID_INPUT', 'Ожидался объект с данными заявки.');
  }
  const { name, seats, slot } = body as Record<string, unknown>;
  if (typeof name !== 'string' || name.trim().length === 0
    || typeof seats !== 'number' || !Number.isInteger(seats)
    || seats < 1 || seats > MAX_SEATS_PER_BOOKING || !isBookingSlot(slot)) {
    throw new HttpError(400, 'INVALID_INPUT', 'Проверьте имя, число участников и сеанс.');
  }

  return store.edit((draft) => {
    if (seats > getFreeSeats(draft, slot)) {
      throw new HttpError(409, 'NOT_ENOUGH_SEATS', 'На выбранный сеанс не хватает свободных мест.');
    }
    const booking: Booking = { id: randomUUID(), name: name.trim(), seats, status: 'new', source: 'web', slot };
    draft.push(booking);
    return booking;
  });
}

// HW-Б3: отмена заявки и повтор отмены.
export async function cancelBooking(id: string, body: unknown): Promise<Booking> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)
    || !('status' in body) || body.status !== 'cancelled') {
    throw new HttpError(400, 'INVALID_CANCEL', 'Для отмены укажите статус cancelled.');
  }

  return store.edit((draft) => {
    const booking = draft.find((row) => row.id === id);
    if (!booking) throw new HttpError(404, 'NOT_FOUND', 'Заявка не найдена.');
    booking.status = 'cancelled';
    return booking;
  });
}

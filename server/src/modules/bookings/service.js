import { AppError } from '../../shared/errors.js';
import { fail, asInt, asText } from '../../shared/validate.js';
import * as repo from './repo.js';
import * as roomsRepo from '../rooms/repo.js';

function isValidDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function inWindow(s) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = s.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const max = new Date(today);
  max.setDate(today.getDate() + 14);
  return target >= today && target <= max;
}

export async function getSlots(roomId, date, user) {
  if (!date || !isValidDate(date) || !inWindow(date)) {
    throw new AppError(400, 'VALIDATION', 'Некорректная дата или вне окна');
  }
  const room = await roomsRepo.findById(roomId);
  if (!room || !room.isActive) throw new AppError(404, 'NOT_FOUND', 'Комната не найдена');

  const active = await repo.findActiveByRoomDate(roomId, date);
  const booked = new Set(active.map(b => b.slot));
  const result = [];
  for (let h = 8; h <= 19; h++) {
    const busy = booked.has(h);
    const b = active.find(x => x.slot === h);
    result.push({
      slot: h,
      label: `${String(h).padStart(2, '0')}:00-${String(h + 1).padStart(2, '0')}:00`,
      status: busy ? 'busy' : 'free',
      isMine: busy && b.userId === user.id
    });
  }
  return result;
}

export async function create(user, body) {
  const roomId = asInt(body.roomId, 'roomId', { min: 1 });
  const date = asText(body.date, 'date', { min: 10, max: 10 });
  if (!isValidDate(date) || !inWindow(date)) throw new AppError(400, 'VALIDATION', 'Некорректная дата');
  const slot = asInt(body.slot, 'slot', { min: 8, max: 19 });
  const purpose = body.purpose === undefined ? '' : asText(body.purpose, 'purpose', { min: 0, max: 200 });

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (date === todayStr && slot <= today.getHours()) throw new AppError(400, 'VALIDATION', 'Слот уже прошёл');

  const room = await roomsRepo.findById(roomId);
  if (!room || !room.isActive) throw new AppError(404, 'NOT_FOUND', 'Комната не найдена');

  if (await repo.existsActive(roomId, date, slot)) throw new AppError(409, 'SLOT_TAKEN', 'Слот уже занят');

  try {
    return await repo.insert({ userId: user.id, roomId, date, slot, purpose });
  } catch (err) {
    if (err.code === '23505') throw new AppError(409, 'SLOT_TAKEN', 'Слот уже занят');
    throw err;
  }
}

export async function listMy(user, status) {
  if (status && status !== 'active' && status !== 'cancelled') throw new AppError(400, 'VALIDATION', 'Некорректный статус');
  return repo.findByUser(user.id, status);
}

export async function cancel(user, id) {
  const bookingId = asInt(id, 'id', { min: 1 });
  const booking = await repo.findById(bookingId);
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Бронь не найдена');
  if (booking.status === 'cancelled') throw new AppError(400, 'VALIDATION', 'Бронь уже отменена');
  if (booking.userId !== user.id && user.role !== 'admin') throw new AppError(403, 'FORBIDDEN', 'Недостаточно прав');
  return repo.setStatus(bookingId, 'cancelled');
}

export async function listAll(filters) {
  const date = filters.date ? asText(filters.date, 'date', { min: 10, max: 10 }) : undefined;
  const roomId = filters.roomId !== undefined ? asInt(filters.roomId, 'roomId', { min: 1 }) : undefined;
  return repo.findAllWithNames({ date, roomId });
}

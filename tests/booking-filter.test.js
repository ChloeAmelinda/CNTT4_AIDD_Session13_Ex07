import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filterBookingsByStatus} from '../src/bookingFilter.js';

describe('MyBookings status filter', () => {
  const sampleBookings = [
    {id: 1, title: 'Họp nhóm tuần', status: 'booked'},
    {id: 2, title: 'Demo cho khách', status: 'booked'},
    {id: 3, title: 'Lịch đã hủy trước đó', status: 'cancelled'},
  ];

  it('filters bookings by all, booked, and cancelled', () => {
    assert.deepEqual(
      filterBookingsByStatus(sampleBookings, 'all').map((b) => b.id),
      [1, 2, 3],
    );
    assert.deepEqual(
      filterBookingsByStatus(sampleBookings, 'booked').map((b) => b.id),
      [1, 2],
    );
    assert.deepEqual(
      filterBookingsByStatus(sampleBookings, 'cancelled').map((b) => b.id),
      [3],
    );
  });

  it('reflects status updates immediately after cancelling a booking', () => {
    const initial = [
      {id: 1, title: 'Họp nhóm tuần', status: 'booked'},
      {id: 2, title: 'Demo cho khách', status: 'booked'},
    ];

    assert.deepEqual(filterBookingsByStatus(initial, 'booked').map((b) => b.id), [1, 2]);
    assert.deepEqual(filterBookingsByStatus(initial, 'cancelled'), []);

    // Simulate handleConfirmCancel state update in MyBookingsView
    const afterCancel = initial.map((item) => (item.id === 1 ? {...item, status: 'cancelled'} : item));

    assert.deepEqual(filterBookingsByStatus(afterCancel, 'booked').map((b) => b.id), [2]);
    assert.deepEqual(filterBookingsByStatus(afterCancel, 'cancelled').map((b) => b.id), [1]);
    assert.equal(filterBookingsByStatus(afterCancel, 'all').find((b) => b.id === 1).status, 'cancelled');
  });

  it('does not retain stale useMemo filter or hard-delete action in MyBookingsView', () => {
    const source = readFileSync(new URL('../src/MyBookingsView.jsx', import.meta.url), 'utf8');
    assert.doesNotMatch(source, /method:\s*['"]DELETE['"]/);
    assert.doesNotMatch(source, /handleDelete/);
    assert.doesNotMatch(source, /\[statusFilter,\s*loading\]/);
    assert.match(source, /visibleBookings\.length === 0/);
  });
});


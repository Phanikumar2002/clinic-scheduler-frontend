import { Component, h, State } from '@stencil/core';
import {
  listDoctors as fetchDoctors,
  listResources as fetchResources,
  listHolidays as fetchHolidays,
  createUserAppointment as createAppointment,
  listMyAppointments as fetchMyAppointments,
} from '../../services/api';
import type { Doctor, Resource, Holiday, Appointment } from '../../models/api-types';
import { formatDateDisplay, formatTimeDisplay } from '../../utils/format';

@Component({
  tag: 'booking-page',
  styleUrl: 'booking-page.css',
  shadow: true,
})
export class BookingPage {
  // data from backend
  @State() doctors: Doctor[] = [];
  @State() resources: Resource[] = [];
  @State() holidays: Holiday[] = [];
  @State() myAppointments: Appointment[] = [];

  // form state
  @State() doctorId: number | null = null;
  @State() resourceId: number | null = null; // optional
  @State() date = '';
  @State() startTime = '';
  @State() endTime = '';
  @State() reason = '';

  // ui state
  @State() loading = false;
  @State() error = '';
  @State() success = '';

  async componentWillLoad() {
    await this.loadData();
  }

  private async loadData() {
    this.loading = true;
    this.error = '';
    this.success = '';

    try {
      const [docs, res, hols, mine] = await Promise.all([
        fetchDoctors(),
        fetchResources(),
        fetchHolidays(),
        fetchMyAppointments(),
      ]);
      this.doctors = docs;
      this.resources = res;
      this.holidays = hols;
      this.myAppointments = mine;
    } catch (err: any) {
      console.error(err);
      this.error = err.message || 'Failed to load booking data';
    } finally {
      this.loading = false;
    }
  }

  private isHoliday(date: string): boolean {
    // backend returns date as yyyy-MM-dd, and <input type="date"> uses the same format
    return this.holidays.some((holiday: Holiday) => holiday.date === date);
  }

  private async submit(e: Event) {
    e.preventDefault();
    this.error = '';
    this.success = '';

    // basic client-side validations
    if (!this.doctorId) {
      this.error = 'Please select a doctor.';
      return;
    }
    if (!this.date || !this.startTime || !this.endTime) {
      this.error = 'Date and time are required.';
      return;
    }
    if (this.isHoliday(this.date)) {
      this.error = 'Selected date is a holiday. Please choose another day.';
      return;
    }
    if (this.startTime >= this.endTime) {
      this.error = 'End time must be after start time.';
      return;
    }

    this.loading = true;
    try {
      const payload = {
        doctorId: this.doctorId!,
        resourceId: this.resourceId || null,
        date: this.date,
        startTime: this.startTime,
        endTime: this.endTime,
        reason: this.reason || undefined,
      };

      const appt = await createAppointment(payload);
      this.success = 'Appointment created successfully.';
      this.myAppointments = [...this.myAppointments, appt];

      // reset just times/reason; keep doctor/date to make multiple bookings easier
      this.startTime = '';
      this.endTime = '';
      this.reason = '';
      this.resourceId = null;
    } catch (err: any) {
      console.error(err);
      this.error = err.message || 'Failed to create appointment.';
    } finally {
      this.loading = false;
    }
  }

  render() {
    return (
      <div class="page">
        <h1>Book an Appointment</h1>

        {this.loading && <p class="info">Loading...</p>}
        {this.error && <p class="error">{this.error}</p>}
        {this.success && <p class="success">{this.success}</p>}

        <div class="grid">
          {/* Booking form */}
          <div class="card">
            <h2>New Appointment</h2>
            <form onSubmit={e => this.submit(e)}>
              {/* Doctor */}
              <label>
                Doctor
                <select
                  onInput={(e: any) => {
                    const v = (e.target as HTMLSelectElement).value;
                    this.doctorId = v ? Number(v) : null;
                  }}
                >
                  <option value="">-- Select doctor --</option>
                  {this.doctors.map(doctor => (
                    <option
                      value={doctor.id}
                      selected={this.doctorId === doctor.id}
                    >
                      {doctor.name} – {doctor.specialization}
                    </option>
                  ))}
                </select>
              </label>

              {/* Optional resource */}
              <label>
                Resource (optional)
                <select
                  onInput={(e: any) => {
                    const v = (e.target as HTMLSelectElement).value;
                    this.resourceId = v ? Number(v) : null;
                  }}
                >
                  <option value="">-- None --</option>
                  {this.resources.map(resource => (
                    <option
                      value={resource.id}
                      selected={this.resourceId === resource.id}
                    >
                      {resource.name} ({resource.type})
                    </option>
                  ))}
                </select>
              </label>

              {/* Date */}
              <label>
                Date
                <input
                  type="date"
                  value={this.date}
                  onInput={e =>
                    (this.date = (e.target as HTMLInputElement).value)
                  }
                />
              </label>
              {this.date && this.isHoliday(this.date) && (
                <p class="warning">
                  This date is a holiday. Booking will be rejected by the
                  system.
                </p>
              )}

              {/* Times */}
              <div class="time-row">
                <label>
                  Start time
                  <input
                    type="time"
                    value={this.startTime}
                    onInput={e =>
                      (this.startTime = (e.target as HTMLInputElement).value)
                    }
                  />
                </label>
                <label>
                  End time
                  <input
                    type="time"
                    value={this.endTime}
                    onInput={e =>
                      (this.endTime = (e.target as HTMLInputElement).value)
                    }
                  />
                </label>
              </div>

              {/* Reason */}
              <label>
                Reason (optional)
                <textarea
                  value={this.reason}
                  onInput={e =>
                    (this.reason = (e.target as HTMLTextAreaElement).value)
                  }
                ></textarea>
              </label>

              <button type="submit">Book Appointment</button>
            </form>
          </div>

          {/* Holiday info */}
          <div class="card side">
            <h2>Upcoming Holidays</h2>
            {this.holidays.length === 0 ? (
              <p>No holidays configured.</p>
            ) : (
              <ul>
                {this.holidays.map((holiday: Holiday) => (
                  <li>
                        <strong>{formatDateDisplay(holiday.date as any)}</strong> – {holiday.description}                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* My appointments */}
        <div class="card appointments">
          <h2>My Appointments</h2>
          {this.myAppointments.length === 0 ? (
            <p>No appointments yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Doctor</th>
                  <th>Resource</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {this.myAppointments.map(appt => (
                  <tr>
                    <td>{formatDateDisplay(appt.date as any)}</td>
                    <td>
                     {formatTimeDisplay(appt.startTime as any)} –{' '}
        {formatTimeDisplay(appt.endTime as any)}
                    </td>
                    <td>{appt.doctorId}</td>
                    <td>{appt.resourceId || '-'}</td>
                    <td>{appt.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }
}

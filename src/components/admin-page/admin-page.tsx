import { Component, h, State } from '@stencil/core';
import {
  adminListDoctors,
  adminCreateDoctor,
  adminListResources,
  adminCreateResource,
  adminListHolidays,
  adminCreateHoliday,
  adminDeleteHoliday,
  adminListAppointments,
  adminUpdateAppointmentStatus,
} from '../../services/api';
import type { Doctor, Resource, Holiday, Appointment } from '../../models/api-types';
import { formatDateDisplay, formatTimeDisplay } from '../../utils/format';


@Component({
  tag: 'admin-page',
  styleUrl: 'admin-page.css',
  shadow: true,
})
export class AdminPage {
  // data
  @State() doctors: Doctor[] = [];
  @State() resources: Resource[] = [];
  @State() holidays: Holiday[] = [];
  @State() appointments: Appointment[] = [];

  // forms
  @State() doctorName = '';
  @State() doctorSpec = '';
  @State() doctorStart = '09:00';
  @State() doctorEnd = '17:00';

  @State() resourceName = '';
  @State() resourceType: 'ROOM' | 'EQUIPMENT' = 'ROOM';

  @State() holidayDate = '';
  @State() holidayDesc = '';

  // ui
  @State() loading = false;
  @State() error = '';
  @State() info = '';

  async componentWillLoad() {
    await this.refreshAll();
  }

  private async refreshAll() {
    this.error = '';
    this.info = '';
    this.loading = true;
    try {
      const [docs, res, hol, apps] = await Promise.all([
        adminListDoctors(),
        adminListResources(),
        adminListHolidays(),
        adminListAppointments(),
      ]);
      this.doctors = docs;
      this.resources = res;
      this.holidays = hol;
      this.appointments = apps;
    } catch (err: any) {
      console.error(err);
      this.error = err.message || 'Failed to load admin data';
    } finally {
      this.loading = false;
    }
  }

  private async submitDoctor(e: Event) {
    e.preventDefault();
    this.error = '';
    this.info = '';
    this.loading = true;
    try {
      await adminCreateDoctor({
        name: this.doctorName,
        specialization: this.doctorSpec,
        workStartTime: this.doctorStart,
        workEndTime: this.doctorEnd,
      });
      this.info = 'Doctor created';
      this.doctorName = '';
      this.doctorSpec = '';
      await this.refreshAll();
    } catch (err: any) {
      console.error(err);
      this.error = err.message || 'Failed to create doctor';
    } finally {
      this.loading = false;
    }
  }

  private async submitResource(e: Event) {
    e.preventDefault();
    this.error = '';
    this.info = '';
    this.loading = true;
    try {
      await adminCreateResource({
        name: this.resourceName,
        type: this.resourceType,
      });
      this.info = 'Resource created';
      this.resourceName = '';
      this.resourceType = 'ROOM';
      await this.refreshAll();
    } catch (err: any) {
      console.error(err);
      this.error = err.message || 'Failed to create resource';
    } finally {
      this.loading = false;
    }
  }

  private async submitHoliday(e: Event) {
    e.preventDefault();
    this.error = '';
    this.info = '';
    this.loading = true;
    try {
      await adminCreateHoliday({
        date: this.holidayDate,
        description: this.holidayDesc,
      });
      this.info = 'Holiday created';
      this.holidayDate = '';
      this.holidayDesc = '';
      await this.refreshAll();
    } catch (err: any) {
      console.error(err);
      this.error = err.message || 'Failed to create holiday';
    } finally {
      this.loading = false;
    }
  }

  private async deleteHoliday(id: number) {
    this.error = '';
    this.info = '';
    this.loading = true;
    try {
      await adminDeleteHoliday(id);
      this.info = 'Holiday deleted';
      await this.refreshAll();
    } catch (err: any) {
      console.error(err);
      this.error = err.message || 'Failed to delete holiday';
    } finally {
      this.loading = false;
    }
  }

  private async changeStatus(id: number, status: string) {
    if (!status) return;
    try {
      await adminUpdateAppointmentStatus(id, status);
      await this.refreshAll();
    } catch (e: any) {
      console.error(e);
      alert(e.message || 'Failed to update status');
    }
  }

  render() {
    return (
      <div class="page">
        <h1>Admin Dashboard</h1>

        {this.loading && <p class="info">Loading...</p>}
        {this.error && <p class="error">{this.error}</p>}
        {this.info && <p class="success">{this.info}</p>}

        <div class="grid">
          {/* DOCTOR FORM */}
          <div class="card">
            <h2>Add Doctor</h2>
            <form onSubmit={e => this.submitDoctor(e)}>
              <label>
                Name
                <input
                  type="text"
                  value={this.doctorName}
                  onInput={e =>
                    (this.doctorName = (e.target as HTMLInputElement).value)
                  }
                />
              </label>

              <label>
                Specialization
                <input
                  type="text"
                  value={this.doctorSpec}
                  onInput={e =>
                    (this.doctorSpec = (e.target as HTMLInputElement).value)
                  }
                />
              </label>

              <label>
                Start Time
                <input
                  type="time"
                  value={this.doctorStart}
                  onInput={e =>
                    (this.doctorStart = (e.target as HTMLInputElement).value)
                  }
                />
              </label>

              <label>
                End Time
                <input
                  type="time"
                  value={this.doctorEnd}
                  onInput={e =>
                    (this.doctorEnd = (e.target as HTMLInputElement).value)
                  }
                />
              </label>

              <button type="submit">Create Doctor</button>
            </form>
          </div>

          {/* RESOURCE FORM */}
          <div class="card">
            <h2>Add Resource</h2>
            <form onSubmit={e => this.submitResource(e)}>
              <label>
                Name
                <input
                  type="text"
                  value={this.resourceName}
                  onInput={e =>
                    (this.resourceName = (e.target as HTMLInputElement).value)
                  }
                />
              </label>

              <label>
                Type
                <select
                  onInput={(e: any) => {
                    const value = (e.target as HTMLSelectElement)
                      .value as 'ROOM' | 'EQUIPMENT';
                    this.resourceType = value;
                  }}
                >
                  <option
                    value="ROOM"
                    selected={this.resourceType === 'ROOM'}
                  >
                    ROOM
                  </option>
                  <option
                    value="EQUIPMENT"
                    selected={this.resourceType === 'EQUIPMENT'}
                  >
                    EQUIPMENT
                  </option>
                </select>
              </label>

              <button type="submit">Create Resource</button>
            </form>
          </div>
        </div>

        {/* LISTS */}
        <div class="lists">
          <div class="card">
            <h2>Doctors</h2>
            {this.doctors.length === 0 ? (
              <p>No doctors yet.</p>
            ) : (
              <ul>
                {this.doctors.map(doctor => (
                  <li>
                   {doctor.id} - <strong>{doctor.name}</strong> – {doctor.specialization} (
                    {formatTimeDisplay(doctor.workStartTime)} - {formatTimeDisplay(doctor.workEndTime)})
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div class="card">
            <h2>Resources</h2>
            {this.resources.length === 0 ? (
              <p>No resources yet.</p>
            ) : (
              <ul>
                {this.resources.map(resource => (
                  <li>
                    <strong>{resource.name}</strong> – {resource.type}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div class="card">
            <h2>Holidays</h2>
            <form class="holiday-form" onSubmit={e => this.submitHoliday(e)}>
              <label>
                Date
                <input
                  type="date"
                  value={this.holidayDate}
                  onInput={e =>
                    (this.holidayDate = (e.target as HTMLInputElement).value)
                  }
                />
              </label>
              <label>
                Description
                <input
                  type="text"
                  value={this.holidayDesc}
                  onInput={e =>
                    (this.holidayDesc = (e.target as HTMLInputElement).value)
                  }
                />
              </label>
              <button type="submit">Add Holiday</button>
            </form>

            {this.holidays.length === 0 ? (
              <p>No holidays.</p>
            ) : (
              <ul>
                {this.holidays.map((holiday: Holiday) => (
                  <li>
                    {formatDateDisplay(holiday.date as any)} – {holiday.description}{' '}
                    <button
                      type="button"
                      onClick={() => this.deleteHoliday(holiday.id)}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* APPOINTMENTS TABLE */}
        <div class="card">
          <h2>All Appointments</h2>

          {this.appointments.length === 0 ? (
            <p>No appointments yet.</p>
          ) : (
            <table class="appointments-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User ID</th>
                  <th>Doctor ID</th>
                  <th>Resource ID</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Change Status</th>
                </tr>
              </thead>
              <tbody>
                {this.appointments.map(appt => (
                  <tr>
                    <td>{appt.id}</td>
                    <td>{appt.userId}</td>
                    <td>{appt.doctorId}</td>
                    <td>{appt.resourceId ?? '-'}</td>
                    <td>{formatDateDisplay(appt.date as any)}</td>
                    <td>
                       {formatTimeDisplay(appt.startTime as any)} –{' '}
        {formatTimeDisplay(appt.endTime as any)}
                    </td>
                    <td>{appt.status}</td>
                    <td>{appt.reason || '-'}</td>
                    <td>
                      <select
                        onInput={ev =>
                          this.changeStatus(
                            appt.id,
                            (ev.target as HTMLSelectElement).value,
                          )
                        }
                      >
                        <option value="">-- select --</option>
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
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

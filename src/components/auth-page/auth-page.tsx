import { Component, h, State, Event, EventEmitter } from '@stencil/core';
import { loginUser, signupUser, fetchCurrentUser } from '../../services/api';
import type { AuthResponse } from '../../models/api-types';

type Mode = 'login' | 'signup';

@Component({
  tag: 'auth-page',
  styleUrl: 'auth-page.css',
  shadow: true,
})
export class AuthPage {
  // which view is visible
  @State() mode: Mode = 'login';

  // Login form
  @State() loginPhone: string = '';
  @State() loginPassword: string = '';

  // Signup form
  @State() signupName: string = '';
  @State() signupPhone: string = '';
  @State() signupPassword: string = '';

  // UI state
  @State() loading: boolean = false;
  @State() error: string = '';
  @State() info: string = '';

  @Event({ bubbles: true, composed: true })
  loginSuccess: EventEmitter<{ role: 'ADMIN' | 'USER'; user: AuthResponse }>;

  // If there is already a session, immediately log the user in
  async componentWillLoad() {
    try {
      const me = await fetchCurrentUser();
      this.loginSuccess.emit({ role: me.role, user: me });
    } catch {
      // no active session -> stay on auth page
    }
  }

  // --- helpers to switch views ---

  private switchToLogin() {
    this.mode = 'login';
    this.error = '';
    this.info = '';
  }

  private switchToSignup() {
    this.mode = 'signup';
    this.error = '';
    this.info = '';
  }

  // --- actions ---

  async handleLogin(e: Event) {
    e.preventDefault();
    this.error = '';
    this.info = '';
    this.loading = true;

    try {
      const resp = await loginUser({
        phone: this.loginPhone,
        password: this.loginPassword,
      });

      this.loginSuccess.emit({ role: resp.role, user: resp });
    } catch (err: any) {
      this.error = err.message || 'Login failed';
    } finally {
      this.loading = false;
    }
  }

  async handleSignup(e: Event) {
    e.preventDefault();
    this.error = '';
    this.info = '';
    this.loading = true;

    try {
      const resp = await signupUser({
        name: this.signupName,
        phone: this.signupPhone,
        password: this.signupPassword,
      });

      this.loginSuccess.emit({ role: resp.role, user: resp });
    } catch (err: any) {
      this.error = err.message || 'Signup failed';
    } finally {
      this.loading = false;
    }
  }

  // --- render helpers ---

  private renderLoginForm() {
    return (
      <form onSubmit={e => this.handleLogin(e)}>
        <h2>Login</h2>

        <label>
          Phone
          <input
            type="text"
            value={this.loginPhone}
            onInput={e =>
              (this.loginPhone = (e.target as HTMLInputElement).value)
            }
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={this.loginPassword}
            onInput={e =>
              (this.loginPassword = (e.target as HTMLInputElement).value)
            }
          />
        </label>

        <button type="submit" disabled={this.loading}>
          {this.loading ? 'Logging in…' : 'Login'}
        </button>

        <p class="switch-text">
          New user?{' '}
          <button
            type="button"
            class="link-button"
            onClick={() => this.switchToSignup()}
          >
            Sign up
          </button>
        </p>
      </form>
    );
  }

  private renderSignupForm() {
    return (
      <form onSubmit={e => this.handleSignup(e)}>
        <h2>Signup</h2>

        <label>
          Name
          <input
            type="text"
            value={this.signupName}
            onInput={e =>
              (this.signupName = (e.target as HTMLInputElement).value)
            }
          />
        </label>

        <label>
          Phone
          <input
            type="text"
            value={this.signupPhone}
            onInput={e =>
              (this.signupPhone = (e.target as HTMLInputElement).value)
            }
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={this.signupPassword}
            onInput={e =>
              (this.signupPassword = (e.target as HTMLInputElement).value)
            }
          />
        </label>

        <button type="submit" disabled={this.loading}>
          {this.loading ? 'Signing up…' : 'Signup'}
        </button>

        <p class="switch-text">
          Already have an account?{' '}
          <button
            type="button"
            class="link-button"
            onClick={() => this.switchToLogin()}
          >
            Login
          </button>
        </p>
      </form>
    );
  }

  render() {
    return (
      <div class="page">
        <h1>Clinic Scheduler</h1>

        {this.error && <p class="alert error">{this.error}</p>}
        {this.info && <p class="alert info">{this.info}</p>}

        <div class="card">
          {this.mode === 'login'
            ? this.renderLoginForm()
            : this.renderSignupForm()}
        </div>
      </div>
    );
  }
}

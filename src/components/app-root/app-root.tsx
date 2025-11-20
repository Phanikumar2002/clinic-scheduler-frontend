import { Component, h, State , Listen} from '@stencil/core';
import type { Role } from '../../models/api-types';   // Role = 'ADMIN' | 'USER'
import { logoutUser } from '../../services/api';

type View = 'AUTH' | 'ADMIN' | 'USER';

@Component({
  tag: 'app-root',
  styleUrl: 'app-root.css',
  shadow: true,
})
export class AppRoot {
  @State() view: View = 'AUTH';
  @State() role: Role | null = null;

  // Optional: if you want auto-login from existing session later,
  // you can use fetchCurrentUser() here.
  // For now, we will only switch after explicit login/signup.

 @Listen('loginSuccess')
handleLoginSuccess(ev: CustomEvent<{ role: Role }>) {
  const role = ev.detail.role;
  this.role = role;
  this.view = role === 'ADMIN' ? 'ADMIN' : 'USER';
}

 private handleLogout = async () => {
  try {
    await logoutUser();
  } catch (e) {
    console.error('Logout failed', e);
  }
  this.role = null;
  this.view = 'AUTH';
};



  render() {
    if (this.view === 'AUTH') {
  // Only login/signup screen
  return <auth-page></auth-page>;
}

    if (this.view === 'ADMIN') {
      // Only admin dashboard
      return (
        <div>
          <header class="topbar">
            <button onClick={this.handleLogout}>Logout</button>
          </header>
          <admin-page></admin-page>
        </div>
      );
    }

    // USER view – booking page
    return (
      <div>
        <header class="topbar">
          <button onClick={this.handleLogout}>Logout</button>
        </header>
        <booking-page></booking-page>
      </div>
    );
  }
}

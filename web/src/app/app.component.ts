import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="flex items-center justify-between px-8 h-13" style="background:#004ea3; height:52px;">
      <div class="flex flex-col">
        <span class="text-white font-medium text-base">Smart Maintenance</span>
        <span class="text-xs" style="color:#93c5fd;">Orion AI · Rent Manager</span>
      </div>
      <div class="flex gap-6">
        <a routerLink="/dashboard" routerLinkActive="text-white border-b border-white"
           class="text-sm pb-1" style="color:rgba(255,255,255,0.75);">Dashboard</a>
        <a routerLink="/predictions" routerLinkActive="text-white border-b border-white"
           class="text-sm pb-1" style="color:rgba(255,255,255,0.75);">Predictions</a>
        <a routerLink="/tenant" routerLinkActive="text-white border-b border-white"
           class="text-sm pb-1" style="color:rgba(255,255,255,0.75);">Submit (Tenant)</a>
      </div>
    </nav>
    <main class="min-h-screen" style="background:#e8edf2;">
      <router-outlet />
    </main>
  `
})
export class AppComponent {}

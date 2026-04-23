import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [],
  template: `
    <div>

      <!-- Hero -->
      <div class="text-center py-16 px-8"
        style="background:white; border-bottom:1px solid #e2e8f0;">

        <!-- Badge -->
        <div class="inline-flex items-center gap-2 px-4 py-1 rounded-full mb-6"
          style="background:#eff6ff; border:1px solid #004ea3;">
          <div class="w-2 h-2 rounded-full" style="background:#004ea3;"></div>
          <span class="text-xs font-medium" style="color:#004ea3;">
            Orion AI · Rent Manager
          </span>
        </div>

        <!-- Headline -->
        <h1 class="text-4xl font-medium mb-3" style="color:#1e293b;">
          Smart Maintenance
        </h1>
        <p class="text-lg font-medium mb-3" style="color:#004ea3;">
          The missing first step in Rent Manager maintenance
        </p>
        <p class="text-sm mb-2 mx-auto max-w-lg"
          style="color:#64748b; line-height:1.7;">
          Orion AI reads what tenants actually say and generates
          a structured draft work order. You review. You approve.
          Rent Manager executes.
        </p>
        <p class="text-sm mb-10" style="color:#94a3b8;">
          Same pattern as Smart Bills. New domain.
        </p>

        <!-- CTA -->
        <div class="flex items-center justify-center gap-4">
          <button
            (click)="goToDemo()"
            class="px-8 py-3 rounded text-white text-sm font-medium"
            style="background:#004ea3;">
            ▶ Start Demo
          </button>
          <button
            (click)="goToDashboard()"
            class="px-6 py-3 rounded text-sm"
            style="background:white; border:1px solid #cbd5e1; color:#475569;">
            View Register →
          </button>
        </div>
      </div>

      <!-- Four Pillars -->
      <div class="py-14 px-8" style="background:#e8edf2;">
        <p class="text-center text-xs font-medium mb-2 uppercase tracking-widest"
          style="color:#94a3b8;">Four AI Pillars</p>
        <h2 class="text-center text-xl font-medium mb-10" style="color:#1e293b;">
          Applied to the one workflow Rent Manager has never automated
        </h2>

        <div class="grid grid-cols-4 gap-4 max-w-5xl mx-auto">

          <div class="rounded p-5"
            style="background:white; border:0.5px solid #e2e8f0;
                   border-top:3px solid #d95a1e;">
            <p class="text-xs font-medium mb-2 uppercase tracking-wider"
              style="color:#d95a1e;">Prediction</p>
            <p class="text-sm font-medium mb-2" style="color:#1e293b;">
              Predict before it breaks
            </p>
            <p class="text-xs" style="color:#64748b; line-height:1.6;">
              C# scores every asset using
              warranty and service history.
              No AI. No sensors. Just your
              existing RM data.
            </p>
          </div>

          <div class="rounded p-5"
            style="background:white; border:0.5px solid #e2e8f0;
                   border-top:3px solid #0090c8;">
            <p class="text-xs font-medium mb-2 uppercase tracking-wider"
              style="color:#0090c8;">Generation</p>
            <p class="text-sm font-medium mb-2" style="color:#1e293b;">
              Understand what tenants say
            </p>
            <p class="text-xs" style="color:#64748b; line-height:1.6;">
              Claude reads messy tenant text
              and photos. Returns category,
              urgency and confidence score.
              Draft work order created.
            </p>
          </div>

          <div class="rounded p-5"
            style="background:white; border:0.5px solid #e2e8f0;
                   border-top:3px solid #004ea3;">
            <p class="text-xs font-medium mb-2 uppercase tracking-wider"
              style="color:#004ea3;">Automation</p>
            <p class="text-sm font-medium mb-2" style="color:#1e293b;">
              Pipeline runs on events
            </p>
            <p class="text-xs" style="color:#64748b; line-height:1.6;">
              Event-driven C# pipeline.
              No scheduled jobs. Every
              decision logged. Human
              always in control.
            </p>
          </div>

          <div class="rounded p-5"
            style="background:white; border:0.5px solid #e2e8f0;
                   border-top:3px solid #16a34a;">
            <p class="text-xs font-medium mb-2 uppercase tracking-wider"
              style="color:#16a34a;">Personalization</p>
            <p class="text-sm font-medium mb-2" style="color:#1e293b;">
              Learns from every job
            </p>
            <p class="text-xs" style="color:#64748b; line-height:1.6;">
              Claude reads completion notes
              after every closed work order.
              Vendor scores update silently.
              Next dispatch routes smarter.
            </p>
          </div>

        </div>
      </div>

      <!-- Smart Bills Comparison -->
      <div class="py-14 px-8 text-center" style="background:#004ea3;">
        <h2 class="text-xl font-medium text-white mb-10">
          Same pattern as Smart Bills. New domain.
        </h2>

        <div class="flex items-center justify-center gap-8">

          <div class="rounded p-6 text-left"
            style="background:rgba(255,255,255,0.08);
                   border:1px solid rgba(255,255,255,0.15);
                   min-width:200px;">
            <p class="text-xs font-medium mb-4 uppercase tracking-wider"
              style="color:#93c5fd;">Smart Bills</p>
            <div class="flex flex-col gap-2">
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full"
                  style="background:rgba(255,255,255,0.4);"></div>
                <span class="text-sm" style="color:rgba(255,255,255,0.85);">
                  PDF invoice
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full"
                  style="background:rgba(255,255,255,0.4);"></div>
                <span class="text-sm" style="color:rgba(255,255,255,0.85);">
                  AI extracts data
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full"
                  style="background:rgba(255,255,255,0.4);"></div>
                <span class="text-sm" style="color:rgba(255,255,255,0.85);">
                  Human reviews
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full"
                  style="background:rgba(255,255,255,0.4);"></div>
                <span class="text-sm" style="color:rgba(255,255,255,0.85);">
                  Posts to RM
                </span>
              </div>
            </div>
          </div>

          <div class="text-3xl font-light" style="color:rgba(255,255,255,0.3);">
            =
          </div>

          <div class="rounded p-6 text-left"
            style="background:rgba(0,144,200,0.15);
                   border:1px solid #0090c8;
                   min-width:200px;">
            <p class="text-xs font-medium mb-4 uppercase tracking-wider"
              style="color:#0090c8;">Smart Maintenance</p>
            <div class="flex flex-col gap-2">
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full"
                  style="background:#0090c8;"></div>
                <span class="text-sm" style="color:rgba(255,255,255,0.85);">
                  Tenant submission
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full"
                  style="background:#0090c8;"></div>
                <span class="text-sm" style="color:rgba(255,255,255,0.85);">
                  AI understands it
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full"
                  style="background:#0090c8;"></div>
                <span class="text-sm" style="color:rgba(255,255,255,0.85);">
                  Human approves
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full"
                  style="background:#0090c8;"></div>
                <span class="text-sm" style="color:rgba(255,255,255,0.85);">
                  Posts to RM
                </span>
              </div>
            </div>
          </div>

        </div>

        <p class="mt-8 text-xs" style="color:rgba(255,255,255,0.4);">
          AI extracts · Human reviews · System posts
        </p>
      </div>

      <!-- Cost Strip -->
      <div class="py-6 px-8 flex justify-center gap-16"
        style="background:#1e2d40;">
        <div class="text-center">
          <p class="text-xl font-medium text-white">$0.002</p>
          <p class="text-xs mt-1" style="color:#64748b;">per submission</p>
        </div>
        <div class="text-center">
          <p class="text-xl font-medium text-white">$1</p>
          <p class="text-xs mt-1" style="color:#64748b;">per door per month</p>
        </div>
        <div class="text-center">
          <p class="text-xl font-medium" style="color:#4ade80;">99%</p>
          <p class="text-xs mt-1" style="color:#64748b;">gross margin</p>
        </div>
        <div class="text-center">
          <p class="text-xl font-medium text-white">4</p>
          <p class="text-xs mt-1" style="color:#64748b;">AI pillars</p>
        </div>
        <div class="text-center">
          <p class="text-xl font-medium" style="color:#0090c8;">Live</p>
          <p class="text-xs mt-1" style="color:#64748b;">POC running</p>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-8 py-4 flex justify-between items-center"
        style="background:#1e2d40; border-top:1px solid rgba(255,255,255,0.06);">
        <span class="text-xs" style="color:#475569;">
          Smart Maintenance · Orion AI Extension · Rent Manager · LCS
        </span>
        <span class="text-xs" style="color:#475569;">
          April 2026 · Internal POC
        </span>
      </div>

    </div>
  `
})
export class LandingComponent {
  constructor(private router: Router) {}

  goToDemo() {
    this.router.navigate(['/tenant']);
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }
}

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';

interface Scenario {
  label: string;
  tenantName: string;
  unitLabel: string;
  propertyId: string;
  rawText: string;
}

@Component({
  selector: 'app-tenant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center py-12"
      style="background:#e8edf2;">

      <!-- Phone Frame -->
      <div class="w-96 rounded-2xl overflow-hidden shadow-xl"
        style="border:2px solid #334155;">

        <!-- Phone Header -->
        <div class="px-5 py-4" style="background:#1e2d40;">
          <p class="text-white font-medium text-sm">rmResident</p>
          <p class="text-xs mt-0.5" style="color:#94a3b8;">
            Maintenance Request
          </p>
        </div>

        <!-- Form Body -->
        <div class="p-5" style="background:white;">

          <!-- Scenario Selector -->
          <div class="mb-4">
            <label class="block text-xs font-medium mb-1"
              style="color:#64748b;">Select Demo Scenario</label>
            <select
              class="w-full border rounded px-3 py-2 text-sm"
              style="border-color:#cbd5e1; color:#1e293b;"
              (change)="onScenarioChange($event)">
              <option value="">-- Choose a scenario --</option>
              @for (s of scenarios; track s.label) {
                <option [value]="s.label">{{ s.label }}</option>
              }
            </select>
          </div>

          <!-- Tenant Name -->
          <div class="mb-4">
            <label class="block text-xs font-medium mb-1"
              style="color:#64748b;">Tenant Name</label>
            <input
              type="text"
              [(ngModel)]="form.tenantName"
              class="w-full border rounded px-3 py-2 text-sm"
              style="border-color:#cbd5e1; color:#1e293b;"
              placeholder="Your name" />
          </div>

          <!-- Unit -->
          <div class="mb-4">
            <label class="block text-xs font-medium mb-1"
              style="color:#64748b;">Unit</label>
            <input
              type="text"
              [(ngModel)]="form.unitLabel"
              class="w-full border rounded px-3 py-2 text-sm"
              style="border-color:#cbd5e1; color:#1e293b;"
              placeholder="Unit number" />
          </div>

          <!-- Issue Description -->
          <div class="mb-4">
            <label class="block text-xs font-medium mb-1"
              style="color:#64748b;">Describe the Issue</label>
            <textarea
              [(ngModel)]="form.rawText"
              rows="5"
              class="w-full border rounded px-3 py-2 text-sm resize-none"
              style="border-color:#cbd5e1; color:#1e293b; line-height:1.6;"
              placeholder="Tell us what is wrong...">
            </textarea>
          </div>

          <!-- Submit Button -->
          <button
            (click)="submit()"
            [disabled]="loading()"
            class="w-full py-3 rounded text-white text-sm font-medium"
            [style.background]="loading() ? '#94a3b8' : '#004ea3'"
            [style.cursor]="loading() ? 'not-allowed' : 'pointer'">
            {{ loading() ? 'Submitting...' : 'Submit Request' }}
          </button>

          <!-- Success State -->
          @if (success()) {
            <div class="mt-4 p-3 rounded text-sm"
              style="background:#f0fdf4; border:1px solid #bbf7d0; color:#166534;">
              <p class="font-medium">Request Submitted</p>
              <p class="text-xs mt-1">Ref # {{ refNumber() }}</p>
              <p class="text-xs mt-1" style="color:#16a34a;">
                Orion AI is analyzing your request...
              </p>
              @if (aiResult()) {
                <div class="mt-2 pt-2"
                  style="border-top:1px solid #bbf7d0;">
                  <p class="text-xs font-medium mb-1">
                    ✨ Orion AI detected:
                  </p>
                  <p class="text-xs">
                    Category: {{ aiResult()!.category }}
                  </p>
                  <p class="text-xs">
                    Urgency: {{ aiResult()!.urgency }}
                  </p>
                  <p class="text-xs">
                    Confidence: {{ (aiResult()!.confidence * 100).toFixed(0) }}%
                  </p>
                </div>
              }
            </div>
          }

          <!-- Error State -->
          @if (error()) {
            <div class="mt-4 p-3 rounded text-sm"
              style="background:#fef2f2; border:1px solid #fecaca; color:#991b1b;">
              Something went wrong. Please try again.
            </div>
          }

        </div>

        <!-- Phone Footer -->
        <div class="px-5 py-3 flex items-center justify-between"
          style="background:#f8fafc; border-top:1px solid #e2e8f0;">
          <p class="text-xs" style="color:#94a3b8;">Powered by Orion AI</p>
          <p class="text-xs" style="color:#004ea3;">Rent Manager</p>
        </div>

      </div>
    </div>
  `
})
export class TenantComponent {
  scenarios: Scenario[] = [
    {
      label: 'Heaty thing broken',
      tenantName: 'Sarah Johnson',
      unitLabel: 'Unit 4B · Maple Gardens',
      propertyId: 'PROP-001',
      rawText: 'the heaty thing stopped working and its really cold in here idk what happened'
    },
    {
      label: 'Smell gas in kitchen',
      tenantName: 'Mike Torres',
      unitLabel: 'Unit 12A · Sunset Apartments',
      propertyId: 'PROP-002',
      rawText: 'I smell gas coming from the kitchen stove area it started this morning'
    },
    {
      label: 'Outlet not working',
      tenantName: 'Emily Chen',
      unitLabel: 'Unit 7C · Riverside Complex',
      propertyId: 'PROP-003',
      rawText: 'The outlet in my kitchen stopped working nothing works when I plug it in'
    }
  ];

  form = {
    tenantName: '',
    unitLabel: '',
    propertyId: 'PROP-001',
    rawText: ''
  };

  loading = signal(false);
  success = signal(false);
  error = signal(false);
  refNumber = signal('');
  aiResult = signal<any>(null);

  constructor(private api: ApiService) {}

  onScenarioChange(event: Event) {
    const label = (event.target as HTMLSelectElement).value;
    const scenario = this.scenarios.find(s => s.label === label);
    if (scenario) {
      this.form.tenantName = scenario.tenantName;
      this.form.unitLabel = scenario.unitLabel;
      this.form.propertyId = scenario.propertyId;
      this.form.rawText = scenario.rawText;
    }
    this.success.set(false);
    this.error.set(false);
  }

  submit() {
    if (!this.form.rawText.trim()) return;
    this.loading.set(true);
    this.success.set(false);
    this.error.set(false);
    this.aiResult.set(null);

    this.api.createSubmission(this.form).subscribe({
      next: (result) => {
        this.loading.set(false);
        this.success.set(true);
        this.refNumber.set(result.submissionId);
        this.aiResult.set(result);
        setTimeout(() => {
          this.success.set(false);
          this.form.rawText = '';
          this.form.tenantName = '';
          this.form.unitLabel = '';
        }, 8000);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      }
    });
  }
}

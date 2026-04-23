import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Prediction } from '../../core/api.service';

@Component({
  selector: 'app-predictions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">

      <!-- Header -->
      <div class="mb-6">
        <h1 class="text-xl font-medium" style="color:#004ea3;">
          Predicted Failures
        </h1>
        <p class="text-xs mt-1" style="color:#64748b;">
          Assets flagged from existing Rent Manager data.
          No sensors. No IoT. No AI. Just your data working harder.
        </p>
      </div>

      <!-- Filter Tabs -->
      <div class="flex gap-0 mb-6 border-b" style="border-color:#cbd5e1;">
        <button (click)="activeLevel.set('ALL')"
          class="px-4 py-2 text-sm font-medium border-b-2 -mb-px"
          [style.border-color]="activeLevel() === 'ALL' ? '#004ea3' : 'transparent'"
          [style.color]="activeLevel() === 'ALL' ? '#004ea3' : '#64748b'">
          All ({{ predictions().length }})
        </button>
        <button (click)="activeLevel.set('CRITICAL')"
          class="px-4 py-2 text-sm font-medium border-b-2 -mb-px"
          [style.border-color]="activeLevel() === 'CRITICAL' ? '#dc2626' : 'transparent'"
          [style.color]="activeLevel() === 'CRITICAL' ? '#dc2626' : '#64748b'">
          Critical ({{ countByLevel('CRITICAL') }})
        </button>
        <button (click)="activeLevel.set('HIGH')"
          class="px-4 py-2 text-sm font-medium border-b-2 -mb-px"
          [style.border-color]="activeLevel() === 'HIGH' ? '#ea580c' : 'transparent'"
          [style.color]="activeLevel() === 'HIGH' ? '#ea580c' : '#64748b'">
          High ({{ countByLevel('HIGH') }})
        </button>
        <button (click)="activeLevel.set('MEDIUM')"
          class="px-4 py-2 text-sm font-medium border-b-2 -mb-px"
          [style.border-color]="activeLevel() === 'MEDIUM' ? '#ca8a04' : 'transparent'"
          [style.color]="activeLevel() === 'MEDIUM' ? '#ca8a04' : '#64748b'">
          Medium ({{ countByLevel('MEDIUM') }})
        </button>
        <button (click)="activeLevel.set('LOW')"
          class="px-4 py-2 text-sm font-medium border-b-2 -mb-px"
          [style.border-color]="activeLevel() === 'LOW' ? '#16a34a' : 'transparent'"
          [style.color]="activeLevel() === 'LOW' ? '#16a34a' : '#64748b'">
          Low ({{ countByLevel('LOW') }})
        </button>
      </div>

      <!-- Prediction List -->
      <div class="flex flex-col gap-3">
        @for (p of filtered(); track p.id) {
          <div class="rounded p-4"
            style="background:white; border:0.5px solid #e2e8f0;"
            [style.border-left]="'4px solid ' + levelColor(p.riskLevel)">

            <div class="flex items-start justify-between mb-2">
              <div>
                <p class="font-medium text-sm" style="color:#1e293b;">
                  {{ p.assetMakeModel }}
                </p>
                <p class="text-xs mt-0.5" style="color:#64748b;">
                  {{ p.assetType }} · {{ p.unitLabel }}
                </p>
              </div>
              <span class="text-xs px-2 py-1 rounded font-medium"
                [style.background]="levelBg(p.riskLevel)"
                [style.color]="levelColor(p.riskLevel)">
                {{ p.riskLevel }}
              </span>
            </div>

            <!-- Progress Bar -->
            <div class="mb-2">
              <div class="flex justify-between text-xs mb-1"
                style="color:#64748b;">
                <span>Failure Probability</span>
                <span>{{ p.riskScore }}/100</span>
              </div>
              <div class="w-full rounded-full h-2"
                style="background:#e2e8f0;">
                <div class="h-2 rounded-full"
                  [style.width]="p.riskScore + '%'"
                  [style.background]="levelColor(p.riskLevel)">
                </div>
              </div>
            </div>

            <!-- Reasons -->
            <p class="text-xs" style="color:#94a3b8;">
              {{ p.riskReasons }}
            </p>

          </div>
        }

        @if (filtered().length === 0) {
          <div class="text-center py-12" style="color:#94a3b8;">
            <p class="text-sm">No assets at this risk level</p>
          </div>
        }
      </div>

    </div>
  `
})
export class PredictionsComponent implements OnInit {
  predictions = signal<Prediction[]>([]);
  activeLevel = signal<string>('ALL');

  filtered = computed(() => {
    const level = this.activeLevel();
    const all = this.predictions();
    if (level === 'ALL') return all;
    return all.filter(p => p.riskLevel === level);
  });

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getPredictions().subscribe(data => this.predictions.set(data));
  }

  countByLevel(level: string) {
    return this.predictions().filter(p => p.riskLevel === level).length;
  }

  levelColor(level: string): string {
    switch (level) {
      case 'CRITICAL': return '#dc2626';
      case 'HIGH': return '#ea580c';
      case 'MEDIUM': return '#ca8a04';
      case 'LOW': return '#16a34a';
      default: return '#64748b';
    }
  }

  levelBg(level: string): string {
    switch (level) {
      case 'CRITICAL': return '#fee2e2';
      case 'HIGH': return '#ffedd5';
      case 'MEDIUM': return '#fef9c3';
      case 'LOW': return '#dcfce7';
      default: return '#f1f5f9';
    }
  }
}

import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Submission, Stats } from '../../core/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">

      <!-- Header -->
      <div class="flex items-center justify-between mb-4">
        <div>
          <h1 class="text-xl font-medium" style="color:#004ea3;">Smart Maintenance</h1>
          <p class="text-xs mt-1" style="color:#64748b;">Orion AI · Maintenance Request Register</p>
        </div>
        <div class="flex gap-2">
          <button class="px-4 py-2 text-sm rounded border"
            style="background:white; border-color:#004ea3; color:#004ea3;">
            Manage Account
          </button>
          <button class="px-4 py-2 text-sm rounded text-white"
            style="background:#004ea3;">
            Review All
          </button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-0 mb-4 border-b" style="border-color:#cbd5e1;">
        <button (click)="activeTab.set('all')"
          class="px-4 py-2 text-sm font-medium border-b-2 -mb-px"
          [style.border-color]="activeTab() === 'all' ? '#004ea3' : 'transparent'"
          [style.color]="activeTab() === 'all' ? '#004ea3' : '#64748b'">
          Smart Maintenance
        </button>
        <button (click)="activeTab.set('pending')"
          class="px-4 py-2 text-sm font-medium border-b-2 -mb-px"
          [style.border-color]="activeTab() === 'pending' ? '#004ea3' : 'transparent'"
          [style.color]="activeTab() === 'pending' ? '#004ea3' : '#64748b'">
          Pending ({{ pendingCount() }})
        </button>
        <button (click)="activeTab.set('attention')"
          class="px-4 py-2 text-sm font-medium border-b-2 -mb-px"
          [style.border-color]="activeTab() === 'attention' ? '#d95a1e' : 'transparent'"
          [style.color]="activeTab() === 'attention' ? '#d95a1e' : '#64748b'">
          Needs Attention ({{ attentionCount() }})
        </button>
      </div>

      <!-- Metric Cards -->
      <div class="grid grid-cols-4 gap-4 mb-6">
        <div class="rounded p-4" style="background:white; border:0.5px solid #cbd5e1;">
          <p class="text-xs mb-1" style="color:#64748b;">Pending Review</p>
          <p class="text-2xl font-medium" style="color:#004ea3;">{{ stats()?.pendingCount ?? 0 }}</p>
        </div>
        <div class="rounded p-4" style="background:white; border:0.5px solid #cbd5e1;">
          <p class="text-xs mb-1" style="color:#64748b;">Needs Attention</p>
          <p class="text-2xl font-medium" style="color:#d95a1e;">{{ stats()?.needsAttention ?? 0 }}</p>
        </div>
        <div class="rounded p-4" style="background:white; border:0.5px solid #cbd5e1;">
          <p class="text-xs mb-1" style="color:#64748b;">Predicted Risks</p>
          <p class="text-2xl font-medium" style="color:#004ea3;">{{ stats()?.predictedRisks ?? 0 }}</p>
        </div>
        <div class="rounded p-4" style="background:white; border:0.5px solid #cbd5e1;">
          <p class="text-xs mb-1" style="color:#64748b;">Avg AI Confidence</p>
          <p class="text-2xl font-medium" style="color:#004ea3;">{{ stats()?.avgConfidence ?? 0 }}%</p>
        </div>
      </div>

      <!-- Table -->
      <div class="rounded" style="background:white; border:0.5px solid #cbd5e1;">
        <table class="w-full text-sm">
          <thead>
            <tr style="border-bottom:1px solid #e2e8f0; background:#f8fafc;">
              <th class="text-left px-4 py-3 text-xs font-medium" style="color:#64748b;">Tenant</th>
              <th class="text-left px-4 py-3 text-xs font-medium" style="color:#64748b;">Unit</th>
              <th class="text-left px-4 py-3 text-xs font-medium" style="color:#64748b;">Issue</th>
              <th class="text-left px-4 py-3 text-xs font-medium" style="color:#64748b;">Category</th>
              <th class="text-left px-4 py-3 text-xs font-medium" style="color:#64748b;">Urgency</th>
              <th class="text-left px-4 py-3 text-xs font-medium" style="color:#64748b;">Status</th>
              <th class="text-left px-4 py-3 text-xs font-medium" style="color:#64748b;">Confidence</th>
              <th class="text-left px-4 py-3 text-xs font-medium" style="color:#64748b;">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (sub of filteredSubmissions(); track sub.id; let i = $index) {
              <tr
                class="cursor-pointer"
                [style.background]="selectedId() === sub.id ? '#eff6ff' : i % 2 === 0 ? 'white' : '#f8fafc'"
                style="border-bottom:0.5px solid #e2e8f0;"
                (click)="selectSubmission(sub)">
                <td class="px-4 py-3 font-medium" style="color:#1e293b;">{{ sub.tenantName }}</td>
                <td class="px-4 py-3 text-xs" style="color:#64748b;">{{ sub.unitLabel }}</td>
                <td class="px-4 py-3 text-xs max-w-48 truncate" style="color:#475569;">{{ sub.rawText }}</td>
                <td class="px-4 py-3 text-xs" style="color:#475569;">{{ sub.category ?? '—' }}</td>
                <td class="px-4 py-3">
                  @if (sub.urgency) {
                    <span class="text-xs px-2 py-1 rounded"
                      [style.background]="urgencyBg(sub.urgency)"
                      [style.color]="urgencyColor(sub.urgency)">
                      {{ sub.urgency }}
                    </span>
                  }
                </td>
                <td class="px-4 py-3">
                  <span class="text-xs px-2 py-1 rounded"
                    [style.background]="badgeBg(sub.statusBadge)"
                    [style.color]="badgeColor(sub.statusBadge)">
                    {{ sub.statusBadge }}
                  </span>
                </td>
                <td class="px-4 py-3 text-xs" style="color:#475569;">
                  {{ sub.confidence ? (sub.confidence * 100).toFixed(0) + '%' : '—' }}
                </td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    @if (sub.requiresApproval) {
                      <button
                        (click)="approve($event, sub)"
                        class="text-xs px-3 py-1 rounded text-white"
                        style="background:#004ea3;">
                        Approve
                      </button>
                    }
                    <button
                      (click)="selectSubmission(sub)"
                      class="text-xs px-3 py-1 rounded"
                      style="background:#f1f5f9; color:#475569;">
                      View
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

    </div>

    <!-- Side Panel -->
    @if (selected()) {
      <div class="fixed inset-0 z-40" style="background:rgba(0,0,0,0.2);"
        (click)="selected.set(null)"></div>
      <div class="fixed right-0 top-0 h-full z-50 shadow-xl overflow-y-auto"
        style="width:520px; background:white; border-left:1px solid #e2e8f0;">

        <!-- Panel Header -->
        <div class="flex items-center justify-between px-6 py-4"
          style="border-bottom:1px solid #e2e8f0; background:#f8fafc;">
          <div>
            <p class="font-medium text-sm" style="color:#1e293b;">
              Service Issue Draft
            </p>
            <p class="text-xs mt-0.5" style="color:#64748b;">
              Pre-filled by Orion AI · Pending manager approval
            </p>
          </div>
          <button (click)="selected.set(null)"
            class="text-lg px-2" style="color:#94a3b8;">✕</button>
        </div>

        <!-- STEP 1: Issue Description -->
        <div class="px-6 py-4" style="border-bottom:1px solid #e2e8f0;">
          <p class="text-xs font-medium uppercase tracking-wider mb-3"
            style="color:#94a3b8;">Step 1 · Issue Description</p>

          <div class="mb-3">
            <p class="text-xs mb-1" style="color:#64748b;">Title ✨</p>
            <div class="px-3 py-2 rounded text-sm"
              style="background:#eff6ff; border:0.5px solid #bfdbfe; color:#1e293b;">
              {{ selected()!.category ?? 'Maintenance' }} Issue ·
              {{ selected()!.unitLabel }}
            </div>
          </div>

          <div class="mb-3">
            <p class="text-xs mb-1" style="color:#64748b;">
              Tenant Raw Text (original)
            </p>
            <div class="px-3 py-2 rounded text-sm"
              style="background:#f8fafc; border:0.5px solid #e2e8f0;
                     color:#334155; line-height:1.6; font-style:italic;">
              "{{ selected()!.rawText }}"
            </div>
          </div>

          <div>
            <p class="text-xs mb-1" style="color:#64748b;">
              Description ✨
            </p>
            <div class="px-3 py-2 rounded text-sm"
              style="background:#eff6ff; border:0.5px solid #bfdbfe;
                     color:#1e293b; line-height:1.6;">
              {{ selected()!.aiSummary ?? 'Pending AI analysis' }}
            </div>
          </div>
        </div>

        <!-- STEP 2: Issue Links -->
        <div class="px-6 py-4" style="border-bottom:1px solid #e2e8f0;">
          <p class="text-xs font-medium uppercase tracking-wider mb-3"
            style="color:#94a3b8;">Step 2 · Issue Links</p>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Current Tenant ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.tenantName }}
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">Unit ✨</p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.unitLabel }}
              </div>
            </div>
            <div class="col-span-2">
              <p class="text-xs mb-1" style="color:#64748b;">Property ✨</p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.propertyId }}
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 3: Issue Details -->
        <div class="px-6 py-4" style="border-bottom:1px solid #e2e8f0;">
          <p class="text-xs font-medium uppercase tracking-wider mb-3"
            style="color:#94a3b8;">Step 3 · Issue Details</p>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Category ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.category ?? '—' }}
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Priority ✨
              </p>
              <div class="px-3 py-2 rounded text-sm font-medium"
                [style.background]="urgencyBg(selected()!.urgency ?? '')"
                [style.color]="urgencyColor(selected()!.urgency ?? '')"
                style="border:0.5px solid #e2e8f0;">
                {{ selected()!.urgency ?? '—' }}
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">Status</p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#f8fafc; border:0.5px solid #e2e8f0;
                       color:#475569;">
                New
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Assigned To User
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#f8fafc; border:0.5px solid #e2e8f0;
                       color:#475569;">
                Pending assignment
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Vendor ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.assignedVendorName ?? 'To be assigned' }}
                @if (selected()!.vpiScore) {
                  <span class="ml-1 text-xs" style="color:#64748b;">
                    VPI {{ selected()!.vpiScore }}
                  </span>
                }
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                AI Confidence ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.confidence ?
                   (selected()!.confidence * 100).toFixed(0) + '%' : '—' }}
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Estimated Cost ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.estimatedCost ?
                   '$' + selected()!.estimatedCost!.toFixed(0) : '—' }}
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Prediction Flag ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                [style.background]="selected()!.predictionConfirmed ?
                  '#fef3c7' : '#f8fafc'"
                [style.color]="selected()!.predictionConfirmed ?
                  '#92400e' : '#94a3b8'"
                style="border:0.5px solid #e2e8f0;">
                {{ selected()!.predictionConfirmed ?
                   '⚠ Predicted Risk Confirmed' : 'No prior flag' }}
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 4: Dates -->
        <div class="px-6 py-4" style="border-bottom:1px solid #e2e8f0;">
          <p class="text-xs font-medium uppercase tracking-wider mb-3"
            style="color:#94a3b8;">Step 4 · Dates</p>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Open Date ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.createdAt | date:'MMM d, y h:mm a' }}
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Due Date ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.urgency === 'EMERGENCY' ? 'Today' :
                   selected()!.urgency === 'HIGH' ? 'Within 24 hours' :
                   selected()!.urgency === 'MEDIUM' ? 'Within 3 days' :
                   'Within 7 days' }}
              </div>
            </div>
            <div class="col-span-2">
              <p class="text-xs mb-1" style="color:#64748b;">Submitted</p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#f8fafc; border:0.5px solid #e2e8f0;
                       color:#475569;">
                {{ selected()!.createdAt | date:'MMM d, y h:mm a' }}
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 5: UDF -->
        <div class="px-6 py-4" style="border-bottom:1px solid #e2e8f0;">
          <p class="text-xs font-medium uppercase tracking-wider mb-3"
            style="color:#94a3b8;">Step 5 · User Defined Fields</p>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Submission ID ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                {{ selected()!.submissionId }}
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Source
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                rmResident App
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                AI Model ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                Orion AI · Claude
              </div>
            </div>
            <div>
              <p class="text-xs mb-1" style="color:#64748b;">
                Processing Time ✨
              </p>
              <div class="px-3 py-2 rounded text-sm"
                style="background:#eff6ff; border:0.5px solid #bfdbfe;
                       color:#1e293b;">
                &lt; 3 seconds
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 6: Manager Decision -->
        <div class="px-6 py-4">
          <p class="text-xs font-medium uppercase tracking-wider mb-3"
            style="color:#94a3b8;">Step 6 · Manager Decision</p>

          <div class="p-3 rounded mb-4 text-xs"
            style="background:#eff6ff; border:0.5px solid #bfdbfe;
                   color:#1e4ed8; line-height:1.6;">
            ✨ Fields marked with ✨ were pre-filled by Orion AI.
            Review and approve to create this service issue in
            Rent Manager.
          </div>

          <div class="flex gap-3">
            @if (selected()!.requiresApproval) {
              <button (click)="approveSelected()"
                class="flex-1 py-3 rounded text-white text-sm font-medium"
                style="background:#004ea3;">
                ✓ Approve · Create Service Issue
              </button>
              <button (click)="rejectSelected()"
                class="px-4 py-3 rounded text-sm"
                style="background:#f1f5f9; color:#475569;">
                ✗ Reject
              </button>
            } @else {
              <div class="flex-1 text-sm px-4 py-3 rounded text-center"
                style="background:#f0fdf4; color:#166534;">
                ✓ {{ selected()!.statusBadge }}
                @if (selected()!.approvedAt) {
                  · {{ selected()!.approvedAt | date:'MMM d, h:mm a' }}
                }
              </div>
            }
          </div>
        </div>

      </div>
    }
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  submissions = signal<Submission[]>([]);
  stats = signal<Stats | null>(null);
  selected = signal<Submission | null>(null);
  selectedId = signal<number | null>(null);
  activeTab = signal<string>('all');
  private pollInterval: any;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.load();
    this.pollInterval = setInterval(() => this.load(), 5000);
  }

  ngOnDestroy() {
    clearInterval(this.pollInterval);
  }

  load() {
    this.api.getSubmissions().subscribe(data => this.submissions.set(data));
    this.api.getStats().subscribe(data => this.stats.set(data));
  }

  filteredSubmissions() {
    const tab = this.activeTab();
    const all = this.submissions();
    if (tab === 'pending') return all.filter(s => s.statusBadge === 'Pending Review');
    if (tab === 'attention') return all.filter(s => s.statusBadge === 'Needs Attention');
    return all;
  }

  pendingCount() {
    return this.submissions().filter(s => s.statusBadge === 'Pending Review').length;
  }

  attentionCount() {
    return this.submissions().filter(s => s.statusBadge === 'Needs Attention').length;
  }

  selectSubmission(sub: Submission) {
    this.selected.set(sub);
    this.selectedId.set(sub.id);
  }

  approve(event: Event, sub: Submission) {
    event.stopPropagation();
    this.api.approveSubmission(sub.id).subscribe(updated => {
      this.submissions.update(list =>
        list.map(s => s.id === updated.id ? updated : s));
    });
  }

  approveSelected() {
    const sub = this.selected();
    if (!sub) return;
    this.api.approveSubmission(sub.id).subscribe(updated => {
      this.selected.set(updated);
      this.submissions.update(list =>
        list.map(s => s.id === updated.id ? updated : s));
    });
  }

  rejectSelected() {
    const sub = this.selected();
    if (!sub) return;
    this.api.rejectSubmission(sub.id).subscribe(updated => {
      this.selected.set(updated);
      this.submissions.update(list =>
        list.map(s => s.id === updated.id ? updated : s));
    });
  }

  badgeBg(badge: string): string {
    switch (badge) {
      case 'Pending Review': return '#fef9c3';
      case 'Approved': return '#dcfce7';
      case 'Dispatched': return '#dbeafe';
      case 'Needs Attention': return '#fee2e2';
      case 'Rejected': return '#f1f5f9';
      default: return '#f1f5f9';
    }
  }

  badgeColor(badge: string): string {
    switch (badge) {
      case 'Pending Review': return '#854d0e';
      case 'Approved': return '#166534';
      case 'Dispatched': return '#1e40af';
      case 'Needs Attention': return '#991b1b';
      case 'Rejected': return '#475569';
      default: return '#475569';
    }
  }

  urgencyBg(urgency: string): string {
    switch (urgency) {
      case 'EMERGENCY': return '#fee2e2';
      case 'HIGH': return '#ffedd5';
      case 'MEDIUM': return '#fef9c3';
      case 'LOW': return '#dcfce7';
      default: return '#f1f5f9';
    }
  }

  urgencyColor(urgency: string): string {
    switch (urgency) {
      case 'EMERGENCY': return '#991b1b';
      case 'HIGH': return '#9a3412';
      case 'MEDIUM': return '#854d0e';
      case 'LOW': return '#166534';
      default: return '#475569';
    }
  }
}

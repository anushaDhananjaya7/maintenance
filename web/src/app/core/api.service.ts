import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Submission {
  id: number;
  submissionId: string;
  tenantName: string;
  unitLabel: string;
  propertyId: string;
  rawText: string;
  currentPhase: string;
  statusBadge: string;
  category: string | null;
  urgency: string | null;
  confidence: number;
  aiSummary: string | null;
  predictionConfirmed: boolean;
  estimatedCost: number | null;
  assignedVendorName: string | null;
  vpiScore: number | null;
  requiresApproval: boolean;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Prediction {
  id: number;
  assetId: string;
  unitId: string;
  propertyId: string;
  assetType: string;
  assetMakeModel: string;
  unitLabel: string;
  riskScore: number;
  riskLevel: string;
  riskReasons: string;
  lastCalculated: string;
}

export interface Stats {
  pendingCount: number;
  approvedToday: number;
  predictedRisks: number;
  needsAttention: number;
  avgConfidence: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  getSubmissions(): Observable<Submission[]> {
    return this.http.get<Submission[]>(`${this.base}/submissions`);
  }

  getSubmission(id: number): Observable<Submission> {
    return this.http.get<Submission>(`${this.base}/submissions/${id}`);
  }

  createSubmission(data: {
    tenantName: string;
    unitLabel: string;
    propertyId: string;
    rawText: string;
  }): Observable<Submission> {
    return this.http.post<Submission>(`${this.base}/submissions`, data);
  }

  approveSubmission(id: number): Observable<Submission> {
    return this.http.post<Submission>(`${this.base}/submissions/${id}/approve`, {});
  }

  rejectSubmission(id: number): Observable<Submission> {
    return this.http.post<Submission>(`${this.base}/submissions/${id}/reject`, {});
  }

  updateSubmission(id: number, data: { category?: string; urgency?: string }): Observable<Submission> {
    return this.http.patch<Submission>(`${this.base}/submissions/${id}`, data);
  }

  getPredictions(): Observable<Prediction[]> {
    return this.http.get<Prediction[]>(`${this.base}/predictions`);
  }

  getStats(): Observable<Stats> {
    return this.http.get<Stats>(`${this.base}/stats`);
  }
}

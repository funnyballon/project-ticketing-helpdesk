/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Ticket {
  ticketId: string;
  summary: string;
  issueType: string;
  priority: string;
  status: string;
  reporter: string;
  assignee: string;
  department: string;
  category: string;
  subCategory: string;
  createdDate: string;
  updatedDate: string;
  resolvedDate?: string;
  dueDate?: string;
  slaBreach: string;
  resolutionTime?: number;
  description: string;
  resolutionNotes?: string;
  labels: string[];
  sprint: string;
}

export interface WebhookLog {
  id: string;
  timestamp: string;
  event: string;
  status: 'success' | 'failed';
  details: string;
}

export interface AppNotification {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  percentage?: number;
  color?: string;
}

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

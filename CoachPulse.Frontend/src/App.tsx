import { Button, Input, Select, Table as UiTable, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Textarea } from './components/ui/primitives'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { apiFetch, apiPost, clearSession, endpoints, saveSession, accessToken, downloadFile, uploadFile } from './api/client'
import { ApiError, type AcceptStaffInviteRequest, type AuthResponse, type LoginRequest, type RegisterClientRequest, type RegisterTenantRequest, type TenantEmailRequest, type UserRole, type Schema } from './api/types'
import { queryKeys, useChatConversation, useClients, useConversations, useDashboard, useMe, useMyDashboard, useMyMealPlan, useMyProgram, useNotifications, useNotificationsHub, usePayments, useSendClientMessage, useUpdateProfile } from './api/hooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr'
import { Activity, AlertCircle, ArrowUpLeft, BarChart3, Bell, Building2, Check, ChevronDown, ChevronRight, ClipboardList, CreditCard, Dumbbell, LayoutDashboard, LogOut, Menu, MessageCircle, PanelLeftClose, PanelLeftOpen, Plus, RefreshCw, Salad, ScrollText, Search, Settings, ShieldCheck, Sparkles, UserRound, Users, Video, X } from 'lucide-react'
import { LanguageToggle, repairArabicUiText, toArabic, toEnglish, useLanguage } from './i18n'
import { EmptyState } from '../components/ui/empty-state'

function Loading() { const { t } = useLanguage(); return <div className="state loading-state" role="status" aria-live="polite"><span className="loading-skeleton" aria-hidden="true"><i /><i /><i /></span><span className="loading-state-label">{t('Loading data...')}</span></div> }
function ErrorState({ error }: { error: unknown }) {
  const { t } = useLanguage()
  const cache = useQueryClient()
  const apiError = error instanceof ApiError ? error : null
  const rawMessage = error instanceof Error ? error.message : ''
  const labels: Record<number, [string, string]> = {
    401: ["\u0627\u0646\u062A\u0647\u062A \u062C\u0644\u0633\u0629 \u0627\u0644\u062F\u062E\u0648\u0644", "\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0644\u0644\u0645\u062A\u0627\u0628\u0639\u0629."],
    403: ["\u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629", "\u062D\u0633\u0627\u0628\u0643 \u0644\u0627 \u064A\u0645\u0644\u0643 \u0635\u0644\u0627\u062D\u064A\u0629 \u062A\u0646\u0641\u064A\u0630 \u0647\u0630\u0627 \u0627\u0644\u0625\u062C\u0631\u0627\u0621."],
    404: ["\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629", "\u0642\u062F \u064A\u0643\u0648\u0646 \u0627\u0644\u0639\u0646\u0635\u0631 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F \u0623\u0648 \u0644\u0645 \u064A\u0639\u062F \u0645\u062A\u0627\u062D\u0627\u064B \u0644\u062D\u0633\u0627\u0628\u0643."],
    409: ["\u062A\u0639\u0630\u0651\u0631 \u0625\u062A\u0645\u0627\u0645 \u0627\u0644\u062A\u063A\u064A\u064A\u0631", "\u062A\u063A\u064A\u0651\u0631\u062A \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0645\u0646\u0630 \u0622\u062E\u0631 \u0645\u0631\u0629 \u0641\u062A\u062D\u062A\u0647\u0627. \u062D\u062F\u0651\u062B \u0627\u0644\u0635\u0641\u062D\u0629 \u062B\u0645 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B."],
    422: ["\u0631\u0627\u062C\u0639 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062F\u062E\u0644\u0629", "\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u062D\u0642\u0648\u0644 \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \u0648\u0627\u0644\u0642\u064A\u0645 \u062B\u0645 \u0623\u0639\u062F \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629."],
    429: ["\u0637\u0644\u0628\u0627\u062A \u0643\u062B\u064A\u0631\u0629 \u062E\u0644\u0627\u0644 \u0648\u0642\u062A \u0642\u0635\u064A\u0631", "\u0627\u0646\u062A\u0638\u0631 \u0642\u0644\u064A\u0644\u0627\u064B \u0642\u0628\u0644 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629."],
    502: ["\u0627\u0644\u062E\u062F\u0645\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u0645\u0624\u0642\u062A\u0627\u064B", "\u062A\u0639\u0630\u0631 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0627\u0644\u062E\u062F\u0645\u0629 \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629. \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0628\u0639\u062F \u0642\u0644\u064A\u0644."],
    503: ["\u0627\u0644\u062E\u062F\u0645\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u0645\u0624\u0642\u062A\u0627\u064B", "\u0627\u0644\u062E\u062F\u0645\u0629 \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \u0645\u062A\u0648\u0642\u0641\u0629 \u0645\u0624\u0642\u062A\u0627\u064B. \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0628\u0639\u062F \u0642\u0644\u064A\u0644."],
  }
  const [heading, fallback] = apiError?.status && labels[apiError.status] ? labels[apiError.status] : ['Could not load data', 'Please try again in a moment.']
  const genericMessages = /^(forbidden|not found|conflict|unprocessable entity|too many requests|service unavailable|request failed)$/i
  const networkError = /failed to fetch|networkerror|load failed/i.test(rawMessage)
  const message = apiError?.status && labels[apiError.status]
    ? ([401, 403, 404, 429, 502, 503].includes(apiError.status) || genericMessages.test(rawMessage) ? fallback : rawMessage || fallback)
    : networkError ? 'The server could not be reached. Check that it is running and try again.' : rawMessage || fallback
  const trace = apiError?.traceId
  return <div className="state error" role="alert"><span className="state-icon" aria-hidden="true"><AlertCircle size={19} /></span><div><strong>{t(heading)}</strong><p>{t(message)}</p>{trace && <small className="error-trace">{t('Reference')}: {trace}</small>}<Button className="ui-button ui-button-outline ui-button-sm state-retry" type="button" onClick={() => void cache.refetchQueries({ type: 'active' })}>{t('Try again')}</Button></div></div>
}
const fieldLabels: Record<string, string> = {
  id: "\u0627\u0644\u0645\u0639\u0631\u0651\u0641", name: "\u0627\u0644\u0627\u0633\u0645", title: "\u0627\u0644\u0639\u0646\u0648\u0627\u0646", email: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A", role: "\u0627\u0644\u062F\u0648\u0631", status: "\u0627\u0644\u062D\u0627\u0644\u0629",
  slug: "\u0627\u0644\u0631\u0627\u0628\u0637 \u0627\u0644\u0645\u062E\u062A\u0635\u0631", createdAt: "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0625\u0646\u0634\u0627\u0621", updatedAt: "\u0622\u062E\u0631 \u062A\u062D\u062F\u064A\u062B", createdAtUtc: "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0625\u0646\u0634\u0627\u0621",
  amount: "\u0627\u0644\u0645\u0628\u0644\u063A", currency: "\u0627\u0644\u0639\u0645\u0644\u0629", price: "\u0627\u0644\u0633\u0639\u0631", durationDays: "\u0627\u0644\u0645\u062F\u0629 \u0628\u0627\u0644\u0623\u064A\u0627\u0645", durationWeeks: "\u0627\u0644\u0645\u062F\u0629 \u0628\u0627\u0644\u0623\u0633\u0627\u0628\u064A\u0639",
  startDate: "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0628\u062F\u0621", endDate: "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621", expiresAt: "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621", isActive: "\u0646\u0634\u0637", isRead: "\u0645\u0642\u0631\u0648\u0621",
  clientId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0639\u0645\u064A\u0644", coachId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0645\u062F\u0631\u0628", tenantId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0645\u0633\u0627\u062D\u0629", planId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0628\u0627\u0642\u0629",
  subscriptionId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643", paymentId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u062F\u0641\u0639\u0629", programId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C", exerciseId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646",
  purpose: "\u0627\u0644\u063A\u0631\u0636", originalName: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0644\u0641", contentType: "\u0646\u0648\u0639 \u0627\u0644\u0645\u0644\u0641", sizeBytes: "\u0627\u0644\u062D\u062C\u0645 \u0628\u0627\u0644\u0628\u0627\u064A\u062A",
  riskLevel: "\u0645\u0633\u062A\u0648\u0649 \u0627\u0644\u0645\u062E\u0627\u0637\u0631", riskScore: "\u062F\u0631\u062C\u0629 \u0627\u0644\u0645\u062E\u0627\u0637\u0631", unreadCount: "\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u063A\u064A\u0631 \u0627\u0644\u0645\u0642\u0631\u0648\u0621\u0629", totalCount: "\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0646\u062A\u0627\u0626\u062C",
  page: "\u0627\u0644\u0635\u0641\u062D\u0629", pageSize: "\u0639\u062F\u062F \u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u0641\u064A \u0627\u0644\u0635\u0641\u062D\u0629", items: "\u0627\u0644\u0639\u0646\u0627\u0635\u0631", features: "\u0627\u0644\u0645\u0645\u064A\u0632\u0627\u062A", meals: "\u0627\u0644\u0648\u062C\u0628\u0627\u062A",
  exercises: "\u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646", workoutPlan: "\u062E\u0637\u0629 \u0627\u0644\u062A\u0645\u0631\u064A\u0646", alerts: "\u0627\u0644\u062A\u0646\u0628\u064A\u0647\u0627\u062A", message: "\u0627\u0644\u0631\u0633\u0627\u0644\u0629", body: "\u0627\u0644\u062A\u0641\u0627\u0635\u064A\u0644",
  type: "\u0627\u0644\u0646\u0648\u0639", action: "\u0627\u0644\u0625\u062C\u0631\u0627\u0621", entityType: "\u0646\u0648\u0639 \u0627\u0644\u0633\u062C\u0644", entityId: "\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0633\u062C\u0644", actorRole: "\u062F\u0648\u0631 \u0627\u0644\u0645\u0646\u0641\u0651\u0630",
  isTemplate: "\u0642\u0627\u0644\u0628", duration: "\u0627\u0644\u0645\u062F\u0629", calories: "\u0627\u0644\u0633\u0639\u0631\u0627\u062A \u0627\u0644\u062D\u0631\u0627\u0631\u064A\u0629", protein: "\u0628\u0631\u0648\u062A\u064A\u0646", carbs: "\u0643\u0631\u0628\u0648\u0647\u064A\u062F\u0631\u0627\u062A", fat: "\u062F\u0647\u0648\u0646",
  muscleGroup: "\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u0639\u0636\u0644\u064A\u0629", equipment: "\u0627\u0644\u0645\u0639\u062F\u0627\u062A", videoUrl: "\u0631\u0627\u0628\u0637 \u0627\u0644\u0641\u064A\u062F\u064A\u0648", rowVersion: "\u0625\u0635\u062F\u0627\u0631 \u0627\u0644\u0633\u062C\u0644",
  frequency: "\u0627\u0644\u062A\u0643\u0631\u0627\u0631", dayOfWeek: "\u064A\u0648\u0645 \u0627\u0644\u0623\u0633\u0628\u0648\u0639", lastCheckInAt: "\u0622\u062E\u0631 Check-in", nextCheckInAt: "\u0645\u0648\u0639\u062F Check-in \u0627\u0644\u0642\u0627\u062F\u0645",
  monthlyRevenue: "\u0625\u064A\u0631\u0627\u062F \u0627\u0644\u0634\u0647\u0631", activeClients: "\u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0627\u0644\u0646\u0634\u0637\u0648\u0646", expiringSubscriptionsCount: "\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0642\u0627\u0631\u0628\u062A \u0639\u0644\u0649 \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621",
  pendingCheckIns: "Check-ins \u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629", pendingPayments: "\u062F\u0641\u0639\u0627\u062A \u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0644\u062A\u0623\u0643\u064A\u062F", unreadMessages: "\u0631\u0633\u0627\u0626\u0644 \u063A\u064A\u0631 \u0645\u0642\u0631\u0648\u0621\u0629",
}
const englishFieldLabels: Record<string, string> = {
  id: 'ID', name: 'Name', title: 'Title', email: 'Email', role: 'Role', status: 'Status', slug: 'Club address', createdAt: 'Created', updatedAt: 'Updated',
  amount: 'Amount', currency: 'Currency', price: 'Price', durationDays: 'Duration (days)', durationWeeks: 'Duration (weeks)', startDate: 'Start date', endDate: 'End date',
  expiresAt: 'Expires', isActive: 'Active', isRead: 'Read', clientId: 'Client', coachId: 'Coach', tenantId: 'Club', planId: 'Plan', subscriptionId: 'Subscription',
  paymentId: 'Payment', programId: 'Program', exerciseId: 'Exercise', purpose: 'Purpose', originalName: 'File name', contentType: 'File type', sizeBytes: 'File size',
  riskLevel: 'Risk level', riskScore: 'Risk score', unreadCount: 'Unread messages', totalCount: 'Total results', page: 'Page', pageSize: 'Results per page',
  items: 'Items', features: 'Features', meals: 'Meals', exercises: 'Exercises', workoutPlan: 'Workout plan', alerts: 'Alerts', message: 'Message', body: 'Details',
  type: 'Type', action: 'Action', entityType: 'Record type', entityId: 'Record', actorRole: 'Actor role', isTemplate: 'Template', duration: 'Duration', calories: 'Calories',
  protein: 'Protein', carbs: 'Carbohydrates', fat: 'Fat', muscleGroup: 'Muscle group', equipment: 'Equipment', videoUrl: 'Video URL', rowVersion: 'Version',
  frequency: 'Frequency', dayOfWeek: 'Day of week', lastCheckInAt: 'Last check-in', nextCheckInAt: 'Next check-in', monthlyRevenue: 'Monthly revenue',
  activeClients: 'Active clients', expiringSubscriptionsCount: 'Subscriptions expiring soon', pendingCheckIns: 'Check-ins to review', pendingPayments: 'Payments to confirm'
}
function displayLabel(key: string, language: 'ar' | 'en') { return language === 'ar' ? fieldLabels[key] ?? key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ') : englishFieldLabels[key] ?? key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ') }
function DataValue({ value }: { value: unknown }): React.ReactNode {
  const { t, language } = useLanguage()
  if (value === null || value === undefined || value === '') return <span className="data-muted">{t('Not available')}</span>
  if (typeof value === 'boolean') return <span>{value ? (language === 'ar' ? '\u0646\u0639\u0645' : 'Yes') : (language === 'ar' ? '\u0644\u0627' : 'No')}</span>
  if (typeof value === 'number') return <span>{new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(value)}</span>
  if (typeof value === 'string') {
    if (/^(\d{4}-\d\d-\d\dT\d\d:\d\d)/.test(value)) {
      const date = new Date(value)
      if (!Number.isNaN(date.getTime())) return <time dateTime={value}>{new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date)}</time>
    }
    if (value.trim().startsWith('{') || value.trim().startsWith('[')) { try { return <DataValue value={JSON.parse(value)} /> } catch { /* Render malformed JSON as ordinary text. */ } }
    const enumValues = new Set(['SuperAdmin', 'TenantOwner', 'CoachStaff', 'Client', 'Active', 'Paused', 'Archived', 'Pending', 'Accepted', 'Expired', 'Confirmed', 'Rejected', 'PendingVerification', 'Cancelled', 'Draft', 'Template', 'Completed', 'Low', 'Medium', 'High', 'Weekly', 'BiWeekly', 'Monthly', 'Paymob', 'InstaPay', 'Cash'])
    return <span className="data-text">{enumValues.has(value) ? t(value) : value}</span>
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="data-muted">{t('No items')}</span>
    if (value.every(item => ['string', 'number', 'boolean'].includes(typeof item))) return <div className="data-chips">{value.map((item, index) => <span className="data-chip" key={index}><DataValue value={item} /></span>)}</div>
    return <div className="data-list">{value.map((item, index) => <article className="data-item" key={stringField(item, 'id') ?? index}><DataValue value={item} /></article>)}</div>
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (Array.isArray(record.items) && typeof record.page === 'number') return <DataValue value={record.items} />
    const fields = Object.entries(record).filter(([key]) => !/password|token|secret|rawPayload|^(id|.*Id|rowVersion|page|pageSize|totalCount)$/i.test(key))
    if (fields.length === 0) return <span className="data-muted">{t('No details available')}</span>
    return <dl className="data-grid">{fields.map(([key, field]) => <div className="data-field" key={key}><dt>{displayLabel(key, language)}</dt><dd><DataValue value={field} /></dd></div>)}</dl>
  }
  return <span>{String(value)}</span>
}
function JsonPanel({ value }: { value: unknown }) { return <section className="panel data-panel"><DataValue value={value} /></section> }
function stringField(value: unknown, key: string): string | undefined {
  if (!value || typeof value !== 'object') return undefined
  const field = (value as Record<string, unknown>)[key]
  return typeof field === 'string' ? field : undefined
}
function objectItems(value: unknown): Record<string, unknown>[] {
  const items = Array.isArray(value) ? value : value && typeof value === 'object' && 'items' in value && Array.isArray(value.items) ? value.items : []
  return items.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
}
function nestedRecords(value: unknown): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = []
  const visit = (node: unknown, depth: number) => {
    if (depth > 5 || !node || typeof node !== 'object') return
    if (Array.isArray(node)) { node.forEach(item => visit(item, depth + 1)); return }
    const record = node as Record<string, unknown>
    found.push(record)
    Object.values(record).forEach(item => visit(item, depth + 1))
  }
  visit(value, 0)
  return found
}
function EntitySelect({ label, value, onChange, data, placeholder = 'Choose an item', disabled = false, optional = false }: { label: string; value: string; onChange: (value: string) => void; data: unknown; placeholder?: string; disabled?: boolean; optional?: boolean }) {
  const { t } = useLanguage()
  const options = nestedRecords(data).map((row, index) => {
    const id = ['id', 'clientId', 'planId', 'subscriptionId', 'paymentId', 'exerciseId', 'programExerciseId', 'mealId', 'checkInId', 'noteId', 'messageId', 'notificationId', 'generatedProgramId'].map(key => row[key]).find(item => typeof item === 'string' && item.length > 0)
    const name = ['name', 'title', 'clientName', 'planName', 'exerciseName', 'mealName', 'email', 'content'].map(key => row[key]).find(item => typeof item === 'string' && item.length > 0)
    const context = ['performedAt', 'createdAt', 'date', 'amount', 'reps', 'method'].map(key => row[key]).find(item => typeof item === 'string' || typeof item === 'number')
    const displayName = typeof name === 'string' ? name.length > 56 ? `${name.slice(0, 56)}…` : name : context !== undefined ? `${t('Record')} ${String(context)}` : `${t('Item')} ${index + 1}`
    return { id: typeof id === 'string' ? id : '', label: displayName, status: typeof row.status === 'string' ? row.status : '' }
  }).filter(option => option.id)
  return <label>{label}<Select value={value} onChange={event => onChange(event.target.value)} required={!optional} disabled={disabled || options.length === 0}><option value="">{options.length ? t(placeholder) : t('No items available')}</option>{options.map(option => <option key={option.id} value={option.id}>{option.label}{option.status ? ` آ· ${t(option.status)}` : ''}</option>)}</Select></label>
}
function requiresInitialPasswordChange(token: string) {
  try {
    const payload = token.split('.')[1]
    if (!payload) return false
    const bytes = Uint8Array.from(atob(payload.replace(/-/g, '+').replace(/_/g, '/')), character => character.charCodeAt(0))
    const claims = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>
    return claims.mustChangePassword === 'true' || claims.mustChangePassword === true
  } catch {
    return false
  }
}

function Login() {
  const navigate = useNavigate()
  const tenants = useQuery({ queryKey: ['public', 'tenants'], queryFn: () => apiFetch<unknown>('/public/tenants') })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tenantSlug, setTenantSlug] = useState<string | null>(null)
  const [clubSearch, setClubSearch] = useState('')
  const [clubPickerOpen, setClubPickerOpen] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const clubs = objectItems(tenants.data).filter(row => String(row.name ?? '').toLocaleLowerCase().includes(clubSearch.trim().toLocaleLowerCase()))
  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (tenantSlug === null) { setError('Choose your club, or choose SuperAdmin access.'); return }
    setBusy(true); setError('')
    try {
      const session = await apiFetch<AuthResponse>(endpoints.login, { method: 'POST', body: JSON.stringify({ email, password, tenantSlug: tenantSlug || null } satisfies LoginRequest) })
      saveSession(session)
      if (requiresInitialPasswordChange(session.accessToken)) { navigate('/first-login-password', { replace: true }); return }
      navigate(session.user.role === 'SuperAdmin' ? '/admin/dashboard' : session.user.role === 'Client' ? '/my/dashboard' : '/app/dashboard', { replace: true })
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.isRateLimited ? `Too many attempts. Try again in ${cause.retryAfter ?? 60} seconds.` : cause.isValidation ? 'Check your email, password and club selection.' : cause.message : 'We could not sign you in. Check your details and try again.')
    } finally { setBusy(false) }
  }
  return <main className="login"><div className="auth-layout"><aside className="auth-intro"><div className="brand">Coach<span>Pulse</span></div><span className="eyebrow">TRAINING AND CLIENT MANAGEMENT</span><h1>Better coaching.<br />Clearer progress.</h1><p>Manage training plans, client progress and communication in one place.</p><ul><li><Check size={17} /> Coaching plans and exercise tracking</li><li><Check size={17} /> Progress reviews and client messaging</li><li><Check size={17} /> Clear tools for coaches and club owners</li></ul><div className="auth-intro-note">Your coaching club starts here.</div></aside><div className="auth-main"><div className="login-card"><div className="auth-card-heading"><span className="eyebrow">Welcome back</span><h2>Sign in</h2><p>Choose the club linked to your account, then enter your sign-in details.</p></div><form onSubmit={submit}><div className="login-tenant-field"><span className="login-field-label">Select a club</span>{tenants.isLoading ? <div className="club-picker-loading"><span className="loading-spinner" />Loading clubs…</div> : tenants.isError ? <div className="club-picker-error"><p>We could not load the club list.</p><Button type="button" className="text-button" onClick={() => void tenants.refetch()}>Try again</Button></div> : <div className="club-picker"><Button type="button" className={'club-picker-trigger' + (clubPickerOpen ? ' is-open' : '')} aria-haspopup="listbox" aria-expanded={clubPickerOpen} onClick={() => setClubPickerOpen(value => !value)}><span className="club-picker-icon">{tenantSlug === '' ? <ShieldCheck size={19} /> : <Building2 size={19} />}</span><span className="club-picker-value"><strong>{tenantSlug === '' ? 'SuperAdmin' : tenantSlug ? String(objectItems(tenants.data).find(row => row.slug === tenantSlug)?.name ?? 'Selected club') : 'Select your club'}</strong><small>{tenantSlug === '' ? 'Platform administrator' : tenantSlug ? 'Club selected' : 'Choose the club you use to sign in'}</small></span><ChevronDown size={18} className="club-picker-chevron" /></Button>{clubPickerOpen && <div className="club-picker-popover"><label className="club-picker-search"><Search size={17} /><Input autoFocus value={clubSearch} onChange={event => setClubSearch(event.target.value)} placeholder="Search by club name" aria-label="Search by club name" /></label><div className="club-picker-options" role="listbox" aria-label="Available clubs">{clubSearch.trim().length < 2 && <p className="club-picker-empty">Type at least two letters to search.</p>}<Button type="button" role="option" aria-selected={tenantSlug === ''} className="club-picker-option platform-option" onClick={() => { setTenantSlug(''); setClubPickerOpen(false); setClubSearch('') }}><span className="club-picker-avatar platform-avatar"><ShieldCheck size={18} /></span><span><strong>SuperAdmin</strong><small>Sign in to manage the platform</small></span>{tenantSlug === '' && <Check size={17} />}</Button>{clubSearch.trim().length >= 2 && clubs.map((row,index) => { const slug=String(row.slug??''); const name=String(row.name??slug); const selected=slug===tenantSlug; return <Button type="button" role="option" aria-selected={selected} className="club-picker-option" key={slug||index} onClick={() => { setTenantSlug(slug); setClubSearch(''); setClubPickerOpen(false) }}><span className="club-picker-avatar">{row.logoUrl ? <img src={String(row.logoUrl)} alt="" /> : <Building2 size={18} />}</span><span><strong>{name}</strong><small>CoachPulse club</small></span>{selected && <Check size={17} />}</Button>})}{clubSearch.trim().length>=2&&clubs.length===0&&<p className="club-picker-empty">No clubs found. Try another name.</p>}</div></div>}</div>}</div><label>Email address<Input value={email} onChange={event => setEmail(event.target.value)} type="email" required autoComplete="username" placeholder="name@example.com" /></label><label className="password-field"><span>Password</span><Link to="/forgot-password">Forgot password?</Link><Input value={password} onChange={event => setPassword(event.target.value)} type="password" required autoComplete="current-password" /></label>{error&&<div className="form-error" role="alert">{error}</div>}<Button disabled={busy}>{busy?'Signing in…':'Sign in'}</Button></form><section className="auth-paths" aria-labelledby="auth-paths-title"><h3 id="auth-paths-title">New to CoachPulse?</h3><Link className="auth-path-card" to="/register/tenant"><span><strong>Request a new club</strong><small>For coaches who want to set up a club</small></span><ChevronDown size={17} /></Link><Link className="auth-path-card" to="/register/client"><span><strong>Join as a client</strong><small>Complete registration with your coach’s invitation</small></span><ChevronDown size={17} /></Link><Link className="auth-path-secondary" to="/accept-staff-invite">Have a staff invitation? Accept it here.</Link><details className="auth-more"><summary>Other account options</summary><nav><Link to="/confirm-email">Confirm email</Link><Link to="/resend-confirmation">Resend confirmation email</Link><Link to="/reset-password">Reset password</Link></nav></details></section></div><p className="auth-privacy-note">Your account and club information are protected by role-based access controls.</p></div></div></main>
}
function FirstLoginPassword() {
  const navigate = useNavigate()
  const token = accessToken()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!done && (!token || !requiresInitialPasswordChange(token))) return <Navigate to="/login" replace />

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if (newPassword !== confirmPassword) { setError("\u0643\u0644\u0645\u062A\u0627 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0645\u062A\u0637\u0627\u0628\u0642\u062A\u064A\u0646."); return }
    setBusy(true)
    try {
      const body: Schema<'ChangePasswordRequest'> = { currentPassword, newPassword }
      await apiFetch<void>('/account/change-password', { method: 'PUT', body: JSON.stringify(body) })
      clearSession()
      setDone(true)
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "\u062A\u0639\u0630\u0631 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631.")
    } finally { setBusy(false) }
  }

  return <div className="login"><div className="login-card"><div className="brand">Coach<span>Pulse</span></div><h1>{done ? "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631" : "\u063A\u064A\u0651\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u0645\u0624\u0642\u062A\u0629"}</h1>{done ? <><p>سجّل الدخول الآيبكلمة المرور الجديدة.</p><Button onClick={() => navigate('/login', { replace: true })}>العودة لتسجيل الدخول</Button></> : <><p>يلزم تعيييكلمة مرور جديدة قبل استخدام لوحة التحكم.</p><form onSubmit={event => void submit(event)}><label>كلمة المرور الحالية<Input type="password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} autoComplete="current-password" required /></label><label>كلمة المرور الجديدة<Input type="password" value={newPassword} onChange={event => setNewPassword(event.target.value)} autoComplete="new-password" minLength={8} required /></label><label>تأكيد كلمة المرور الجديدة<Input type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={8} required /></label>{error && <div className="form-error" role="alert">{error}</div>}<Button disabled={busy}>{busy ? "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u062F\u064A\u062B..." : "\u062A\u062D\u062F\u064A\u062B \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631"}</Button><Button type="button" className="secondary-button" onClick={() => { clearSession(); navigate('/login', { replace: true }) }}>تسجيل الخروج</Button></form></>}</div></div>
}

type PublicAuthMode = 'tenant' | 'client' | 'staff' | 'forgot' | 'reset' | 'confirm' | 'resend'
function AuthBrandPanel({ compact = false }: { compact?: boolean }) {
  return <aside className={`auth-intro${compact ? ' auth-intro-compact' : ''}`}><div className="brand">Coach<span>Pulse</span></div><span className="eyebrow">TRAINING AND CLIENT MANAGEMENT</span><h1>Better coaching.<br />Clearer progress.</h1><p>Manage training plans, client progress and communication in one place.</p><ul><li><Check size={17} /> Coaching plans and exercise tracking</li><li><Check size={17} /> Progress reviews and client messaging</li><li><Check size={17} /> Clear tools for coaches and club owners</li></ul><div className="auth-intro-note">Your coaching club starts here.</div></aside>
}

function createClubSlug(name: string) {
  const arabicLetters: Record<string, string> = {
    ا: 'a', أ: 'a', إ: 'e', آ: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'g', ح: 'h', خ: 'kh', د: 'd', ذ: 'z', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y', ى: 'a', ة: 'h', ؤ: 'w', ئ: 'y', ء: '',
  }
  const slug = name.normalize('NFKD').toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').split('').map(character => arabicLetters[character] ?? character).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/g, '')
  return slug.length >= 3 ? slug : 'my-club'
}

function PublicAuth({ mode }: { mode: PublicAuthMode }) {
  const navigate = useNavigate()
  const { language, t } = useLanguage()
  const [search] = useSearchParams()
  const [email, setEmail] = useState(search.get('email') ?? '')
  const [name, setName] = useState(search.get('name') ?? '')
  const [password, setPassword] = useState('')
  const [tenantSlug, setTenantSlug] = useState('')
  const [tenantName, setTenantName] = useState('')
  const [token, setToken] = useState(search.get('token') ?? '')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [tenantRequestAccepted, setTenantRequestAccepted] = useState(false)
  useEffect(() => {
    if (mode === 'tenant') setTenantSlug(createClubSlug(tenantName))
  }, [mode, tenantName])
  useEffect(() => {
    const labels = Array.from(document.querySelectorAll<HTMLLabelElement>('.login-card form label'))
    if (mode === 'tenant') {
      const slugLabel = labels[3]
      if (slugLabel && !slugLabel.querySelector('.auth-field-hint')) {
        const hint = document.createElement('small')
        hint.className = 'auth-field-hint'
        hint.textContent = document.documentElement.lang === 'ar'
          ? '\u064A\u064F\u0646\u0634\u0623 \u0627\u0644\u0631\u0627\u0628\u0637 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627 \u0645\u0646 \u0627\u0633\u0645 \u0627\u0644\u0646\u0627\u062F\u064A. \u064A\u062E\u062A\u0627\u0631 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u0627\u0644\u0646\u0627\u062F\u064A \u0628\u0627\u0633\u0645\u0647 \u0639\u0646\u062F \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644.'
          : 'Generated from the club name. Members choose the club by name when signing in.'
        slugLabel.append(hint)
      }
    }
    if (['forgot', 'reset', 'confirm', 'resend'].includes(mode)) {
      const slugInput = labels[0]?.querySelector('input')
      if (slugInput) {
        slugInput.disabled = true
        slugInput.required = false
        labels[0].hidden = true
        labels[0].style.display = 'none'
      }
    }
    if ((mode === 'reset' || mode === 'confirm') && search.get('token') && search.get('email')) {
      for (const index of [1, 2]) {
        const field = labels[index]
        const input = field?.querySelector('input')
        if (field && input) {
          field.hidden = true
          input.required = false
          input.disabled = true
        }
      }
    }
    if (mode === 'client' && search.get('token') && search.get('email')) {
      for (const index of [1, 2]) {
        const field = labels[index]
        const input = field?.querySelector('input')
        if (field && input) {
          field.hidden = true
          input.required = false
          input.disabled = true
        }
      }
    }
    const tokenLabelIndex = mode === 'staff' ? 0 : ['client', 'reset', 'confirm'].includes(mode) ? 2 : -1
    const tokenLabel = labels[tokenLabelIndex]
    const tokenInput = tokenLabel?.querySelector('input')
    if (tokenLabel && tokenInput) {
      while (tokenLabel.firstChild && tokenLabel.firstChild !== tokenInput) tokenLabel.removeChild(tokenLabel.firstChild)
      const arabic = document.documentElement.lang === 'ar'
      const invitation = mode === 'client' || mode === 'staff'
      const copy = invitation ? arabic ? '\u0631\u0645\u0632 \u0627\u0644\u062F\u0639\u0648\u0629' : 'Invitation code' : arabic ? '\u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0628\u0631\u064A\u062F' : 'Email verification code'
      const text = document.createTextNode(copy)
      tokenLabel.insertBefore(text, tokenInput)
      if (!tokenLabel.querySelector('.auth-field-hint')) {
        const help = document.createElement('small')
        help.className = 'auth-field-hint'
        help.textContent = invitation ? arabic ? '\u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u0645\u0648\u062C\u0648\u062F \u0641\u064A \u062F\u0639\u0648\u0629 \u0627\u0644\u0645\u062F\u0631\u0628.' : 'Use the code in your coach invitation.' : arabic ? '\u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u0645\u0631\u0633\u0644 \u0625\u0644\u0649 \u0628\u0631\u064A\u062F\u0643.' : 'Use the code sent to your email.'
        if (mode === 'client') help.textContent = arabic ? '\u064A\u0631\u0633\u0644 \u0627\u0644\u0645\u062F\u0631\u0628 \u0631\u0645\u0632 \u0627\u0644\u062F\u0639\u0648\u0629 \u0642\u0628\u0644 \u0627\u0644\u062A\u0633\u062C\u064A\u0644. \u0627\u0641\u062A\u062D \u0631\u0627\u0628\u0637 \u0627\u0644\u062F\u0639\u0648\u0629 \u0623\u0648 \u0627\u0637\u0644\u0628\u0647 \u0645\u0646 \u0645\u062F\u0631\u0628\u0643.' : 'Your coach sends this invitation before you register. Open the invitation link or ask your coach to resend it.'
        tokenLabel.append(help)
      }
    }
    if (mode === 'reset') {
      const passwordLabel = labels[labels.length - 1]
      const passwordInput = passwordLabel?.querySelector('input')
      if (passwordLabel && passwordInput) {
        while (passwordLabel.firstChild && passwordLabel.firstChild !== passwordInput) passwordLabel.removeChild(passwordLabel.firstChild)
        passwordLabel.insertBefore(document.createTextNode(document.documentElement.lang === 'ar' ? '\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u062C\u062F\u064A\u062F\u0629' : 'New password'), passwordInput)
      }
    }
  }, [mode, search])
  const title = mode === 'tenant' ? 'Create a coaching club' : mode === 'client' ? 'Join your coach' : mode === 'staff' ? 'Accept staff invitation' : mode === 'reset' ? 'Choose a new password' : mode === 'confirm' ? 'Confirm your email' : mode === 'resend' ? 'Resend confirmation email' : 'Reset your password'
  const subtitle = mode === 'tenant' ? 'Set up your coach profile and request a training club.' : mode === 'client' ? 'Complete your account using the invitation from your coach.' : mode === 'staff' ? 'Create a secure password to join your coaching team.' : mode === 'reset' ? 'Enter the code from your email and choose a new password.' : mode === 'confirm' ? 'Enter the confirmation code sent to your email address.' : mode === 'resend' ? 'We will send a new confirmation link if the account is eligible.' : 'Enter your email and we will send password reset instructions.'
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      if (mode === 'tenant') {
        const body: RegisterTenantRequest = { email, password, name, tenantName, tenantSlug }
        await apiFetch<Schema<'TenantRegistrationAcceptedResponse'>>('/auth/register-tenant', { method: 'POST', body: JSON.stringify(body) })
        setTenantRequestAccepted(true)
        return
      }
      if (mode === 'client') {
        const body: RegisterClientRequest = { email, password, name, inviteToken: token }
        const session = await apiFetch<AuthResponse>('/auth/register-client', { method: 'POST', body: JSON.stringify(body) })
        saveSession(session); navigate('/my/dashboard', { replace: true }); return
      }
      if (mode === 'staff') {
        const body: AcceptStaffInviteRequest = { token, password }
        const session = await apiFetch<AuthResponse>('/auth/accept-staff-invite', { method: 'POST', body: JSON.stringify(body) })
        saveSession(session); navigate('/app/dashboard', { replace: true }); return
      }
      if (mode === 'reset') {
        const body: Schema<'ResetPasswordRequest'> = { email, token, newPassword: password }
        await apiFetch<unknown>('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) })
        setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631. \u064A\u0645\u0643\u0646\u0643 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0627\u0644\u0622\u0646.")
        return
      }
      if (mode === 'confirm') {
        const body: Schema<'EmailTokenRequest'> = { email, token }
        await apiFetch<unknown>('/auth/confirm-email', { method: 'POST', body: JSON.stringify(body) })
        setMessage("\u062A\u0645 \u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A.")
        return
      }
      if (mode === 'resend') {
        const body: TenantEmailRequest = { email }
        await apiFetch<unknown>('/auth/resend-confirmation', { method: 'POST', body: JSON.stringify(body) })
        setMessage("\u0625\u0630\u0627 \u0643\u0627\u0646\u062A \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062D\u0633\u0627\u0628 \u0635\u062D\u064A\u062D\u0629\u060C \u0633\u062A\u0635\u0644\u0643 \u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u062A\u0623\u0643\u064A\u062F.")
        return
      }
      const body: TenantEmailRequest = { email }
      await apiFetch<unknown>('/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) })
      setMessage("\u0625\u0630\u0627 \u0643\u0627\u0646\u062A \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0635\u062D\u064A\u062D\u0629\u060C \u0633\u062A\u0635\u0644\u0643 \u062A\u0639\u0644\u064A\u0645\u0627\u062A \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0639\u0644\u0649 \u0627\u0644\u0628\u0631\u064A\u062F.")
    } catch (cause) { setMessage(cause instanceof ApiError ? cause.message : "\u062A\u0639\u0630\u0631 \u0625\u0643\u0645\u0627\u0644 \u0627\u0644\u0637\u0644\u0628.") }
    finally { setBusy(false) }
  }
  return <main className="login auth-public-page"><div className="auth-layout auth-compact-layout"><AuthBrandPanel compact/><div className="auth-main"><div className="login-card auth-public-card"><header className="auth-card-heading"><span className="eyebrow">{mode === 'tenant' || mode === 'client' || mode === 'staff' ? t('Account access') : t('Account recovery')}</span><h2>{t(title)}</h2><p>{t(subtitle)}</p></header>{tenantRequestAccepted ? <section className="registration-accepted" role="status"><ShieldCheck size={26} aria-hidden="true" /><h2>{language === 'ar' ? 'تم استلام طلبك' : 'Request received'}</h2><p>{language === 'ar' ? 'سيراجع مسؤول المنصة طلب إنشاء النادي. تحقق من بريدك لتأكيد عنوان البريد الإلكتروني. يمكنك تسجيل الدخول بعد الموافقة.' : 'A platform administrator will review your club request. Check your email to confirm your address. You can sign in after approval.'}</p><Link className="auth-return-link" to="/login">{language === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to sign in'}</Link></section> : <><form onSubmit={event => void submit(event)}>
    {(mode === 'tenant' || mode === 'client') && <label>الاسم<Input value={name} onChange={event => setName(event.target.value)} required /></label>}
    {(mode === 'tenant' || mode === 'client') && <label>البريد الإلكتروني<Input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>}
    {mode === 'tenant' && <><label>اسم المساحة<Input value={tenantName} onChange={event => setTenantName(event.target.value)} required /></label><label>رابط المساحة<Input value={tenantSlug} onChange={event => setTenantSlug(event.target.value)} required pattern="[a-z0-9-]{3,30}" /></label></>}
    {['forgot', 'reset', 'confirm', 'resend'].includes(mode) && <><label>رابط المساحة<Input value={tenantSlug} onChange={event => setTenantSlug(event.target.value)} required /></label><label>البريد الإلكتروني<Input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label></>}
    {(mode === 'client' || mode === 'staff' || mode === 'reset' || mode === 'confirm') && <label>الرمز<Input value={token} onChange={event => setToken(event.target.value)} required /></label>}
    {mode !== 'forgot' && mode !== 'confirm' && mode !== 'resend' && <label>كلمة المرور{mode === 'reset' ? " \u0627\u0644\u062C\u062F\u064A\u062F\u0629" : ''}<Input type="password" value={password} onChange={event => setPassword(event.target.value)} minLength={8} required /></label>}
    {mode === 'reset' && <small className="auth-field-hint">{document.documentElement.lang === 'ar' ? <>لم يصلك الرمز؟ <Link to="/forgot-password">اطلب رسالة إعادة التعيين أولاً</Link>.</> : <>No code yet? <Link to="/forgot-password">Request a reset email first</Link>.</>}</small>}
    {mode === 'confirm' && <small className="auth-field-hint">{document.documentElement.lang === 'ar' ? <>لم يصلك الرمز؟ <Link to="/resend-confirmation">اطلب رسالة التأكيد أولاً</Link>.</> : <>No code yet? <Link to="/resend-confirmation">Request a confirmation email first</Link>.</>}</small>}
    {message && <div className="form-error">{message}</div>}<Button disabled={busy}>{language === 'ar' ? busy ? "\u062C\u0627\u0631\u064D \u0627\u0644\u0625\u0631\u0633\u0627\u0644..." : "\u0645\u062A\u0627\u0628\u0639\u0629" : busy ? 'Sending…' : 'Continue'}</Button>
  </form><Link className="auth-return-link" to="/login">العودة لتسجيل الدخول</Link></>}</div></div></div></main>
}

function AppGuard({ roles, children }: { roles?: UserRole[]; children: React.ReactNode }) {
  const me = useMe()
  if (!accessToken()) return <Navigate to="/login" replace />
  if (me.isLoading) return <Loading />
  if (me.isError || !me.data) return <Navigate to="/login" replace />
  if (roles && !roles.includes(me.data.role)) return <Navigate to={me.data.role === 'Client' ? '/my/dashboard' : me.data.role === 'SuperAdmin' ? '/admin/dashboard' : '/app/dashboard'} replace />
  return <>{children}</>
}

function Shell() {
  const me = useMe()
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const tenant = useQuery({ queryKey: ['tenant'], queryFn: () => apiFetch<unknown>('/tenant'), enabled: me.data?.role === 'TenantOwner' })
  const closeDrawer = () => setDrawerOpen(false)
  const logout = async () => {
    try { await apiFetch<void>(endpoints.logout, { method: 'POST', body: JSON.stringify({ refreshToken: sessionStorage.getItem('coachpulse.refreshToken') }) }) }
    finally { clearSession(); navigate('/login', { replace: true }) }
  }
  const tenantName = stringField(tenant.data, 'name')
  const logoUrl = stringField(tenant.data, 'logoUrl')
  const owner = me.data?.role === 'TenantOwner'
  const navGroups = [
    { label: t('Overview'), items: [{ to: '/app/dashboard', label: t('Dashboard'), icon: LayoutDashboard }] },
    { label: t('People and communication'), items: [
      { to: '/app/clients', label: t('Clients'), icon: Users },
      ...(owner ? [{ to: '/app/coaches', label: t('Coaching team'), icon: Building2 }] : []),
      { to: '/app/checkins-review', label: t('Check-in reviews'), icon: Activity },
      { to: '/app/conversations', label: t('Conversations'), icon: MessageCircle },
      { to: '/app/notifications', label: t('Notifications'), icon: Bell },
    ] },
    { label: t('Training'), items: [
      { to: '/app/programs', label: t('Programs'), icon: ClipboardList },
      { to: '/app/exercises', label: t('Exercises'), icon: Dumbbell },
      { to: '/app/meal-plans', label: t('Meal plans'), icon: Salad },
      { to: '/app/ai', label: t('AI tools'), icon: Sparkles },
      { to: '/app/ai-review', label: t('AI review'), icon: Check },
    ] },
    { label: t('Membership and revenue'), items: [
      ...(owner ? [{ to: '/app/plans', label: t('Plans'), icon: ClipboardList }] : []),
      { to: '/app/subscriptions', label: t('Subscriptions'), icon: CreditCard },
      { to: '/app/payments', label: t('Payments'), icon: CreditCard },
      ...(owner ? [{ to: '/app/analytics', label: t('Analytics'), icon: BarChart3 }] : []),
    ] },
    ...(owner ? [{ label: t('Club administration'), items: [
      { to: '/app/settings', label: t('Workspace settings'), icon: Settings },
      { to: '/app/audit', label: t('Audit log'), icon: ScrollText },
    ] }] : []),
  ]
  return <div className={`shell workspace-shell${drawerOpen ? ' drawer-open' : ''}${sidebarCollapsed ? ' sidebar-collapsed' : ''}`} style={tenantThemeStyle(tenant.data)}>
    <Button className="workspace-scrim" aria-label="Close navigation" onClick={closeDrawer} tabIndex={drawerOpen ? 0 : -1} />
    <aside id="workspace-navigation" className="workspace-drawer"><div className="workspace-sidebar-brand"><Link className="brand" to="/app/dashboard">Coach<span>Pulse</span></Link><Button type="button" className="workspace-sidebar-collapse" aria-label={sidebarCollapsed ? t('Expand sidebar') : t('Collapse sidebar')} onClick={() => setSidebarCollapsed(value => !value)}>{sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</Button></div><div className="identity"><span className="identity-name">{tenantName || me.data?.name || 'Workspace'}</span><small>{me.data?.role}</small></div><nav className="workspace-nav-groups" onClick={closeDrawer} aria-label={t('Workspace navigation')}>
      {navGroups.map(group => <div className="workspace-nav-group" key={group.label}><span className="workspace-nav-group-label">{group.label}</span>{group.items.map(({ to, label, icon: Icon }) => <NavLink to={to} key={to} title={label}><Icon size={18} aria-hidden="true" /><span>{label}</span></NavLink>)}</div>)}
    </nav></aside>
    <main dir={language === 'ar' ? 'rtl' : 'ltr'}><WorkspaceTopbar name={me.data?.name || 'Workspace'} role={me.data?.role || 'CoachStaff'} tenantName={tenantName} logoUrl={logoUrl} avatarFileId={stringField(me.data, 'avatarFileId') || ''} accountPath="/app/account" onLogout={() => void logout()} onToggleDrawer={() => setDrawerOpen(value => !value)} onToggleSidebar={() => setSidebarCollapsed(value => !value)} drawerOpen={drawerOpen} collapsed={sidebarCollapsed} /><Routes>
      <Route path="dashboard" element={<Dashboard />} /><Route path="clients" element={<Clients />} /><Route path="coaches" element={<CoachTeamWorkspace />} /><Route path="team" element={me.data?.role === 'TenantOwner' ? <CoachTeamWorkspace /> : <Navigate to="/app/dashboard" replace />} /><Route path="checkins-review" element={<PendingCheckInReviews />} /><Route path="programs" element={<CoachPrograms />} /><Route path="exercises" element={<ExerciseLibrary />} /><Route path="meal-plans" element={<MealPlanWorkspace />} /><Route path="plans" element={me.data?.role === 'TenantOwner' ? <TenantPlans /> : <Navigate to="/app/dashboard" replace />} /><Route path="conversations" element={<Conversations />} /><Route path="payments" element={<><Payments /><TenantPaymentInsights /></>} /><Route path="subscriptions" element={<SubscriptionManagement />} /><Route path="notifications" element={<NotificationCenter />} /><Route path="ai" element={<AiWorkspace />} /><Route path="ai-review" element={<AiAdvancedWorkspace />} /><Route path="settings" element={<TenantSettings />} /><Route path="analytics" element={<TenantAnalytics />} /><Route path="audit" element={<TenantAudit />} /><Route path="account" element={<AccountPage />} /><Route path="*" element={<Navigate to="/app/dashboard" replace />} />
    </Routes></main>
  </div>
}

function Page({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const { t } = useLanguage()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin/')
  const isClient = location.pathname.startsWith('/my/')
  const homePath = isAdmin ? '/admin/dashboard' : isClient ? '/my/dashboard' : '/app/dashboard'
  const homeLabel = isAdmin ? 'Platform' : isClient ? 'My training' : 'Workspace'
  return <div className="page-content"><header className="page-header"><div className="page-heading-copy"><nav className="page-breadcrumb" aria-label={t('Breadcrumb')}><Link to={homePath}>{t(homeLabel)}</Link><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{t(title)}</span></nav><h1>{t(title)}</h1>{subtitle && <p>{t(subtitle)}</p>}</div></header><div className="page-sections">{children}</div></div>
}

function tenantThemeStyle(value: unknown): React.CSSProperties {
  const primary = stringField(value, 'primaryColor')
  if (!primary || !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(primary)) return {}
  let hex = primary.length === 4 ? `#${[...primary.slice(1)].map(character => character + character).join('')}` : primary
  let channels = [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16))
  const getLuminance = (rgb: number[]) => rgb.map(channel => channel / 255).map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4).reduce((total, channel, index) => total + channel * [.2126, .7152, .0722][index], 0)
  let luminance = getLuminance(channels)
  const contrast = (luminance: number, other: number) => (Math.max(luminance, other) + .05) / (Math.min(luminance, other) + .05)
  const darkInkLuminance = getLuminance([20, 33, 43])
  if (Math.max(contrast(luminance, 1), contrast(luminance, darkInkLuminance)) < 4.5) {
    hex = '#0f766e'
    channels = [15, 118, 110]
    luminance = getLuminance(channels)
  }
  const onPrimary = contrast(luminance, 1) >= contrast(luminance, darkInkLuminance) ? '#fff' : '#14212b'
  let darkFactor = .76
  const relativeLuminance = (factor: number) => channels.map(channel => channel * factor / 255).map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4).reduce((total, channel, index) => total + channel * [.2126, .7152, .0722][index], 0)
  while (darkFactor > .1 && contrast(relativeLuminance(darkFactor), 1) < 4.5) darkFactor -= .04
  const dark = `#${channels.map(channel => Math.round(channel * darkFactor).toString(16).padStart(2, '0')).join('')}`
  return { '--tenant-primary': hex, '--tenant-primary-dark': dark, '--tenant-on-primary': onPrimary } as React.CSSProperties
}

function WorkspaceTopbar({ name, role, tenantName, logoUrl, avatarFileId, accountPath, onLogout, onToggleDrawer, onToggleSidebar, drawerOpen, collapsed }: { name: string; role: string; tenantName?: string; logoUrl?: string; avatarFileId?: string; accountPath: string; onLogout: () => void; onToggleDrawer: () => void; onToggleSidebar: () => void; drawerOpen: boolean; collapsed: boolean }) {
  const { t } = useLanguage()
  const notifications = useNotifications(1, 50, true)
  const unreadMessages = useQuery({ queryKey: ['messages', 'unread-count'], queryFn: () => apiFetch<{ count?: number }>('/messages/unread-count'), refetchInterval: 30_000 })
  const unreadData = notifications.data && typeof notifications.data === 'object' ? notifications.data as Record<string, unknown> : {}
  const unreadCount = Number(unreadData.unreadCount ?? unreadData.unreadTotal ?? objectItems(notifications.data).length)
  const unreadMessageCount = Math.max(0, Number(unreadMessages.data?.count ?? 0))
  return <header className="workspace-topbar">
    <div className="workspace-topbar-context"><Button className="workspace-menu-toggle" aria-label={drawerOpen ? t('Close navigation') : t('Open navigation')} aria-expanded={drawerOpen} aria-controls="workspace-navigation" onClick={onToggleDrawer}>{drawerOpen ? <X size={18} /> : <Menu size={18} />}<span>{t('Menu')}</span></Button><div className="workspace-context-brand">{logoUrl ? <img src={logoUrl} alt="" /> : <span className="workspace-context-mark"><Building2 size={17} /></span>}<span><small>{tenantName || t('Coaching workspace')}</small><strong>{t(role)}</strong></span></div></div>
    <div className="workspace-topbar-actions"><Link className="workspace-message-link" to={role === 'Client' ? '/my/messages' : '/app/conversations'} aria-label={`${t('Messages')}${unreadMessageCount ? `, ${unreadMessageCount} ${t('unread')}` : ''}`}><MessageCircle size={18} />{unreadMessageCount > 0 && <span className="workspace-unread-badge">{unreadMessageCount > 99 ? '99+' : unreadMessageCount}</span>}</Link><Link className="workspace-notification-link" to={accountPath.replace(/account|profile$/, 'notifications')} aria-label={`${t('Notifications')}${unreadCount ? `, ${unreadCount} ${t('unread')}` : ''}`}><Bell size={18} />{unreadCount > 0 && <span className="workspace-unread-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}</Link><details className="workspace-user-menu"><summary><AccountAvatar fileId={avatarFileId || ''} name={name} /><span className="workspace-user-copy"><strong>{name}</strong><small>{tenantName || t(role)}</small></span><ChevronDown size={15} /></summary><div className="workspace-user-popover"><Link to={accountPath}><UserRound size={16} />{t('Account')}</Link><Button type="button" onClick={onLogout}><LogOut size={16} />{t('Sign out')}</Button></div></details><LanguageToggle /><Button type="button" className="workspace-collapse-toggle" aria-label={collapsed ? t('Expand sidebar') : t('Collapse sidebar')} title={collapsed ? t('Expand sidebar') : t('Collapse sidebar')} onClick={onToggleSidebar}>{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</Button></div>
  </header>
}

function DashboardHero({ title, subtitle, image }: { title: string; subtitle: string; image: string }) { const { t } = useLanguage(); return <section className="visual-hero"><img src={image} alt="" loading="lazy" /><div className="visual-hero-shade" /><div className="visual-hero-copy"><span className="eyebrow">COACHPULSE / TRAINING SPACE</span><h2>{t(title)}</h2><p>{t(subtitle)}</p></div><div className="visual-hero-mark" aria-hidden="true"><span>CP</span></div></section> }
function exerciseMediaUrl(value: unknown) { try { const url = new URL(stringField(value, 'videoUrl') || ''); return url.protocol === 'https:' ? url : null } catch { return null } }
function ExerciseVideo({ value }: { value: unknown }) {
  const url = exerciseMediaUrl(value)
  if (!url) return <p className="exercise-video-unavailable">No demonstration video is available for this exercise yet.</p>
  if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) return <video className="exercise-video-player" controls preload="metadata" playsInline src={url.href} aria-label={`${stringField(value, 'name') ?? 'Exercise'} demonstration video`} />
  const youtubeId = url.hostname === 'youtu.be' ? url.pathname.slice(1) : ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname) ? url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.split('/').filter(Boolean).at(-1) : null
  const vimeoId = ['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(url.hostname) ? url.pathname.split('/').filter(Boolean).at(-1) : null
  const embedUrl = youtubeId && /^[\w-]{11}$/.test(youtubeId) ? `https://www.youtube-nocookie.com/embed/${youtubeId}` : vimeoId && /^\d+$/.test(vimeoId) ? `https://player.vimeo.com/video/${vimeoId}` : null
  return <div className="exercise-video-frame">{embedUrl ? <iframe src={embedUrl} title={`${stringField(value, 'name') ?? 'Exercise'} demonstration video`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : <a className="media-link" href={url.href} target="_blank" rel="noreferrer">Open exercise demonstration</a>}</div>
}
function ExerciseMedia({ value }: { value: unknown }) { return <section className="exercise-media"><div className="exercise-media-image"><img src="/media/exercise-training.jpg" alt="Strength training equipment" loading="lazy" /></div><div className="exercise-media-copy"><span className="eyebrow">MOVEMENT LIBRARY</span><h3>{stringField(value, 'name') ?? 'Exercise preview'}</h3><p>{stringField(value, 'muscleGroup') ?? 'Explore the selected movement and its training details.'}</p><ExerciseVideo value={value} /></div></section> }

function DashboardLegacy() {
  const query = useDashboard()
  if (query.isLoading) return <Loading />
  if (query.isError) return <ErrorState error={query.error} />
  const summary = query.data!
  return <Page title={'\u0646\u0638\u0631\u0629 \u0639\u0627\u0645\u0629'} subtitle={'\u0645\u0644\u062E\u0635 \u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0646\u0627\u062F\u064A'}><DashboardHero title="Build stronger coaching habits" subtitle="Your workspace at a glance: clients, revenue and the next actions that need your attention." image="/media/gym-workspace.jpg" /><div className="cards">
    <Metric label={'\u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0627\u0644\u0646\u0634\u0637\u0648\u0646'} value={summary.activeClients} /><Metric label={'\u0625\u064A\u0631\u0627\u062F \u0627\u0644\u0634\u0647\u0631'} value={summary.monthlyRevenue ?? '\u2014'} /><Metric label={'\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0642\u0627\u0631\u0628\u062A \u0639\u0644\u0649 \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621'} value={summary.expiringSubscriptionsCount} />
  </div><section className="panel"><h2>التيبيهات</h2><p>Check-ins للمراجعة: {summary.alerts.pendingCheckIns ?? '—'}  · دفعات للتأكيد: {summary.alerts.pendingPayments ?? '—'}  · رسائل غير مقروءة: {summary.alerts.unreadMessages ?? '—'}</p></section></Page>
}
function Dashboard() {
  const query = useDashboard()
  const me = useMe()
  const { language, t } = useLanguage()
  if (window.location.protocol === 'file:') return <DashboardLegacy />
  if (query.isLoading) return <Loading />
  if (query.isError) return <ErrorState error={query.error} />
  const summary = query.data!
  const isOwner = me.data?.role === 'TenantOwner'
  const actions = isOwner
    ? [
      { to: '/app/clients', icon: Users, label: 'Manage clients', detail: 'Track club registrations and client progress.' },
      { to: '/app/coaches', icon: Building2, label: 'Coaching team', detail: 'Manage coaches and balance client assignments.' },
      { to: '/app/programs', icon: ClipboardList, label: 'Training programs', detail: 'Create training plans and assign them to clients.' },
      { to: '/app/exercises', icon: Dumbbell, label: 'Exercise library', detail: 'Manage exercises and demonstration videos.' },
      { to: '/app/meal-plans', icon: Salad, label: 'Meal plans', detail: 'Create nutrition plans and assign them to clients.' },
      { to: '/app/plans', icon: CreditCard, label: 'Membership plans', detail: 'Set prices and access periods for your clients.' },
      { to: '/app/subscriptions', icon: ClipboardList, label: 'Subscriptions', detail: 'Track active memberships and upcoming renewals.' },
      { to: '/app/payments', icon: CreditCard, label: 'Payments', detail: 'Review transfers and record cash payments.' },
      { to: '/app/analytics', icon: Activity, label: 'Club analytics', detail: 'Review business performance and activity.' },
    ]
    : [
      { to: '/app/clients', icon: Users, label: 'My clients', detail: 'Open client profiles and follow their progress.' },
      { to: '/app/programs', icon: ClipboardList, label: 'Training programs', detail: 'Build programs and assign them to clients.' },
      { to: '/app/checkins-review', icon: Activity, label: 'Check-in reviews', detail: 'Review client measurements and notes.' },
      { to: '/app/conversations', icon: Users, label: 'Client messages', detail: 'Follow conversations and reply in one place.' },
    ]
  return <Page title={isOwner ? 'Club dashboard' : 'Coach dashboard'} subtitle={isOwner ? 'Track clients, your team and club performance from here.' : 'Track your clients, programs and check-ins from here.'}>
    <section className="dashboard-welcome"><div><span className="eyebrow">{new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en', { dateStyle: 'full' }).format(new Date())}</span><h2>{t(isOwner ? 'Your training space, all in one place' : 'Welcome to your workspace')}</h2><p>{t(isOwner ? 'A quick view of activity, subscriptions and important tasks.' : 'Everything you need to coach clients and follow their progress.')}</p></div><Link to={isOwner ? '/app/clients' : '/app/checkins-review'} className="primary-link"><Users size={16} />{t(isOwner ? 'Manage clients' : 'Review check-ins')}</Link></section>
    <div className="cards"><Metric label={t('Active clients')} value={summary.activeClients} /><Metric label={t('Monthly revenue')} value={summary.monthlyRevenue ?? '—'} /><Metric label={t('Subscriptions expiring soon')} value={summary.expiringSubscriptionsCount} /></div>
    <section className="workspace-quick-actions"><div className="workspace-section-heading"><div><span className="eyebrow">{t('COACHPULSE / WORKSPACE')}</span><h2>{t(isOwner ? 'Manage your club' : 'Quick access')}</h2><p>{t(isOwner ? 'Choose a task to keep your club running smoothly.' : 'Start with the next task for your clients.')}</p></div></div>
      <div className="workspace-action-grid">{actions.map(({ to, icon: Icon, label, detail }) => <Link className="workspace-action-card" to={to} key={to}><span className="workspace-action-icon"><Icon size={19} /></span><span className="workspace-action-copy"><strong>{t(label)}</strong><small>{t(detail)}</small></span><ArrowUpLeft size={17} className="workspace-action-arrow" /></Link>)}</div>
    </section>
    <section className="workspace-alerts"><div className="workspace-section-heading"><div><span className="eyebrow">{t('COACHPULSE / UPDATES')}</span><h2>{t('Needs your attention')}</h2></div></div><div className="workspace-alert-grid"><Link to="/app/checkins-review"><span>{t('Check-ins waiting for review')}</span><strong>{summary.alerts.pendingCheckIns ?? 0}</strong></Link>{isOwner && <Link to="/app/payments"><span>{t('Payments waiting for review')}</span><strong>{summary.alerts.pendingPayments ?? 0}</strong></Link>}<Link to="/app/conversations"><span>{t('Unread messages')}</span><strong>{summary.alerts.unreadMessages ?? 0}</strong></Link></div></section>
  </Page>
}
function Metric({ label, value }: { label: string; value: number | string }) { return <article className="metric"><span>{label}</span><strong>{value}</strong></article> }
function responseId(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (typeof record.generatedProgramId === 'string') return record.generatedProgramId
  if (typeof record.id === 'string') return record.id
  if (typeof record.Id === 'string') return record.Id
  for (const key of ['plan', 'Plan', 'program', 'Program', 'mealPlan', 'MealPlan', 'generatedProgram', 'GeneratedProgram', 'invitation', 'Invitation', 'file', 'File']) {
    const nested = record[key]
    if (nested && typeof nested === 'object') { const nestedRecord = nested as Record<string, unknown>; if (typeof nestedRecord.id === 'string') return nestedRecord.id; if (typeof nestedRecord.Id === 'string') return nestedRecord.Id }
  }
  return null
}
function CoachPrograms() {
  const cache = useQueryClient()
  const { t } = useLanguage()
  const [searchParams] = useSearchParams()
  const query = useQuery({ queryKey: ['programs'], queryFn: () => apiFetch<unknown>('/programs?page=1&pageSize=100') })
  const clients = useClients(1, 100)
  const [title, setTitle] = useState('')
  const [durationDays, setDurationDays] = useState(28)
  const [programId, setProgramId] = useState(() => searchParams.get('programId') ?? '')
  const [clientId, setClientId] = useState('')
  const [startDate, setStartDate] = useState(() => { const now = new Date(); return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10) })
  const [message, setMessage] = useState('')
  const [assignmentMessage, setAssignmentMessage] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [creating, setCreating] = useState(false)
  const programs = objectItems(query.data)
  const selectedExercises = useQuery({ queryKey: ['program', programId, 'exercises'], queryFn: () => apiFetch<unknown>(`/programs/${programId}/exercises?page=1&pageSize=100`), enabled: Boolean(programId) })
  const hasExercises = objectItems(selectedExercises.data).length > 0
  const create = async (event: React.FormEvent) => { event.preventDefault(); if (creating) return; setCreating(true); try { const result = await apiFetch<unknown>('/programs', { method: 'POST', body: JSON.stringify({ title, durationDays, isTemplate: false } satisfies Schema<'CreateProgramRequest'>) }); setProgramId(responseId(result) ?? ''); setTitle(''); setMessage('Draft created. Add exercises, then assign it to a client.'); await cache.invalidateQueries({ queryKey: ['programs'] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create program.') } finally { setCreating(false) } }
  const assign = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!programId || !clientId || assigning) return
    setAssigning(true)
    setAssignmentMessage('')
    // The API interprets this date in the tenant timezone; keep the selected calendar date intact.
    const body: Schema<'AssignProgramRequest'> = { clientId, startDate: `${startDate}T00:00:00` }
    try {
      await apiFetch<unknown>(`/programs/${programId}/assign`, { method: 'PUT', body: JSON.stringify(body) })
      setAssignmentMessage('Program assigned.')
      setClientId('')
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['programs'] }),
        cache.invalidateQueries({ queryKey: ['program', programId] }),
        cache.invalidateQueries({ queryKey: ['client-programs', clientId] })
      ])
    } catch (error) {
      setAssignmentMessage(error instanceof Error ? error.message : 'Could not assign program.')
    } finally { setAssigning(false) }
  }
  return <Page title={t('Training programs')} subtitle={t('Create a program, add its exercises, then assign it to a client.')}>
    <section className="panel"><h2>{t('Create a program')}</h2><form className="form-grid" onSubmit={event => void create(event)}><label>{t('Program name')}<Input value={title} onChange={event => setTitle(event.target.value)} required maxLength={160} placeholder={t('Example: Strength foundation')} /></label><label>{t('Duration in days')}<Input type="number" min={1} max={365} value={durationDays} onChange={event => setDurationDays(Number(event.target.value))} required /></label><Button type="submit" disabled={creating}>{t(creating ? 'Creating…' : 'Create draft')}</Button></form>{message && <p role="status" className="form-feedback">{t(message)}</p>}{programId && <div className="program-next-step"><div className="section-heading"><div><strong>{t('Program setup')}</strong><p>{hasExercises ? t('Program exercises are ready. Assign this program when you are ready.') : t('Step 1 of 2: add at least one exercise. Then assign the program to a client.')}</p></div><Button className="secondary-button" type="button" onClick={() => setProgramId('')}>{t('Close details')}</Button></div><ProgramActions id={programId} onProgramCreated={setProgramId} />{hasExercises ? <form className="form-grid program-assign-form" onSubmit={event => void assign(event)}><h3>{t('Step 2: assign to a client')}</h3><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={clients.data} /><label>{t('Start date')}<Input type="date" value={startDate} onChange={event => setStartDate(event.target.value)} required /></label><Button disabled={!clientId || assigning}>{t(assigning ? 'Assigning...' : 'Assign program')}</Button>{assignmentMessage && <p className="form-feedback assignment-feedback" role="status">{t(assignmentMessage)}</p>}</form> : <div className="empty-state">{selectedExercises.isLoading ? t('Loading program exercises…') : t('Add an exercise above to unlock assignment.')}</div>}</div>}</section>
    <section className="panel"><div className="section-heading"><div><h2>{t('Workspace programs')}</h2><p>{t('Open a program to review or edit it. Status and assignment are shown below.')}</p></div><span className="count-badge">{programs.length} {t('programs')}</span></div>{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : programs.length === 0 ? <div className="empty-state">{t('No programs yet. Create your first draft above.')}</div> : <div className="program-card-grid">{programs.map((item, index) => { const id = String(item.id ?? ''); return <article className="program-list-card" key={id || index}><div><span className={'subscription-status status-' + String(item.status ?? 'draft').toLowerCase()}>{t(String(item.status ?? 'Draft'))}</span><h3>{String(item.title ?? item.name ?? t('Training program'))}</h3><small>{item.durationDays == null ? t('Duration not set') : `${String(item.durationDays)} ${t('days')}`}</small><p>{item.clientName ? `${t('Assigned to')}: ${String(item.clientName)}` : t('Not assigned')}</p></div><Button type="button" onClick={() => setProgramId(id)} disabled={!id}>{t('Manage')}</Button></article> })}</div>}</section>
  </Page>
}function ProgramActions({ id, onProgramCreated }: { id: string; onProgramCreated: (id: string) => void }) {
  const cache = useQueryClient()
  const { t } = useLanguage()
  const clients = useClients()
  const detail = useQuery({ queryKey: ['program', id], queryFn: () => apiFetch<unknown>(`/programs/${id}`), enabled: Boolean(id) })
  const programExercises = useQuery({ queryKey: ['program', id, 'exercises'], queryFn: () => apiFetch<unknown>(`/programs/${id}/exercises?page=1&pageSize=100`), enabled: Boolean(id) })
  const [rowVersion, setRowVersion] = useState('')
  const [title, setTitle] = useState('')
  const [durationDays, setDurationDays] = useState('28')
  const [exerciseId, setExerciseId] = useState('')
  const [sets, setSets] = useState('3')
  const [reps, setReps] = useState('10-12')
  const [day, setDay] = useState('1')
  const [message, setMessage] = useState('')
  const [templateId, setTemplateId] = useState('')
  const [templateClientId, setTemplateClientId] = useState('')
  const [programExerciseId, setProgramExerciseId] = useState('')
  const [exerciseRowVersion, setExerciseRowVersion] = useState('')
  const [exerciseIdsOrder, setExerciseIdsOrder] = useState('')
  const templates = useQuery({ queryKey: ['program-templates'], queryFn: () => apiFetch<unknown>('/programs/templates') })
  const exercises = useQuery({ queryKey: ['exercises', 'selector'], queryFn: () => apiFetch<unknown>('/exercises?page=1&pageSize=100') })
  useEffect(() => {
    if (detail.data && typeof detail.data === 'object') {
      const value = detail.data as Record<string, unknown>
      if (typeof value.rowVersion === 'string') setRowVersion(value.rowVersion)
      if (typeof value.title === 'string') setTitle(value.title)
      if (typeof value.durationDays === 'number') setDurationDays(String(value.durationDays))
    }
    const firstExercise = nestedRecords(programExercises.data).find(item => typeof item.rowVersion === 'string')
    if (firstExercise?.rowVersion && typeof firstExercise.rowVersion === 'string') setExerciseRowVersion(firstExercise.rowVersion)
  }, [detail.data, programExercises.data])
  const update = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'ProgramUpdateRequest'> = { title, durationDays: Number(durationDays), rowVersion }; try { await apiFetch<void>(`/programs/${id}`, { method: 'PUT', body: JSON.stringify(body) }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C."); await cache.invalidateQueries({ queryKey: ['program', id] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C.") } }
  const addExercise = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'AddProgramExerciseRequest'> = { exerciseId, sets: Number(sets), reps, day: Number(day), rowVersion }; try { await apiFetch<unknown>(`/programs/${id}/exercises`, { method: 'POST', body: JSON.stringify(body) }); setExerciseId(''); setSets('3'); setReps('10-12'); setDay('1'); setMessage("\u062A\u0645\u062A \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0644\u0644\u0628\u0631\u0646\u0627\u0645\u062C."); await cache.invalidateQueries({ queryKey: ['program', id] }); await cache.invalidateQueries({ queryKey: ['program', id, 'exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631\u062A \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u062A\u0645\u0631\u064A\u0646.") } }
  const act = async (action: 'archive' | 'duplicate' | 'delete') => { if (action === 'delete' && !window.confirm(t('Delete this draft?'))) return; try { if (action === 'archive') await apiFetch<void>('/programs/' + id + '/archive', { method: 'PUT', body: JSON.stringify({ rowVersion } satisfies Schema<'ProgramVersionRequest'>) }); else if (action === 'duplicate') await apiFetch<unknown>('/programs/' + id + '/duplicate', { method: 'POST' }); else await apiFetch<void>('/programs/' + id, { method: 'DELETE', body: JSON.stringify({ rowVersion } satisfies Schema<'ProgramVersionRequest'>) }); setMessage(action === 'delete' ? 'Draft deleted.' : action === 'archive' ? 'Program archived.' : 'Program duplicated.'); await cache.invalidateQueries({ queryKey: ['programs'] }); await cache.invalidateQueries({ queryKey: ['program', id] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not complete the program action.') } }
  const saveTemplate = async () => { try { const body: Schema<'CreateProgramRequest'> = { title: title.trim() || stringField(detail.data, 'title') || '' }; await apiFetch<unknown>(`/programs/${id}/save-as-template`, { method: 'POST', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['program-templates'] }); setMessage("\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C \u0643\u0642\u0627\u0644\u0628.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u0642\u0627\u0644\u0628.") } }
  const createFromTemplate = async () => { if (!templateId || !templateClientId) return; const body: Schema<'CreateProgramFromTemplateRequest'> = { clientId: templateClientId }; try { const created = await apiFetch<unknown>(`/programs/${templateId}/from-template`, { method: 'POST', body: JSON.stringify(body) }); const newId = responseId(created); await cache.invalidateQueries({ queryKey: ['programs'] }); setTemplateId(''); setTemplateClientId(''); if (newId) { onProgramCreated(newId); setMessage("\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C. \u062A\u0645 \u0627\u0633\u0646\u0627\u062F\u0647 \u0644\u0644\u0639\u0645\u064A\u0644 \u0627\u0644\u0645\u062E\u062A\u0627\u0631.") } else setMessage("\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C \u0645\u0646 \u0627\u0644\u0642\u0627\u0644\u0628. \u0627\u0641\u062A\u062D\u0647 \u0645\u0646 \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0628\u0631\u0627\u0645\u062C.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C \u0645\u0646 \u0627\u0644\u0642\u0627\u0644\u0628.") } }
  const editExercise = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); const body: Schema<'ProgramExerciseUpdateRequest'> = { sets: Number(form.get('sets')), reps: String(form.get('reps') ?? ''), restSeconds: Number(form.get('restSeconds')), dayNumber: Number(form.get('dayNumber')), rowVersion: exerciseRowVersion || null }; try { await apiFetch<void>(`/programs/${id}/exercises/${programExerciseId}`, { method: 'PUT', body: JSON.stringify(body) }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0648\u062A\u062D\u062F\u064A\u062B \u0646\u0633\u062E\u0629 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C."); await cache.invalidateQueries({ queryKey: ['program', id] }); await cache.invalidateQueries({ queryKey: ['program', id, 'exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u062A\u0645\u0631\u064A\u0646 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C.") } }
  const removeExercise = async () => { if (!programExerciseId || !window.confirm("\u062D\u0630\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0645\u0646 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C\u061F")) return; try { await apiFetch<void>(`/programs/${id}/exercises/${programExerciseId}`, { method: 'DELETE', body: JSON.stringify({ rowVersion: exerciseRowVersion || null } satisfies Schema<'ProgramVersionRequest'>) }); setMessage("\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0645\u0646 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C."); await cache.invalidateQueries({ queryKey: ['program', id] }); await cache.invalidateQueries({ queryKey: ['program', id, 'exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u062A\u0645\u0631\u064A\u0646 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C.") } }
  const reorderExercises = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const body: Schema<'ReorderProgramExercisesRequest'> = { dayNumber: Number(day), programExerciseIds: exerciseIdsOrder.split(',').map(value => value.trim()).filter(Boolean), rowVersion: exerciseRowVersion || null }; try { await apiFetch<void>(`/programs/${id}/exercises/reorder`, { method: 'PUT', body: JSON.stringify(body) }); setMessage("\u062A\u0645 \u062D\u0641\u0638 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646."); await cache.invalidateQueries({ queryKey: ['program', id] }); await cache.invalidateQueries({ queryKey: ['program', id, 'exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646.") } }
  const program = detail.data && typeof detail.data === 'object' ? detail.data as Record<string, unknown> : {}
  const exerciseRows = objectItems(programExercises.data)
  if (detail.isLoading) return <Loading />
  return <section className="nested-panel">
    <header className="section-heading"><div><span className="eyebrow">{t('Program details')}</span><h3>{String(program.title ?? t('Training program'))}</h3></div><span className="subscription-status">{t(String(program.status ?? 'Draft'))}</span></header>
    {detail.isError ? <ErrorState error={detail.error} /> : <dl className="data-grid program-summary"><div className="data-field"><dt>{t('Duration in days')}</dt><dd>{program.durationDays == null ? '\u2014' : <DataValue value={program.durationDays} />}</dd></div><div className="data-field"><dt>{t('Start date')}</dt><dd><DataValue value={program.startDate} /></dd></div><div className="data-field"><dt>{t('Client')}</dt><dd>{String(program.clientName ?? t('Not assigned'))}</dd></div></dl>}
    <section className="program-exercises-section"><h4>{t('Program exercises')}</h4>{programExercises.isLoading ? <Loading /> : programExercises.isError ? <ErrorState error={programExercises.error} /> : exerciseRows.length === 0 ? <p className="empty-state">{t('No exercises added yet.')}</p> : <div className="admin-table-scroll"><UiTable className="admin-table"><TableHead><TableRow><TableHeaderCell>{t('Exercise')}</TableHeaderCell><TableHeaderCell>{t('Day')}</TableHeaderCell><TableHeaderCell>{t('Sets')}</TableHeaderCell><TableHeaderCell>{t('Reps')}</TableHeaderCell><TableHeaderCell>{t('Rest seconds')}</TableHeaderCell></TableRow></TableHead><TableBody>{exerciseRows.map((item, index) => <TableRow key={String(item.programExerciseId ?? item.id ?? index)}><TableCell>{String(item.exerciseName ?? item.name ?? t('Exercise'))}</TableCell><TableCell>{String(item.dayNumber ?? item.day ?? '\u2014')}</TableCell><TableCell>{String(item.sets ?? '\u2014')}</TableCell><TableCell>{String(item.reps ?? '\u2014')}</TableCell><TableCell>{String(item.restSeconds ?? '\u2014')}</TableCell></TableRow>)}</TableBody></UiTable></div>}</section>
    <div className="program-editor-grid"><form className="form-grid" onSubmit={event => void update(event)}><h4>{t('Edit program')}</h4><label>{t('Program name')}<Input value={title} onChange={event => setTitle(event.target.value)} required maxLength={160} /></label><label>{t('Duration in days')}<Input type="number" min="1" max="365" value={durationDays} onChange={event => setDurationDays(event.target.value)} required /></label><Button>{t('Save changes')}</Button></form>
    <form className="form-grid" onSubmit={event => void addExercise(event)}><h4>{t('Add an exercise')}</h4><EntitySelect label={t('Exercise')} value={exerciseId} onChange={setExerciseId} data={exercises.data} /><label>{t('Sets')}<Input type="number" min="1" max="20" value={sets} onChange={event => setSets(event.target.value)} required /></label><label>{t('Reps')}<Input value={reps} onChange={event => setReps(event.target.value)} required /></label><label>{t('Day number')}<Input type="number" min="1" max={Number(durationDays)} value={day} onChange={event => setDay(event.target.value)} required /></label><Button disabled={!exerciseId}>{t('Add exercise')}</Button></form></div>
    <form className="form-grid" onSubmit={event => void editExercise(event)}><h4>{t('Edit a program exercise')}</h4><EntitySelect label={t('Choose an exercise to edit')} value={programExerciseId} onChange={setProgramExerciseId} data={programExercises.data} /><label>{t('Sets')}<Input name="sets" type="number" min="1" max="20" defaultValue="3" /></label><label>{t('Reps')}<Input name="reps" defaultValue="10-12" /></label><label>{t('Rest seconds')}<Input name="restSeconds" type="number" min="0" max="600" defaultValue="60" /></label><label>{t('Day number')}<Input name="dayNumber" type="number" min="1" max={Number(durationDays)} defaultValue={day} /></label><div className="actions"><Button disabled={!programExerciseId}>{t('Save exercise changes')}</Button><Button type="button" className="danger" disabled={!programExerciseId} onClick={() => void removeExercise()}>{t('Delete exercise')}</Button></div></form>
    <form className="form-grid" onSubmit={event => void reorderExercises(event)}><h4>{t('Reorder exercises')}</h4><label>{t('Day number')}<Input type="number" min="1" max={Number(durationDays)} value={day} onChange={event => setDay(event.target.value)} /></label><label>{t('Exercise order')}<Select multiple value={exerciseIdsOrder.split(',').filter(Boolean)} onChange={event => setExerciseIdsOrder(Array.from(event.target.selectedOptions, option => option.value).join(','))}>{exerciseRows.map((item, index) => { const optionId = String(item.programExerciseId ?? item.id ?? ''); return <option key={optionId || index} value={optionId}>{String(item.exerciseName ?? item.name ?? `${t('Exercise')} ${index + 1}`)}</option> })}</Select></label><Button>{t('Save order')}</Button></form>
    <div className="actions program-actions"><Button onClick={() => void act('archive')}>{t('Archive program')}</Button><Button onClick={() => void act('duplicate')}>{t('Duplicate program')}</Button><Button className="danger" onClick={() => void act('delete')}>{t('Delete draft')}</Button><Button onClick={() => void saveTemplate()}>{t('Save as template')}</Button></div>
    <section className="program-templates"><h4>{t('Templates')}</h4>{templates.isLoading ? <Loading /> : templates.isError ? <ErrorState error={templates.error} /> : objectItems(templates.data).length === 0 ? <p className="empty-state">{t('No templates available.')}</p> : null}<form className="form-grid" onSubmit={event => { event.preventDefault(); void createFromTemplate() }}><EntitySelect label={t('Choose a template')} value={templateId} onChange={setTemplateId} data={templates.data} /><EntitySelect label={t('Client')} value={templateClientId} onChange={setTemplateClientId} data={clients.data} /><Button disabled={!templateId || !templateClientId}>{t('Create program from template')}</Button></form></section>
    {message && <p role="status" className="form-feedback">{t(message)}</p>}
  </section>
}
function ExerciseLibrary() {
  const cache = useQueryClient()
  const { t } = useLanguage()
  const [name, setName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState('')
  const [equipment, setEquipment] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [search, setSearch] = useState('')
  const [exerciseId, setExerciseId] = useState('')
  const [editName, setEditName] = useState('')
  const [editMuscleGroup, setEditMuscleGroup] = useState('')
  const [editEquipment, setEditEquipment] = useState('')
  const [editVideoUrl, setEditVideoUrl] = useState('')
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState('')
  const query = useQuery({ queryKey: ['exercises', muscleGroup, equipment, search, page], queryFn: () => apiFetch<unknown>(`/exercises?page=${page}&pageSize=20&muscleGroup=${encodeURIComponent(muscleGroup)}&equipment=${encodeURIComponent(equipment)}&search=${encodeURIComponent(search)}`) })
  const meta = useQuery({ queryKey: ['exercises', 'meta'], queryFn: () => apiFetch<unknown>('/exercises/meta') })
  const detail = useQuery({ queryKey: ['exercise', exerciseId], queryFn: () => apiFetch<unknown>(`/exercises/${exerciseId}`), enabled: Boolean(exerciseId) })
  const rows = objectItems(query.data)
  const metaValue = meta.data && typeof meta.data === 'object' ? meta.data as Record<string, unknown> : {}
  const muscleGroups = Array.isArray(metaValue.muscleGroups) ? metaValue.muscleGroups.filter((item): item is string => typeof item === 'string') : []
  const equipmentOptions = Array.isArray(metaValue.equipment) ? metaValue.equipment.filter((item): item is string => typeof item === 'string') : []
  const total = Number((query.data as Record<string, unknown> | undefined)?.totalCount ?? (query.data as Record<string, unknown> | undefined)?.total ?? rows.length)
  const edit = detail.data && typeof detail.data === 'object' ? detail.data as Record<string, unknown> : null
  useEffect(() => {
    if (!detail.data || typeof detail.data !== 'object') return
    const selected = detail.data as Record<string, unknown>
    setEditName(String(selected.name ?? ''))
    setEditMuscleGroup(String(selected.muscleGroup ?? ''))
    setEditEquipment(String(selected.equipment ?? ''))
    setEditVideoUrl(String(selected.videoUrl ?? ''))
  }, [detail.data])
  const add = async (event: React.FormEvent) => {
    event.preventDefault()
    const body: Schema<'CreateExerciseRequest'> = { name: name.trim(), muscleGroup: muscleGroup.trim(), equipment: equipment.trim() || null, videoUrl: videoUrl.trim() || null }
    try {
      await apiFetch<unknown>('/exercises', { method: 'POST', body: JSON.stringify(body) })
      setName(''); setMuscleGroup(''); setEquipment(''); setVideoUrl('')
      setMessage('Exercise added to your library.')
      await cache.invalidateQueries({ queryKey: ['exercises'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not add the exercise.') }
  }
  const update = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!exerciseId) return
    const body: Schema<'ExerciseRequest'> = { name: editName.trim(), muscleGroup: editMuscleGroup.trim(), equipment: editEquipment.trim() || null, videoUrl: editVideoUrl.trim() || null }
    try {
      await apiFetch<void>(`/exercises/${exerciseId}`, { method: 'PUT', body: JSON.stringify(body) })
      setMessage('Exercise details saved.')
      await cache.invalidateQueries({ queryKey: ['exercise', exerciseId] })
      await cache.invalidateQueries({ queryKey: ['exercises'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save the exercise.') }
  }
  const remove = async () => {
    if (!exerciseId || !window.confirm(t('Delete this exercise?'))) return
    try {
      await apiFetch<void>(`/exercises/${exerciseId}`, { method: 'DELETE' })
      setMessage('Exercise deleted.')
      setExerciseId('')
      await cache.invalidateQueries({ queryKey: ['exercises'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not delete the exercise.') }
  }
  const choose = (id: string) => { setExerciseId(id); setMessage('') }
  return <Page title={t('Exercise library')} subtitle={t('Find, add, and maintain the exercises used in your training programs.')}>
    <section className="panel exercise-library-tools">
      <div className="section-heading"><div><h2>{t('Filter exercises')}</h2><p>{t('Narrow the library by muscle group, equipment, or name.')}</p></div><span className="count-badge">{t('Muscle groups')}: {muscleGroups.length} آ· {t('Equipment types')}: {equipmentOptions.length}</span></div>
      {meta.isError && <ErrorState error={meta.error} />}
      <div className="form-grid"><label>{t('Search exercises')}<Input value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder={t('Search by exercise name')} /></label><label>{t('Muscle group')}<Select value={muscleGroup} onChange={event => { setMuscleGroup(event.target.value); setPage(1) }}><option value="">{t('All muscle groups')}</option>{muscleGroups.map(option => <option value={option} key={option}>{option}</option>)}</Select></label><label>{t('Equipment')}<Select value={equipment} onChange={event => { setEquipment(event.target.value); setPage(1) }}><option value="">{t('All equipment')}</option>{equipmentOptions.map(option => <option value={option} key={option}>{option}</option>)}</Select></label></div>
    </section>
    <section className="panel"><div className="section-heading"><div><h2>{t('Add an exercise')}</h2><p>{t('Add a name and muscle group. An HTTPS video link is optional.')}</p></div></div><form className="form-grid" onSubmit={event => void add(event)}><label>{t('Exercise name')}<Input value={name} onChange={event => setName(event.target.value)} required maxLength={160} /></label><label>{t('Muscle group')}<Input list="exercise-muscle-groups" value={muscleGroup} onChange={event => setMuscleGroup(event.target.value)} required maxLength={80} /><datalist id="exercise-muscle-groups">{muscleGroups.map(option => <option value={option} key={option} />)}</datalist></label><label>{t('Equipment')}<Input list="exercise-equipment-options" value={equipment} onChange={event => setEquipment(event.target.value)} maxLength={80} /><datalist id="exercise-equipment-options">{equipmentOptions.map(option => <option value={option} key={option} />)}</datalist></label><label>{t('Video link (optional)')}<Input type="url" inputMode="url" value={videoUrl} onChange={event => setVideoUrl(event.target.value)} placeholder="https://..." /></label><Button type="submit" disabled={!name.trim() || !muscleGroup.trim()}>{t('Add exercise')}</Button></form>
    </section>
    {message && <p role="status" className="inline-notice">{t(message)}</p>}
    <section className="panel"><div className="section-heading"><div><h2>{t('Exercises')}</h2><p>{t('Select an exercise to view its video and edit its details.')}</p></div><span className="count-badge">{total} {t('exercises')}</span></div>{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : rows.length === 0 ? <div className="empty-state">{t('No exercises match these filters.')}</div> : <div className="program-card-grid exercise-card-grid exercise-library-grid">{rows.map((item, index) => { const id = String(item.id ?? ''); const selected = exerciseId === id; return <Button type="button" className={selected ? 'exercise-library-card selected' : 'exercise-library-card'} key={id || index} aria-pressed={selected} onClick={() => choose(id)}><span className="exercise-card-topline"><span className="exercise-card-icon" aria-hidden="true"><Activity size={20} /></span><span className="exercise-card-index">{String((page - 1) * 20 + index + 1).padStart(2, '0')}</span></span><span className="exercise-card-title">{String(item.name ?? t('Exercise'))}</span><span className="exercise-card-tags"><span><small>{t('Muscle')}</small><b>{String(item.muscleGroup ?? t('Not specified'))}</b></span><span><small>{t('Equipment')}</small><b>{String(item.equipment ?? t('Not specified'))}</b></span></span><span className="exercise-card-bottom">{(typeof item.videoUrl === 'string' && item.videoUrl.length > 0) ? <span className="exercise-video-indicator"><span aria-hidden="true">â–¶</span> {t('Video available')}</span> : <span className="exercise-video-indicator muted">{t('No video link')}</span>}<span className="exercise-card-open">{selected ? t('Selected') : t('View details')}</span></span></Button> })}</div>}
      <div className="pagination-actions"><Button type="button" className="secondary-button" onClick={() => setPage(current => Math.max(1, current - 1))} disabled={page <= 1}>{t('Previous')}</Button><span>{t('Page')} {page}</span><Button type="button" className="secondary-button" onClick={() => setPage(current => current + 1)} disabled={rows.length < 20 || page * 20 >= total}>{t('Next')}</Button></div>
    </section>
    {exerciseId && <section className="panel"><div className="section-heading"><div><h2>{t('Exercise details')}</h2><p>{t('Update its information, video link, or remove it from the library.')}</p></div><Button className="secondary-button" type="button" onClick={() => setExerciseId('')}>{t('Close details')}</Button></div>{detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : <>{edit?.videoUrl && <ExerciseMedia value={detail.data} />}<form className="form-grid" onSubmit={event => void update(event)}><label>{t('Exercise name')}<Input value={editName} onChange={event => setEditName(event.target.value)} required maxLength={160} /></label><label>{t('Muscle group')}<Input value={editMuscleGroup} onChange={event => setEditMuscleGroup(event.target.value)} required maxLength={80} /></label><label>{t('Equipment')}<Input value={editEquipment} onChange={event => setEditEquipment(event.target.value)} maxLength={80} /></label><label>{t('Video link (optional)')}<Input type="url" inputMode="url" value={editVideoUrl} onChange={event => setEditVideoUrl(event.target.value)} placeholder="https://..." /></label><div className="actions"><Button type="submit" disabled={!editName.trim() || !editMuscleGroup.trim()}>{t('Save changes')}</Button><Button type="button" className="danger" onClick={() => void remove()}>{t('Delete exercise')}</Button></div></form></>}</section>}
  </Page>
}function MealPlanWorkspace() {
  const cache = useQueryClient()
  const [searchParams] = useSearchParams()
  const query = useQuery({ queryKey: ['meal-plans'], queryFn: () => apiFetch<unknown>('/meal-plans?page=1&pageSize=100') })
  const [title, setTitle] = useState('')
  const [planId, setPlanId] = useState(() => searchParams.get('planId') ?? '')
  const [message, setMessage] = useState('')
  const plans = objectItems(query.data)
  const create = async (event: React.FormEvent) => { event.preventDefault(); try { const result = await apiFetch<unknown>('/meal-plans', { method: 'POST', body: JSON.stringify({ title, isTemplate: false } satisfies Schema<'MealPlanCreate'>) }); setPlanId(responseId(result) ?? ''); setTitle(''); setMessage('Draft created. Add meals and nutrition details, then assign it to a client.'); await cache.invalidateQueries({ queryKey: ['meal-plans'] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create meal plan.') } }
  return <Page title="Meal plans" subtitle="Create a meal plan, add nutrition details, and assign it to a client."><section className="panel"><h2>Create a meal plan</h2><form className="form-grid" onSubmit={event => void create(event)}><label>Plan name<Input value={title} onChange={event => setTitle(event.target.value)} required maxLength={160} placeholder="Example: Balanced nutrition" /></label><Button>Create draft</Button></form>{message && <p role="status" className="form-feedback">{message}</p>}</section><section className="panel"><div className="section-heading"><div><h2>Workspace meal plans</h2><p>Open a plan to manage meals or assign it.</p></div><span className="count-badge">{plans.length} plans</span></div>{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : plans.length===0 ? <div className="empty-state">No meal plans yet.</div> : <div className="program-card-grid">{plans.map((item,index)=>{const id=String(item.id??'');return <article className="program-list-card" key={id||index}><div><span className={'subscription-status status-'+String(item.status??'draft').toLowerCase()}>{String(item.status??'Draft')}</span><h3>{String(item.title??'Meal plan')}</h3><p>{item.clientName?`Client: ${String(item.clientName)}`:'Not assigned'}</p></div><Button type="button" onClick={()=>setPlanId(id)} disabled={!id}>Manage plan</Button></article>})}</div>}{planId && <MealPlanActions key={planId} id={planId} />}</section></Page>
}function MealPlanActions({ id }: { id: string }) {
  const cache = useQueryClient()
  const clients = useClients()
  const detail = useQuery({ queryKey: ['meal-plan', id], queryFn: () => apiFetch<unknown>(`/meal-plans/${id}`) })
  const mealOptions = { items: nestedRecords(detail.data).filter(meal => typeof meal.mealId === 'string' || typeof meal.mealName === 'string' || typeof meal.calories === 'number') }
  const [title, setTitle] = useState('')
  const [rowVersion, setRowVersion] = useState('')
  const [mealId, setMealId] = useState('')
  const [clientId, setClientId] = useState('')
  const [mealName, setMealName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (detail.data && typeof detail.data === 'object') {
      const value = detail.data as Record<string, unknown>
      if (typeof value.rowVersion === 'string') setRowVersion(value.rowVersion)
      if (typeof value.title === 'string') setTitle(value.title)
    }
  }, [detail.data])
  const update = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'MealPlanUpdate'> = { title, rowVersion }; try { await apiFetch<void>(`/meal-plans/${id}`, { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['meal-plan', id] }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062E\u0637\u0629.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062E\u0637\u0629.") } }
  const addMeal = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'MealRequest'> = { name: mealName, calories: Number(calories), protein: Number(protein), carbs: Number(carbs), fat: Number(fat) }; try { await apiFetch<unknown>(`/meal-plans/${id}/meals`, { method: 'POST', body: JSON.stringify(body) }); setMealName(''); setCalories(''); setProtein(''); setCarbs(''); setFat(''); await cache.invalidateQueries({ queryKey: ['meal-plan', id] }); setMessage("\u062A\u0645\u062A \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u0648\u062C\u0628\u0629.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631\u062A \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u0648\u062C\u0628\u0629.") } }
  const updateMeal = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'MealRequest'> = { name: mealName, calories: Number(calories), protein: Number(protein), carbs: Number(carbs), fat: Number(fat) }; try { await apiFetch<void>(`/meal-plans/${id}/meals/${mealId}`, { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['meal-plan', id] }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0648\u062C\u0628\u0629.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0648\u062C\u0628\u0629.") } }
  const assign = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'MealPlanAssign'> = { clientId }; try { await apiFetch<void>(`/meal-plans/${id}/assign`, { method: 'PUT', body: JSON.stringify(body) }); setClientId(''); setMessage("\u062A\u0645 \u0625\u0633\u0646\u0627\u062F \u0627\u0644\u062E\u0637\u0629 \u0644\u0644\u0639\u0645\u064A\u0644.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u0625\u0633\u0646\u0627\u062F \u0627\u0644\u062E\u0637\u0629.") } }
  if (detail.isLoading) return <Loading />
  return <div className="nested-panel"><h3>{'\u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0644\u062E\u0637\u0629'}</h3>{detail.isError ? <ErrorState error={detail.error} /> : <JsonPanel value={detail.data} />}<form onSubmit={event => void update(event)}><label>{'\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u062E\u0637\u0629'}<Input value={title} onChange={event => setTitle(event.target.value)} required /></label><Button>{'\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062E\u0637\u0629'}</Button></form><form onSubmit={event => void addMeal(event)}><label>{'\u0627\u0633\u0645 \u0627\u0644\u0648\u062C\u0628\u0629'}<Input value={mealName} onChange={event => setMealName(event.target.value)} required /></label><label>{'\u0627\u0644\u0633\u0639\u0631\u0627\u062A'}<Input type="number" min="0" value={calories} onChange={event => setCalories(event.target.value)} /></label><label>Protein<Input type="number" min="0" value={protein} onChange={event => setProtein(event.target.value)} /></label><label>Carbs<Input type="number" min="0" value={carbs} onChange={event => setCarbs(event.target.value)} /></label><label>Fat<Input type="number" min="0" value={fat} onChange={event => setFat(event.target.value)} /></label><Button>{'\u0625\u0636\u0627\u0641\u0629 \u0648\u062C\u0628\u0629 \u0644\u0644\u062E\u0637\u0629'}</Button></form><form onSubmit={event => void updateMeal(event)}><EntitySelect label={'\u0627\u062E\u062A\u0631 \u0627\u0644\u0648\u062C\u0628\u0629'} value={mealId} onChange={setMealId} data={mealOptions} /><Button>{'\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0648\u062C\u0628\u0629'}</Button><Button type="button" className="danger" onClick={async () => { try { await apiFetch<void>(`/meal-plans/${id}/meals/${mealId}`, { method: 'DELETE' }); await cache.invalidateQueries({ queryKey: ['meal-plan', id] }); setMealId(''); setMessage("\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u0648\u062C\u0628\u0629.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u0627\u0644\u0648\u062C\u0628\u0629.") } }} disabled={!mealId}>{'\u062D\u0630\u0641 \u0627\u0644\u0648\u062C\u0628\u0629'}</Button></form><form onSubmit={event => void assign(event)}><EntitySelect label={'\u0627\u0644\u0639\u0645\u064A\u0644'} value={clientId} onChange={setClientId} data={clients.data} /><Button>{'\u0625\u0633\u0646\u0627\u062F \u0627\u0644\u062E\u0637\u0629'}</Button></form><div className="actions"><Button onClick={async () => { try { await apiFetch<void>(`/meal-plans/${id}`, { method: 'DELETE' }); setMessage("\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u062E\u0637\u0629.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u0627\u0644\u062E\u0637\u0629.") } }}>{'\u062D\u0630\u0641 \u0645\u0633\u0648\u062F\u0629'}</Button></div>{message && <p>{message}</p>}</div>
}
function TenantPlans() {
  const { t } = useLanguage()
  const cache = useQueryClient()
  const plans = useQuery({ queryKey: ['tenant', 'plans'], queryFn: () => apiFetch<unknown>('/plans') })
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [durationDays, setDurationDays] = useState('30')
  const [message, setMessage] = useState('')
  const [selectedPlanId, setSelectedPlanId] = useState('')
  const selectedPlan = useQuery({ queryKey: ['tenant', 'plan', selectedPlanId], queryFn: () => apiFetch<unknown>(`/plans/${selectedPlanId}`), enabled: Boolean(selectedPlanId) })
  const create = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'CreatePlanRequest'> = { name, price: Number(price), durationDays: Number(durationDays) }; try { await apiFetch<unknown>('/tenant/plans', { method: 'POST', body: JSON.stringify(body) }); setName(''); setPrice(''); setDurationDays('30'); setMessage(t('Plan created. Clients can now request it.')); await cache.invalidateQueries({ queryKey: ['tenant', 'plans'] }); await cache.invalidateQueries({ queryKey: ['public', 'plans'] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not create the plan.')) } }
  const update = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); const body: Schema<'PlanUpdate'> = { name: String(form.get('name') ?? ''), price: Number(form.get('price')), durationDays: Number(form.get('durationDays')) }; try { await apiFetch<void>(`/tenant/plans/${selectedPlanId}`, { method: 'PUT', body: JSON.stringify(body) }); setMessage(t('Plan updated. Existing subscriptions keep their original price and duration.')); await cache.invalidateQueries({ queryKey: ['tenant', 'plans'] }); await cache.invalidateQueries({ queryKey: ['tenant', 'plan', selectedPlanId] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not update the plan.')) } }
  const archive = async () => { if (!selectedPlanId || !window.confirm(t('Archive this plan? Clients can no longer request it.'))) return; try { await apiFetch<void>(`/tenant/plans/${selectedPlanId}/archive`, { method: 'PUT' }); setMessage(t('Plan archived. Existing subscriptions are unchanged.')); await cache.invalidateQueries({ queryKey: ['tenant', 'plans'] }); await cache.invalidateQueries({ queryKey: ['tenant', 'plan', selectedPlanId] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not archive the plan.')) } }
  const planRows = objectItems(plans.data)
  const selected = selectedPlan.data && typeof selectedPlan.data === 'object' ? selectedPlan.data as Record<string, unknown> : {}
  return <Page title={t('Plans')} subtitle={t('Create clear membership offers and manage what clients can request.')}>
    <section className="panel plan-setup-panel"><div className="section-heading"><div><span className="eyebrow">{t('STEP 1')}</span><h2>{t('Create a membership plan')}</h2><p>{t('Set the price and access period. Clients can request an active plan from their subscription page.')}</p></div></div>
      <form className="form-grid plan-create-form" onSubmit={event => void create(event)}><label>{t('Plan name')}<Input value={name} onChange={event => setName(event.target.value)} placeholder={t('Example: 12-week coaching')} maxLength={120} required /></label><label>{t('Price')}<Input type="number" min="0" step="0.01" value={price} onChange={event => setPrice(event.target.value)} required /></label><label>{t('Duration in days')}<Input type="number" min="1" max="3650" value={durationDays} onChange={event => setDurationDays(event.target.value)} required /></label><Button disabled={plans.isPending}>{t('Create plan')}</Button></form>{message && <p role="status" className="form-feedback">{message}</p>}
    </section>
    <section className="panel"><div className="section-heading"><div><span className="eyebrow">{t('STEP 2')}</span><h2>{t('Your membership plans')}</h2><p>{t('Active plans appear to clients. Existing subscriptions keep their original price and duration.')}</p></div><span className="count-badge">{planRows.length} {t('plans')}</span></div>
      {plans.isLoading ? <Loading /> : plans.isError ? <ErrorState error={plans.error} /> : planRows.length === 0 ? <div className="empty-state"><strong>{t('No plans yet')}</strong><p>{t('Create your first plan above. Then clients can request it and pay online, by InstaPay or through a recorded cash payment.')}</p></div> : <div className="owner-plan-grid">{planRows.map((plan,index) => { const id=String(plan.id??''); const currency=/^[A-Z]{3}$/.test(String(plan.currency??''))?String(plan.currency):'EGP'; return <article className="owner-plan-card" key={id||index}><div className="owner-plan-card-heading"><span className={'status-pill '+(plan.isActive===false?'':'positive')}>{t(plan.isActive===false?'Archived':'Active')}</span><strong>{String(plan.name??t('Membership plan'))}</strong></div><div className="owner-plan-price">{new Intl.NumberFormat(undefined,{style:'currency',currency}).format(Number(plan.price??0))}</div><p>{String(plan.durationDays??'—')} {t('days of access')}</p><Button type="button" className="secondary-button" onClick={()=>setSelectedPlanId(id)}>{t('Edit plan')}</Button></article> })}</div>}
    </section>
    <section className="panel"><div className="section-heading"><div><span className="eyebrow">{t('STEP 3')}</span><h2>{t('Edit or archive a plan')}</h2><p>{t('Archiving prevents new requests but preserves existing subscriptions.')}</p></div></div><EntitySelect label={t('Choose a plan')} value={selectedPlanId} onChange={setSelectedPlanId} data={plans.data} />{selectedPlan.isLoading&&selectedPlanId&&<Loading/>}{selectedPlan.isError&&<ErrorState error={selectedPlan.error}/>}<>{selectedPlanId&&selectedPlan.data&&<><form className="form-grid" key={selectedPlanId} onSubmit={event=>void update(event)}><label>{t('Plan name')}<Input name="name" defaultValue={String(selected.name??'')} required /></label><label>{t('Price')}<Input name="price" type="number" min="0" step="0.01" defaultValue={String(selected.price??'')} required /></label><label>{t('Duration in days')}<Input name="durationDays" type="number" min="1" max="3650" defaultValue={String(selected.durationDays??'')} required /></label><Button>{t('Save changes')}</Button></form><Button className="danger" onClick={()=>void archive()}>{t('Archive plan')}</Button></>}</></section>
    <section className="owner-flow-next"><div><strong>{t('Next: build your coaching offer')}</strong><p>{t('Add exercises and create training programs before assigning a program to a client.')}</p></div><Link className="secondary-button" to="/app/exercises">{t('Open exercise library')}</Link><Link className="primary-button" to="/app/subscriptions">{t('Manage subscriptions')}</Link></section>
  </Page>
}function Clients() {
  const { t } = useLanguage()
  const query = useClients()
  const me = useMe()
  const cache = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const invitations = useQuery({ queryKey: ['client-invitations'], queryFn: () => apiFetch<unknown>('/clients/invitations?page=1&pageSize=20') })
  const coaches = useQuery({ queryKey: ['tenant', 'coaches'], queryFn: () => apiFetch<unknown>('/tenant/coaches?page=1&pageSize=100'), enabled: me.data?.role === 'TenantOwner' })
  const [email, setEmail] = useState('')
  const [inviteName, setInviteName] = useState('')
  const [message, setMessage] = useState('')
  const [invitationToken, setInvitationToken] = useState('')
  const invite = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'CreateClientInvitationRequest'> = { email, name: inviteName || null }; try { const result = await apiFetch<unknown>('/clients/invite', { method: 'POST', body: JSON.stringify(body) }); setInvitationToken(result && typeof result === 'object' && 'invitationToken' in result && typeof result.invitationToken === 'string' ? result.invitationToken : ''); setEmail(''); setInviteName(''); setMessage("\u062A\u0645 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u062F\u0639\u0648\u0629."); await cache.invalidateQueries({ queryKey: queryKeys.clients }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u062F\u0639\u0648\u0629.") } }
  if (query.isLoading) return <Loading />
  if (query.isError) return <ErrorState error={query.error} />
  return <Page title={'\u0627\u0644\u0639\u0645\u0644\u0627\u0621'} subtitle={'\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0648\u0627\u0644\u062F\u0639\u0648\u0627\u062A \u0648\u0645\u062A\u0627\u0628\u0639\u0629 \u0645\u0633\u062A\u0648\u0649 \u0627\u0644\u0645\u062E\u0627\u0637\u0631'}><section className="panel"><h2>دعوة عميل</h2><form onSubmit={event => void invite(event)}><label>الاسم<Input value={inviteName} onChange={event => setInviteName(event.target.value)} /></label><label>البريد الإلكتروني<Input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label><Button>إرسال دعوة</Button></form>{message && <p>{message}</p>}{invitationToken && <p>رمز الدعوة للتطوير: <code>{invitationToken}</code> | <Link to={`/register/client?token=${encodeURIComponent(invitationToken)}`}>فتح تسجيل العميل</Link></p>}</section><section className="panel"><h2>الدعوات</h2>{invitations.isLoading ? <Loading /> : invitations.isError ? <ErrorState error={invitations.error} /> : objectItems(invitations.data).map(invitation => <InvitationRow key={stringField(invitation, 'id')} invitation={invitation} />)}</section>{me.data?.role === 'TenantOwner' && <section className="panel coach-team-entry"><div><h2>{t('Coach team')}</h2><p>{t('Manage staff access and assign clients to their responsible coach.')}</p></div><span className="count-badge">{objectItems(coaches.data).filter(row => row.role === 'CoachStaff').length} {t('coaches')}</span><Link className="primary-button" to="/app/team">{t('Manage coaches and assignments')}</Link></section>}<section className="panel table-wrap"><UiTable><TableHead><TableRow>{["\u0627\u0644\u0627\u0633\u0645", "\u0627\u0644\u0628\u0631\u064A\u062F", "\u0627\u0644\u062D\u0627\u0644\u0629", "\u0645\u0633\u062A\u0648\u0649 \u0627\u0644\u0645\u062E\u0627\u0637\u0631"].map(header => <TableHeaderCell key={header}>{header}</TableHeaderCell>)}</TableRow></TableHead><TableBody>{(query.data?.items ?? []).map(client => <TableRow key={client.id} onClick={() => setSelectedId(client.id ?? null)} className="clickable"><TableCell>{client.name ?? '—'}</TableCell><TableCell>{client.email ?? '—'}</TableCell><TableCell>{client.status ?? '—'}</TableCell><TableCell>{client.riskLevel ?? '—'}</TableCell></TableRow>)}</TableBody></UiTable></section>{selectedId && <><ClientDetails id={selectedId} canAssignCoach={me.data?.role === 'TenantOwner'} /><ClientEditActions id={selectedId} /><ClientAdditionalReads id={selectedId} /></>}</Page>
}
function InvitationRow({ invitation }: { invitation: Record<string, unknown> }) {
  const cache = useQueryClient()
  const id = stringField(invitation, 'id')
  const update = async (action: 'resend' | 'delete') => { if (!id) return; try { if (action === 'resend') await apiFetch<void>(`/clients/invitations/${id}/resend`, { method: 'POST' }); else await apiFetch<void>(`/clients/invitations/${id}`, { method: 'DELETE' }); await cache.invalidateQueries({ queryKey: ['client-invitations'] }) } catch (error) { window.alert(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062F\u0639\u0648\u0629.") } }
  return <div className="invitation-row"><span>{stringField(invitation, 'email') ?? '—'} · {stringField(invitation, 'status') ?? '—'}</span>{stringField(invitation, 'status') === 'Pending' && <><Button onClick={() => void update('resend')}>إعادة الإرسال</Button><Button onClick={() => void update('delete')}>إلغاء الدعوة</Button></>}</div>
}

function CoachTeamWorkspace() {
  const me = useMe(); const cache = useQueryClient(); const { t } = useLanguage()
  const coaches = useQuery({ queryKey: ['tenant', 'coaches'], queryFn: () => apiFetch<unknown>('/tenant/coaches?page=1&pageSize=100'), enabled: me.data?.role === 'TenantOwner' })
  const clientsQuery = useClients(1, 100)
  const [coachId, setCoachId] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [displayName, setDisplayName] = useState(''); const [editEmail, setEditEmail] = useState(''); const [clientId, setClientId] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false)
  const detail = useQuery({ queryKey: ['tenant', 'coach', coachId], queryFn: () => apiFetch<unknown>(`/tenant/coaches/${coachId}`), enabled: Boolean(coachId) && me.data?.role === 'TenantOwner' })
  const assignedResponse = useQuery({ queryKey: ['tenant', 'coach', coachId, 'clients'], queryFn: () => apiFetch<unknown>(`/tenant/coaches/${coachId}/clients?page=1&pageSize=100`), enabled: Boolean(coachId) && me.data?.role === 'TenantOwner' })
  const staff = objectItems(coaches.data).filter(row => row.role === 'CoachStaff'); const allClients = objectItems(clientsQuery.data); const selected = staff.find(row => String(row.id ?? '') === coachId)
  const assigned = allClients.filter(row => String(row.coachId ?? '') === coachId); const available = allClients.filter(row => String(row.coachId ?? '') !== coachId && String(row.status ?? 'Active') !== 'Archived')
  useEffect(() => { const row = detail.data && typeof detail.data === 'object' ? detail.data as Record<string, unknown> : null; setDisplayName(String(row?.name ?? '')); setEditEmail(String(row?.email ?? '')) }, [coachId, detail.data])
  if (me.data?.role !== 'TenantOwner') return <Navigate to="/app/dashboard" replace />
  const create = async (event: React.FormEvent) => { event.preventDefault(); setBusy(true); setMessage(''); try { await apiFetch<void>('/tenant/coaches', { method: 'POST', body: JSON.stringify({ email, password } satisfies Schema<'CreateCoachRequest'>) }); setEmail(''); setPassword(''); setMessage('Coach added successfully.'); await cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not add the coach.') } finally { setBusy(false) } }
  const save = async (event: React.FormEvent) => { event.preventDefault(); setBusy(true); try { await apiFetch<void>(`/tenant/coaches/${coachId}`, { method: 'PUT', body: JSON.stringify({ name: displayName || null, email: editEmail || null } satisfies Schema<'UpdateCoachRequest'>) }); setMessage('Coach details saved.'); await Promise.all([cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }), cache.invalidateQueries({ queryKey: ['tenant', 'coach', coachId] })]) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save coach details.') } finally { setBusy(false) } }
  const setAccess = async (action: 'activate' | 'deactivate') => { setBusy(true); try { await apiFetch<void>(`/tenant/coaches/${coachId}/${action}`, { method: 'PUT' }); setMessage(action === 'activate' ? 'Coach access enabled.' : 'Coach access paused.'); await Promise.all([cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }), cache.invalidateQueries({ queryKey: ['tenant', 'coach', coachId] })]) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not change coach access.') } finally { setBusy(false) } }
  const assign = async (event: React.FormEvent) => { event.preventDefault(); if (!clientId || busy) return; setBusy(true); try { await apiFetch<void>(`/clients/${clientId}/assign-coach`, { method: 'PUT', body: JSON.stringify({ coachId } satisfies Schema<'AssignCoachRequest'>) }); setMessage('Client assigned to this coach.'); setClientId(''); await Promise.all([cache.invalidateQueries({ queryKey: queryKeys.clients }), cache.invalidateQueries({ queryKey: ['tenant', 'coach', coachId, 'clients'] }), cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }), cache.invalidateQueries({ queryKey: ['client', clientId] })]) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not assign this client.') } finally { setBusy(false) } }
  return <Page title="Coach team" subtitle="Manage staff access and assign each client to their responsible coach.">
    <section className="panel coach-team-create"><div className="section-heading"><div><h2>Add a coach</h2><p>Create a staff account using their email and temporary password.</p></div></div><form className="form-grid" onSubmit={event => void create(event)}><label>Email address<Input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="off" placeholder="coach@example.com" /></label><label>Temporary password<Input type="password" minLength={8} value={password} onChange={event => setPassword(event.target.value)} required autoComplete="new-password" /></label><Button disabled={busy}>{busy ? 'Saving...' : 'Add coach'}</Button></form>{message && <p className="form-feedback" role="status">{message}</p>}</section>
    <section className="panel coach-team-workspace"><div className="section-heading"><div><h2>{t('Staff coaches')}</h2><p>{t('Select a coach to manage their account and clients.')}</p></div><span className="count-badge">{staff.length} {t('coaches')}</span></div>{coaches.isLoading ? <Loading /> : coaches.isError ? <ErrorState error={coaches.error} /> : staff.length === 0 ? <div className="empty-state">{t('No staff coaches yet. Add the first coach above.')}</div> : <div className="coach-team-grid">{staff.map((row, index) => { const id = String(row.id ?? ''); return <Button type="button" key={id || index} className={coachId === id ? 'coach-team-card selected' : 'coach-team-card'} onClick={() => { setCoachId(id); setMessage('') }}><span className="coach-team-avatar">{String(row.name ?? row.email ?? 'C').slice(0, 1).toUpperCase()}</span><span className="coach-team-card-copy"><strong>{String(row.name ?? 'Coach')}</strong><small>{String(row.email ?? '')}</small></span><span className="coach-team-count"><strong>{allClients.filter(client => String(client.coachId ?? '') === id).length}</strong><small>{t('clients')}</small></span></Button> })}</div>}</section>
    {coachId && <section className="panel coach-team-detail">{detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : <><div className="section-heading"><div><span className="eyebrow">Coach profile</span><h2>{String((detail.data as Record<string, unknown> | undefined)?.name ?? selected?.name ?? 'Coach')}</h2><p>{String((detail.data as Record<string, unknown> | undefined)?.email ?? selected?.email ?? '')}</p></div><span className={((detail.data as Record<string, unknown> | undefined)?.isActive === true) ? 'status-pill positive' : 'status-pill'}>{((detail.data as Record<string, unknown> | undefined)?.isActive === true) ? 'Active' : 'Inactive'}</span></div><form className="form-grid coach-profile-form" onSubmit={event => void save(event)}><label>Display name<Input value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={150} placeholder="Coach name" /></label><label>Email address<Input type="email" value={editEmail} onChange={event => setEditEmail(event.target.value)} maxLength={255} required /></label><Button disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</Button></form><div className="actions coach-access-actions"><Button type="button" disabled={busy || ((detail.data as Record<string, unknown> | undefined)?.isActive === true)} onClick={() => void setAccess('activate')}>Enable access</Button><Button type="button" className="secondary-button" disabled={busy || ((detail.data as Record<string, unknown> | undefined)?.isActive !== true)} onClick={() => void setAccess('deactivate')}>Pause access</Button></div></>}
      <section className="coach-assignment-panel"><div className="section-heading"><div><h3>Clients assigned to this coach</h3><p>Assign an unassigned client or move one from another coach.</p></div><span className="count-badge">{assigned.length} clients</span></div>{clientsQuery.isLoading || assignedResponse.isLoading ? <Loading /> : clientsQuery.isError ? <ErrorState error={clientsQuery.error} /> : assignedResponse.isError ? <ErrorState error={assignedResponse.error} /> : <><form className="form-grid coach-assign-form" onSubmit={event => void assign(event)}><label>Client to assign<Select value={clientId} onChange={event => setClientId(event.target.value)} required disabled={!available.length}><option value="">{available.length ? 'Choose a client' : 'All clients are already assigned to this coach'}</option>{available.map((client, index) => <option key={String(client.id ?? index)} value={String(client.id ?? '')}>{String(client.name ?? 'Client')} آ· {String(client.email ?? '')}{client.coachId ? ' آ· currently assigned' : ' آ· unassigned'}</option>)}</Select></label><Button disabled={!clientId || busy}>{busy ? 'Assigning...' : 'Assign client'}</Button></form>{!assigned.length ? <div className="empty-state">No clients assigned yet. Choose a client above to assign one.</div> : <div className="coach-client-grid">{assigned.map((client, index) => <Link className="coach-client-card" key={String(client.id ?? index)} to="/app/clients"><span className="coach-team-avatar small">{String(client.name ?? 'C').slice(0, 1).toUpperCase()}</span><span><strong>{String(client.name ?? 'Client')}</strong><small>{String(client.email ?? '')}</small></span><span className="subscription-status status-active">{t(String(client.status ?? 'Active'))}</span></Link>)}</div>}</>}</section>{message && <p className="form-feedback" role="status">{message}</p>}</section>}
  </Page>
}

function AdminExerciseWorkspaceLegacy() {
  const cache = useQueryClient()
  const exercises = useQuery({ queryKey: ['admin', 'public-exercises'], queryFn: () => apiFetch<unknown>('/superadmin/exercises?page=1&pageSize=100') })

  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState('')
  const [equipment, setEquipment] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    const selected = objectItems(exercises.data).find(row => String(row.id ?? row.Id ?? '') === id)
    if (!selected) { if (!id) { setName(''); setMuscleGroup(''); setEquipment(''); setVideoUrl('') }; return }
    setName(String(selected.name ?? selected.Name ?? ''))
    setMuscleGroup(String(selected.muscleGroup ?? selected.MuscleGroup ?? ''))
    setEquipment(String(selected.equipment ?? selected.Equipment ?? ''))
    setVideoUrl(String(selected.videoUrl ?? selected.VideoUrl ?? ''))
  }, [id, exercises.data])
  const body = (): Schema<'AdminExerciseRequest'> => ({ name, muscleGroup, equipment: equipment || null, videoUrl: videoUrl || null, videoFileId: null })
  const save = async (method: 'POST' | 'PUT') => { try { if (method === 'POST') await apiFetch<void>('/superadmin/exercises', { method: 'POST', body: JSON.stringify(body()) }); else await apiFetch<void>(`/superadmin/exercises/${id}`, { method: 'PUT', body: JSON.stringify(body()) }); if (method === 'POST') { setName(''); setMuscleGroup(''); setEquipment(''); setVideoUrl('') } setMessage(method === 'POST' ? "\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u062A\u0645\u0631\u064A\u0646 \u0639\u0627\u0645." : "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0627\u0644\u0639\u0627\u0645."); await cache.invalidateQueries({ queryKey: ['admin', 'public-exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u062A\u0645\u0631\u064A\u0646.") } }
  const remove = async () => { if (!id || !window.confirm("\u062D\u0630\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0627\u0644\u0639\u0627\u0645\u061F")) return; try { await apiFetch<void>(`/superadmin/exercises/${id}`, { method: 'DELETE' }); setMessage("\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646."); setId(''); await cache.invalidateQueries({ queryKey: ['admin', 'public-exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646.") } }
  const importCsv = async (file?: File) => { if (!file) return; const form = new FormData(); form.append('File', file); try { const result = await uploadFile<unknown>('/superadmin/exercises/import', form); setMessage("\u062A\u0645 \u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646: " + JSON.stringify(result)); await cache.invalidateQueries({ queryKey: ['admin', 'public-exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u0627\u0633\u062A\u064A\u0631\u0627\u062F CSV.") } }
  return <section className="panel admin-exercise-workspace"><h2>{'\u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646 \u0627\u0644\u0639\u0627\u0645\u0629'}</h2><p>{'\u0627\u062E\u062A\u0631 \u062A\u0645\u0631\u064A\u0646\u0627\u064B \u0644\u062A\u0639\u062F\u064A\u0644\u0647 \u0623\u0648 \u062D\u0630\u0641\u0647. \u0642\u062F \u064A\u064F\u0631\u0641\u0636 \u0627\u0644\u062D\u0630\u0641 \u0625\u0630\u0627 \u0643\u0627\u0646 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0645\u0633\u062A\u062E\u062F\u0645\u0627\u064B.'}</p>{exercises.isLoading ? <Loading /> : exercises.isError ? <div><ErrorState error={exercises.error} /><Button type="button" className="secondary-button" onClick={() => void exercises.refetch()}>Retry loading exercises</Button></div> : objectItems(exercises.data).length === 0 ? <p className="empty-state">{'\u0644\u0627 \u062A\u0648\u062C\u062F \u062A\u0645\u0627\u0631\u064A\u0646 \u0639\u0627\u0645\u0629 \u0628\u0639\u062F. \u064A\u0645\u0643\u0646\u0643 \u0625\u0646\u0634\u0627\u0621 \u0623\u0648\u0644 \u062A\u0645\u0631\u064A\u0646 \u0645\u0646 \u0627\u0644\u0646\u0645\u0648\u0630\u062C.'}</p> : <EntitySelect label={'\u0627\u0644\u062A\u0645\u0631\u064A\u0646'} value={id} onChange={setId} data={exercises.data} />}<div className="admin-exercise-fields"><label>{'\u0627\u0644\u0627\u0633\u0645'}<Input value={name} onChange={event => setName(event.target.value)} required /></label><label>{'\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u0639\u0636\u0644\u064A\u0629'}<Input value={muscleGroup} onChange={event => setMuscleGroup(event.target.value)} required /></label><label>{'\u0627\u0644\u0645\u0639\u062F\u0627\u062A'}<Input value={equipment} onChange={event => setEquipment(event.target.value)} /></label><label>{'\u0631\u0627\u0628\u0637 \u0627\u0644\u0641\u064A\u062F\u064A\u0648'}<Input type="url" value={videoUrl} onChange={event => setVideoUrl(event.target.value)} /></label></div><div className="actions"><Button onClick={() => void save('POST')}>{'\u0625\u0646\u0634\u0627\u0621'}</Button><Button onClick={() => void save('PUT')} disabled={!id}>{'\u062A\u062D\u062F\u064A\u062B'}</Button><Button className="danger" onClick={() => void remove()} disabled={!id}>{'\u062D\u0630\u0641'}</Button></div><label className="admin-csv-upload">{'\u0627\u0633\u062A\u064A\u0631\u0627\u062F \u062A\u0645\u0627\u0631\u064A\u0646 CSV'}<Input type="file" accept=".csv,text/csv" onChange={event => void importCsv(event.target.files?.[0])} /></label>{message && <p role="status">{message}</p>}</section>
}

function AdminExerciseWorkspace() {
  if (window.location.protocol === 'file:') return <AdminExerciseWorkspaceLegacy />
  return <AdminExerciseWorkspaceClean />
}

function AdminExerciseWorkspaceClean() {
  const cache = useQueryClient()
  const { t, language } = useLanguage()
  const exercises = useQuery({ queryKey: ['admin', 'public-exercises'], queryFn: () => apiFetch<unknown>('/superadmin/exercises?page=1&pageSize=100') })
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState('')
  const [equipment, setEquipment] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [message, setMessage] = useState('')
  const [exerciseSearch, setExerciseSearch] = useState('')
  const [showImport, setShowImport] = useState(false)
  const exerciseRows = objectItems(exercises.data)
  const exerciseTotal = Number((exercises.data && typeof exercises.data === 'object' ? (exercises.data as Record<string, unknown>).totalCount : undefined) ?? exerciseRows.length)
  const selectedExercise = exerciseRows.find(row => String(row.id ?? row.Id ?? '') === id)
  const filteredExercises = exerciseRows.filter(row => `${String(row.name ?? row.Name ?? '')} ${String(row.muscleGroup ?? row.MuscleGroup ?? '')} ${String(row.equipment ?? row.Equipment ?? '')}`.toLowerCase().includes(exerciseSearch.trim().toLowerCase()))

  useEffect(() => {
    const selected = objectItems(exercises.data).find(row => String(row.id ?? row.Id ?? '') === id)
    if (!selected) {
      if (!id) { setName(''); setMuscleGroup(''); setEquipment(''); setVideoUrl('') }
      return
    }
    setName(String(selected.name ?? selected.Name ?? ''))
    setMuscleGroup(String(selected.muscleGroup ?? selected.MuscleGroup ?? ''))
    setEquipment(String(selected.equipment ?? selected.Equipment ?? ''))
    setVideoUrl(String(selected.videoUrl ?? selected.VideoUrl ?? ''))
  }, [id, exercises.data])

  const body = (): Schema<'AdminExerciseRequest'> => ({ name, muscleGroup, equipment: equipment || null, videoUrl: videoUrl || null, videoFileId: null })
  const save = async (method: 'POST' | 'PUT') => {
    try {
      if (method === 'POST') await apiFetch<void>('/superadmin/exercises', { method, body: JSON.stringify(body()) })
      else await apiFetch<void>(`/superadmin/exercises/${id}`, { method, body: JSON.stringify(body()) })
      if (method === 'POST') { setName(''); setMuscleGroup(''); setEquipment(''); setVideoUrl('') }
      setMessage(method === 'POST' ? '\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0627\u0644\u0639\u0627\u0645.' : '\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0627\u0644\u0639\u0627\u0645.')
      await cache.invalidateQueries({ queryKey: ['admin', 'public-exercises'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : '\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u062A\u0645\u0631\u064A\u0646.') }
  }
  const remove = async () => {
    if (!id || !window.confirm('\u0647\u0644 \u062A\u0631\u064A\u062F \u062D\u0630\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0627\u0644\u0639\u0627\u0645\u061F')) return
    try {
      await apiFetch<void>(`/superadmin/exercises/${id}`, { method: 'DELETE' })
      setMessage('\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646.')
      setId('')
      await cache.invalidateQueries({ queryKey: ['admin', 'public-exercises'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : '\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u0627\u0644\u062A\u0645\u0631\u064A\u0646.') }
  }
  const importCsv = async (file?: File) => {
    if (!file) return
    const form = new FormData()
    form.append('File', file)
    try {
      const result = await uploadFile<unknown>('/superadmin/exercises/import', form)
      setMessage(`\u062A\u0645 \u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0645\u0644\u0641 CSV: ${JSON.stringify(result)}`)
      await cache.invalidateQueries({ queryKey: ['admin', 'public-exercises'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : '\u062A\u0639\u0630\u0631 \u0627\u0633\u062A\u064A\u0631\u0627\u062F CSV.') }
  }

  return <section className="admin-exercise-manager" dir={language === 'ar' ? 'rtl' : 'ltr'}>
    <header className="admin-exercise-header"><div><span className="admin-section-kicker">{t('SHARED MOVEMENT LIBRARY')}</span><h2>{t('Public platform exercises')}</h2><p>{t('Curate the movements every club can use in its training programs.')}</p></div><div className="admin-exercise-header-actions"><Button type="button" className="admin-exercise-import-trigger" onClick={() => setShowImport(value => !value)}><Video size={16} />{t('Import CSV')}</Button><Button type="button" className="admin-exercise-create-trigger" onClick={() => { setId(''); setMessage(''); setName(''); setMuscleGroup(''); setEquipment(''); setVideoUrl('') }}><Plus size={17} />{t('New exercise')}</Button></div></header>
    <div className="admin-exercise-stats"><div><span>{t('Library size')}</span><strong>{exerciseTotal.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</strong></div><div><span>{t('With video')}</span><strong>{exerciseRows.filter(row => Boolean(row.videoUrl ?? row.VideoUrl)).length}</strong></div><div><span>{t('Muscle groups')}</span><strong>{new Set(exerciseRows.map(row => String(row.muscleGroup ?? row.MuscleGroup ?? '').trim()).filter(Boolean)).size}</strong></div></div>
    {showImport && <div className="admin-exercise-import"><div><strong>{t('Bring in your exercise catalog')}</strong><p>{t('Upload a CSV with exercise name and muscle group columns. Existing exercises remain available.')}</p></div><label>{t('Choose CSV file')}<Input type="file" accept=".csv,text/csv" onChange={event => { void importCsv(event.target.files?.[0]); event.currentTarget.value = '' }} /></label></div>}
    {exercises.isLoading ? <Loading /> : exercises.isError ? <div className="admin-exercise-empty"><ErrorState error={exercises.error} /><Button type="button" className="secondary-button" onClick={() => void exercises.refetch()}>{t('Retry')}</Button></div> : <div className="admin-exercise-layout">
      <aside className="admin-exercise-browser"><div className="admin-exercise-browser-heading"><div><h3>{t('Exercise catalog')}</h3><span>{filteredExercises.length} {t('shown')}</span></div><label className="admin-search"><Search size={16} /><Input value={exerciseSearch} onChange={event => setExerciseSearch(event.target.value)} placeholder={t('Search name, muscle, equipment')} aria-label={t('Search exercises')} /></label></div>
        {exerciseRows.length === 0 ? <div className="admin-data-empty"><Dumbbell size={23} /><strong>{t('No public exercises yet')}</strong><span>{t('Create the first exercise or import your catalog.')}</span></div> : filteredExercises.length === 0 ? <div className="admin-exercise-no-results">{t('No exercises match this search.')}</div> : <div className="admin-exercise-list">{filteredExercises.map((row, index) => { const rowId = String(row.id ?? row.Id ?? index); const active = id === rowId; return <button type="button" key={rowId} className={`admin-exercise-row${active ? ' active' : ''}`} onClick={() => { setId(rowId); setMessage('') }}><span className="admin-exercise-row-icon"><Dumbbell size={17} /></span><span className="admin-exercise-row-copy"><strong>{String(row.name ?? row.Name ?? t('Unnamed exercise'))}</strong><small>{String(row.muscleGroup ?? row.MuscleGroup ?? t('Uncategorized'))}{(row.equipment ?? row.Equipment) ? ` · ${String(row.equipment ?? row.Equipment)}` : ''}</small></span>{Boolean(row.videoUrl ?? row.VideoUrl) && <Video size={15} className="admin-exercise-video-mark" />}</button>})}</div>}
      </aside>
      <section className="admin-exercise-editor"><header><div><span className="admin-section-kicker">{id ? t('EDIT MOVEMENT') : t('NEW MOVEMENT')}</span><h3>{id ? String(selectedExercise?.name ?? t('Edit exercise')) : t('Create a shared exercise')}</h3><p>{id ? t('Changes are available to every club using the shared catalog.') : t('Add a movement to the platform library.')}</p></div>{id && <span className="admin-exercise-id">{t('Shared')}</span>}</header><form onSubmit={event => { event.preventDefault(); void save(id ? 'PUT' : 'POST') }}><label>{t('Exercise name')}<Input value={name} onChange={event => setName(event.target.value)} maxLength={120} required placeholder={t('Example: Dumbbell Romanian deadlift')} /></label><div className="admin-exercise-form-row"><label>{t('Muscle group')}<Input value={muscleGroup} onChange={event => setMuscleGroup(event.target.value)} maxLength={80} required placeholder={t('Example: Hamstrings')} /></label><label>{t('Equipment')}<Input value={equipment} onChange={event => setEquipment(event.target.value)} maxLength={100} placeholder={t('Example: Dumbbells')} /></label></div><label>{t('Demonstration video URL')}<Input type="url" value={videoUrl} onChange={event => setVideoUrl(event.target.value)} placeholder="https://" /></label><p className="admin-exercise-help">{t('Use a public HTTPS video link so coaches can preview the movement.')}</p><div className="admin-exercise-editor-actions"><Button type="submit" className="admin-exercise-save">{id ? t('Save exercise') : t('Add to library')}</Button>{id && <Button type="button" className="admin-exercise-delete" onClick={() => void remove()}>{t('Delete')}</Button>}</div></form>{message && <p className="admin-action-feedback" role="status">{message}</p>}</section>
    </div>}
  </section>
}

function ClientDetails({ id, canAssignCoach }: { id: string; canAssignCoach: boolean }) {
  const cache = useQueryClient()
  const coaches = useQuery({ queryKey: ['tenant', 'coaches'], queryFn: () => apiFetch<unknown>('/tenant/coaches?page=1&pageSize=100'), enabled: canAssignCoach })
  const client = useQuery({ queryKey: ['client', id], queryFn: () => apiFetch<unknown>(`/clients/${id}`) })
  const overview = useQuery({ queryKey: ['client', id, 'overview'], queryFn: () => apiFetch<unknown>(`/clients/${id}/overview`) })
  const checkIns = useQuery({ queryKey: ['client', id, 'checkins'], queryFn: () => apiFetch<unknown>(`/clients/${id}/checkins?page=1&pageSize=20`) })
  const workouts = useQuery({ queryKey: ['client', id, 'workouts'], queryFn: () => apiFetch<unknown>(`/clients/${id}/workout-logs?page=1&pageSize=20`) })
  const adherence = useQuery({ queryKey: ['client', id, 'adherence'], queryFn: () => apiFetch<unknown>(`/clients/${id}/adherence?period=week&date=${new Date().toISOString().slice(0, 10)}`) })
  const [health, setHealth] = useState<unknown>()
  const [notes, setNotes] = useState<unknown>()
  const [note, setNote] = useState('')
  const [checkInId, setCheckInId] = useState('')
  const selectedCheckIn = useQuery({ queryKey: ['client', id, 'checkin', checkInId], queryFn: () => apiFetch<unknown>(`/clients/${id}/checkins/${checkInId}`), enabled: Boolean(checkInId) })
  const [feedback, setFeedback] = useState('')
  const [coachId, setCoachId] = useState('')
  const [frequency, setFrequency] = useState('Weekly')
  const [dayOfWeek, setDayOfWeek] = useState<Schema<'DayOfWeek'>>('Sunday')
  const [message, setMessage] = useState('')
  const loadHealth = async () => { try { setHealth(await apiFetch<unknown>(`/clients/${id}/health-info`)) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not load health information.') } }
  const loadNotes = async () => { try { setNotes(await apiFetch<unknown>(`/clients/${id}/notes`)) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not load notes.') } }
  const addNote = async (event: React.FormEvent) => { event.preventDefault(); try { await apiFetch<unknown>(`/clients/${id}/notes`, { method: 'POST', body: JSON.stringify({ content: note } satisfies Schema<'CreateClientNoteRequest'>) }); setNote(''); await loadNotes() } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save the note.') } }
  const setStatus = async (status: string) => { try { await apiFetch<void>(`/clients/${id}/status`, { method: 'PUT', body: JSON.stringify({ status } satisfies Schema<'UpdateClientStatusRequest'>) }); await cache.invalidateQueries({ queryKey: queryKeys.clients }); setMessage('Client status updated.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not update status.') } }
  const sendFeedback = async (event: React.FormEvent) => { event.preventDefault(); try { await apiFetch<void>(`/clients/${id}/checkins/${checkInId}/feedback`, { method: 'POST', body: JSON.stringify({ feedback } satisfies Schema<'CheckInFeedbackRequest'>) }); setFeedback(''); setMessage('Feedback saved.'); await cache.invalidateQueries({ queryKey: ['client', id, 'checkins'] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save feedback.') } }
  const assignCoach = async (event: React.FormEvent) => { event.preventDefault(); const selectedCoachId = coachId || assignedCoachId; if (!selectedCoachId) return; try { await apiFetch<void>(`/clients/${id}/assign-coach`, { method: 'PUT', body: JSON.stringify({ coachId: selectedCoachId } satisfies Schema<'AssignCoachRequest'>) }); setMessage('Client assigned to the selected coach.'); await cache.invalidateQueries({ queryKey: ['client', id] }); await cache.invalidateQueries({ queryKey: queryKeys.clients }); await cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not assign the coach.') } }
  const saveSchedule = async (event: React.FormEvent) => { event.preventDefault(); try { await apiFetch<void>(`/clients/${id}/checkin-schedule`, { method: 'PUT', body: JSON.stringify({ frequency, dayOfWeek } satisfies Schema<'UpdateCheckInScheduleRequest'>) }); setMessage('Check-in schedule saved.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save the schedule.') } }
  if (client.isLoading) return <Loading />
  if (client.isError) return <ErrorState error={client.error} />
  const coachRows = objectItems(coaches.data).filter(row => row.role === 'CoachStaff' && row.isActive !== false)
  const clientRecord = client.data && typeof client.data === 'object' ? client.data as Record<string, unknown> : {}
  const assignedCoachId = typeof clientRecord.coachId === 'string' ? clientRecord.coachId : ''
  return <section className="panel"><h2>Client details</h2><div className="client-detail-summary"><p><strong>{stringField(client.data, 'name') ?? 'Client'}</strong></p><p>{stringField(client.data, 'email') ?? ''}</p><p>Status: {stringField(client.data, 'status') ?? 'Active'}</p></div><h3>Overview</h3>{overview.isLoading ? <Loading /> : overview.isError ? <ErrorState error={overview.error} /> : <JsonPanel value={overview.data} />}<div className="actions"><Button onClick={() => void setStatus('Active')}>Set active</Button><Button onClick={() => void setStatus('Paused')}>Pause</Button><Button onClick={() => void setStatus('Archived')}>Archive</Button><Button onClick={() => void loadHealth()}>View health information</Button></div>{canAssignCoach && <section className="owner-assign-coach"><h3>Assign this client to a coach</h3><p>Only active staff coaches in this club are listed.</p>{coaches.isLoading ? <Loading /> : coaches.isError ? <ErrorState error={coaches.error} /> : coachRows.length === 0 ? <div className="empty-state">No active staff coaches are available. Add or activate a coach first.</div> : <form className="form-grid" onSubmit={event => void assignCoach(event)}><label>Staff coach<Select value={coachId || assignedCoachId} onChange={event => setCoachId(event.target.value)} required><option value="">Choose a staff coach</option>{coachRows.map(coach => <option key={String(coach.id)} value={String(coach.id)}>{String(coach.name ?? coach.email ?? 'Staff coach')}</option>)}</Select></label><Button disabled={!(coachId || assignedCoachId)}>Assign coach</Button></form>}</section>}<form onSubmit={event => void saveSchedule(event)}><label>Check-in frequency<Select value={frequency} onChange={event => setFrequency(event.target.value)}><option>Weekly</option><option>BiWeekly</option><option>Monthly</option></Select></label><label>Day of week<Select value={dayOfWeek} onChange={event => setDayOfWeek(event.target.value as Schema<'DayOfWeek'>)}>{['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map(day => <option key={day}>{day}</option>)}</Select></label><Button>Save check-in schedule</Button></form>{health !== undefined && <JsonPanel value={health} />}<h3>Check-ins and feedback</h3>{checkIns.isLoading ? <Loading /> : checkIns.isError ? <ErrorState error={checkIns.error} /> : <JsonPanel value={checkIns.data} />}<EntitySelect label={'Choose a check-in'} value={checkInId} onChange={setCheckInId} data={checkIns.data} />{checkInId && (selectedCheckIn.isLoading ? <Loading /> : selectedCheckIn.isError ? <ErrorState error={selectedCheckIn.error} /> : <JsonPanel value={selectedCheckIn.data} />)}<form onSubmit={event => void sendFeedback(event)}><label>Coach feedback<Textarea value={feedback} onChange={event => setFeedback(event.target.value)} maxLength={4000} required /></label><Button disabled={!checkInId}>Save feedback</Button></form><h3>Adherence</h3>{adherence.isLoading ? <Loading /> : adherence.isError ? <ErrorState error={adherence.error} /> : <JsonPanel value={adherence.data} />}{workouts.isLoading ? <Loading /> : workouts.isError ? <ErrorState error={workouts.error} /> : <JsonPanel value={workouts.data} />}<h3>Notes</h3><Button onClick={() => void loadNotes()}>Load notes</Button>{notes !== undefined && <JsonPanel value={notes} />}<form onSubmit={event => void addNote(event)}><label>New note<Input value={note} onChange={event => setNote(event.target.value)} maxLength={4000} required /></label><Button>Add note</Button></form>{message && <p role="status">{message}</p>}</section>
}
function Conversations() {
  const { t, language } = useLanguage()
  const query = useConversations()
  const [selectedClient, setSelectedClient] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [mobileChatOpen, setMobileChatOpen] = useState(false)
  if (query.isLoading) return <Page title={t('Messages')}><Loading /></Page>
  if (query.isError) return <Page title={t('Messages')}><ErrorState error={query.error} /></Page>
  const conversations = query.data?.items ?? []
  const active = conversations.find(item => item.clientId === selectedClient) ?? conversations[0]
  const visible = conversations.filter(item => (item.name ?? '').toLocaleLowerCase().includes(search.toLocaleLowerCase()) && (!unreadOnly || (item.unreadCount ?? 0) > 0))
  return <Page title={t('Messages')} subtitle={t('Follow your client conversations and reply from one place.')}>
    <section dir={language === 'ar' ? 'rtl' : 'ltr'} className={'conversation-workspace' + (mobileChatOpen ? ' mobile-chat-open' : '')}>
      <aside className={'conversation-sidebar' + (mobileChatOpen ? ' mobile-hidden' : '')}>
        <header className="conversation-sidebar-header"><div><strong>{t('Inbox')}</strong><small>{conversations.length} {t(conversations.length === 1 ? 'conversation' : 'conversations')}</small></div><span className="conversation-total-unread" title={t('Unread messages')}><b>{conversations.reduce((sum, item) => sum + (item.unreadCount ?? 0), 0)}</b><small>{t('Unread')}</small></span></header>
        <label className="conversation-search"><span>{t('Search clients')}</span><Input value={search} onChange={event => setSearch(event.target.value)} placeholder={t('Type a client name')} /></label>
        <div className="conversation-filter-row"><span>{t('Your conversations')}</span><Button className={'conversation-filter ' + (unreadOnly ? 'active' : '')} onClick={() => setUnreadOnly(value => !value)} aria-pressed={unreadOnly}>{unreadOnly ? t('Show all conversations') : t('Unread only')}</Button></div>
        <div className="conversation-list" role="list">
          {visible.map(item => <Button key={item.clientId} className={'conversation-list-item ' + (active?.clientId === item.clientId ? 'active' : '')} onClick={() => { setSelectedClient(item.clientId ?? null); setMobileChatOpen(true) }} role="listitem">
            <span className="conversation-avatar">{(item.name ?? '?').trim().slice(0, 1)}</span><span className="conversation-item-copy"><strong>{item.name || t('Client')}</strong><small>{item.lastMessage?.content || t('No messages yet. Start the conversation.')}</small></span>
            <span className="conversation-item-meta">{item.lastMessage?.timestamp ? new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en', { hour: '2-digit', minute: '2-digit' }).format(new Date(item.lastMessage.timestamp)) : ''}{(item.unreadCount ?? 0) > 0 && <b>{item.unreadCount}</b>}</span>
          </Button>)}
          {visible.length === 0 && <div className="conversation-list-empty">{conversations.length ? t('No conversations match your search.') : t('No conversations yet. Client messages will appear here.')}</div>}
        </div>
      </aside>
      <div className={'conversation-main' + (mobileChatOpen ? ' mobile-active' : '')}>{active?.clientId ? <ChatPanel key={active.clientId} clientId={active.clientId} clientName={active.name ?? t('Client')} unreadCount={active.unreadCount ?? 0} onBack={() => setMobileChatOpen(false)} /> : <div className="conversation-welcome"><span aria-hidden="true">?</span><strong>{t('Select a conversation')}</strong><small>{t('Messages and client updates will appear here.')}</small></div>}</div>
    </section>
  </Page>
}
function ChatPanel({ clientId, clientName, unreadCount, onBack }: { clientId: string; clientName: string; unreadCount: number; onBack: () => void }) {
  const { language, t } = useLanguage()
  const messages = useChatConversation(clientId)
  const me = useMe()
  const send = useSendClientMessage(clientId)
  const [content, setContent] = useState('')
  const [attachments, setAttachments] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [failedSend, setFailedSend] = useState(false)
  const [optimisticMessage, setOptimisticMessage] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [deleteMessageId, setDeleteMessageId] = useState('')
  const cache = useQueryClient()
  const markedMessageRef = useRef('')
  const incoming = objectItems(messages.data).filter(item => item.receiverId === me.data?.id && item.isRead !== true)
  const lastMessageId = incoming.at(-1)?.id
  const markRead = useCallback(async () => {
    if (typeof lastMessageId !== 'string') return
    try {
      await apiFetch<void>('/messages/' + clientId + '/read', { method: 'PUT', body: JSON.stringify({ lastMessageId } satisfies Schema<'ReadMessageRequest'>) })
      markedMessageRef.current = lastMessageId
      await cache.invalidateQueries({ queryKey: ['messages', clientId] })
      await cache.invalidateQueries({ queryKey: queryKeys.conversations })
      await cache.invalidateQueries({ queryKey: ['messages', 'unread-count'] })
    } catch (error) { window.alert(error instanceof Error ? error.message : t('Could not update read status.')) }
  }, [cache, clientId, lastMessageId, t])
  useEffect(() => { if (typeof lastMessageId === 'string' && markedMessageRef.current !== lastMessageId) void markRead() }, [lastMessageId, markRead])
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const files = attachments
    if (!content.trim() && files.length === 0) return
    if (files.length > 10) { window.alert(t('You can attach up to 10 files per message.')); return }
    const oversized = files.find(file => file.size > (file.type.startsWith('video/') ? 100 : 10) * 1024 * 1024)
    if (oversized) { window.alert(t('File is too large. Videos can be up to 100 MB; other files up to 10 MB.')); return }
    setFailedSend(false)
    setOptimisticMessage(content.trim() || t('Attachment message'))
    setUploading(true)
    try {
      const fileIds: string[] = []
      for (const file of files) {
        const data = new FormData(); data.append('File', file); data.append('Purpose', 'attachment')
        const uploaded = await uploadFile<unknown>('/files/upload', data)
        const id = responseId(uploaded)
        if (!id) throw new Error(t('The uploaded file could not be identified.'))
        fileIds.push(id)
      }
      await send.mutateAsync({ content: content.trim() || null, fileIds })
      setContent(''); setAttachments([]); form.reset(); setOptimisticMessage(null)
      await cache.invalidateQueries({ queryKey: ['messages', clientId] })
    } catch (error) { setFailedSend(true); window.alert(error instanceof Error ? error.message : t('Could not send the message.')) }
    finally { setUploading(false) }
  }
  const deleteMessage = async () => {
    if (!deleteMessageId || !window.confirm(t('Delete your message?'))) return
    try {
      await apiFetch<void>('/messages/' + deleteMessageId, { method: 'DELETE' })
      setDeleteMessageId('')
      await cache.invalidateQueries({ queryKey: ['messages', clientId] })
      await cache.invalidateQueries({ queryKey: queryKeys.conversations })
    } catch (error) { window.alert(error instanceof Error ? error.message : t('Could not delete the message.')) }
  }
  if (messages.isLoading) return <div className="conversation-inline-state"><Loading /></div>
  if (messages.isError) return <div className="conversation-inline-state"><ErrorState error={messages.error} /></div>
  return <section dir={language === 'ar' ? 'rtl' : 'ltr'} className="panel chat-panel conversation-chat">
    <header className="chat-partner">
      <Button type="button" className="conversation-back" onClick={onBack} aria-label={t('Back to conversations')}><span aria-hidden="true">&#8592;</span><span>{t('Inbox')}</span></Button>
      <div className="chat-avatar">{clientName.trim().slice(0, 1)}</div>
      <div className="conversation-contact-copy"><strong>{clientName}</strong><small>{t('Client conversation')}</small></div>
      <span className={'chat-presence ' + (messages.partnerOnline ? 'online' : '')}><i />{messages.partnerOnline === null ? t('Presence unknown') : messages.partnerOnline ? t('Online now') : t('Offline')}{messages.isTyping ? ' ? ' + t('Typing&') : ''}</span>
      <span className={'chat-connection-state ' + messages.connectionStatus} role="status"><i />{t('Realtime connection')}: {t(messages.connectionStatus === 'connected' ? 'Connected' : messages.connectionStatus === 'reconnecting' ? 'Reconnecting' : messages.connectionStatus === 'offline' ? 'Offline' : 'Connecting&')}</span>
    </header>
    <div className="conversation-chat-toolbar"><span className="conversation-unread-label"><b>{unreadCount}</b> {t('Unread')}</span><Button type="button" className="chat-read-button" onClick={() => void markRead()} disabled={typeof lastMessageId !== 'string'}>{t('Mark as read')}</Button></div>
    <ChatTranscript value={messages.data} ownUserId={me.data?.id} />
    {(optimisticMessage !== null || failedSend) && <div className={'chat-delivery-pending' + (failedSend ? ' failed' : '')} role={failedSend ? 'alert' : 'status'}><span>{optimisticMessage}</span><small>{t(failedSend ? 'Message not sent' : 'Message sending')}</small>{failedSend && <Button type="button" onClick={() => formRef.current?.requestSubmit()}>{t('Retry send')}</Button>}</div>}
    {attachments.length > 0 && <div className="chat-selected-files" aria-live="polite">{attachments.map((file,index) => <span className="chat-selected-file" key={file.name + index}><span aria-hidden="true">{String.fromCharCode(file.type.startsWith('image/') ? 9639 : file.type.startsWith('video/') ? 9654 : 8613)}</span><span title={file.name}>{file.name}</span><Button type="button" onClick={() => setAttachments(current => current.filter((_,itemIndex) => itemIndex !== index))} aria-label={t('Remove attachment')}>&times;</Button></span>)}</div>}
    <form ref={formRef} className="chat-compose conversation-compose" onSubmit={event => void submit(event)}>
      <label>{t('Message')}<Textarea value={content} onChange={event => { setContent(event.target.value); messages.sendTyping() }} maxLength={2000} placeholder={t('Write to') + ' ' + clientName} rows={2} /></label>
      <label className="chat-file-label"><span aria-hidden="true">&#43;</span> {t('Attach photos, videos or files')}<Input name="attachments" type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,.pdf,.doc,.docx" onChange={event => setAttachments(Array.from(event.target.files ?? []).slice(0, 10))} /></label>
      <Button disabled={send.isPending || uploading || (!content.trim() && attachments.length === 0)}>{uploading ? t('Uploading files&') : send.isPending ? t('Sending&') : t('Send message')}</Button>
    </form>
    {send.isError && <ErrorState error={send.error} />}
    <details className="conversation-message-actions"><summary>{t('Manage my messages')}</summary><div><EntitySelect label={t('Select a message to delete')} value={deleteMessageId} onChange={setDeleteMessageId} data={{ items: objectItems(messages.data).filter(item => item.senderId === me.data?.id) }} /><Button type="button" className="danger" onClick={() => void deleteMessage()} disabled={!deleteMessageId}>{t('Delete my message')}</Button></div></details>
  </section>
}
function Payments() {
  const me = useMe()
  const { t } = useLanguage()
  const query = usePayments()
  const cache = useQueryClient()
  const clients = useClients(1,100)
  const subscriptions = useQuery({ queryKey:['tenant','subscriptions'], queryFn:()=>apiFetch<unknown>('/subscriptions?page=1&pageSize=100'), enabled:me.data?.role==='TenantOwner' })
 const pending = useQuery({ queryKey:['tenant','payments','pending'], queryFn:()=>apiFetch<{items:(Schema<'PaymentListItem'> & {clientName?:string|null;clientEmail?:string|null})[]}>('/tenant/payments/pending?page=1&pageSize=20') })
  const [refundId,setRefundId]=useState(''); const [refundAmount,setRefundAmount]=useState(''); const [refundReason,setRefundReason]=useState(''); const [manualSubscription,setManualSubscription]=useState(''); const [manualAmount,setManualAmount]=useState(''); const [message,setMessage]=useState('')
  const pendingSubscriptions=objectItems(subscriptions.data).filter(row=>String(row.status??'').toLowerCase()==='pending')
  useEffect(()=>{const row=objectItems(subscriptions.data).find(item=>String(item.status??'').toLowerCase()==='pending'&&String(item.id??'')===manualSubscription);if(row)setManualAmount(String(row.price??row.snapshotPrice??''))},[manualSubscription,subscriptions.data])
  const review=async(id:string,confirm:boolean)=>{try{if(confirm)await apiFetch<void>(`/payments/instapay/${id}/confirm`,{method:'PUT'});else{const reason:Schema<'RejectPaymentRequest'>={reason:window.prompt(t('Rejection reason'))??''};if(!(reason.reason??'').trim())return;await apiFetch<void>(`/payments/instapay/${id}/reject`,{method:'PUT',body:JSON.stringify(reason)})}await cache.invalidateQueries({queryKey:queryKeys.payments});await cache.invalidateQueries({queryKey:['tenant','payments','pending']});await cache.invalidateQueries({queryKey:['tenant','subscriptions']});setMessage(t(confirm?'Payment confirmed and subscription activated.':'Payment rejected.'))}catch(error){setMessage(error instanceof Error?error.message:t('Could not review the payment.'))}}
  const refund=async(event:React.FormEvent)=>{event.preventDefault();const body:Schema<'RefundRequest'>={amount:Number(refundAmount),reason:refundReason};try{await apiPost(`/payments/${refundId}/refund`,body,true);setRefundId('');setRefundAmount('');setRefundReason('');setMessage(t('Refund recorded.'));await cache.invalidateQueries({queryKey:queryKeys.payments})}catch(error){setMessage(error instanceof Error?error.message:t('Could not process the refund.'))}}
  const manual=async(event:React.FormEvent)=>{event.preventDefault();if(!manualSubscription)return;const body:Schema<'ManualPaymentRequest'>={subscriptionId:manualSubscription,amount:Number(manualAmount)};try{await apiPost('/tenant/payments/manual',body,true);setMessage(t('Cash payment recorded and subscription activated.'));setManualSubscription('');setManualAmount('');await cache.invalidateQueries({queryKey:queryKeys.payments});await cache.invalidateQueries({queryKey:['tenant','payments','pending']});await cache.invalidateQueries({queryKey:['tenant','subscriptions']})}catch(error){setMessage(error instanceof Error?error.message:t('Could not record the cash payment.'))}}
  const exportCsv=async()=>{try{const file=await downloadFile('/tenant/payments/export');const url=URL.createObjectURL(file.blob);const anchor=document.createElement('a');anchor.href=url;anchor.download=file.filename;anchor.click();URL.revokeObjectURL(url)}catch(error){setMessage(error instanceof Error?error.message:t('Could not download the report.'))}}
  if(query.isLoading)return <Loading />
  if(query.isError)return <ErrorState error={query.error}/>
  return <Page title={t('Payments')} subtitle={t('Review client transfers, record cash collections and manage refunds.')}>
    <section className="panel"><div className="section-heading"><div><h2>{t('Transfers awaiting review')}</h2><p>{t('Confirm only after matching the transfer reference and receipt.')}</p></div></div>{pending.isLoading?<Loading/>:pending.isError?<ErrorState error={pending.error}/>:!pending.data?.items?.length?<div className="empty-state">{t('No transfers are waiting for review.')}</div>:<div className="table-wrap"><UiTable><TableHead><TableRow><TableHeaderCell>{t('Client')}</TableHeaderCell><TableHeaderCell>{t('Amount')}</TableHeaderCell><TableHeaderCell>{t('Method')}</TableHeaderCell><TableHeaderCell>{t('Status')}</TableHeaderCell><TableHeaderCell>{t('Receipt')}</TableHeaderCell><TableHeaderCell>{t('Review')}</TableHeaderCell></TableRow></TableHead><TableBody>{pending.data.items.map((payment,index)=><TableRow key={payment.id??index}><TableCell><div className="payment-client"><strong>{payment.clientName||t('Client')}</strong><span>{payment.clientEmail||'—'}</span></div></TableCell><TableCell>{payment.amount??0} {payment.currency??''}</TableCell><TableCell>{t(String(payment.method??''))}</TableCell><TableCell>{t(String(payment.status??''))}</TableCell><TableCell>{payment.receiptFileId?<PaymentReceiptPreview fileId={payment.receiptFileId} />:<span className="data-muted">{t('No receipt attached')}</span>}</TableCell><TableCell>{payment.id&&<><Button onClick={()=>void review(payment.id!,true)}>{t('Confirm and activate')}</Button> <Button className="danger" onClick={()=>void review(payment.id!,false)}>{t('Reject')}</Button></>}</TableCell></TableRow>)}</TableBody></UiTable></div>}</section>
    {me.data?.role==='TenantOwner'&&<section className="panel"><h2>{t('Record a cash payment')}</h2><p>{t('Only a pending client request can be recorded. The exact plan price is filled in automatically. Recording the payment confirms it and activates the subscription.')}</p>{subscriptions.isLoading?<Loading/>:subscriptions.isError?<ErrorState error={subscriptions.error}/>:pendingSubscriptions.length===0?<div className="empty-state">{t('No pending requests. Ask the client to choose a plan and submit a subscription request first.')}</div>:<form onSubmit={event=>void manual(event)}><EntitySelect label={t('Pending client request')} value={manualSubscription} onChange={setManualSubscription} data={{items:pendingSubscriptions.map(row=>({...row,id:row.id,name:`${String(objectItems(clients.data).find(client=>String(client.id??'')===String(row.clientId??''))?.name??t('Client'))} - ${String(row.planName??'Plan')} - ${String(row.price??row.snapshotPrice??'')} ${String(row.currency??'EGP')}`}))}}/><label>{t('Amount')}<Input type="number" step="0.01" min="0.01" value={manualAmount} readOnly required/></label><Button disabled={!manualSubscription}>{t('Record cash and activate')}</Button></form>}</section>}
    {me.data?.role==='TenantOwner'&&<section className="panel"><h2>{t('Refund a payment')}</h2><form onSubmit={event=>void refund(event)}><EntitySelect label={t('Choose a payment')} value={refundId} onChange={setRefundId} data={query.data}/><label>{t('Amount')}<Input type="number" step="0.01" min="0.01" value={refundAmount} onChange={event=>setRefundAmount(event.target.value)} required/></label><label>{t('Reason')}<Input value={refundReason} onChange={event=>setRefundReason(event.target.value)} required/></label><Button disabled={!refundId}>{t('Process refund')}</Button></form><Button className="secondary-button" onClick={()=>void exportCsv()}>{t('Export CSV')}</Button></section>}
    <Table headers={[t('Client'),t('Amount'),t('Method'),t('Status')]} rows={(query.data?.items??[]).map(payment=>{const subscription=objectItems(subscriptions.data).find(row=>String(row.id??'')===String(payment.subscriptionId??''));const client=objectItems(clients.data).find(row=>String(row.id??'')===String(subscription?.clientId??''));return [String(client?.name??t('Client')),`${payment.amount??0} ${payment.currency??''}`,t(String(payment.method??'')),t(String(payment.status??''))]})}/>{message&&<p role="status" className="form-feedback">{message}</p>}
  </Page>
}function notificationText(item: Record<string, unknown>, field: 'title' | 'body', t: (text: string) => string) {
  const raw = typeof item[field] === 'string' ? item[field] as string : ''
  if (/(?:\u00d8.|\u00d9.|\u0637[\u00a0-\u00ff]|\u0638[\u0080-\u00ff]|\ufffd)/.test(raw)) {
    if (item.type === 'MessageReceived' || item.type === 'NewMessage') return t(field === 'title' ? 'New message' : 'You have a new message.')
    return t('New update')
  }
  return raw || (field === 'title' ? t('Update') : '')
}
function PaymentReceiptPreview({ fileId }: { fileId: string }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const file = useQuery({ queryKey: ['payment-receipt', fileId], queryFn: () => downloadFile(`/files/${fileId}`), enabled: open, staleTime: 5 * 60_000 })
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!file.data) { setUrl(''); return }
    const objectUrl = URL.createObjectURL(file.data.blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file.data])
  return <div className="payment-receipt"><Button type="button" className="secondary-button" aria-expanded={open} onClick={() => setOpen(value => !value)}>{t(open ? 'Hide receipt' : 'View receipt')}</Button>{open && (file.isLoading ? <span>{t('Loading attachment…')}</span> : file.isError ? <ErrorState error={file.error} /> : url && file.data ? file.data.blob.type.startsWith('image/') ? <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={t('Payment receipt')} loading="lazy" /></a> : file.data.blob.type === 'application/pdf' ? <a href={url} target="_blank" rel="noreferrer">{t('Open payment receipt PDF')}</a> : <a href={url} download={file.data.filename}>{t('Download receipt')}</a> : null)}</div>
}
function NotificationCenter() {
  const { t, language } = useLanguage()
  const [page,setPage]=useState(1);const [unreadOnly,setUnreadOnly]=useState(false);const query=useNotifications(page,20,unreadOnly);const cache=useQueryClient();useNotificationsHub()
  const unread=useQuery({queryKey:['notifications','unread-count'],queryFn:()=>apiFetch<unknown>('/notifications/unread-count'),refetchInterval:30_000})
  const preferenceQuery=useQuery({queryKey:['notifications','preferences'],queryFn:()=>apiFetch<unknown>('/notifications/preferences')})
  const [preferences,setPreferences]=useState<{type:string;inAppEnabled:boolean;emailEnabled:boolean}[]>([]);const [message,setMessage]=useState('')
  const data=query.data&&typeof query.data==='object'?query.data as Record<string,unknown>:{}
  const total=typeof data.total==='number'?data.total:typeof data.totalCount==='number'?data.totalCount:0
  const items=objectItems(data.items)
  const unreadCount=unread.data&&typeof unread.data==='object'?Number((unread.data as Record<string,unknown>).count??(unread.data as Record<string,unknown>).unreadCount??0):0
  const criticalTypes=new Set(['PaymentStatusChanged','SecurityAlert','PaymentConfirmed','PaymentRejected'])
  useEffect(()=>{if(!preferenceQuery.data)return;const current=objectItems(preferenceQuery.data);const known=['CheckInSubmitted','CheckInFeedback','PaymentStatusChanged','PendingPaymentCreated','PaymentConfirmed','PaymentRejected','SubscriptionStatusChanged','SubscriptionExpiryReminder','ChurnRiskAlert','NewMessage','SecurityAlert'];setPreferences(known.map(type=>{const row=current.find(item=>item.type===type);return{type,inAppEnabled:typeof row?.inAppEnabled==='boolean'?row.inAppEnabled:true,emailEnabled:typeof row?.emailEnabled==='boolean'?row.emailEnabled:false}}))},[preferenceQuery.data])
  const invalidate=async()=>{await cache.invalidateQueries({queryKey:queryKeys.notifications});await cache.invalidateQueries({queryKey:['notifications','unread-count']})}
  const readAll=async()=>{try{await apiFetch<void>('/notifications/read-all',{method:'PUT'});await invalidate();setMessage('All notifications marked as read.')}catch(error){setMessage(error instanceof Error?error.message:'Could not update notifications.')}}
  const changeNotification=async(id:string,action:'read'|'delete')=>{try{if(action==='read')await apiFetch<void>('/notifications/'+id+'/read',{method:'PUT'});else await apiFetch<void>('/notifications/'+id,{method:'DELETE'});await invalidate();setMessage(action==='read'?'Notification marked as read.':'Notification deleted.')}catch(error){setMessage(error instanceof Error?error.message:'Could not update notification.')}}
  const savePreferences=async()=>{try{await apiFetch<void>('/notifications/preferences',{method:'PUT',body:JSON.stringify({preferences})});await preferenceQuery.refetch();setMessage('Notification preferences saved.')}catch(error){setMessage(error instanceof Error?error.message:'Could not save preferences.')}}
  if(query.isLoading)return <Loading />;if(query.isError)return <ErrorState error={query.error} />
  return <Page title={t('Notifications')} subtitle={t('Your updates, reminders and account activity.')}>
    <section className="notification-summary"><div><span className="notification-kicker">{t('INBOX')}</span><h2>{t('Your notifications')}</h2><p>{t('Important updates from your coaching workspace.')}</p></div><div className="notification-summary-count"><strong>{Number.isFinite(unreadCount)?unreadCount:0}</strong><span>{t('unread')}</span></div></section>
    <section className="panel notification-panel"><div className="notification-toolbar"><div className="notification-filter"><Button className={!unreadOnly?'active':''} onClick={()=>{setPage(1);setUnreadOnly(false)}}>{t('All notifications')}</Button><Button className={unreadOnly?'active':''} onClick={()=>{setPage(1);setUnreadOnly(true)}}>{t('Unread')}</Button></div><Button className="secondary-button" onClick={()=>void readAll()} disabled={unreadCount===0}>{t('Mark all as read')}</Button></div>
      {message&&<p className="notification-feedback" role="status">{message}</p>}
      {items.length===0?<div className="notification-empty"><span aria-hidden="true">?</span><h3>{unreadOnly?t('You are all caught up'):t('No notifications yet')}</h3><p>{unreadOnly?t('There are no unread updates.'):t('Updates and reminders will appear here when they arrive.')}</p></div>:<div className="notification-list">{items.map((item,index)=>{const id=typeof item.id==='string'?item.id:'';const isRead=item.isRead===true;const date=typeof item.createdAt==='string'?new Date(item.createdAt):null;return <article className={`notification-card${isRead?' is-read':''}`} key={id||index}><span className="notification-card-icon"><Activity size={18}/></span><div className="notification-card-content"><div className="notification-card-heading"><h3>{notificationText(item,'title',t)}</h3><span className={isRead?'notification-state':'notification-state unread'}>{t(isRead?'Read':'New')}</span></div><p>{notificationText(item,'body',t)}</p><small>{date&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(date):''}</small></div><div className="notification-card-actions">{id&&!isRead&&<Button className="notification-icon-button" aria-label={t('Mark as read')} title={t('Mark as read')} onClick={()=>void changeNotification(id,'read')}><Check size={17}/></Button>}{id&&<Button className="notification-icon-button danger" aria-label={t('Delete notification')} title={t('Delete notification')} onClick={()=>void changeNotification(id,'delete')}><X size={17}/></Button>}</div></article>})}</div>}
      <div className="notification-pagination"><Button className="secondary-button" onClick={()=>setPage(value=>Math.max(1,value-1))} disabled={page<=1}>{t('Previous')}</Button><span>{t('Page')} {page} {t('of')} {Math.max(1,Math.ceil(total/20))} <small>({total} {t('items')})</small></span><Button className="secondary-button" onClick={()=>setPage(value=>value+1)} disabled={page*20>=total}>{t('Next')}</Button></div>
    </section>
    <section className="panel notification-preferences"><div className="section-heading"><div><span className="eyebrow">{t('Delivery settings')}</span><h2>{t('Notification preferences')}</h2><p>{t('Choose where each type of update is delivered.')}</p></div></div>{preferenceQuery.isLoading?<Loading/>:preferenceQuery.isError?<ErrorState error={preferenceQuery.error}/>:<><div className="table-wrap"><UiTable><TableHead><TableRow><TableHeaderCell>{t('Notification type')}</TableHeaderCell><TableHeaderCell>{t('In app')}</TableHeaderCell><TableHeaderCell>{t('Email')}</TableHeaderCell></TableRow></TableHead><TableBody>{preferences.map((pref,index)=><TableRow key={pref.type}><TableCell>{displayLabel(pref.type, language)}</TableCell><TableCell><Input aria-label={pref.type+' in app'} type="checkbox" checked={criticalTypes.has(pref.type)||pref.inAppEnabled} disabled={criticalTypes.has(pref.type)} onChange={event=>setPreferences(rows=>rows.map((row,i)=>i===index?{...row,inAppEnabled:event.target.checked}:row))}/></TableCell><TableCell><Input aria-label={pref.type+' email'} type="checkbox" checked={criticalTypes.has(pref.type)||pref.emailEnabled} disabled={criticalTypes.has(pref.type)} onChange={event=>setPreferences(rows=>rows.map((row,i)=>i===index?{...row,emailEnabled:event.target.checked}:row))}/></TableCell></TableRow>)}</TableBody></UiTable></div><p className="notification-preference-note">{t('Security and payment critical alerts are always enabled.')}</p><Button onClick={()=>void savePreferences()}>{t('Save preferences')}</Button></>}</section>
  </Page>
}
function AccountPage() {
  const me = useMe()
  const updateProfile = useUpdateProfile()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [language, setLanguage] = useState('ar')
  const [avatarFileId, setAvatarFileId] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const update = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'UpdateAccountRequest'> = { name: name || me.data?.name || undefined, phone: phone || stringField(me.data, 'phone'), language: language || stringField(me.data, 'language'), avatarFileId: avatarFileId || stringField(me.data, 'avatarFileId') }; try { await updateProfile.mutateAsync(body); setMessage("\u062A\u0645 \u062D\u0641\u0638 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062D\u0633\u0627\u0628.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u062D\u0633\u0627\u0628.") } }
  const uploadAvatar = async (file?: File) => { if (!file) return; const form = new FormData(); form.append('File', file); form.append('Purpose', 'avatar'); try { const result = await uploadFile<unknown>('/files/upload', form); if (result && typeof result === 'object' && 'id' in result && typeof result.id === 'string') setAvatarFileId(result.id); else setMessage("\u062A\u0639\u0630\u0631 \u0642\u0631\u0627\u0621\u0629 \u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0635\u0648\u0631\u0629 \u0645\u0646 \u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0627\u0644\u062E\u0627\u062F\u0645.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u0631\u0641\u0639 \u0627\u0644\u0635\u0648\u0631\u0629.") } }
  const changePassword = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'ChangePasswordRequest'> = { currentPassword, newPassword }; try { await apiFetch<void>('/account/change-password', { method: 'PUT', body: JSON.stringify(body) }); setCurrentPassword(''); setNewPassword(''); setMessage("\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631. \u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u062C\u062F\u062F\u064B\u0627 \u0639\u0644\u0649 \u0627\u0644\u0623\u062C\u0647\u0632\u0629 \u0627\u0644\u0623\u062E\u0631\u0649.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631.") } }
  if (me.isLoading) return <Loading />
  if (me.isError) return <ErrorState error={me.error} />
  return <Page title={'\u0627\u0644\u062D\u0633\u0627\u0628'} subtitle={'\u0625\u062F\u0627\u0631\u0629 \u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0627\u0644\u0634\u062E\u0635\u064A\u0629 \u0648\u0648\u0633\u0627\u0626\u0644 \u0627\u0644\u0623\u0645\u0627\u0646'}><section className="panel"><div className="account-avatar-header"><AccountAvatar fileId={avatarFileId || stringField(me.data, 'avatarFileId') || ''} name={name || me.data?.name || ''}/><div><h2>صورة الحساب</h2><p>معاينة صورتك بعد الرفع. اضغط حفظ الحساب لتثبيتها.</p></div></div><p>{me.data?.name} |  {me.data?.role}</p><form onSubmit={event => void update(event)}><label>الاسم<Input value={name} onChange={event => setName(event.target.value)} placeholder={me.data?.name ?? ''} /></label><label>الهاتف<Input value={phone} onChange={event => setPhone(event.target.value)} /></label><label>اللغة<Input value={language} onChange={event => setLanguage(event.target.value)} /></label><label>تغيير صورة الحساب<Input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => void uploadAvatar(event.target.files?.[0])} /></label>{(avatarFileId || stringField(me.data, 'avatarFileId')) && <small>تم تحميل الصورة. احفظ الحساب لتأكيد التغيير.</small>}<Button disabled={updateProfile.isPending}>حفظ الحساب</Button></form></section><AccountFileActions fileId={avatarFileId || stringField(me.data, 'avatarFileId') || ''} onDeleted={() => setAvatarFileId('')} /><section className="panel"><h2>تغيير كلمة المرور</h2><form onSubmit={event => void changePassword(event)}><label>كلمة المرور الحالية<Input type="password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} required /></label><label>كلمة المرور الجديدة<Input type="password" value={newPassword} onChange={event => setNewPassword(event.target.value)} minLength={12} required /></label><Button>تغيير كلمة المرور</Button></form><Button onClick={async () => { await apiFetch<void>(endpoints.logoutAll, { method: 'POST' }); clearSession(); location.assign('/login') }}>تسجيل الخروج من كل الأجهزة</Button><Button className="danger" onClick={async () => { if (!window.confirm("\u0633\u064A\u062A\u0645 \u0625\u062E\u0641\u0627\u0621 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062D\u0633\u0627\u0628 \u0627\u0644\u0634\u062E\u0635\u064A\u0629. \u0647\u0644 \u062A\u0631\u064A\u062F \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629\u061F")) return; try { await apiFetch<void>('/account/me', { method: 'DELETE' }); clearSession(); location.assign('/login') } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u0627\u0644\u062D\u0633\u0627\u0628.") } }}>حذف الحساب وإخفاء بياناته</Button>{message && <p>{message}</p>}</section><DataExportPanel /></Page>
}

function AccountAvatar({ fileId, name }: { fileId: string; name: string }) {
  const query = useQuery({ queryKey: ['account-avatar', fileId], queryFn: () => downloadFile(`/files/${fileId}`), enabled: Boolean(fileId), staleTime: 5 * 60_000 })
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!query.data || !query.data.blob.type.startsWith('image/')) { setUrl(''); return }
    const objectUrl = URL.createObjectURL(query.data.blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [query.data])
  if (url) return <img className="account-avatar-preview" src={url} alt="صورة الحساب" />
  return <div className="account-avatar-preview account-avatar-fallback" aria-label={name || 'صورة الحساب'}>{name.trim().charAt(0) || '؟'}</div>
}

function AccountFileActions({ fileId, onDeleted }: { fileId: string; onDeleted: () => void }) {
  const [message, setMessage] = useState('')
  const download = async () => {
    try {
      const file = await downloadFile(`/files/${fileId}`)
      const url = URL.createObjectURL(file.blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = file.filename; anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0646\u0632\u064A\u0644 \u0627\u0644\u0635\u0648\u0631\u0629.") }
  }
  const remove = async () => {
    if (!window.confirm("\u062D\u0630\u0641 \u0635\u0648\u0631\u0629 \u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0646 Files\u061F")) return
    try { await apiFetch<void>(`/files/${fileId}`, { method: 'DELETE' }); onDeleted(); setMessage("\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u0645\u0644\u0641.") }
    catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u0627\u0644\u0645\u0644\u0641.") }
  }
  if (!fileId) return null
  return <section className="panel"><h2>ملفات الحساب</h2><Button onClick={() => void download()}>تنزيل صورة الحساب</Button><Button className="danger" onClick={() => void remove()}>حذف صورة الحساب</Button>{message && <p role="status">{message}</p>}</section>
}

function DataExportPanel() {
  const [exportId, setExportId] = useState('')
  const [downloadToken, setDownloadToken] = useState('')
  const [message, setMessage] = useState('')
  const query = useQuery({
    queryKey: ['account', 'data-export', exportId],
    queryFn: () => apiFetch<unknown>(`/account/data-export/${exportId}`),
    enabled: Boolean(exportId),
    refetchInterval: current => stringField(current.state.data, 'status') === 'Ready' || stringField(current.state.data, 'status') === 'Failed' ? false : 2500,
  })
  const request = async () => {
    setMessage('')
    try {
      const result = await apiFetch<unknown>('/account/data-export', { method: 'POST' })
      setExportId(stringField(result, 'id') ?? '')
      setDownloadToken(stringField(result, 'downloadToken') ?? '')
      setMessage("\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0637\u0644\u0628 \u0627\u0644\u062A\u0635\u062F\u064A\u0631. \u0633\u062A\u062A\u062D\u062F\u062B \u0627\u0644\u062D\u0627\u0644\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B.")
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u0637\u0644\u0628 \u0646\u0633\u062E\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A.") }
  }
  const download = async () => {
    if (!exportId || !downloadToken) return
    try {
      const file = await downloadFile(`/account/data-export/${exportId}/download?token=${encodeURIComponent(downloadToken)}`)
      const url = URL.createObjectURL(file.blob)
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = file.filename; anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0646\u0632\u064A\u0644 \u0646\u0633\u062E\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A.") }
  }
  const status = stringField(query.data, 'status')
  return <section className="panel"><h2>{'\u062A\u0635\u062F\u064A\u0631 \u0628\u064A\u0627\u0646\u0627\u062A\u064A'}</h2><p>{'\u064A\u0636\u0645 \u0627\u0644\u0645\u0644\u0641 \u0628\u064A\u0627\u0646\u0627\u062A \u062D\u0633\u0627\u0628\u0643 \u0641\u0642\u0637\u060C \u0648\u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u0646\u0632\u064A\u0644 \u0635\u0627\u0644\u062D \u0644\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0648\u064A\u0646\u062A\u0647\u064A \u0628\u0639\u062F \u0633\u0627\u0639\u0629. \u064A\u0645\u0643\u0646 \u0637\u0644\u0628 \u062A\u0635\u062F\u064A\u0631 \u062C\u062F\u064A\u062F \u0643\u0644 24 \u0633\u0627\u0639\u0629.'}</p><Button onClick={() => void request()} disabled={query.isFetching}>{'\u0637\u0644\u0628 \u062A\u0635\u062F\u064A\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A'}</Button>{exportId && <><p>{'\u0627\u0644\u062D\u0627\u0644\u0629'}: {query.isLoading ? "\u062C\u0627\u0631\u064D \u062A\u062C\u0647\u064A\u0632 \u0627\u0644\u0637\u0644\u0628" : status ?? "\u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641\u0629"}</p>{query.isError && <ErrorState error={query.error} />}<Button onClick={() => void download()} disabled={status !== 'Ready' || !downloadToken}>{'\u062A\u0646\u0632\u064A\u0644 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u062C\u0627\u0647\u0632'}</Button></>}{message && <p role="status">{message}</p>}</section>
}

function CheckInManagement() {
  const cache = useQueryClient()
  const list = useQuery({ queryKey: ['my', 'checkins'], queryFn: () => apiFetch<unknown>('/my/checkins') })
  const [id, setId] = useState('')
  const [weight, setWeight] = useState('')
  const [measurements, setMeasurements] = useState('')
  const [message, setMessage] = useState('')
  const detail = useQuery({ queryKey: ['my', 'checkin', id], queryFn: () => apiFetch<unknown>(`/my/checkins/${id}`), enabled: Boolean(id) })
  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    try {
      const body: Schema<'CreateCheckInUpdateRequest'> = { weight: Number(weight), measurements: measurements || null }
      await apiFetch<void>(`/my/checkins/${id}`, { method: 'PUT', body: JSON.stringify(body) })
      setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B Check-in."); await cache.invalidateQueries({ queryKey: ['my', 'checkins'] }); await cache.invalidateQueries({ queryKey: ['my', 'checkin', id] })
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0639\u062F\u064A\u0644 Check-in.") }
  }
  const remove = async () => {
    if (!id || !window.confirm("\u062D\u0630\u0641 Check-in\u061F \u0625\u0630\u0627 \u0639\u0644\u0651\u0642 \u0627\u0644\u0645\u062F\u0631\u0628 \u0639\u0644\u064A\u0647 \u0633\u064A\u0631\u0641\u0636 \u0627\u0644\u062E\u0627\u062F\u0645 \u0627\u0644\u062D\u0630\u0641.")) return
    try { await apiFetch<void>(`/my/checkins/${id}`, { method: 'DELETE' }); setMessage("\u062A\u0645 \u062D\u0630\u0641 Check-in."); setId(''); await cache.invalidateQueries({ queryKey: ['my', 'checkins'] }) }
    catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 Check-in.") }
  }
  return <section className="panel"><h2>سجلات Check-in</h2>{list.isLoading ? <Loading /> : list.isError ? <ErrorState error={list.error} /> : objectItems(list.data).length === 0 ? <p className="empty-state">No check-ins recorded yet. Your progress updates will appear here.</p> : <div className="actions">{objectItems(list.data).map((item, index) => { const itemId = typeof item.id === 'string' ? item.id : ''; return <Button key={itemId || index} onClick={() => { setId(itemId); setWeight(typeof item.weight === 'number' ? String(item.weight) : ''); setMeasurements(typeof item.measurements === 'string' ? item.measurements : '') }}>{String(item.date ?? item.createdAt ?? itemId)}</Button> })}</div>}{id && <><h3>التفاصيل</h3>{detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : <JsonPanel value={detail.data} />}<form onSubmit={event => void save(event)}><label>الوزي<Input type="number" min="1" max="500" step="0.1" value={weight} onChange={event => setWeight(event.target.value)} required /></label><label>القياسات<Textarea value={measurements} onChange={event => setMeasurements(event.target.value)} /></label><Button disabled={detail.isFetching}>حفظ التعديل</Button><Button type="button" className="danger" onClick={() => void remove()}>حذف السجل</Button></form></>}{message && <p role="status">{message}</p>}</section>
}

function MealLogAction() {
  const cache = useQueryClient()
  const plan = useMyMealPlan()
  const meals = { items: nestedRecords(plan.data).filter(item => typeof item.mealId === 'string' || typeof item.mealName === 'string' || typeof item.calories === 'number') }
  const [mealId, setMealId] = useState('')
  const [loggedOn, setLoggedOn] = useState(new Date().toISOString().slice(0, 10))
  const [message, setMessage] = useState('')
  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    try {
      await apiPost('/my/meal-logs', { mealId, loggedOn } satisfies Schema<'MyMealLogRequest'>)
      setMessage("\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0648\u062C\u0628\u0629."); setMealId(''); await cache.invalidateQueries({ queryKey: ['my', 'meal-plan'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0648\u062C\u0628\u0629.") }
  }
  return <section className="panel"><h2>تسجيل وجبة ميخطتي</h2><form onSubmit={event => void submit(event)}><EntitySelect label={'\u0627\u062E\u062A\u0631 \u0627\u0644\u0648\u062C\u0628\u0629'} value={mealId} onChange={setMealId} data={meals} /><label>التاريخ<Input type="date" value={loggedOn} onChange={event => setLoggedOn(event.target.value)} required /></label><Button disabled={!mealId}>تسجيل الالتزام</Button></form>{message && <p role="status">{message}</p>}</section>
}

function ClientSubscriptionLifecycle() {
  const {t,language}=useLanguage();const cache=useQueryClient()
  const history=useQuery({queryKey:['my','subscriptions'],queryFn:()=>apiFetch<unknown>('/my/subscriptions')})
  const plans=useQuery({queryKey:['public','plans'],queryFn:()=>apiFetch<unknown>('/plans')})
  const [planId,setPlanId]=useState('');const [cancelId,setCancelId]=useState('');const [reason,setReason]=useState('');const [message,setMessage]=useState('')
  const rows=objectItems(history.data);const planRows=objectItems(plans.data);const active=rows.filter(row=>String(row.status??'').toLowerCase()==='active')
  const renew=async(event:React.FormEvent)=>{event.preventDefault();try{await apiPost('/my/subscription/renew',{planId} satisfies Schema<'RenewSubscriptionRequest'>,true);setMessage(t('Renewal request created. Complete payment to extend your access.'));await cache.invalidateQueries({queryKey:['my','subscriptions']})}catch(error){setMessage(error instanceof Error?error.message:t('Could not request renewal.'))}}
  const cancel=async()=>{if(!cancelId||!reason.trim())return;try{await apiFetch<void>('/my/subscription/cancel',{method:'PUT',body:JSON.stringify({subscriptionId:cancelId,reason:reason.trim()})});setMessage(t('Subscription cancelled.'));setCancelId('');setReason('');await cache.invalidateQueries({queryKey:['my','subscriptions']});await cache.invalidateQueries({queryKey:['my','subscription']})}catch(error){setMessage(error instanceof Error?error.message:t('Could not cancel subscription.'))}}
  return <section className="panel subscription-flow-panel"><div className="subscription-step-heading"><span>5</span><div><h2>{t('Subscription history & changes')}</h2><p>{t('Review past requests, request a renewal, or cancel an active subscription.')}</p></div></div>
    {history.isLoading?<Loading/>:history.isError?<ErrorState error={history.error}/>:rows.length===0?<div className="empty-state subscription-empty">{t('No subscription requests yet. Choose a plan above to begin.')}</div>:<div className="subscription-history-list">{rows.map((row,index)=>{const id=String(row.id??'');const status=String(row.status??'Pending');return <article className="subscription-history-item" key={id||index}><div><strong>{String(row.planName??t('Training plan'))}</strong><small>{row.startDate?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium'}).format(new Date(String(row.startDate))):t('Request submitted')}</small></div><strong>{new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US',{style:'currency',currency:/^[A-Z]{3}$/.test(String(row.currency??''))?String(row.currency):'EGP'}).format(Number(row.price??row.snapshotPrice??0))}</strong><span className={'subscription-status status-'+status.toLowerCase()}>{t(status)}</span>{status.toLowerCase()==='active'&&<Button type="button" className="secondary-button" onClick={()=>{setCancelId(id);setReason('')}}>{t('Cancel')}</Button>}</article>})}</div>}
    {planRows.length>0&&<form className="subscription-renew-form" onSubmit={event=>void renew(event)}><EntitySelect label={t('Choose a plan to renew or change your subscription')} value={planId} onChange={setPlanId} data={{items:planRows.map(plan=>({...plan,name:`${String(plan.name??t('Training plan'))} - ${String(plan.durationDays??'—')} ${t('days')} - ${String(plan.price??'')} ${String(plan.currency??'EGP')}`}))}}/><Button disabled={!planId||plans.isLoading}>{t('Request renewal')}</Button></form>}
    {cancelId&&<div className="subscription-cancel-box"><label>{t('Why are you cancelling?')}<Input value={reason} onChange={event=>setReason(event.target.value)} maxLength={500} required/></label><div><Button type="button" className="danger" disabled={!reason.trim()} onClick={()=>void cancel()}>{t('Confirm cancellation')}</Button><Button type="button" className="secondary-button" onClick={()=>{setCancelId('');setReason('')}}>{t('Keep subscription')}</Button></div></div>}
    {active.length>0&&<p className="subscription-inline-note">{t('Cancelling stops renewal; your current access remains subject to the club subscription policy.')}</p>}{message&&<p role="status" className="form-feedback">{message}</p>}
  </section>
}
function ClientPaymentDetails() {
  const {t,language}=useLanguage();const [id,setId]=useState('');const [refresh,setRefresh]=useState(0);const [message,setMessage]=useState('')
  const payments=useQuery({queryKey:['my','payments'],queryFn:()=>apiFetch<unknown>('/my/payments?page=1&pageSize=100')});const rows=objectItems(payments.data)
  const payment=useQuery({queryKey:['my','payment',id],queryFn:()=>apiFetch<unknown>(`/my/payments/${id}`),enabled:Boolean(id),refetchInterval:q=>['Pending','PendingVerification'].includes(stringField(q.state.data,'status')??'')?5000:false})
  const status=useQuery({queryKey:['payment',id,'status',refresh],queryFn:()=>apiFetch<unknown>(`/payments/${id}/status`),enabled:Boolean(id),refetchInterval:q=>['Pending','PendingVerification'].includes(stringField(q.state.data,'status')??'')?5000:false})
  const invoice=async()=>{try{const file=await downloadFile(`/my/payments/${id}/invoice`);const url=URL.createObjectURL(file.blob);const a=document.createElement('a');a.href=url;a.download=file.filename;a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(error){setMessage(error instanceof Error?error.message:t('Invoice is not available yet.'))}}
  const money=(row:Record<string,unknown>)=>{const currency=String(row.currency??'EGP');return new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US',{style:'currency',currency:/^[A-Z]{3}$/.test(currency)?currency:'EGP'}).format(Number(row.amount??0))}
  return <section className="panel subscription-flow-panel"><div className="subscription-step-heading"><span>6</span><div><h2>{t('Payment details')}</h2><p>{t('Select a payment to see its verified status and invoice options.')}</p></div></div>
    {payments.isLoading?<Loading/>:payments.isError?<ErrorState error={payments.error}/>:rows.length===0?<div className="empty-state subscription-empty">{t('There are no payments to review yet.')}</div>:<div className="payment-history-list">{rows.map((row,index)=>{const paymentId=String(row.id??'');return <Button type="button" className={'payment-history-item selectable'+(id===paymentId?' selected':'')} key={paymentId||index} onClick={()=>{setId(paymentId);setMessage('')}}><div><strong>{money(row)}</strong><small>{String(row.method??'')} ? {row.createdAt?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium',timeStyle:'short'}).format(new Date(String(row.createdAt))):t('Date unavailable')}</small></div><span className={'subscription-status status-'+String(row.status??'pending').toLowerCase()}>{t(String(row.status??'Pending'))}</span></Button>})}</div>}
    {id&&(payment.isLoading||status.isLoading)?<Loading/>:id&&(payment.isError||status.isError)?<ErrorState error={payment.error??status.error}/>:id&&<div className="payment-detail-card"><div className="section-heading"><div><h3>{t('Verified payment status')}</h3><p>{t('This status comes from the server; a return-page message alone does not confirm payment.')}</p></div><Button type="button" className="secondary-button" onClick={()=>setRefresh(value=>value+1)}>{t('Refresh status')}</Button></div><div className="payment-status-summary"><span className={'subscription-status status-'+String(stringField(status.data,'status')??'pending').toLowerCase()}>{t(stringField(status.data,'status')??'Pending')}</span><DataValue value={payment.data}/></div><Button type="button" disabled={stringField(status.data,'status')!=='Confirmed'} onClick={()=>void invoice()}>{t('Download invoice (PDF)')}</Button></div>}
    {message&&<p role="status" className="form-feedback">{message}</p>}
  </section>
}
function PaymobCheckoutAction({planId,disabled=false}:{planId:string;disabled?:boolean}) {
  const {t}=useLanguage(); const [error,setError]=useState(''); const [busy,setBusy]=useState(false)
  const start=async()=>{if(!planId||disabled)return;setBusy(true);setError('');try{const request:Schema<'CreatePaymentRequest'>={planId};const intention=await apiPost<{paymentId:string;checkoutUrl:string}>('/payments/paymob/create-intention',request,true);const checkout=new URL(intention.checkoutUrl);if(checkout.protocol!=='https:'||!checkout.pathname.endsWith('/unifiedcheckout/'))throw new Error(t('The payment provider returned an invalid checkout link.'));sessionStorage.setItem('coachpulse.paymob.paymentId',intention.paymentId);sessionStorage.setItem('coachpulse.paymob.startedAt',String(Date.now()));window.location.assign(checkout.href)}catch(cause){setError(t(cause instanceof Error?cause.message:'Could not start Paymob checkout.'));setBusy(false)}}
  return <div className="paymob-action"><Button type="button" disabled={busy||disabled||!planId} onClick={()=>void start()}>{busy?t('Opening secure checkout?'):t('Continue to Paymob')}</Button>{error&&<p role="alert" className="form-error">{error}</p>}</div>
}
function PaymobPaymentReturn() {
  const { t } = useLanguage()
  const paymentId = sessionStorage.getItem('coachpulse.paymob.paymentId') ?? ''
  const startedAt = Number(sessionStorage.getItem('coachpulse.paymob.startedAt') ?? Date.now())
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer) }, [])
  const query = useQuery({
    queryKey: ['paymob', 'return', paymentId],
    queryFn: () => apiFetch<{ status: string; subscriptionId: string }>(`/payments/${paymentId}/status`),
    enabled: Boolean(paymentId),
    refetchInterval: current => {
      const status = stringField(current.state.data, 'status')
      if (status === 'Confirmed' || status === 'Failed' || status === 'Rejected' || status === 'Refunded') return false
      return Date.now() - startedAt >= 120_000 ? false : 3000
    },
  })
  const status = stringField(query.data, 'status')
  const timedOut = now - startedAt >= 120_000
  const state = status === 'Confirmed' ? 'success' : status === 'Failed' || status === 'Rejected' || status === 'Refunded' ? 'failure' : timedOut ? 'pending' : 'checking'
  const labels = { success: "\u062A\u0645 \u062A\u0623\u0643\u064A\u062F \u0627\u0644\u062F\u0641\u0639 \u0648\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643.", failure: "\u0644\u0645 \u064A\u0643\u062A\u0645\u0644 \u0627\u0644\u062F\u0641\u0639. \u0631\u0627\u062C\u0639 \u0637\u0631\u064A\u0642\u0629 \u0627\u0644\u062F\u0641\u0639 \u0623\u0648 \u0627\u0628\u062F\u0623 \u0645\u062D\u0627\u0648\u0644\u0629 \u062C\u062F\u064A\u062F\u0629.", pending: "\u0627\u0644\u062F\u0641\u0639 \u0645\u0627 \u0632\u0627\u0644 \u0645\u0639\u0644\u0642\u0627\u064B. \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0639\u0648\u062F\u0629 \u0644\u0627\u062D\u0642\u0627\u064B \u0644\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u062D\u0627\u0644\u0629.", checking: "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u062F\u0641\u0639 \u0645\u0646 \u0627\u0644\u062E\u0627\u062F\u0645\u2026" }
  const statusLabel = state === 'success' ? 'Payment confirmed' : state === 'failure' ? 'Payment failed' : state === 'pending' ? 'Payment pending' : 'Checking payment'
  return <Page title={t('Payment return')} subtitle={t('We confirm payment status directly with the server.')}>
    <section className={'panel payment-return-card payment-return-' + state} aria-live="polite">
      <span className={'payment-return-symbol ' + state} aria-hidden="true">{state === 'success' ? <Check size={24} /> : state === 'failure' ? <X size={24} /> : <RefreshCw size={22} />}</span>
      <span className={'payment-return-badge ' + state}>{t(statusLabel)}</span>
      <h2>{labels[state]}</h2>
      {!paymentId ? <EmptyState title={t('No payment attempt is saved in this session.')} /> : query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : <div className="payment-return-details"><p><span>{t('Status')}</span><strong>{t(status ?? 'Pending')}</strong></p>{query.data?.subscriptionId && <p><span>{t('Subscription')}</span><code>{query.data.subscriptionId}</code></p>}</div>}
      <Link className="payment-return-link" to="/my/payments">{t('Return to subscriptions')} <ChevronRight size={16} /></Link>
    </section>
  </Page>
}

function readGeneratedDraft(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object') return {}
  const row = value as Record<string, unknown>
  const raw = row.generatedContent
  if (raw && typeof raw === 'object') return raw as Record<string, unknown>
  if (typeof raw === 'string') {
    try { const parsed: unknown = JSON.parse(raw); return parsed && typeof parsed === 'object' ? parsed as Record<string, unknown> : {} }
    catch { return {} }
  }
  return row
}

function AiAdvancedWorkspace() {
  const cache = useQueryClient()
  const [searchParams] = useSearchParams()
  const { language, t } = useLanguage()
  const clients = useClients(1, 100)
  const drafts = useQuery({ queryKey: ['ai', 'generated-programs'], queryFn: () => apiFetch<unknown>('/ai/generated-programs?page=1&pageSize=100') })
  const [programId, setProgramId] = useState(() => searchParams.get('draft') ?? '')
  const [clientId, setClientId] = useState('')
  const [notes, setNotes] = useState('')
  const [workoutPlan, setWorkoutPlan] = useState('')
  const [mealPlan, setMealPlan] = useState('')
  const [unmatched, setUnmatched] = useState('')
  const [result, setResult] = useState<Record<string, unknown> | null>(null)
  const [message, setMessage] = useState('')
  const detail = useQuery({ queryKey: ['ai', 'generated-program', programId], queryFn: () => apiFetch<unknown>(`/ai/generated-programs/${programId}`), enabled: Boolean(programId) })
  const detailClientId = stringField(detail.data, 'clientId') ?? ''
  const detailClient = useQuery({ queryKey: ['ai', 'draft-client', detailClientId], queryFn: () => apiFetch<unknown>(`/clients/${detailClientId}`), enabled: Boolean(detailClientId) })
  const history = useQuery({ queryKey: ['ai', 'churn-history', clientId], queryFn: () => apiFetch<unknown>(`/ai/churn/clients/${clientId}/history`), enabled: Boolean(clientId) })
  const draftContent = readGeneratedDraft(detail.data)
  const unmatchedItems = Array.isArray(draftContent.unmatchedExercises) ? draftContent.unmatchedExercises.map(String) : []
  useEffect(() => {
    if (!detail.data) return
    const content = readGeneratedDraft(detail.data)
    setWorkoutPlan(JSON.stringify(content.workoutPlan ?? {}, null, 2))
    setMealPlan(JSON.stringify(content.mealPlan ?? {}, null, 2))
    setUnmatched(Array.isArray(content.unmatchedExercises) ? content.unmatchedExercises.map(String).join('\n') : '')
  }, [detail.data])
  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    try {
      const body: Schema<'AiGeneratedProgramEdit'> = { rowVersion: stringField(detail.data, 'rowVersion'), workoutPlan: JSON.parse(workoutPlan), mealPlan: JSON.parse(mealPlan), unmatchedExercises: unmatched.split('\n').map(item => item.trim()).filter(Boolean) }
      await apiFetch<void>(`/ai/generated-programs/${programId}`, { method: 'PUT', body: JSON.stringify(body) })
      setMessage('Draft changes saved.')
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-program', programId] })
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-programs'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save. Check the JSON format and draft version.') }
  }
  const regenerate = async () => {
    try {
      const created = await apiPost<unknown>(`/ai/generated-programs/${programId}/regenerate`, { coachNotes: notes } satisfies Schema<'AiRegenerateApiRequest'>)
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-programs'] })
      const newId = responseId(created)
      if (newId) setProgramId(newId)
      setMessage('A new draft was created. The original draft is preserved.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not regenerate the draft.') }
  }
  const review = async (approve: boolean) => {
    if (!programId) return
    try {
      if (approve) {
        const approved = await apiFetch<unknown>(`/ai/generated-programs/${programId}/approve`, { method: 'PUT' })
        setResult(approved && typeof approved === 'object' ? approved as Record<string, unknown> : {})
        setMessage('Approved. A draft training program and meal plan were created. They still need to be assigned to a client.')
      } else {
        await apiFetch<void>(`/ai/generated-programs/${programId}/reject`, { method: 'PUT' })
        setResult(null)
        setMessage('Draft rejected.')
      }
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-program', programId] })
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-programs'] })
      await cache.invalidateQueries({ queryKey: ['programs'] })
      await cache.invalidateQueries({ queryKey: ['meal-plans'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : `Could not ${approve ? 'approve' : 'reject'} this draft.`) }
  }
  const progress = async () => {
    try { setResult(await apiPost(`/ai/progress-summary/${clientId}`, { language, coachNotes: notes } satisfies Schema<'AiProgressSummaryRequest'>) as Record<string, unknown>); setMessage('Progress summary created.') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create the progress summary.') }
  }
  const draftRows = objectItems(drafts.data)
  const clientName = stringField(detailClient.data, 'name') ?? objectItems(clients.data).find(item => String(item.id) === detailClientId)?.name
  const clientEmail = stringField(detailClient.data, 'email')
  const draftStatus = stringField(detail.data, 'status') ?? 'Draft'
  const usesMockModel = /mock|stub|demo|placeholder/i.test(stringField(detail.data, 'modelVersion') ?? '')
  return <Page title={t('AI draft review')} subtitle={t('Review generated training and meal plans before adding them to your workspace.')}>
    <section className="panel ai-review-drafts">
      <div className="section-heading"><div><h2>{t('Saved AI drafts')}</h2><p>{t('Choose a draft to inspect its plan, resolve unmatched exercises, and approve it.')}</p></div><Link className="secondary-button" to="/app/ai">{t('Back to AI tools')}</Link></div>
      {drafts.isLoading ? <Loading /> : drafts.isError ? <ErrorState error={drafts.error} /> : draftRows.length === 0 ? <div className="empty-state">{t('No saved drafts yet. Generate a program first.')}</div> : <div className="ai-review-draft-grid">{draftRows.map((item, index) => { const id = String(item.id ?? ''); const client = objectItems(clients.data).find(row => String(row.id) === String(item.clientId)); const modelVersion = stringField(item, 'modelVersion') ?? ''; const mockModel = /mock|stub|demo|placeholder/i.test(modelVersion); return <Button type="button" className={programId === id ? 'ai-review-draft-card active' : 'ai-review-draft-card'} key={id || index} onClick={() => { setProgramId(id); setResult(null); setMessage('') }}><span className="ai-review-draft-status">{t(String(item.status ?? 'Draft'))}</span><strong>{String(client?.name ?? t('Client'))}</strong><small>{String(client?.email ?? t('Client details appear when selected'))}</small><span>{mockModel ? t('Demo provider · draft preview') : `${t('Generated with')} ${modelVersion || t('AI model')}`}</span></Button> })}</div>}
    </section>
    {programId && <section className="panel ai-review-detail">
      {detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : detail.data ? <>
        <div className="section-heading"><div><span className="eyebrow">{t(draftStatus)}</span><h2>{t('Review draft for')} {String(clientName ?? t('Client'))}</h2><p>{t('Prompt version')}: {stringField(detail.data, 'promptVersion') ?? '\u2014'} آ· {t('Model')}: {stringField(detail.data, 'modelVersion') ?? '\u2014'}</p><span className="ai-draft-review-required">{t('Coach review required')}</span>{usesMockModel && <p className="ai-provider-notice" role="note">{t('Demo provider · draft preview')}</p>}</div></div>
        <p className="ai-review-client-email">{clientEmail ?? (detailClient.isLoading ? t('Loading client details…') : t('Client email unavailable'))}</p>
        {unmatchedItems.length > 0 && <div className="form-error"><strong>{t('Exercises need attention before approval')}</strong><p>{t('Replace unmatched exercises with items from the exercise library, then save the draft.')}</p><div className="data-chips">{unmatchedItems.map((item, index) => <span className="data-chip" key={index}>{item}</span>)}</div></div>}
        <div className="ai-review-preview-grid"><section className="ai-review-preview"><h3>{t('Training plan preview')}</h3><DataValue value={draftContent.workoutPlan} /></section><section className="ai-review-preview"><h3>{t('Meal plan preview')}</h3><DataValue value={draftContent.mealPlan} /></section></div>
        {draftStatus === 'Draft' && <details className="nested-panel"><summary>{t('Advanced draft editing')}</summary><p>{t('Edit structured plan JSON only when needed. Invalid JSON will not be saved.')}</p><form onSubmit={event => void save(event)}><label>{t('Training plan JSON')}<Textarea rows={12} value={workoutPlan} onChange={event => setWorkoutPlan(event.target.value)} /></label><label>{t('Meal plan JSON')}<Textarea rows={10} value={mealPlan} onChange={event => setMealPlan(event.target.value)} /></label><label>{t('Unmatched exercise names, one per line')}<Textarea rows={3} value={unmatched} onChange={event => setUnmatched(event.target.value)} /></label><Button type="submit" disabled={detail.isFetching}>{t('Save draft changes')}</Button></form></details>}
        {draftStatus === 'Draft' && <section className="nested-panel"><h3>{t('Request a revision')}</h3><p>{t('A revised draft is created separately. This draft remains available.')}</p><label>{t('Notes for the coach assistant')}<Textarea maxLength={2000} value={notes} onChange={event => setNotes(event.target.value)} /></label><Button onClick={() => void regenerate()} disabled={!notes.trim()}>{t('Create revised draft')}</Button></section>}
        {draftStatus === 'Draft' && <div className="actions"><Button onClick={() => void review(true)} disabled={unmatchedItems.length > 0}>{t('Approve and create program')}</Button><Button className="danger" onClick={() => void review(false)}>{t('Reject draft')}</Button></div>}
        {result && <div className="owner-flow-next"><div><strong>{t('Created successfully')}</strong><p>{t('The training program and meal plan are saved as drafts. Open them to review details, add exercises if needed, and assign them to a client.')}</p></div>{typeof result.programId === 'string' && <Link className="primary-button" to={`/app/programs?programId=${encodeURIComponent(result.programId)}`}>{t('Manage training program')}</Link>}{typeof result.mealPlanId === 'string' && <Link className="secondary-button" to={`/app/meal-plans?planId=${encodeURIComponent(result.mealPlanId)}`}>{t('Manage meal plan')}</Link>}</div>}
      </> : <div className="empty-state">{t('Select a draft above.')}</div>}
    </section>}
    <section className="panel"><h2>{t('Client progress summary')}</h2><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={clients.data} placeholder={t('Choose a client')} /><label>{t('Coach notes')}<Textarea maxLength={2000} value={notes} onChange={event => setNotes(event.target.value)} /></label><Button onClick={() => void progress()} disabled={!clientId}>{t('Generate summary')}</Button>{result && !('programId' in result) && <JsonPanel value={result} />}</section>
    <section className="panel"><h2>{t('Churn risk history')}</h2><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={clients.data} placeholder={t('Choose a client')} />{history.isLoading ? <Loading /> : history.isError ? <ErrorState error={history.error} /> : clientId ? <DataValue value={history.data} /> : <p>{t('Select a client to see historical scores.')}</p>}</section>
    {message && <p role="status" className="inline-notice">{t(message)}</p>}
  </Page>
}
function ClientEditActions({ id }: { id: string }) {
  const cache = useQueryClient()
  const notesData = useQuery({ queryKey: ['client', id, 'notes'], queryFn: () => apiFetch<unknown>(`/clients/${id}/notes`) })
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [goals, setGoals] = useState('')
  const [noteId, setNoteId] = useState('')
  const [message, setMessage] = useState('')
  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    const body: Schema<'UpdateClientRequest'> = { name: name || null, phone: phone || null, goals: goals || null }
    try { await apiFetch<void>(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(body) }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0639\u0645\u064A\u0644."); await cache.invalidateQueries({ queryKey: ['client', id] }); await cache.invalidateQueries({ queryKey: queryKeys.clients }) }
    catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0639\u0645\u064A\u0644.") }
  }
  const deleteNote = async () => {
    if (!noteId || !window.confirm("\u062D\u0630\u0641 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629 \u0627\u0644\u0645\u062D\u062F\u062F\u0629\u061F")) return
    try { await apiFetch<void>(`/clients/${id}/notes/${noteId}`, { method: 'DELETE' }); setMessage("\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629."); setNoteId('') }
    catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629.") }
  }
  return <section className="panel"><h3>تعديل بيايات العميل</h3><form onSubmit={event => void save(event)}><label>الاسم<Input value={name} onChange={event => setName(event.target.value)} /></label><label>الهاتف<Input value={phone} onChange={event => setPhone(event.target.value)} /></label><label>الأهداف<Textarea value={goals} onChange={event => setGoals(event.target.value)} /></label><Button>حفظ البيايات</Button></form><h3>حذف ملاحظة</h3><EntitySelect label={'\u0627\u062E\u062A\u0631 \u0645\u0644\u0627\u062D\u0638\u0629'} value={noteId} onChange={setNoteId} data={notesData.data} /><Button className="danger" onClick={() => void deleteNote()} disabled={!noteId}>حذف الملاحظة</Button>{message && <p role="status">{message}</p>}</section>
}

function ClientAdditionalReads({ id }: { id: string }) {
  const mealPlan = useQuery({ queryKey: ['client', id, 'meal-plan'], queryFn: () => apiFetch<unknown>(`/clients/${id}/meal-plan`) })
  const programs = useQuery({ queryKey: ['client', id, 'programs'], queryFn: () => apiFetch<unknown>(`/clients/${id}/programs`) })
  const progress = useQuery({ queryKey: ['client', id, 'progress'], queryFn: () => apiFetch<unknown>(`/clients/${id}/progress`) })
  return <section className="cards">{[{ title: "\u0627\u0644\u062E\u0637\u0629 \u0627\u0644\u063A\u0630\u0627\u0626\u064A\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629", query: mealPlan }, { title: "\u0633\u062C\u0644 \u0627\u0644\u0628\u0631\u0627\u0645\u062C", query: programs }, { title: "\u0627\u0644\u062A\u0642\u062F\u0645", query: progress }].map(({ title, query }) => <section className="panel" key={title}><h3>{title}</h3>{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : <JsonPanel value={query.data} />}</section>)}</section>
}

function AdminTenantManager({ tenantRows, tenantLoading, tenantError, selectedTenantId, onSelectTenant }: { tenantRows: Record<string, unknown>[]; tenantLoading: boolean; tenantError: unknown; selectedTenantId: string; onSelectTenant: (id: string) => void }) {
  const cache = useQueryClient()
  const { t } = useLanguage()
  const id = selectedTenantId
  const setId = onSelectTenant
  const [reason, setReason] = useState('')
  const [confirmSlug, setConfirmSlug] = useState('')
  const [message, setMessage] = useState('')
  const [clubSearch, setClubSearch] = useState('')
  const selectedTenant = tenantRows.find(tenant => String(tenant.id ?? '') === id)
  const selectedSlug = String(selectedTenant?.slug ?? '')
  const tenantIsActive = String(selectedTenant?.status ?? '').toLowerCase() === 'active'
  const visibleClubs = tenantRows.filter(tenant => `${String(tenant.name ?? '')} ${String(tenant.slug ?? '')}`.toLowerCase().includes(clubSearch.trim().toLowerCase()))
  const detail = useQuery({ queryKey: ['admin', 'tenant', id], queryFn: () => apiFetch<Record<string, unknown>>(`/superadmin/tenants/${id}`), enabled: Boolean(id) })
  const usage = useQuery({ queryKey: ['admin', 'tenant-usage', id], queryFn: () => apiFetch<Record<string, unknown>>(`/superadmin/tenants/${id}/usage`), enabled: Boolean(id) })
  const changeStatus = async (action: 'activate' | 'suspend') => {
    if (!id || !reason.trim()) return
    try {
      const statusBody = JSON.stringify({ reason } satisfies Schema<'TenantStatusRequest'>)
      if (action === 'activate') await apiFetch<void>(`/superadmin/tenants/${id}/activate`, { method: 'PUT', body: statusBody })
      else await apiFetch<void>(`/superadmin/tenants/${id}/suspend`, { method: 'PUT', body: statusBody })
      setMessage(action === 'activate' ? "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0645\u0633\u0627\u062D\u0629." : "\u062A\u0645 \u062A\u0639\u0644\u064A\u0642 \u0627\u0644\u0645\u0633\u0627\u062D\u0629.")
      await cache.invalidateQueries({ queryKey: ['admin', 'tenants'] })
      await cache.invalidateQueries({ queryKey: ['admin', 'tenant', id] })
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u063A\u064A\u064A\u0631 \u062D\u0627\u0644\u0629 \u0627\u0644\u0645\u0633\u0627\u062D\u0629.") }
  }
  const scheduleDelete = async () => {
    if (!id || !confirmSlug.trim() || !window.confirm("\u062C\u062F\u0648\u0644\u0629 \u062D\u0630\u0641 \u0627\u0644\u0645\u0633\u0627\u062D\u0629 \u0628\u0639\u062F \u0641\u062A\u0631\u0629 \u0627\u0644\u0633\u0645\u0627\u062D\u061F")) return
    try {
      await apiFetch<void>(`/superadmin/tenants/${id}`, { method: 'DELETE', body: JSON.stringify({ slug: confirmSlug } satisfies Schema<'DeleteTenantRequest'>) })
      setMessage("\u062A\u0645\u062A \u062C\u062F\u0648\u0644\u0629 \u0627\u0644\u062D\u0630\u0641 \u0628\u0639\u062F \u0641\u062A\u0631\u0629 \u0627\u0644\u0633\u0645\u0627\u062D.")
      await cache.invalidateQueries({ queryKey: ['admin', 'tenants'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062C\u062F\u0648\u0644\u0629 \u0627\u0644\u062D\u0630\u0641.") }
  }
  return <section className="admin-tenant-manager"><div className="admin-tenant-layout"><aside className="admin-tenant-index"><div className="admin-tenant-index-heading"><span className="admin-section-kicker">{t('CLUBS')}</span><strong>{tenantRows.length.toLocaleString()}</strong></div><label className="admin-search"><Search size={16} /><Input value={clubSearch} onChange={event => setClubSearch(event.target.value)} placeholder={t('Find a club')} aria-label={t('Find a club')} /></label>{tenantLoading ? <Loading /> : tenantError ? <ErrorState error={tenantError} /> : tenantRows.length === 0 ? <div className="admin-data-empty"><Building2 size={24} /><strong>{t('No clubs available')}</strong><span>{t('Create a training club before managing its access.')}</span></div> : <div className="admin-tenant-list">{visibleClubs.map((tenant, index) => { const tenantId = String(tenant.id ?? index); const active = tenantId === id; return <button type="button" key={tenantId} className={`admin-tenant-choice${active ? ' active' : ''}`} onClick={() => { setId(tenantId); setConfirmSlug(''); setReason(''); setMessage('') }}><span className="admin-tenant-choice-avatar"><Building2 size={16} /></span><span className="admin-tenant-choice-copy"><strong>{String(tenant.name ?? tenant.slug ?? t('Unnamed club'))}</strong><small>{String(tenant.slug ?? '')}</small></span><i className={`tenant-status ${String(tenant.status ?? '').toLowerCase()}`}>{t(String(tenant.status ?? 'Unknown'))}</i></button>})}{visibleClubs.length === 0 && <p className="admin-tenant-no-match">{t('No clubs match your search.')}</p>}</div>}</aside><div className="admin-tenant-detail-pane">{!id && !tenantLoading && !tenantError && <div className="admin-tenant-start"><span><Building2 size={24} /></span><h2>{t('Choose a club to begin')}</h2><p>{t('Select a club from the directory to review its usage, status, and access controls.')}</p></div>}
    {id && <div className="admin-tenant-detail"><div className="admin-selected-heading"><div><span className="admin-section-kicker">{t('CLUB PROFILE')}</span><h3>{String(selectedTenant?.name ?? t('Club details'))}</h3><p>{selectedSlug}</p></div><span className={'tenant-status ' + (tenantIsActive ? 'active' : 'suspended')}>{t(String(selectedTenant?.status ?? 'Unknown'))}</span></div>
      {detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : detail.data !== undefined && <div className="admin-facts">{[['Club name', detail.data.name], ['Club URL', detail.data.slug], ['Status', detail.data.status], ['Scheduled deletion', formatAdminValue(detail.data.deletionScheduledAt, 'deletionScheduledAt')]].map(([label, value]) => <div key={String(label)}><span>{t(String(label))}</span><strong>{value == null ? '—' : String(value)}</strong></div>)}</div>}
      <div className="admin-usage-summary"><div className="section-heading"><div><span className="admin-section-kicker">{t('Usage')}</span><h3>{t('Club activity')}</h3></div></div>{usage.isLoading ? <Loading /> : usage.isError ? <ErrorState error={usage.error} /> : usage.data !== undefined && <div className="admin-metric-grid compact">{[['Clients', usage.data.clients], ['AI requests today', usage.data.aiRequestsToday], ['Storage', formatAdminValue(usage.data.storageBytes, 'storageBytes')]].map(([label, value]) => <div className="admin-metric" key={String(label)}><span>{t(String(label))}</span><strong>{value == null ? '—' : String(value)}</strong></div>)}</div>}</div>
      <div className="admin-status-actions"><label>{t('Reason for access change')}<Input maxLength={500} value={reason} onChange={event => setReason(event.target.value)} placeholder={t('Explain why this club access should change')} /></label><div className="actions"><Button onClick={() => void changeStatus('activate')} disabled={!reason.trim() || tenantIsActive}>{t('Activate club')}</Button><Button className="secondary-button" onClick={() => void changeStatus('suspend')} disabled={!reason.trim() || !tenantIsActive}>{t('Suspend club')}</Button></div></div>
      <details className="admin-danger-zone"><summary>{t('Danger zone')} · {t('Schedule club deletion')}</summary><p>{t('Deletion is delayed. Enter the club URL to confirm this request.')}</p><label>{t('Club URL')}<Input value={confirmSlug} onChange={event => setConfirmSlug(event.target.value)} placeholder={selectedSlug || 'club-url'} /></label><Button className="danger" onClick={() => void scheduleDelete()} disabled={!selectedSlug || confirmSlug.trim() !== selectedSlug}>{t('Confirm scheduled deletion')}</Button></details>{message && <p className="admin-action-feedback" role="status">{message}</p>}</div>}</div></div>
  </section>
}
function PendingCheckInReviews() {
  const cache = useQueryClient()
  const [page, setPage] = useState(1)
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const query = useQuery({ queryKey: ['checkins', 'pending-review', page], queryFn: () => apiFetch<unknown>(`/checkins/pending-review?page=${page}&pageSize=20`) })
  const rows = objectItems(query.data)
  const send = async (clientId: string, checkInId: string) => {
    const text = feedback[checkInId]?.trim()
    if (!text) return
    try {
      await apiFetch<void>(`/clients/${clientId}/checkins/${checkInId}/feedback`, { method: 'POST', body: JSON.stringify({ feedback: text } satisfies Schema<'CheckInFeedbackRequest'>) })
      setMessage("\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629."); setFeedback(current => ({ ...current, [checkInId]: '' })); await cache.invalidateQueries({ queryKey: ['checkins', 'pending-review'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629.") }
  }
  const total = query.data && typeof query.data === 'object' && 'totalCount' in query.data && typeof query.data.totalCount === 'number' ? query.data.totalCount : query.data && typeof query.data === 'object' && 'total' in query.data && typeof query.data.total === 'number' ? query.data.total : rows.length
  return <Page title={'\u0645\u0631\u0627\u062C\u0639\u0629 Check-ins'} subtitle={'\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0623\u0642\u062F\u0645 \u0623\u0648\u0644\u0627\u064B\u060C \u0645\u0639 \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0627\u0644\u0645\u062E\u0635\u0635\u0629 \u0644\u0644\u0645\u062F\u0631\u0628'}><section className="panel">{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : rows.length === 0 ? <p>لا توجد سجلات بايتظار المراجعة.</p> : rows.map((item, index) => { const checkInId = typeof item.id === 'string' ? item.id : ''; const clientId = typeof item.clientId === 'string' ? item.clientId : ''; return <article className="panel" key={checkInId || index}><h3>{String(item.clientName ?? clientId)}</h3><p>{String(item.date ?? '')} |  {String(item.weight ?? '')}</p><label>تعليق المدرب<Textarea maxLength={4000} value={feedback[checkInId] ?? ''} onChange={event => setFeedback(current => ({ ...current, [checkInId]: event.target.value }))} required /></label><Button onClick={() => void send(clientId, checkInId)} disabled={!feedback[checkInId]?.trim()}>إرسال التعليق</Button></article> })}<div className="actions"><Button onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page <= 1}>السابق</Button><span>صفحة {page} · {total}  سجل</span><Button onClick={() => setPage(value => value + 1)} disabled={page * 20 >= total}>التالي</Button></div>{message && <p role="status">{message}</p>}</section></Page>
}

function SubscriptionManagement() {
  const { t } = useLanguage()
  const cache = useQueryClient(); const me = useMe(); const clients = useClients(1,100)
  const plans = useQuery({ queryKey:['tenant','plans'], queryFn:()=>apiFetch<unknown>('/plans') })
  const subscriptions = useQuery({ queryKey:['tenant','subscriptions'], queryFn:()=>apiFetch<unknown>('/subscriptions') })
  const [subscriptionId,setSubscriptionId]=useState(''); const [clientId,setClientId]=useState(''); const [planId,setPlanId]=useState(''); const [actionReason,setActionReason]=useState(''); const [days,setDays]=useState('30'); const [message,setMessage]=useState('')
  const rows=objectItems(subscriptions.data); const clientRows=objectItems(clients.data); const planRows=objectItems(plans.data); const selected=rows.find(row=>String(row.id??'')===subscriptionId); const owner=me.data?.role==='TenantOwner'
  const detail=useQuery({queryKey:['tenant','subscription',subscriptionId],queryFn:()=>apiFetch<unknown>(`/subscriptions/${subscriptionId}`),enabled:Boolean(subscriptionId)})
  const create=async(event:React.FormEvent)=>{event.preventDefault();if(!clientId||!planId)return;try{await apiPost('/subscriptions',{clientId,planId,reason:null} satisfies Schema<'ManualSubscriptionRequest'>);setMessage(t('Subscription activated.'));await cache.invalidateQueries({queryKey:['tenant','subscriptions']})}catch(error){setMessage(error instanceof Error?error.message:t('Could not activate subscription.'))}}
  const act=async(action:'extend'|'pause'|'resume'|'cancel')=>{if(!subscriptionId||!actionReason.trim())return;if(action==='cancel'&&!window.confirm(t('Cancel this subscription?')))return;try{await apiFetch<void>(`/subscriptions/${subscriptionId}/${action}`,{method:'PUT',body:JSON.stringify({reason:actionReason.trim(),days:action==='extend'?Number(days):null} satisfies Schema<'SubscriptionActionRequest'>)});setMessage(t('Subscription updated.'));setActionReason('');await cache.invalidateQueries({queryKey:['tenant','subscriptions']});await cache.invalidateQueries({queryKey:['tenant','subscription',subscriptionId]})}catch(error){setMessage(error instanceof Error?error.message:t('Could not update the subscription.'))}}
  return <Page title={t('Subscriptions')} subtitle={t('A clear path from published plan to active client access.')}>
    {owner&&<section className="owner-subscription-flow"><article><span>1</span><div><strong>{t('Publish a plan')}</strong><p>{t('Set a price and duration before clients can request membership.')}</p><Link to="/app/plans">{t('Manage plans')} &gt;</Link></div></article><article><span>2</span><div><strong>{t('Invite the client')}</strong><p>{t('The client chooses a plan and submits a payment request from their account.')}</p><Link to="/app/clients">{t('Manage clients')} &gt;</Link></div></article><article><span>3</span><div><strong>{t('Review payment and activate')}</strong><p>{t('Confirm InstaPay, record a pending cash payment, or activate access manually.')}</p><Link to="/app/payments">{t('Review payments')} &gt;</Link></div></article></section>}
    {owner&&<section className="panel"><h2>{t('Activate without online payment')}</h2><p>{t('Use this when payment was collected outside the platform. This grants access immediately and does not create a payment record. To record cash in the ledger, first have the client submit a subscription request, then record that pending request under Payments.')}</p>{clients.isError?<ErrorState error={clients.error}/>:plans.isError?<ErrorState error={plans.error}/>:<form className="form-grid" onSubmit={event=>void create(event)}><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={{items:clientRows.map(row=>({...row,id:row.id,name:row.name??row.email??t('Client')}))}}/><EntitySelect label={t('Plan')} value={planId} onChange={setPlanId} data={{items:planRows.filter(row=>row.isActive!==false).map(row=>({...row,id:row.id,name:`${String(row.name??t('Plan'))} - ${String(row.price??'')} ${String(row.currency??'EGP')} - ${String(row.durationDays??'')} ${t('days')}`}))}}/><Button disabled={!clientId||!planId}>{t('Activate subscription')}</Button></form>}</section>}
    <section className="panel"><div className="section-heading"><div><h2>{t('Client subscriptions')}</h2><p>{t('Review status and dates. Select a subscription to manage it.')}</p></div><span className="count-badge">{rows.length} {t('subscriptions')}</span></div>{subscriptions.isLoading?<Loading/>:subscriptions.isError?<ErrorState error={subscriptions.error}/>:rows.length===0?<div className="empty-state"><strong>{t('No subscriptions yet.')}</strong><p>{t('Publish a plan, then invite clients to request it.')}</p><Link to="/app/plans">{t('Manage plans')} &gt;</Link></div>:<div className="table-wrap"><UiTable><TableHead><TableRow><TableHeaderCell>{t('Client')}</TableHeaderCell><TableHeaderCell>{t('Plan')}</TableHeaderCell><TableHeaderCell>{t('Status')}</TableHeaderCell><TableHeaderCell>{t('Price')}</TableHeaderCell><TableHeaderCell>{t('End date')}</TableHeaderCell><TableHeaderCell/></TableRow></TableHead><TableBody>{rows.map((row,index)=>{const id=String(row.id??'');const client=clientRows.find(item=>String(item.id??'')===String(row.clientId??''));return <TableRow key={id||index} className={id===subscriptionId?'selected-row':''}><TableCell>{String(client?.name??client?.email??t('Client'))}</TableCell><TableCell>{String(row.planName??t('Plan'))}</TableCell><TableCell><span className={'subscription-status status-'+String(row.status??'').toLowerCase()}>{t(String(row.status??'Unknown'))}</span></TableCell><TableCell>{String(row.price??'-')} {String(row.currency??'')}</TableCell><TableCell>{formatAdminValue(row.endDate,'endDate')}</TableCell><TableCell><Button type="button" className="table-action" onClick={()=>{setSubscriptionId(id);setActionReason('')}}>{t('Manage')}</Button></TableCell></TableRow>})}</TableBody></UiTable></div>}</section>
    {subscriptionId&&<section className="panel"><div className="section-heading"><div><h2>{t('Subscription details')}</h2><p>{selected?`${String(selected.planName??t('Plan'))} - ${t(String(selected.status??''))}`:t('Loading subscription')}</p></div><Button className="secondary-button" onClick={()=>setSubscriptionId('')}>{t('Close')}</Button></div>{detail.isLoading?<Loading/>:detail.isError?<ErrorState error={detail.error}/>:<div className="subscription-summary">{[[t('Client'),clientRows.find(item=>String(item.id??'')===String(selected?.clientId??''))?.name??'-'],[t('Plan'),selected?.planName??'-'],[t('Price'),selected?.price??'-'],[t('Start date'),formatAdminValue(selected?.startDate,'startDate')],[t('End date'),formatAdminValue(selected?.endDate,'endDate')],[t('Status'),t(String(selected?.status??''))]].map(([label,value])=><div key={String(label)}><small>{String(label)}</small><strong>{String(value)}</strong></div>)}</div>}{owner&&<div className="subscription-actions"><label>{t('Reason')}<Input value={actionReason} onChange={event=>setActionReason(event.target.value)} required placeholder={t('Reason for this change')}/></label><label>{t('Extension days')}<Input type="number" min="1" max="3650" value={days} onChange={event=>setDays(event.target.value)}/></label><div className="actions"><Button onClick={()=>void act('extend')} disabled={!actionReason.trim()}>{t('Extend')}</Button><Button onClick={()=>void act('pause')} disabled={!actionReason.trim()||String(selected?.status).toLowerCase()!=='active'}>{t('Pause')}</Button><Button onClick={()=>void act('resume')} disabled={!actionReason.trim()||String(selected?.status).toLowerCase()!=='paused'}>{t('Resume')}</Button><Button className="danger" onClick={()=>void act('cancel')} disabled={!actionReason.trim()||['cancelled','expired'].includes(String(selected?.status).toLowerCase())}>{t('Cancel')}</Button></div></div>}</section>}{message&&<p role="status" className="form-feedback">{message}</p>}</Page>
}function TenantPaymentInsights() {
  const [id, setId] = useState('')
  const payments = usePayments()
  const [from, setFrom] = useState(new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10))
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10))
  const detail = useQuery({ queryKey: ['tenant', 'payment', id], queryFn: () => apiFetch<unknown>(`/tenant/payments/${id}`), enabled: Boolean(id) })
  const summary = useQuery({ queryKey: ['tenant', 'payment-summary', from, to], queryFn: () => apiFetch<unknown>(`/tenant/payments/summary?from=${encodeURIComponent(new Date(`${from}T00:00:00Z`).toISOString())}&to=${encodeURIComponent(new Date(`${to}T23:59:59Z`).toISOString())}`) })
  return <section className="panel"><h2>ملخص المدفوعات</h2><div className="actions"><label>مي<Input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label><label>إلى<Input type="date" value={to} onChange={event => setTo(event.target.value)} /></label></div>{summary.isLoading ? <Loading /> : summary.isError ? <ErrorState error={summary.error} /> : <JsonPanel value={summary.data} />}<h3>تفاصيل دفعة</h3><EntitySelect label={'\u0627\u062E\u062A\u0631 \u062F\u0641\u0639\u0629'} value={id} onChange={setId} data={payments.data} /><>{detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : detail.data !== undefined && <JsonPanel value={detail.data} />}</></section>
}
function OnboardingPage() {
  const [goals, setGoals] = useState('')
  const [healthInfo, setHealthInfo] = useState('')
  const [weight, setWeight] = useState('')
  const [measurements, setMeasurements] = useState('')
  const [message, setMessage] = useState('')
  const submit = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'OnboardingRequest'> = { goals, healthInfo, weight: weight ? Number(weight) : null, measurements: measurements || null }; try { await apiFetch<unknown>('/my/onboarding', { method: 'POST', body: JSON.stringify(body) }); setGoals(''); setHealthInfo(''); setWeight(''); setMeasurements(''); setMessage("\u0627\u0643\u062A\u0645\u0644\u062A \u0627\u0644\u062A\u0647\u064A\u0626\u0629.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u062A\u0647\u064A\u0626\u0629.") } }
  return <Page title={'\u0627\u0644\u062A\u0647\u064A\u0626\u0629 \u0627\u0644\u0623\u0648\u0644\u0649'} subtitle={'\u0623\u062E\u0628\u0631 \u0645\u062F\u0631\u0628\u0643 \u0628\u0623\u0647\u062F\u0627\u0641\u0643 \u0648\u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0627\u0644\u0623\u0648\u0644\u064A\u0629'}><section className="panel"><form onSubmit={event => void submit(event)}><label>الأهداف<Textarea value={goals} onChange={event => setGoals(event.target.value)} /></label><label>معلومات صحية<Textarea value={healthInfo} onChange={event => setHealthInfo(event.target.value)} /></label><label>الوزن بالكجم<Input type="number" min="1" max="500" step="0.1" value={weight} onChange={event => setWeight(event.target.value)} /></label><label>القياسات<Textarea value={measurements} onChange={event => setMeasurements(event.target.value)} /></label><Button>حفظ التهيئة</Button></form>{message && <p>{message}</p>}</section></Page>
}
function ClientProfile() {
  const profile = useQuery({ queryKey: ['my', 'profile'], queryFn: () => apiFetch<unknown>('/my/profile') })
  const health = useQuery({ queryKey: ['my', 'health-info'], queryFn: () => apiFetch<unknown>('/my/health-info') })
  const cache = useQueryClient()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [language, setLanguage] = useState('ar')
  const [healthInfo, setHealthInfo] = useState('')
  const [message, setMessage] = useState('')
  const saveProfile = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'ProfileUpdate'> = { name: name || stringField(profile.data, 'name'), phone: phone || stringField(profile.data, 'phone'), language: language || stringField(profile.data, 'language') }; try { await apiFetch<void>('/my/profile', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['my', 'profile'] }); setMessage("\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u0645\u0644\u0641.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u0645\u0644\u0641.") } }
  const saveHealth = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'HealthInfoUpdate'> = { healthInfo }; try { await apiFetch<void>('/my/health-info', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['my', 'health-info'] }); setMessage("\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0627\u0644\u0635\u062D\u064A\u0629.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0627\u0644\u0635\u062D\u064A\u0629.") } }
  return <Page title={'\u0645\u0644\u0641\u064A \u0627\u0644\u0634\u062E\u0635\u064A \u0648\u0627\u0644\u0635\u062D\u064A'} subtitle={'\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0639\u0645\u064A\u0644 \u0627\u0644\u0635\u062D\u064A\u0629 \u0644\u0627 \u062A\u0638\u0647\u0631 \u0641\u064A \u0627\u0644\u0642\u0648\u0627\u0626\u0645'}><section className="panel"><h2>الملف</h2>{profile.isLoading ? <Loading /> : profile.isError ? <ErrorState error={profile.error} /> : <JsonPanel value={profile.data} />}<form onSubmit={event => void saveProfile(event)}><label>الاسم<Input value={name} onChange={event => setName(event.target.value)} /></label><label>الهاتف<Input value={phone} onChange={event => setPhone(event.target.value)} /></label><label>اللغة<Input value={language} onChange={event => setLanguage(event.target.value)} /></label><Button>حفظ الملف</Button></form></section><section className="panel"><h2>المعلومات الصحية</h2>{health.isLoading ? <Loading /> : health.isError ? <ErrorState error={health.error} /> : <JsonPanel value={health.data} />}<form onSubmit={event => void saveHealth(event)}><label>التحديث<Textarea value={healthInfo} onChange={event => setHealthInfo(event.target.value)} required /></label><Button>حفظ المعلومات الصحية</Button></form>{message && <p>{message}</p>}</section></Page>
}
function CheckInsPage() {
  const cache = useQueryClient()
  const query = useQuery({ queryKey: ['my', 'checkins'], queryFn: () => apiFetch<unknown>('/my/checkins') })
  const [weight, setWeight] = useState('')
  const [measurements, setMeasurements] = useState('')
  const [message, setMessage] = useState('')
  const submit = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); setMessage(''); const form = new FormData(); form.append('Weight', weight); form.append('Measurements', measurements); const photos = Array.from((event.currentTarget.elements.namedItem('photos') as HTMLInputElement | null)?.files ?? []).slice(0, 4); try { for (const photo of photos) { const data = new FormData(); data.append('File', photo); data.append('Purpose', 'checkin-photo'); const uploaded = await uploadFile<unknown>('/files/upload', data); const id = responseId(uploaded); if (!id) throw new Error("\u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0631\u0641\u0639 \u0627\u0644\u0635\u0648\u0631\u0629 \u0644\u0627 \u062A\u062D\u062A\u0648\u064A \u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0645\u0644\u0641."); form.append('PhotoFileIds', id) } await uploadFile<unknown>('/my/checkins', form); event.currentTarget.reset(); setWeight(''); setMeasurements(''); setMessage("\u062A\u0645 \u0625\u0631\u0633\u0627\u0644 Check-in."); await cache.invalidateQueries({ queryKey: ['my', 'checkins'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 Check-in.") } }
  return <Page title="Check-ins" subtitle={'\u062A\u0631\u0641\u0639 \u0627\u0644\u0635\u0648\u0631 \u0625\u0644\u0649 Files API \u0642\u0628\u0644 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0633\u062C\u0644'}><section className="panel"><form onSubmit={event => void submit(event)}><label>الوزي<Input type="number" min="1" max="500" step="0.1" value={weight} onChange={event => setWeight(event.target.value)} required /></label><label>القياسات<Textarea value={measurements} onChange={event => setMeasurements(event.target.value)} /></label><label>صور (حتى 4)<Input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple /></label><Button>إرسال Check-in</Button></form>{message && <p>{message}</p>}</section>{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : <JsonPanel value={query.data} />}</Page>
}
function ClientSubscriptionPage() {
  const {t,language}=useLanguage(); const cache=useQueryClient()
  const [planId,setPlanId]=useState(''); const [subscriptionId,setSubscriptionId]=useState(''); const [receiptFileId,setReceiptFileId]=useState(''); const [referenceNumber,setReferenceNumber]=useState(''); const [amount,setAmount]=useState(''); const [message,setMessage]=useState(''); const [creating,setCreating]=useState(false); const [submitting,setSubmitting]=useState(false)
  const plans=useQuery({queryKey:['public','plans'],queryFn:()=>apiFetch<unknown>('/plans')})
  const history=useQuery({queryKey:['my','subscriptions'],queryFn:()=>apiFetch<unknown>('/my/subscriptions')})
  const currentQuery=useQuery({queryKey:['my','subscription'],queryFn:()=>apiFetch<unknown>('/my/subscription')})
  const payments=useQuery({queryKey:['my','payments'],queryFn:()=>apiFetch<unknown>('/my/payments?page=1&pageSize=20')})
  const instructions=useQuery({queryKey:['payments','instapay-instructions'],queryFn:()=>apiFetch<unknown>('/payments/instapay/instructions')})
  const rows=objectItems(plans.data); const selected=rows.find(x=>String(x.id??'')===planId); const paymentsRows=objectItems(payments.data)
  const pendingSubscription=objectItems(history.data).find(x=>String(x.planId??'')===planId&&String(x.status??'').toLowerCase()==='pending')
  const pending=Boolean(pendingSubscription)
  const money=(value:unknown,currency:unknown)=>{const code=typeof currency==='string'&&/^[A-Z]{3}$/.test(currency)?currency:'EGP';return new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US',{style:'currency',currency:code}).format(Number(value??0))}
  const create=async()=>{if(!planId)return;setCreating(true);setMessage('');try{const result=await apiPost<unknown>('/my/subscriptions',{planId} satisfies Schema<'CreateSubscriptionRequest'>,true);setSubscriptionId(responseId(result)??'');setAmount(String(selected?.price??''));setMessage(t('Your request is ready. Choose a payment method below.'));await cache.invalidateQueries({queryKey:['my','subscriptions']})}catch(e){setMessage(e instanceof Error?e.message:t('Could not start the subscription.'))}finally{setCreating(false)}}
  const uploadReceipt=async(file?:File)=>{if(!file)return;const form=new FormData();form.append('File',file);form.append('Purpose','receipt');try{const result=await uploadFile<unknown>('/files/upload',form);setReceiptFileId(responseId(result)??'');setMessage(t('Receipt uploaded.'))}catch(e){setMessage(e instanceof Error?e.message:t('Could not upload the receipt.'))}}
  const submit=async(event:React.FormEvent)=>{event.preventDefault();setSubmitting(true);setMessage('');try{await apiPost('/payments/instapay/submit',{subscriptionId,receiptFileId,referenceNumber:referenceNumber.trim(),amount:Number(amount)} satisfies Schema<'InstaPaySubmitRequest'>,true);setMessage(t('Transfer submitted. The club will review it before activating your subscription.'));setSubscriptionId('');setReceiptFileId('');setReferenceNumber('');setAmount('');await cache.invalidateQueries({queryKey:['my','payments']});await cache.invalidateQueries({queryKey:['my','subscriptions']})}catch(e){setMessage(e instanceof Error?e.message:t('Could not submit the transfer.'))}finally{setSubmitting(false)}}
  const current=currentQuery.data&&typeof currentQuery.data==='object'?currentQuery.data as Record<string,unknown>:null
  return <Page title={t('Subscriptions & payments')} subtitle={t('Choose a plan, submit payment, then follow its review status.')}>
    <section className="panel subscription-flow-panel"><div className="subscription-step-heading"><span>1</span><div><h2>{t('Choose a plan')}</h2><p>{t('Compare the active plans offered by your club.')}</p></div></div>
      {plans.isLoading?<Loading/>:plans.isError?<ErrorState error={plans.error}/>:rows.length===0?<div className="empty-state subscription-empty"><strong>{t('No active plans are available')}</strong><p>{t('Ask your coach or club owner to publish a plan before you request a subscription.')}</p></div>:<div className="client-plan-options">{rows.map((plan,index)=>{const id=String(plan.id??'');const features=Array.isArray(plan.features)?plan.features.filter((x):x is string=>typeof x==='string'):[];return <Button type="button" key={id||index} className={'client-plan-option'+(id===planId?' selected':'')} aria-pressed={id===planId} onClick={()=>{const existing=objectItems(history.data).find(x=>String(x.planId??'')===id&&String(x.status??'').toLowerCase()==='pending');setPlanId(id);setSubscriptionId(existing?String(existing.id??''):'');setAmount(String(existing?.snapshotPrice??plan.price??''));setMessage('')}}><span className="client-plan-radio" aria-hidden="true">{id===planId?'Selected':''}</span><strong>{String(plan.name??t('Training plan'))}</strong><span className="client-plan-price">{money(plan.price,plan.currency)}</span><small>{String(plan.durationDays??'—')} {t('days')}</small>{features.length>0&&<span className="client-plan-features">{features.slice(0,3).join(' | ')}</span>}</Button>})}</div>}
      <Button type="button" className="subscription-primary-action" disabled={!planId||creating||Boolean(subscriptionId)} onClick={()=>void create()}>{creating?t('Creating request...'):subscriptionId?t('Request ready'):t('Continue to payment')}</Button>{pending&&<p className="subscription-inline-note">{t('You already have a pending request for this plan. Continue below to pay without creating another request.')}</p>}
    </section>
    <section className="panel subscription-flow-panel"><div className="subscription-step-heading"><span>2</span><div><h2>{t('Current subscription')}</h2><p>{t('Your plan becomes active after the payment is confirmed.')}</p></div></div>{currentQuery.isLoading?<Loading/>:currentQuery.isError&&!(currentQuery.error instanceof ApiError&&currentQuery.error.status===404)?<ErrorState error={currentQuery.error}/>:current?<div className="subscription-current-card"><div><strong>{String(current.planName??t('Training plan'))}</strong><span className={'subscription-status status-'+String(current.status??'').toLowerCase()}>{t(String(current.status??'Active'))}</span></div><div className="subscription-summary"><div><small>{t('Status')}</small><strong>{t(String(current.status??'Active'))}</strong></div><div><small>{t('Started')}</small><strong><DataValue value={current.startDate}/></strong></div><div><small>{t('Renews or ends')}</small><strong><DataValue value={current.endDate}/></strong></div></div></div>:<div className="empty-state subscription-empty"><strong>{t('No active subscription')}</strong><p>{t('Choose a plan above to get started. A request remains pending until your payment is confirmed.')}</p></div>}</section>
    {subscriptionId&&selected&&<section className="panel subscription-flow-panel subscription-payment-step"><div className="subscription-step-heading"><span>3</span><div><h2>{t('Choose how to pay')}</h2><p>{String(selected.name??t('Training plan'))} - {money(amount,selected.currency)}</p></div></div>
      <div className="subscription-payment-choice"><div><strong>{t('Pay online with Paymob')}</strong><p>{t('Continue to the secure checkout. Your subscription activates after the server confirms payment.')}</p></div><PaymobCheckoutAction planId={planId} disabled={!planId}/></div>
      <div className="subscription-payment-choice"><div><strong>{t('Pay by InstaPay')}</strong><p>{t('Transfer the exact plan amount, then upload the receipt for club review.')}</p></div>{instructions.isLoading?<Loading/>:instructions.isError&&instructions.error instanceof ApiError&&instructions.error.status===409?<span className="payment-unavailable">{t('InstaPay is not enabled by this club.')}</span>:instructions.isError?<ErrorState error={instructions.error}/>:<div className="instapay-instructions"><DataValue value={instructions.data}/><form onSubmit={event=>void submit(event)} className="instapay-submit-form"><label>{t('Transfer reference')}<Input value={referenceNumber} onChange={e=>setReferenceNumber(e.target.value)} required/></label><label>{t('Amount')}<Input type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required/></label><label>{t('Receipt')}<Input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>void uploadReceipt(e.target.files?.[0])} required/></label><small>{receiptFileId?t('Receipt uploaded.'):t('Upload a screenshot or PDF of your transfer.')}</small><Button disabled={submitting||!receiptFileId}>{submitting?t('Submitting?'):t('Submit transfer for review')}</Button></form></div>}</div>
    </section>}
    {message&&<p role="status" className="form-feedback subscription-page-feedback">{message}</p>}
    <section className="panel subscription-flow-panel"><div className="subscription-step-heading"><span>4</span><div><h2>{t('Payment history')}</h2><p>{t('See payment status and download invoices for confirmed payments.')}</p></div></div>{payments.isLoading?<Loading/>:payments.isError?<ErrorState error={payments.error}/>:paymentsRows.length===0?<div className="empty-state subscription-empty">{t('No payments yet. Payments you submit will appear here.')}</div>:<div className="payment-history-list">{paymentsRows.map((payment,index)=><article className="payment-history-item" key={String(payment.id??index)}><div><strong>{String(payment.subscriptionId??t('Subscription payment'))}</strong><small><DataValue value={payment.createdAt??payment.createdAtUtc}/> ? {t(String(payment.method??''))}</small></div><strong>{money(payment.amount,payment.currency)}</strong><span className={'subscription-status status-'+String(payment.status??'').toLowerCase()}>{t(String(payment.status??'Pending'))}</span></article>)}</div>}</section>
  </Page>
}
function WorkoutLogsPage() {
  const cache = useQueryClient()
  const logs = useQuery({ queryKey: ['my', 'workout-logs'], queryFn: () => apiFetch<unknown>('/my/workout-logs?page=1&pageSize=20') })
  const program = useMyProgram()
  const programExerciseOptions = { items: objectItems(program.data && typeof program.data === 'object' ? (program.data as Record<string, unknown>).exercises : undefined).map(item => ({ programExerciseId: item.programExerciseId ?? item.id, exerciseName: item.exerciseName ?? item.name, sets: item.sets, reps: item.reps })) }
  const [programExerciseId, setProgramExerciseId] = useState('')
  const [setNumber, setSetNumber] = useState('1')
  const [reps, setReps] = useState('10')
  const [weightKg, setWeightKg] = useState('')
  const [performedAt, setPerformedAt] = useState(new Date().toISOString().slice(0, 16))
  const [logId, setLogId] = useState('')
  const [message, setMessage] = useState('')
  const add = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'WorkoutLogRequest'> = { programExerciseId, setNumber: Number(setNumber), reps: Number(reps), weightKg: Number(weightKg), performedAt: new Date(performedAt).toISOString() }; try { await apiFetch<unknown>('/my/workout-logs', { method: 'POST', body: JSON.stringify(body) }); setProgramExerciseId(''); setSetNumber(''); setReps(''); setWeightKg(''); setMessage("\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629."); await cache.invalidateQueries({ queryKey: ['my', 'workout-logs'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062A\u0645\u0631\u064A\u0646.") } }
  const update = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'WorkoutLogUpdate'> = { reps: Number(reps), weightKg: Number(weightKg) }; try { await apiFetch<void>(`/my/workout-logs/${logId}`, { method: 'PUT', body: JSON.stringify(body) }); setMessage("\u062A\u0645 \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0633\u062C\u0644."); await cache.invalidateQueries({ queryKey: ['my', 'workout-logs'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0633\u062C\u0644.") } }
  const remove = async () => { try { await apiFetch<void>(`/my/workout-logs/${logId}`, { method: 'DELETE' }); setMessage("\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u0633\u062C\u0644."); await cache.invalidateQueries({ queryKey: ['my', 'workout-logs'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0630\u0641 \u0627\u0644\u0633\u062C\u0644.") } }
  return <Page title={'\u0633\u062C\u0644 \u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646'} subtitle={'\u0633\u062C\u0651\u0644 \u0623\u062F\u0627\u0621\u0643 \u0648\u062A\u0627\u0628\u0639 \u0645\u062C\u0645\u0648\u0639\u0627\u062A\u0643 \u0627\u0644\u0633\u0627\u0628\u0642\u0629'}><section className="panel"><form onSubmit={event => void add(event)}><EntitySelect label={'\u0627\u062E\u062A\u0631 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0645\u0646 \u0628\u0631\u0646\u0627\u0645\u062C\u0643 \u0627\u0644\u0646\u0634\u0637'} value={programExerciseId} onChange={setProgramExerciseId} data={programExerciseOptions} /><label>رقم المجموعة<Input type="number" min="1" max="20" value={setNumber} onChange={event => setSetNumber(event.target.value)} /></label><label>التكرارات<Input type="number" min="1" value={reps} onChange={event => setReps(event.target.value)} /></label><label>الوزن بالكجم<Input type="number" min="0" max="1000" step="0.1" value={weightKg} onChange={event => setWeightKg(event.target.value)} /></label><label>وقت الأداء<Input type="datetime-local" value={performedAt} onChange={event => setPerformedAt(event.target.value)} /></label><Button disabled={!programExerciseId}>تسجيل المجموعة</Button></form><form onSubmit={event => void update(event)}><EntitySelect label={'\u0627\u062E\u062A\u0631 \u0633\u062C\u0644\u0627\u064B \u0644\u062A\u0639\u062F\u064A\u0644\u0647'} value={logId} onChange={setLogId} data={logs.data} /><Button disabled={!logId}>تحديث السجل</Button><Button type="button" className="danger" onClick={() => void remove()} disabled={!logId}>حذف السجل</Button></form>{message && <p>{message}</p>}</section>{logs.isLoading ? <Loading /> : logs.isError ? <ErrorState error={logs.error} /> : <JsonPanel value={logs.data} />}</Page>
}
function ChatAttachment({ id }: { id: string }) {
  const query = useQuery({ queryKey: ['file-preview', id], queryFn: () => downloadFile('/files/' + id), staleTime: 5 * 60_000 })
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!query.data) return
    const objectUrl = URL.createObjectURL(query.data.blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [query.data])
  if (query.isLoading) return <span className="chat-file-state">Loading attachment&</span>
  if (query.isError || !query.data || !url) return <span className="chat-file-state">{'Could not load attachment.'}</span>
  const type = query.data.blob.type
  if (type.startsWith('image/')) return <a className="chat-media-link" href={url} target="_blank" rel="noreferrer"><img className="chat-image-attachment" src={url} alt={query.data.filename} loading="lazy" /></a>
  if (type.startsWith('video/')) return <video className="chat-video-attachment" src={url} controls preload="metadata" />
  return <a className="chat-file-download" href={url} download={query.data.filename}><span aria-hidden="true">&#8595;</span>{query.data.filename}</a>
}
function ChatTranscript({ value, ownUserId }: { value: unknown; ownUserId?: string }) {
  const { t } = useLanguage()
  const rows = objectItems(value)
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'end' }) }, [rows.length])
  if (rows.length === 0) return <div className="chat-empty"><span aria-hidden="true">&#9993;</span><strong>{t('No messages yet')}</strong><small>{t('Send a message to start the conversation.')}</small></div>
  return <div className="chat-transcript" role="log" aria-label={t('Conversation history')}>
    {rows.map((row, index) => {
      const mine = Boolean(ownUserId && row.senderId === ownUserId)
      const timestamp = typeof row.timestamp === 'string' ? new Date(row.timestamp) : null
      const fileIds = Array.isArray(row.fileIds) ? row.fileIds.filter((id): id is string => typeof id === 'string') : []
      return <article key={stringField(row, 'id') ?? index} className={'chat-bubble ' + (mine ? 'mine' : 'theirs')}>
        <p>{typeof row.content === 'string' && row.content ? row.content : fileIds.length ? t('Attachment') : t('Message deleted')}</p>
        {fileIds.length > 0 && <div className="chat-attachments">{fileIds.map(id => <ChatAttachment key={id} id={id} />)}</div>}
      <footer><time dateTime={timestamp && !Number.isNaN(timestamp.getTime()) ? timestamp.toISOString() : undefined}>{timestamp && !Number.isNaN(timestamp.getTime()) ? new Intl.DateTimeFormat(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }).format(timestamp) : ''}</time>{mine && Boolean(row.isRead) && <span>{t('Read')}</span>}</footer>
      </article>
    })}
    <div ref={endRef} />
  </div>
}
function ClientMessages() {
  const cache = useQueryClient()
  const me = useMe()
  const coach = useQuery({ queryKey: ['my', 'coach'], queryFn: () => apiFetch<unknown>('/my/coach') })
  const owners = useQuery({ queryKey: ['my', 'owners'], queryFn: () => apiFetch<unknown>('/my/owners') })
  const [selectedOwnerId, setSelectedOwnerId] = useState('')
  const coachRecord = coach.data && typeof coach.data === 'object' ? coach.data as Record<string, unknown> : null
  const coachId = responseId(coach.data)
  const ownerRecords = objectItems(owners.data)
  const selectedOwner = ownerRecords.find(owner => owner.id === selectedOwnerId) ?? null
  const chatPartnerId = selectedOwnerId || coachId
  const partnerRecord = selectedOwner ?? coachRecord
  const messages = useQuery({ queryKey: ['my', 'messages', chatPartnerId], queryFn: () => apiFetch<unknown>(selectedOwnerId ? `/my/messages/${selectedOwnerId}?limit=100` : '/my/messages?limit=100'), enabled: Boolean(chatPartnerId) })
  const { t, language } = useLanguage()
  const [content, setContent] = useState('')
  const [attachments, setAttachments] = useState<File[]>([])
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [coachOnline, setCoachOnline] = useState<boolean | null>(null)
  const [hubConnected, setHubConnected] = useState(false)
  const [hubState, setHubState] = useState<'connecting' | 'connected' | 'reconnecting' | 'offline'>('connecting')
  const [sendFailed, setSendFailed] = useState(false)
  const chatConnection = useRef<import('@microsoft/signalr').HubConnection | null>(null)
  useEffect(() => {
    if (!chatPartnerId || !accessToken()) { setHubState('offline'); return }
    setHubState('connecting')
    const connection = new HubConnectionBuilder().withUrl('/hubs/chat', { accessTokenFactory: () => accessToken() || '' }).withAutomaticReconnect().configureLogging(LogLevel.Warning).build()
    const invalidate = () => void cache.invalidateQueries({ queryKey: ['my', 'messages', chatPartnerId] })
    connection.on('ReceiveMessage', invalidate)
    connection.on('MessageRead', invalidate)
    let typingTimer: ReturnType<typeof setTimeout> | undefined
    connection.on('UserTyping', payload => {
      if (payload && typeof payload === 'object' && 'userId' in payload && payload.userId === chatPartnerId) {
        setIsTyping(true)
        if (typingTimer) clearTimeout(typingTimer)
        typingTimer = setTimeout(() => setIsTyping(false), 2500)
      }
    })
    connection.on('PresenceChanged', payload => {
      if (payload && typeof payload === 'object' && 'userId' in payload && payload.userId === chatPartnerId && 'isOnline' in payload && typeof payload.isOnline === 'boolean') setCoachOnline(payload.isOnline)
    })
    chatConnection.current = connection
    void connection.start().then(() => { setHubConnected(true); setHubState('connected'); return connection.invoke('JoinConversation', chatPartnerId) }).catch(() => { setHubConnected(false); setHubState('offline') })
    connection.onreconnecting(() => { setHubConnected(false); setHubState('reconnecting') })
    connection.onreconnected(() => { setHubConnected(true); setHubState('connected'); void connection.invoke('JoinConversation', chatPartnerId).catch(() => undefined) })
    connection.onclose(() => { setHubConnected(false); setHubState('offline') })
    return () => { if (typingTimer) clearTimeout(typingTimer); chatConnection.current = null; void connection.stop() }
  }, [cache, chatPartnerId])
  const send = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault()
    if (!content.trim() && attachments.length === 0) { setMessage(t('Write a message or attach a file.')); return }
    if (attachments.length > 10) { setMessage(t('You can attach up to 10 files per message.')); return }
    const tooLarge = attachments.find(file => file.size > (file.type.startsWith('video/') ? 100 : 10) * 1024 * 1024)
    if (tooLarge) { setMessage(t('File is too large. Videos can be up to 100 MB; other files up to 10 MB.')); return }
    const formElement = event?.currentTarget
    setSendFailed(false)
    setSending(true)
    try {
      const fileIds: string[] = []
      for (const file of attachments) {
        const form = new FormData(); form.append('File', file); form.append('Purpose', 'attachment')
        const uploaded = await uploadFile<unknown>('/files/upload', form)
        const id = responseId(uploaded)
        if (!id) throw new Error(t('The uploaded file could not be identified.'))
        fileIds.push(id)
      }
      const body: Schema<'SendMessageRequest'> = { content: content.trim() || null, fileIds }
      await apiFetch<unknown>(selectedOwnerId ? `/my/messages/${selectedOwnerId}` : '/my/messages', { method: 'POST', body: JSON.stringify(body) })
      setContent(''); setAttachments([]); formElement?.reset(); setMessage(t('Message sent.')); await cache.invalidateQueries({ queryKey: ['my', 'messages', chatPartnerId] })
    } catch (error) { setSendFailed(true); setMessage(error instanceof Error ? error.message : t('Could not send the message.')) }
    finally { setSending(false) }
  }
  const markRead = async () => {
    const latest = [...objectItems(messages.data)].reverse().find(item => item.receiverId === me.data?.id && typeof item.id === 'string')
    if (!latest || typeof latest.id !== 'string' || !chatPartnerId) { setMessage("\u0644\u0627 \u062A\u0648\u062C\u062F \u0631\u0633\u0627\u0626\u0644 \u0648\u0627\u0631\u062F\u0629 \u062C\u062F\u064A\u062F\u0629."); return }
    try {
      if (chatConnection.current?.state === 'Connected') await chatConnection.current.invoke('MarkAsRead', chatPartnerId, latest.id)
      else await apiFetch<void>(selectedOwnerId ? `/my/messages/${selectedOwnerId}/read` : '/my/messages/read', { method: 'PUT', body: JSON.stringify({ lastMessageId: latest.id } satisfies Schema<'ReadMessageRequest'>) })
      await cache.invalidateQueries({ queryKey: ['my', 'messages', chatPartnerId] }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0648\u0627\u0631\u062F\u0629 \u0643\u0645\u0642\u0631\u0648\u0621\u0629.")
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0642\u0631\u0627\u0621\u0629.") }
  }
  const status = !chatPartnerId ? t('No coach assigned') : coachOnline === null ? (hubConnected ? t('Presence unknown') : t('Connecting&')) : coachOnline ? t('Online now') : t('Offline')
  return <Page title={t('Messages')} subtitle={t('Talk privately with your assigned coach or workspace owner.')}>
    <section dir={language === 'ar' ? 'rtl' : 'ltr'} className="panel chat-panel client-chat-panel">
      <nav className="client-chat-switch" aria-label={t('Choose a conversation')}><Button type="button" className={!selectedOwnerId ? 'active' : ''} onClick={() => { setSelectedOwnerId(''); setCoachOnline(null); setMessage('') }}>{t('Assigned coach')}</Button>{ownerRecords.map(owner => <Button type="button" key={String(owner.id)} className={selectedOwnerId === owner.id ? 'active' : ''} onClick={() => { setSelectedOwnerId(String(owner.id)); setCoachOnline(null); setMessage('') }}>{String(owner.name ?? t('Workspace owner'))}</Button>)}</nav>
      <header className="chat-partner"><div className="chat-avatar">{String(partnerRecord?.name ?? (selectedOwnerId ? t('Workspace owner') : t('Coach'))).slice(0, 1)}</div><div><strong>{String(partnerRecord?.name ?? (selectedOwnerId ? t('Workspace owner') : t('Your coach')))}</strong><small>{selectedOwnerId ? t('Private conversation with workspace owner') : typeof coachRecord?.specialty === 'string' ? coachRecord.specialty : t('Your assigned coach')}</small></div><span className={'chat-presence ' + (coachOnline ? 'online' : '')}><i />{status}</span><span className={'chat-connection-state ' + hubState} role="status"><i />{t('Realtime connection')}: {t(hubState === 'connected' ? 'Connected' : hubState === 'reconnecting' ? 'Reconnecting' : hubState === 'offline' ? 'Offline' : 'Connecting&')}</span></header>
      {coach.isError && !(coach.error instanceof ApiError && coach.error.status === 404) && <ErrorState error={coach.error} />}
      {!chatPartnerId && <div className="empty-state callout"><strong>{t('No coach assigned')}</strong><p>{t('Your club will connect you with a coach. Messaging becomes available after assignment.')}</p></div>}
      {chatPartnerId && <><div className="chat-message-heading"><h2>{t('Conversation history')}</h2>{isTyping && <span className="typing-indicator">{selectedOwnerId ? t('Workspace owner is typing') : t('Coach is typing&')}</span>}</div>
      {messages.isLoading ? <Loading /> : messages.isError ? <ErrorState error={messages.error} /> : <ChatTranscript value={messages.data} ownUserId={me.data?.id} />}
      {(sending || sendFailed) && <div className={'chat-delivery-pending' + (sendFailed ? ' failed' : '')} role={sendFailed ? 'alert' : 'status'}><span>{content.trim() || t('Attachment message')}</span><small>{t(sendFailed ? 'Message not sent' : 'Message sending')}</small>{sendFailed && <Button type="button" onClick={() => void send()}>{t('Retry send')}</Button>}</div>}
      <Button className="chat-read-button" type="button" onClick={() => void markRead()} disabled={messages.isLoading || messages.isError}>{t('Mark as read')}</Button>
      {attachments.length > 0 && <div className="chat-selected-files" aria-live="polite">{attachments.map((file,index) => <span className="chat-selected-file" key={file.name + index}><span aria-hidden="true">{String.fromCharCode(file.type.startsWith('image/') ? 9639 : file.type.startsWith('video/') ? 9654 : 8613)}</span><span title={file.name}>{file.name}</span><Button type="button" onClick={() => setAttachments(current => current.filter((_,itemIndex) => itemIndex !== index))} aria-label={t('Remove attachment')}>&times;</Button></span>)}</div>}
      <form className="chat-compose client-chat-compose" onSubmit={event => void send(event)}><label>{t('Message')}<Textarea value={content} onChange={event => { setContent(event.target.value); if (chatConnection.current?.state === 'Connected') void chatConnection.current.invoke('Typing', chatPartnerId).catch(() => undefined) }} maxLength={2000} rows={2} placeholder={t('Write to') + ' ' + String(partnerRecord?.name ?? t('your coach'))} /></label><label className="chat-file-label"><span aria-hidden="true">&#43;</span> {t('Attach photos, videos or files')}<Input name="attachments" type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,.pdf,.doc,.docx" onChange={event => setAttachments(Array.from(event.target.files ?? []).slice(0,10))} /></label><Button disabled={sending || (!content.trim() && attachments.length===0)}>{sending ? t('Sending&') : t('Send message')}</Button></form></>}
      {message && <p className="chat-feedback" role="status">{message}</p>}
    </section>
  </Page>
}function TenantSettings() {
  const me = useMe(); const cache = useQueryClient(); const tenant = useQuery({ queryKey: ['tenant'], queryFn: () => apiFetch<unknown>('/tenant') }); const usage = useQuery({ queryKey: ['tenant', 'usage'], queryFn: () => apiFetch<unknown>('/tenant/usage') }); const payments = useQuery({ queryKey: ['tenant', 'payment-settings'], queryFn: () => apiFetch<unknown>('/tenant/payment-settings') })
  const [currency, setCurrency] = useState('EGP'); const [timeZone, setTimeZone] = useState('Africa/Cairo'); const [reminderDays, setReminderDays] = useState(7); const [defaultLanguage, setDefaultLanguage] = useState('ar')
  const [name, setName] = useState(''); const [logoUrl, setLogoUrl] = useState(''); const [primaryColor, setPrimaryColor] = useState('#17324d'); const [secondaryColor, setSecondaryColor] = useState('#22a6a1'); const [paymobEnabled, setPaymobEnabled] = useState(false); const [instaPayEnabled, setInstaPayEnabled] = useState(false); const [instaPayId, setInstaPayId] = useState(''); const [instaPayAccountNumber, setInstaPayAccountNumber] = useState(''); const [message, setMessage] = useState('')
  useEffect(() => { if (tenant.data && typeof tenant.data === 'object') { const row = tenant.data as Record<string, unknown>; setCurrency(String(row.currency ?? 'EGP')); setTimeZone(String(row.timeZone ?? 'Africa/Cairo')); setReminderDays(Number(row.reminderDays ?? 7)); setDefaultLanguage(String(row.defaultLanguage ?? 'ar')); setName(String(row.name ?? '')); setLogoUrl(String(row.logoUrl ?? '')); setPrimaryColor(String(row.primaryColor ?? '#17324d')); setSecondaryColor(String(row.secondaryColor ?? '#22a6a1')) } }, [tenant.data])
  useEffect(() => { if (payments.data && typeof payments.data === 'object') { const row = payments.data as Record<string, unknown>; setPaymobEnabled(row.paymobEnabled === true); setInstaPayEnabled(row.instaPayEnabled === true); setInstaPayId(String(row.instaPayId ?? '')); setInstaPayAccountNumber(String(row.instaPayAccountNumber ?? '')) } }, [payments.data])
  const saveSettings = async (event: React.FormEvent) => { event.preventDefault(); try { const body: Schema<'UpdateTenantSettingsRequest'> = { currency, timeZone, reminderDays, defaultLanguage }; await apiFetch<void>('/tenant/settings', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['tenant'] }); setMessage('Workspace settings saved.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save workspace settings.') } }
  const savePaymentSettings = async (event: React.FormEvent) => { event.preventDefault(); try { const body: Schema<'UpdatePaymentSettingsRequest'> = { paymobEnabled, instaPayEnabled, instaPayId: instaPayId || null, instaPayAccountNumber: instaPayAccountNumber || null }; await apiFetch<void>('/tenant/payment-settings', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['tenant', 'payment-settings'] }); setMessage('Payment settings saved.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save payment settings.') } }
  const saveBranding = async (event: React.FormEvent) => { event.preventDefault(); try { const body: Schema<'UpdateBrandingRequest'> = { name, logoUrl: logoUrl || null, primaryColor: primaryColor || null, secondaryColor: secondaryColor || null }; await apiFetch<void>('/tenant/branding', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['tenant'] }); setMessage('Workspace branding saved.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save workspace branding.') } }
  if (me.data?.role !== 'TenantOwner') return <Page title="Workspace settings" subtitle="Only the workspace owner can change these settings."><ErrorState error={new Error('Only the workspace owner can change these settings.')} /></Page>
  return <Page title="Workspace settings" subtitle="Manage workspace details, branding and payment methods.">
    <section className="panel"><h2>Workspace details</h2>{tenant.isLoading ? <Loading /> : tenant.isError ? <ErrorState error={tenant.error} /> : <form onSubmit={event => void saveSettings(event)} className="form-grid"><label>Currency<Input value={currency} maxLength={3} onChange={event => setCurrency(event.target.value.toUpperCase())} required /></label><label>Time zone<Input value={timeZone} onChange={event => setTimeZone(event.target.value)} placeholder="Africa/Cairo" required /></label><label>Subscription reminder days<Input type="number" min={1} max={14} value={reminderDays} onChange={event => setReminderDays(Number(event.target.value))} required /></label><label>Default language<Select value={defaultLanguage} onChange={event => setDefaultLanguage(event.target.value)}><option value="ar">Arabic</option><option value="en">English</option></Select></label><Button type="submit">Save settings</Button></form>}</section>
    <section className="panel"><h2>Branding</h2><p>هذه الهوية تظهر للعملاء فيصفحة المساحة.</p>{tenant.isLoading ? <Loading /> : tenant.isError ? <ErrorState error={tenant.error} /> : <form onSubmit={event => void saveBranding(event)} className="form-grid"><label>اسم اليادي<Input value={name} onChange={event => setName(event.target.value)} required /></label><label>رابط الشعار<Input type="url" value={logoUrl} onChange={event => setLogoUrl(event.target.value)} placeholder="https://..." /></label><label>اللويالأساسي<Input type="color" value={primaryColor} onChange={event => setPrimaryColor(event.target.value)} /></label><label>اللويالثايوي<Input type="color" value={secondaryColor} onChange={event => setSecondaryColor(event.target.value)} /></label><Button type="submit">حفظ الهوية</Button></form>}</section>    <section className="panel"><h2>Payment methods</h2>{payments.isLoading ? <Loading /> : payments.isError ? <ErrorState error={payments.error} /> : <form onSubmit={event => void savePaymentSettings(event)} className="form-grid"><label className="check-field"><Input type="checkbox" checked={paymobEnabled} onChange={event => setPaymobEnabled(event.target.checked)} />Enable Paymob</label><label className="check-field"><Input type="checkbox" checked={instaPayEnabled} onChange={event => setInstaPayEnabled(event.target.checked)} />Enable InstaPay</label><label>InstaPay ID<Input value={instaPayId} onChange={event => setInstaPayId(event.target.value)} placeholder="InstaPay username or email" /></label><label>Account number<Input inputMode="numeric" value={instaPayAccountNumber} onChange={event => setInstaPayAccountNumber(event.target.value)} /></label><Button type="submit">Save payment methods</Button></form>}</section>
    <section className="panel"><h2>Workspace usage</h2>{me.data?.role === 'TenantOwner' && (usage.isLoading ? <Loading /> : usage.isError ? <ErrorState error={usage.error} /> : <JsonPanel value={usage.data} />)}</section>{message && <p role="status">{message}</p>}
  </Page>
}
function TenantAnalytics() {
  const analytics = useQuery({ queryKey: ['tenant', 'analytics'], queryFn: async () => Promise.all([
    apiFetch<unknown>('/tenant/dashboard/pending-actions'), apiFetch<unknown>('/tenant/dashboard/expiring-subscriptions'),
    apiFetch<unknown>('/tenant/dashboard/clients-activity'), apiFetch<unknown>('/tenant/dashboard/revenue'),
    apiFetch<unknown>('/tenant/analytics/retention'), apiFetch<unknown>('/tenant/analytics/plans-performance'),
    apiFetch<unknown>('/tenant/analytics/coach-performance'), apiFetch<unknown>('/tenant/dashboard/churn-risk'),
  ]) })
  if (analytics.isLoading) return <Loading />
  if (analytics.isError) return <ErrorState error={analytics.error} />
  const titles = ["\u0627\u0644\u0625\u062C\u0631\u0627\u0621\u0627\u062A \u0627\u0644\u0645\u0639\u0644\u0642\u0629", "\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0642\u0627\u0631\u0628\u062A \u0639\u0644\u0649 \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621", "\u0646\u0634\u0627\u0637 \u0627\u0644\u0639\u0645\u0644\u0627\u0621", "\u0627\u0644\u0625\u064A\u0631\u0627\u062F\u0627\u062A", "\u0627\u0644\u0627\u062D\u062A\u0641\u0627\u0638", "\u0623\u062F\u0627\u0621 \u0627\u0644\u0628\u0627\u0642\u0627\u062A", "\u0623\u062F\u0627\u0621 \u0627\u0644\u0645\u062F\u0631\u0628\u064A\u0646", "\u0645\u062E\u0627\u0637\u0631 \u0627\u0644\u0627\u0646\u0633\u062D\u0627\u0628"]
  return <Page title={'\u0627\u0644\u062A\u062D\u0644\u064A\u0644\u0627\u062A'} subtitle={'\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629'}><div className="analytics-grid">{analytics.data!.map((value, index) => <section className="panel analytics-card" key={titles[index]}><h2>{titles[index]}</h2><DataValue value={value} /></section>)}</div></Page>
}
function TenantAudit() {
  const [page,setPage]=useState(1);const [action,setAction]=useState('');const [entityType,setEntityType]=useState('');const [actorId,setActorId]=useState('')
  const params=new URLSearchParams({page:String(page),pageSize:'20'});if(action.trim())params.set('action',action.trim());if(entityType.trim())params.set('entityType',entityType.trim());if(actorId.trim())params.set('actorId',actorId.trim())
  const audit=useQuery({queryKey:['tenant','audit-logs',page,action,entityType,actorId],queryFn:()=>apiFetch<unknown>(`/tenant/audit-logs?${params}`)})
  const rows=objectItems(audit.data);const total=typeof audit.data==='object'&&audit.data&&'total'in audit.data&&typeof audit.data.total==='number'?audit.data.total:rows.length
  return <Page title="Audit log" subtitle="Read-only activity history. The server limits results to your workspace."><section className="panel audit-workspace"><form className="form-grid audit-filters" onSubmit={event=>{event.preventDefault();setPage(1);void audit.refetch()}}><label>Action<Input value={action} onChange={event=>setAction(event.target.value)} placeholder="Example: client.status.changed"/></label><label>Entity type<Input value={entityType} onChange={event=>setEntityType(event.target.value)} placeholder="Client or Payment"/></label><label>Actor ID<Input value={actorId} onChange={event=>setActorId(event.target.value)} placeholder="Optional"/></label><Button>Apply filters</Button><Button type="button" className="secondary-button" onClick={()=>{setAction('');setEntityType('');setActorId('');setPage(1)}}>Clear filters</Button></form>{audit.isLoading?<Loading/>:audit.isError?<ErrorState error={audit.error}/>:rows.length===0?<div className="empty-state">No events match these filters.</div>:<div className="table-wrap"><UiTable><TableHead><TableRow><TableHeaderCell>Time</TableHeaderCell><TableHeaderCell>Action</TableHeaderCell><TableHeaderCell>Actor</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell><TableHeaderCell>Entity</TableHeaderCell><TableHeaderCell>Record</TableHeaderCell><TableHeaderCell>IP address</TableHeaderCell></TableRow></TableHead><TableBody>{rows.map((row,index)=><TableRow key={String(row.id??index)}><TableCell>{formatAdminValue(row.createdAt,'createdAt')}</TableCell><TableCell><code>{String(row.action??'—')}</code></TableCell><TableCell><code>{String(row.actorUserId??'—')}</code></TableCell><TableCell>{String(row.actorRole??'—')}</TableCell><TableCell>{String(row.entityType??'—')}</TableCell><TableCell><code>{String(row.entityId??'—')}</code></TableCell><TableCell>{String(row.ipAddress??'—')}</TableCell></TableRow>)}</TableBody></UiTable></div>}<div className="actions audit-pagination"><Button type="button" onClick={()=>setPage(value=>Math.max(1,value-1))} disabled={page<=1}>Previous</Button><span>Page {page} |  {total} events</span><Button type="button" onClick={()=>setPage(value=>value+1)} disabled={page*20>=total}>Next</Button></div></section></Page>
}function AiWorkspace() {
  const me = useMe()
  const { language } = useLanguage()
  const cache = useQueryClient()
  const clients = useClients()
  const generated = useQuery({ queryKey: ['ai', 'generated-programs'], queryFn: () => apiFetch<unknown>('/ai/generated-programs?page=1&pageSize=20') })
  const usage = useQuery({ queryKey: ['ai', 'usage'], queryFn: () => apiFetch<unknown>('/ai/usage'), enabled: me.data?.role === 'TenantOwner' })
  const [clientId, setClientId] = useState('')
  const [goal, setGoal] = useState('Strength')
  const [level, setLevel] = useState('Beginner')
  const [generatedId, setGeneratedId] = useState('')
  const [churnId, setChurnId] = useState('')
  const [churn, setChurn] = useState<unknown>()
  const [churnLoading, setChurnLoading] = useState(false)
  const [message, setMessage] = useState('')
  const draftRows = objectItems(generated.data)
  const usageData = usage.data && typeof usage.data === 'object' ? usage.data as Record<string, unknown> : null
  const churnData = churn && typeof churn === 'object' ? churn as Record<string, unknown> : null
  const generate = async (event: React.FormEvent) => {
    event.preventDefault()
    const body: Schema<'AiGenerateApiRequest'> = { clientId, goal, level, daysPerWeek: 3, sessionMinutes: 45, durationWeeks: 4, equipment: [], injuries: [], dietaryRestrictions: [], caloriesTarget: null, language, extraNotes: '' }
    try {
      const result = await apiPost<unknown>('/ai/generate-program', body)
      const id = responseId(result) ?? ''
      setGeneratedId(id)
      setMessage(id ? 'Draft created and saved. Find it in the drafts list below.' : 'The draft was created. Refresh the draft list if it does not appear yet.')
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-programs'] })
      await cache.invalidateQueries({ queryKey: ['ai', 'usage'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not generate the training program.') }
  }
  const getChurn = async () => {
    if (!churnId) return
    setChurnLoading(true)
    try {
      const result = await apiFetch<unknown>(`/ai/churn/clients/${churnId}`)
      setChurn(result)
      setMessage(result == null ? 'No score exists yet. The nightly job or a club owner recompute will create one.' : 'Latest churn score loaded.')
    } catch (error) { setChurn(undefined); setMessage(error instanceof Error ? error.message : 'Could not load the churn score.') }
    finally { setChurnLoading(false) }
  }
  const recompute = async () => {
    setChurnLoading(true)
    try {
      const result = await apiPost<unknown>('/ai/churn/recompute', {})
      await cache.invalidateQueries({ queryKey: ['ai', 'churn'] })
      const refreshed = churnId ? await apiFetch<unknown>(`/ai/churn/clients/${churnId}`) : undefined
      if (refreshed !== undefined) setChurn(refreshed)
      const scored = result && typeof result === 'object' && 'scored' in result ? String((result as Record<string, unknown>).scored) : null
      setMessage(scored === null ? 'Churn scores recomputed.' : Number(scored) === 0 ? 'No clients were scored. Check that the churn model is available and the workspace has eligible clients.' : `Churn scores recomputed for ${scored} clients.`)
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not recompute churn scores.') }
    finally { setChurnLoading(false) }
  }
  return <Page title="AI coaching tools" subtitle="Generate training drafts and review client retention risk.">
    <section className="panel">
      <div className="section-heading"><div><h2>Generate a training program</h2><p>Programs are saved as drafts in CoachPulse; no file is downloaded.</p></div></div>
      <form className="form-grid" onSubmit={event => void generate(event)}>
        <EntitySelect label="Client" value={clientId} onChange={setClientId} data={clients.data} placeholder="Choose a client" />
        <label>Training goal<Select value={goal} onChange={event => setGoal(event.target.value)}><option value="Strength">Build strength</option><option value="FatLoss">Lose weight</option><option value="MuscleGain">Build muscle</option><option value="GeneralFitness">General fitness</option><option value="Rehabilitation">Rehabilitation</option></Select></label>
        <label>Experience level<Select value={level} onChange={event => setLevel(event.target.value)}><option value="Beginner">Beginner</option><option value="Intermediate">Intermediate</option><option value="Advanced">Advanced</option></Select></label>
        <Button disabled={!clientId}>Generate draft</Button>
      </form>
    </section>
    <section className="panel">
      <div className="section-heading"><div><h2>AI quota and saved drafts</h2><p>Drafts stay here until approved or rejected.</p></div></div>
      {usage.isLoading ? <Loading /> : usage.isError ? <ErrorState error={usage.error} /> : usageData ? <div className="admin-metric-grid">
        <article className="admin-metric"><span>Daily limit</span><strong>{String(usageData.dailyLimit ?? '—')}</strong></article>
        <article className="admin-metric"><span>Used today</span><strong>{String(usageData.used ?? '—')}</strong></article>
        <article className="admin-metric"><span>Remaining</span><strong>{String(usageData.remaining ?? '—')}</strong></article>
        <article className="admin-metric"><span>Quota resets</span><strong>{usageData.resetsAt ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(new Date(String(usageData.resetsAt))) : '—'}</strong></article>
      </div> : me.data?.role !== 'TenantOwner' ? <p>Quota details are available to the club owner.</p> : <p>Quota details are unavailable.</p>}
      {generated.isLoading ? <Loading /> : generated.isError ? <ErrorState error={generated.error} /> : draftRows.length === 0 ? <div className="empty-state">No drafts yet. Generate a program above to create one.</div> : <div className="table-wrap"><UiTable><TableHead><TableRow><TableHeaderCell>Client</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell><TableHeaderCell>Prompt version</TableHeaderCell><TableHeaderCell>Model version</TableHeaderCell><TableHeaderCell>Review</TableHeaderCell></TableRow></TableHead><TableBody>{draftRows.map((draft, index) => {
        const id = String(draft.id ?? '')
        const client = objectItems(clients.data).find(row => String(row.id) === String(draft.clientId))
        return <TableRow key={id || index}><TableCell>{String(client?.name ?? 'Client')}</TableCell><TableCell>{String(draft.status ?? 'Draft')}</TableCell><TableCell>{String(draft.promptVersion ?? '—')}</TableCell><TableCell>{String(draft.modelVersion ?? '—')}</TableCell><TableCell>{id && draft.status === 'Draft' ? <Link className="primary-button" to={`/app/ai-review?draft=${encodeURIComponent(id)}`}>Review draft</Link> : <span>Already reviewed</span>}</TableCell></TableRow>
      })}</TableBody></UiTable></div>}
      {generatedId && <p>Most recent draft: {generatedId}</p>}
    </section>
    <section className="panel">
      <div className="section-heading"><div><h2>Client churn risk</h2><p>Scores are created by the nightly job or a manual recompute by the club owner.</p></div></div>
      <EntitySelect label="Client" value={churnId} onChange={value => { setChurnId(value); setChurn(undefined); setMessage('') }} data={clients.data} placeholder="Choose a client" />
      <div className="actions"><Button onClick={() => void getChurn()} disabled={!churnId || churnLoading}>{churnLoading ? 'Loading…' : 'Load latest score'}</Button>{me.data?.role === 'TenantOwner' && <Button className="secondary-button" onClick={() => void recompute()} disabled={churnLoading}>{churnLoading ? 'Recomputing…' : 'Recompute scores'}</Button>}</div>
      {churn !== undefined && (churnData ? <div className="admin-metric-grid">
        <article className="admin-metric"><span>Risk level</span><strong>{String(churnData.riskLevel ?? '—')}</strong></article>
        <article className="admin-metric"><span>Risk score</span><strong>{typeof churnData.riskScore === 'number' ? `${Math.round(churnData.riskScore * 100)}%` : '—'}</strong></article>
        <article className="admin-metric"><span>Model version</span><strong>{String(churnData.modelVersion ?? '—')}</strong></article>
        <article className="admin-metric"><span>Last calculated</span><strong>{churnData.computedAt ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(String(churnData.computedAt))) : '—'}</strong></article>
        {Array.isArray(churnData.topFactors) && <div className="churn-factors"><h3>Contributing factors</h3><div className="churn-factor-list">{churnData.topFactors.map((factor, index) => { const row = factor && typeof factor === 'object' ? factor as Record<string, unknown> : null; const label = typeof factor === 'string' ? factor : String(row?.feature ?? row?.name ?? row?.factor ?? ''); const impact = row?.impact; return <span className="churn-factor" key={index}><strong>{displayLabel(label, language)}</strong>{impact !== undefined && <small>{String(impact)}</small>}</span> })}</div></div>}
      </div> : <div className="empty-state">No churn score is available for this client yet.</div>)}
    </section>
    {message && <p role="status" className="inline-notice">{message}</p>}
  </Page>
}function MyDashboard() {
  const { t, language } = useLanguage()
  const query=useMyDashboard()
  if(query.isLoading)return <Loading />
  if(query.isError)return <ErrorState error={query.error} />
  const data=query.data&&typeof query.data==='object'?query.data as Record<string,unknown>:{}
  const program=data.program&&typeof data.program==='object'?data.program as Record<string,unknown>:null
  const workout=data.todayWorkout&&typeof data.todayWorkout==='object'?data.todayWorkout as Record<string,unknown>:null
  const subscription=data.subscription&&typeof data.subscription==='object'?data.subscription as Record<string,unknown>:null
  const workoutCount=objectItems(workout?.exercises).length
  const nextCheckIn=data.nextCheckIn
  const unread=Number(data.unreadMessages??0)
  return <Page title={t('My dashboard')} subtitle={t('A quick look at your training and account.')}><section className="dashboard-welcome"><div><span className="eyebrow">{new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en', { dateStyle: 'full' }).format(new Date())}</span><h2>{t('Your next workout starts here')}</h2><p>{t('Keep your plan close, stay in touch with your coach, and celebrate each step forward.')}</p></div><Link to="/my/program" className="primary-link"><Dumbbell size={16} />{t("Today's training")}</Link></section>
    <div className="cards"><Metric label={t("Today's training")} value={workout?workout.restDay===true?t('Rest day'):`${workoutCount} ${t('exercises')}`:program?t('Rest day'):t('No program')} /><Metric label={t('Subscription')} value={t(String(subscription?.status??'Not active'))} /><Metric label={t('Unread messages')} value={unread} /><Metric label={t('Next check-in')} value={nextCheckIn?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium'}).format(new Date(String(nextCheckIn))):t('Not scheduled')} /></div>
    <section className="panel dashboard-shortcuts"><div className="section-heading"><div><span className="eyebrow">Your workspace</span><h2>Quick access</h2></div></div><div className="dashboard-shortcut-grid"><Link to="/my/program">View today's training</Link><Link to="/my/checkins">Record a check-in</Link><Link to="/my/meal-plan">Open meal plan</Link><Link to="/my/messages">Message your coach</Link></div></section>
  </Page>
}
function MyProgram() {
  const { t } = useLanguage()
  const today = useMyProgram()
  const history = useQuery({ queryKey: ['my', 'programs'], queryFn: () => apiFetch<unknown>('/my/programs?page=1&pageSize=20') })
  if (today.isLoading || history.isLoading) return <Loading />
  if (today.isError && !(today.error instanceof ApiError && today.error.status === 404)) return <ErrorState error={today.error} />
  if (history.isError) return <ErrorState error={history.error} />
  const todayData = today.data && typeof today.data === 'object' ? today.data as Record<string, unknown> : {}
  const programs = objectItems(history.data)
  const activeProgram = programs.find(item => String(item.status ?? '').toLowerCase() === 'active')
  const exercises = objectItems(todayData.exercises)
  return <Page title="My program" subtitle="Your current plan, today's workout and training history">
    <section className="panel client-plan-summary"><div className="section-heading"><div><span className="eyebrow">Training plan</span><h2>Current program</h2></div><span className={activeProgram ? 'status-pill positive' : 'status-pill'}>{activeProgram ? 'Active' : 'Not assigned'}</span></div>
      {activeProgram ? <><h3>{String(activeProgram.title ?? 'Training program')}</h3><div className="data-grid"><div className="data-field"><dt>Status</dt><dd>{String(activeProgram.status ?? 'Active')}</dd></div>{Boolean(activeProgram.startDate) && <div className="data-field"><dt>Start date</dt><dd><DataValue value={activeProgram.startDate} /></dd></div>}</div></> : <p className="empty-state">Your coach has not assigned a program yet. Your training plan will appear here once it is assigned.</p>}
    </section>
    <section className="panel"><div className="section-heading"><div><span className="eyebrow">{todayData.dayNumber ? 'Training day ' + String(todayData.dayNumber) : 'Today'}</span><h2>Today's exercises</h2></div></div>
      {exercises.length ? <div className="client-exercise-list">{exercises.map((exercise,index)=><article className="client-exercise-card" key={String(exercise.id ?? index)}><div className="client-exercise-heading"><span className="exercise-card-icon" aria-hidden="true"><Dumbbell size={18} /></span><div><h3>{String(exercise.exerciseName ?? exercise.name ?? t('Exercise'))}</h3><p>{String(exercise.muscleGroup ?? t('Muscle group not specified'))}</p></div></div><div className="client-exercise-stats"><span><strong>{String(exercise.sets ?? '?')}</strong>{t('sets')}</span><span><strong>{String(exercise.reps ?? '?')}</strong>{t('reps')}</span>{exercise.restSeconds != null && <span><strong>{String(exercise.restSeconds)}</strong>{t('seconds rest')}</span>}</div><details className="client-exercise-details"><summary>{t('Exercise details and video')}</summary><div className="client-exercise-expanded"><dl><div><dt>{t('Muscle group')}</dt><dd>{String(exercise.muscleGroup ?? t('Not specified'))}</dd></div><div><dt>{t('Sets')}</dt><dd>{String(exercise.sets ?? '?')}</dd></div><div><dt>{t('Reps')}</dt><dd>{String(exercise.reps ?? '?')}</dd></div>{exercise.restSeconds != null && <div><dt>{t('Rest')}</dt><dd>{String(exercise.restSeconds)} {t('seconds')}</dd></div>}</dl><ExerciseVideo value={{ ...exercise, name: exercise.exerciseName ?? exercise.name ?? t('Exercise') }} /></div></details></article>)}</div> : <div className="empty-state callout"><strong>{activeProgram ? 'Rest day' : 'No training plan yet'}</strong><p>{activeProgram ? 'There are no exercises scheduled today. Take time to recover.' : 'Your workout schedule will appear here after your coach assigns a program.'}</p></div>}
    </section>
    <section className="panel"><div className="section-heading"><div><span className="eyebrow">Training history</span><h2>Past and current programs</h2></div></div>{programs.length ? <div className="client-program-list">{programs.map((item,index)=><article className="client-program-card" key={String(item.id ?? index)}><div><h3>{String(item.title ?? 'Training program')}</h3><small>{item.startDate ? new Intl.DateTimeFormat('en',{dateStyle:'medium'}).format(new Date(String(item.startDate))) : 'Start date unavailable'}</small></div><span className={String(item.status).toLowerCase()==='active'?'status-pill positive':'status-pill'}>{String(item.status ?? '?')}</span></article>)}</div> : <p className="empty-state">No training history yet.</p>}</section>
  </Page>
}
function MyProgress() {
  const query=useQuery({queryKey:['my','progress'],queryFn:()=>apiFetch<unknown>('/my/progress')})
  if(query.isLoading)return <Loading />
  if(query.isError)return <ErrorState error={query.error} />
  const data=query.data&&typeof query.data==='object'?query.data as Record<string,unknown>:{}
  const count=Number(data.totalCheckIns??0)
  if(!count)return <Page title="My progress" subtitle="Your measurements and progress"><section className="panel client-empty-plan"><span className="empty-plan-icon" aria-hidden="true">+</span><h2>Your progress starts with a check-in</h2><p>After you submit your first check-in, your measurements and changes over time will appear here.</p><Link className="primary-link" to="/my/checkins">Create a check-in</Link></section></Page>
  return <Page title="My progress" subtitle="Your measurements and progress"><div className="cards"><Metric label="Check-ins" value={count}/><Metric label="Starting weight" value={data.firstWeight==null?'?':String(data.firstWeight)+' kg'}/><Metric label="Current weight" value={data.currentWeight==null?'?':String(data.currentWeight)+' kg'}/><Metric label="Change" value={data.weightChange==null?'?':String(data.weightChange)+' kg'}/></div><section className="panel"><h2>Check-in history</h2><JsonPanel value={data.checkIns}/></section></Page>
}
function MyMealPlan() {
  const query = useMyMealPlan()
  if (query.isLoading) return <Loading />
  if (query.isError && !(query.error instanceof ApiError && query.error.status === 404)) return <ErrorState error={query.error} />
  const plan = query.data && typeof query.data === 'object' ? query.data as Record<string,unknown> : null
  if (!plan) return <Page title="My meal plan" subtitle="Your meals and nutrition"><section className="panel client-empty-plan"><span className="empty-plan-icon" aria-hidden="true">+</span><h2>No active meal plan</h2><p>Your meal plan will show here when your coach shares one with you.</p></section></Page>
  const meals=objectItems(plan.meals);const totals=plan.totals&&typeof plan.totals==='object'?plan.totals as Record<string,unknown>:{}
  return <Page title="My meal plan" subtitle="Your meals and nutrition"><section className="panel"><div className="section-heading"><div><span className="eyebrow">Your plan</span><h2>{String(plan.title ?? 'Nutrition plan')}</h2></div><span className="status-pill positive">{String(plan.status ?? 'Active')}</span></div><div className="meal-totals">{[['Calories',totals.calories,'kcal'],['Protein',totals.protein,'g'],['Carbohydrates',totals.carbs,'g'],['Fat',totals.fat,'g']].map(([label,value,unit])=><article key={String(label)}><span>{String(label)}</span><strong>{String(value ?? '?')}</strong><small>{String(unit)}</small></article>)}</div></section>{meals.length?<section className="meal-card-list">{meals.map((meal,index)=><article className="panel meal-card" key={String(meal.id ?? index)}><div className="meal-card-heading"><span className="meal-time">{String(meal.time ?? 'Meal')}</span><h2>{String(meal.name ?? 'Meal')}</h2></div><div className="meal-macros"><span>{String(meal.calories ?? 0)} kcal</span><span>Protein {String(meal.protein ?? 0)} g</span><span>Carbs {String(meal.carbs ?? 0)} g</span><span>Fat {String(meal.fat ?? 0)} g</span></div></article>)}</section>:<section className="panel"><p className="empty-state">No meals have been added to this plan yet.</p></section>}</Page>
}
function MyShell() {
  const navigate = useNavigate(); const me = useMe(); const { t, language } = useLanguage(); const [drawerOpen, setDrawerOpen] = useState(false); const [sidebarCollapsed, setSidebarCollapsed] = useState(false); const closeDrawer = () => setDrawerOpen(false)
  const logout = async () => { try { await apiFetch<void>(endpoints.logout, { method: 'POST', body: JSON.stringify({ refreshToken: sessionStorage.getItem('coachpulse.refreshToken') }) }) } finally { clearSession(); navigate('/login', { replace: true }) } }
  const navItems = [
    { to: '/my/dashboard', label: t('Dashboard'), icon: LayoutDashboard },
    { to: '/my/program', label: t('My program'), icon: ClipboardList },
    { to: '/my/workouts', label: t('Workout log'), icon: Activity },
    { to: '/my/meal-plan', label: t('Meal plan'), icon: Salad },
    { to: '/my/progress', label: t('Progress'), icon: BarChart3 },
    { to: '/my/checkins', label: t('Check-ins'), icon: Check },
    { to: '/my/payments', label: t('Subscription & payments'), icon: CreditCard },
    { to: '/my/messages', label: t('Messages'), icon: MessageCircle },
    { to: '/my/onboarding', label: t('Getting started'), icon: UserRound },
  ]
  return <div className={`shell workspace-shell client-shell${drawerOpen ? ' drawer-open' : ''}${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}><Button className="workspace-scrim" aria-label="Close navigation" onClick={closeDrawer} tabIndex={drawerOpen ? 0 : -1} /><aside id="workspace-navigation" className="workspace-drawer"><div className="workspace-sidebar-brand"><Link className="brand" to="/my/dashboard">Coach<span>Pulse</span></Link><Button type="button" className="workspace-sidebar-collapse" aria-label={sidebarCollapsed ? t('Expand sidebar') : t('Collapse sidebar')} onClick={() => setSidebarCollapsed(value => !value)}>{sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</Button></div><div className="identity"><span className="identity-name">{me.data?.name || 'My workspace'}</span><small>{t('Client')}</small></div><nav onClick={closeDrawer} aria-label={t('Workspace navigation')}>{navItems.map(({ to, label, icon: Icon }) => <NavLink to={to} key={to} title={label}><Icon size={18} aria-hidden="true" /><span>{label}</span></NavLink>)}</nav></aside><main dir={language === 'ar' ? 'rtl' : 'ltr'}><WorkspaceTopbar name={me.data?.name || 'Client'} role="Client" avatarFileId={stringField(me.data, 'avatarFileId') || ''} accountPath="/my/profile" onLogout={() => void logout()} onToggleDrawer={() => setDrawerOpen(value => !value)} onToggleSidebar={() => setSidebarCollapsed(value => !value)} drawerOpen={drawerOpen} collapsed={sidebarCollapsed} /><Routes><Route path="dashboard" element={<MyDashboard />} /><Route path="onboarding" element={<OnboardingPage />} /><Route path="profile" element={<ClientProfile />} /><Route path="progress" element={<MyProgress />} /><Route path="program" element={<MyProgram />} /><Route path="workouts" element={<WorkoutLogsPage />} /><Route path="meal-plan" element={<><MyMealPlan /><MealLogAction /></>} /><Route path="checkins" element={<><CheckInsPage /><CheckInManagement /></>} /><Route path="payments" element={<><ClientSubscriptionPage /><ClientSubscriptionLifecycle /><ClientPaymentDetails /></>} /><Route path="payment/return" element={<PaymobPaymentReturn />} /><Route path="messages" element={<ClientMessages />} /><Route path="notifications" element={<NotificationCenter />} /><Route path="*" element={<Navigate to="dashboard" replace />} /></Routes></main></div>
}
function RouteScrollReset() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); document.querySelector('.shell main')?.scrollTo({ top: 0, left: 0 }); }, [pathname]); return null }
function Table({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) { return <section className="panel table-wrap"><UiTable><TableHead><TableRow>{headers.map(header => <TableHeaderCell key={header}>{header}</TableHeaderCell>)}</TableRow></TableHead><TableBody>{rows.length ? rows.map((row, index) => <TableRow key={index}>{row.map((cell, cellIndex) => <TableCell key={cellIndex}>{cell}</TableCell>)}</TableRow>) : <TableRow><TableCell colSpan={headers.length}>لا توجد بيايات</TableCell></TableRow>}</TableBody></UiTable></section> }
function formatAdminValue(value: unknown, key = ''): string {
  const locale = document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-US'
  if (value == null || value === '') return '\u2014'
  if (typeof value === 'number') return value.toLocaleString(locale)
  if (typeof value === 'boolean') return value ? (locale === 'ar-EG' ? '\u0646\u0639\u0645' : 'Yes') : (locale === 'ar-EG' ? '\u0644\u0627' : 'No')
  if (typeof value !== 'string') return Array.isArray(value) ? String(value.length) + ' ' + (locale === 'ar-EG' ? '\u0639\u0646\u0635\u0631' : 'items') : '\u2014'
  if (/createdAt|receivedAt|processedAt|deletionScheduledAt/i.test(key)) {
    const date = new Date(value)
    if (!Number.isNaN(date.getTime())) return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
  }
  return value.length > 52 ? `${value.slice(0, 8)}...${value.slice(-6)}` : value
}
function AdminDataTable({ value, columns }: { value: unknown; columns: [string, string][] }) {
  const { t } = useLanguage()
  const rows = objectItems(value)
  if (rows.length === 0) return <div className="admin-data-empty"><Activity size={22} /><strong>{t('No recent records')}</strong><span>{t('Data will appear here when activity is recorded.')}</span></div>
  return <div className="admin-table-scroll"><UiTable className="admin-table"><TableHead><TableRow>{columns.map(([, label]) => <TableHeaderCell key={label}>{label}</TableHeaderCell>)}</TableRow></TableHead><TableBody>{rows.map((row, index) => <TableRow key={String(row.id ?? row.tenantId ?? index)}>{columns.map(([key]) => <TableCell key={key} title={typeof row[key] === 'string' ? String(row[key]) : undefined}>{formatAdminValue(row[key], key)}</TableCell>)}</TableRow>)}</TableBody></UiTable></div>
}
function AdminQueryTable({ data, isLoading, isError, error, columns }: { data: unknown; isLoading: boolean; isError: boolean; error: unknown; columns: [string, string][] }) {
  if (isLoading) return <Loading />
  if (isError) return <ErrorState error={error} />
  return <AdminDataTable value={data} columns={columns} />
}
function Admin() {
  const tenants = useQuery({ queryKey: ['admin', 'tenants'], queryFn: () => apiFetch<unknown>('/superadmin/tenants?page=1&pageSize=100') })
  const metrics = useQuery({ queryKey: ['admin', 'metrics'], queryFn: () => apiFetch<Record<string, unknown>>('/superadmin/platform-analytics') })
  const aiUsage = useQuery({ queryKey: ['admin', 'ai-usage'], queryFn: () => apiFetch<unknown>('/superadmin/ai/usage') })
  const audit = useQuery({ queryKey: ['admin', 'audit'], queryFn: () => apiFetch<unknown>('/superadmin/audit-logs?page=1&pageSize=20') })
  const webhooks = useQuery({ queryKey: ['admin', 'webhooks'], queryFn: () => apiFetch<unknown>('/superadmin/webhook-events?page=1&pageSize=20') })
  return <AdminDashboard tenantRows={objectItems(tenants.data)} tenantLoading={tenants.isLoading} tenantError={tenants.isError ? tenants.error : undefined} metrics={metrics.data} metricsLoading={metrics.isLoading} metricsError={metrics.isError ? metrics.error : undefined} aiUsage={aiUsage} audit={audit} webhooks={webhooks} />
}
function AdminDashboard({ tenantRows, tenantLoading, tenantError, metrics, metricsLoading, metricsError, aiUsage, audit, webhooks }: { tenantRows: Record<string, unknown>[]; tenantLoading: boolean; tenantError: unknown; metrics: Record<string, unknown> | undefined; metricsLoading: boolean; metricsError: unknown; aiUsage: { data: unknown; isLoading: boolean; isError: boolean; error: unknown }; audit: { data: unknown; isLoading: boolean; isError: boolean; error: unknown }; webhooks: { data: unknown; isLoading: boolean; isError: boolean; error: unknown } }) {
  const navigate = useNavigate()
  const { language, t } = useLanguage()
  const { section = 'dashboard' } = useParams()
  const cache = useQueryClient()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [adminParams, setAdminParams] = useSearchParams()
  const [selectedTenantId, setSelectedTenantId] = useState(() => adminParams.get('tenantId') ?? '')
  const [tenantSearch, setTenantSearch] = useState('')
  const [tenantStatusFilter, setTenantStatusFilter] = useState('all')
  const [eventFilter, setEventFilter] = useState('all')
  const [auditSearch, setAuditSearch] = useState('')
  useEffect(() => setSelectedTenantId(adminParams.get('tenantId') ?? ''), [adminParams])
  const metricFields: [string, string, typeof Building2][] = [
    ['totalTenants', 'Total clubs', Building2], ['activeTenants', 'Active clubs', ShieldCheck],
    ['suspendedTenants', 'Suspended clubs', Activity], ['totalUsers', 'Platform users', Users], ['totalClients', 'Clients', UserRound],
  ]
  const filteredTenants = tenantRows.filter(tenant => {
    const matchesSearch = `${String(tenant.name ?? '')} ${String(tenant.slug ?? '')}`.toLocaleLowerCase().includes(tenantSearch.trim().toLocaleLowerCase())
    const status = String(tenant.status ?? '').toLocaleLowerCase()
    return matchesSearch && (tenantStatusFilter === 'all' || status === tenantStatusFilter)
  })
  const activeClubCount = tenantRows.filter(row => String(row.status ?? '').toLowerCase() === 'active').length
  const pendingClubCount = tenantRows.filter(row => String(row.status ?? '').toLowerCase() === 'pendingapproval').length
  const suspendedClubCount = tenantRows.filter(row => String(row.status ?? '').toLowerCase() === 'suspended').length
  const totalAiRequests = objectItems(aiUsage.data).reduce((sum, row) => sum + (typeof row.usedToday === 'number' ? row.usedToday : 0), 0)
  const pendingWebhookCount = objectItems(webhooks.data).filter(row => String(row.status ?? '').toLowerCase() === 'pending').length
  const visibleAuditRows = objectItems(audit.data).filter(row => `${String(row.action ?? '')} ${String(row.actorRole ?? '')} ${String(row.entityType ?? '')} ${String(row.tenantId ?? '')}`.toLocaleLowerCase().includes(auditSearch.trim().toLocaleLowerCase()))
  const visibleWebhookRows = objectItems(webhooks.data).filter(row => eventFilter === 'all' || String(row.status ?? '').toLowerCase() === eventFilter)
  const logout = async () => {
    try { await apiFetch<void>(endpoints.logout, { method: 'POST', body: JSON.stringify({ refreshToken: sessionStorage.getItem('coachpulse.refreshToken') }) }) }
    finally { clearSession(); navigate('/login', { replace: true }) }
  }
  const navigateSection = (path: string, tenantId?: string) => { navigate(`/admin/${path}${tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : ''}`); setDrawerOpen(false) }
  const navGroups = [
    { label: t('PLATFORM'), items: [{ id: 'dashboard', label: t('Overview'), icon: LayoutDashboard }, { id: 'tenants', label: t('Training clubs'), icon: Building2 }, { id: 'tenant-management', label: t('Manage club'), icon: Users }] },
    { label: t('OPERATIONS'), items: [{ id: 'usage', label: t('AI usage'), icon: Sparkles }, { id: 'webhooks', label: t('Webhook events'), icon: Activity }, { id: 'audit', label: t('Audit log'), icon: ClipboardList }] },
    { label: t('LIBRARY'), items: [{ id: 'exercises', label: t('Platform exercises'), icon: Dumbbell }] },
  ]
  const navItems = navGroups.flatMap(group => group.items)
  const activePage = navItems.find(item => item.id === section) ?? navItems[0]
  const tenantTable = (rows: Record<string, unknown>[]) => <div className="admin-table-scroll"><UiTable className="admin-table"><TableHead><TableRow><TableHeaderCell>{t('Club')}</TableHeaderCell><TableHeaderCell>{t('Club URL')}</TableHeaderCell><TableHeaderCell>{t('Status')}</TableHeaderCell><TableHeaderCell>{t('Created')}</TableHeaderCell><TableHeaderCell>{t('Actions')}</TableHeaderCell></TableRow></TableHead><TableBody>{rows.map((tenant, index) => <TableRow key={String(tenant.id ?? index)}><TableCell><strong className="admin-tenant-name">{String(tenant.name ?? '—')}</strong></TableCell><TableCell><code>{String(tenant.slug ?? '—')}</code></TableCell><TableCell><span className={`tenant-status ${String(tenant.status ?? '').toLowerCase()}`}>{t(String(tenant.status ?? 'Unknown'))}</span></TableCell><TableCell>{formatAdminValue(tenant.createdAt, 'createdAt')}</TableCell><TableCell><Button className="table-action" onClick={() => { const id = String(tenant.id ?? ''); setSelectedTenantId(id); navigateSection('tenant-management', id) }}>{t('Manage club')}</Button></TableCell></TableRow>)}</TableBody></UiTable></div>
  const metricCards = (compact = false) => metricsLoading ? <Loading /> : metricsError ? <ErrorState error={metricsError} /> : metrics ? <div className={`admin-metric-grid${compact ? ' compact' : ''}`}>{metricFields.map(([key, label, Icon]) => <article className="admin-metric" key={key}><span className="admin-metric-icon"><Icon size={17} /></span><span>{t(label)}</span><strong>{formatAdminValue(metrics[key], key)}</strong></article>)}</div> : <div className="admin-data-empty"><Activity size={22} /><strong>{t('No metrics are available yet.')}</strong></div>
  const pageIntro = (eyebrow: string, heading: string, description: string, icon: React.ElementType) => { const Icon = icon; return <section className="admin-page-intro"><span className="admin-page-intro-icon"><Icon size={21} /></span><div><span className="admin-section-kicker">{t(eyebrow)}</span><h2>{t(heading)}</h2><p>{t(description)}</p></div></section> }
  const sectionHeader = (title: string, description: string, count?: number) => <div className="admin-section-heading"><div><h2>{t(title)}</h2><p>{t(description)}</p></div>{count !== undefined && <span className="admin-count-pill">{count.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')} {t('records')}</span>}</div>
  const pageContent = section === 'exercises' ? <div className="admin-route-view">{pageIntro('Platform library', 'Platform exercises', 'Maintain the shared exercise library used by every training club.', Dumbbell)}<AdminExerciseWorkspace /></div>
    : section === 'audit' ? <div className="admin-route-view">{pageIntro('Security and operations', 'Platform audit log', 'Read-only security and administrative events.', ClipboardList)}<section className="panel admin-resource-panel">{sectionHeader('Recent administrative activity', 'Review who changed what across the platform.', visibleAuditRows.length)}<div className="admin-table-toolbar"><label className="admin-search"><Search size={17} /><Input value={auditSearch} onChange={event => setAuditSearch(event.target.value)} placeholder={t('Search action, role, entity, or club')} aria-label={t('Search audit records')} /></label><span className="admin-live-tag"><span />{t('Read only')}</span></div>{audit.isLoading ? <Loading /> : audit.isError ? <ErrorState error={audit.error} /> : <AdminDataTable value={visibleAuditRows} columns={[["createdAt", t('Time')], ["action", t('Action')], ["actorRole", t('Role')], ["entityType", t('Entity')], ["entityId", t('Entity ID')], ["tenantId", t('Club')], ["ipAddress", t('IP address')]]} />}</section></div>
    : section === 'usage' ? <div className="admin-route-view">{pageIntro('Platform insights', 'AI usage', 'Track requests processed by the platform and review usage activity.', Sparkles)}<section className="panel admin-resource-panel">{sectionHeader('Usage by training club', 'AI requests recorded today, grouped by club.', objectItems(aiUsage.data).length)}{!aiUsage.isLoading && !aiUsage.isError && <div className="admin-usage-summary-strip"><span>{t('Requests today')}</span><strong>{objectItems(aiUsage.data).reduce((sum, row) => sum + (typeof row.usedToday === 'number' ? row.usedToday : 0), 0).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</strong></div>}<AdminQueryTable {...aiUsage} columns={[["tenantId", t('Club ID')], ["usedToday", t('Requests today')]]} /></section></div>
    : section === 'webhooks' ? <div className="admin-route-view">{pageIntro('Platform operations', 'Webhook events', 'Monitor incoming payment events and their processing status.', Activity)}<section className="panel admin-resource-panel">{sectionHeader('Recent webhook events', 'Review event status and processing timestamps.', visibleWebhookRows.length)}<div className="admin-filter-bar" role="group" aria-label={t('Filter webhook events')}>{[['all', 'All events'], ['pending', 'Pending'], ['processed', 'Processed']].map(([value, label]) => <Button key={value} className={eventFilter === value ? 'active' : ''} onClick={() => setEventFilter(value)}>{t(label)}<span>{value === 'all' ? objectItems(webhooks.data).length : objectItems(webhooks.data).filter(row => String(row.status ?? '').toLowerCase() === value).length}</span></Button>)}</div>{webhooks.isLoading ? <Loading /> : webhooks.isError ? <ErrorState error={webhooks.error} /> : <AdminDataTable value={visibleWebhookRows} columns={[["gatewayOrderId", t('Order ID')], ["gatewayTransactionId", t('Transaction ID')], ["status", t('Status')], ["receivedAtUtc", t('Received')], ["processedAtUtc", t('Processed')]]} />}</section></div>
    : section === 'tenant-management' ? <div className="admin-route-view">{pageIntro('Platform operations', 'Manage a training club', 'Review club details, usage, and access controls.', Users)}<AdminTenantManager tenantRows={tenantRows} tenantLoading={tenantLoading} tenantError={tenantError} selectedTenantId={selectedTenantId} onSelectTenant={id => { setSelectedTenantId(id); setAdminParams(id ? { tenantId: id } : {}) }} /></div>
    : section === 'tenants' ? <div className="admin-route-view">{pageIntro('Platform operations', 'Training clubs', 'Search and manage all training clubs from one place.', Building2)}<section className="panel admin-resource-panel"><div className="admin-table-toolbar"><label className="admin-search"><Search size={17} /><Input value={tenantSearch} onChange={event => setTenantSearch(event.target.value)} placeholder={t('Search clubs by name or URL')} aria-label={t('Search clubs by name or URL')} /></label><span className="admin-count-pill">{filteredTenants.length} {t('results')}</span></div><div className="admin-filter-bar tenant-filter-bar" role="group" aria-label={t('Filter training clubs')}>{[['all', 'All clubs'], ['active', 'Active'], ['pendingapproval', 'Pending approval'], ['suspended', 'Suspended']].map(([value, label]) => { const count = value === 'all' ? tenantRows.length : tenantRows.filter(row => String(row.status ?? '').toLowerCase() === value).length; return <Button key={value} className={tenantStatusFilter === value ? 'active' : ''} onClick={() => setTenantStatusFilter(value)}>{t(label)}<span>{count}</span></Button> })}</div>{tenantLoading ? <Loading /> : tenantError ? <ErrorState error={tenantError} /> : filteredTenants.length === 0 ? <div className="admin-data-empty"><Building2 size={22} /><strong>{t(tenantRows.length ? 'No clubs match your search.' : 'No clubs available')}</strong><span>{t(tenantRows.length ? 'Try another name or club URL.' : 'Create a training club before managing the platform.')}</span></div> : tenantTable(filteredTenants)}</section></div>
    : <div className="admin-route-view admin-overview-view"><section className="admin-overview-welcome"><div><span className="admin-section-kicker">{t('PLATFORM SNAPSHOT')}</span><h2>{t('Your platform, at a glance')}</h2><p>{t('One place to review club growth, service activity, and operational events.')}</p></div><div className="admin-overview-actions"><Button onClick={() => navigateSection('tenants')}><Building2 size={16} />{t('Explore clubs')}</Button><Button onClick={() => navigateSection('tenant-management')}><ShieldCheck size={16} />{t('Access controls')}</Button></div></section>
      <section className="admin-overview-metrics">{metricCards()}</section>
      <div className="admin-overview-grid"><section className="panel admin-overview-panel admin-club-overview">{sectionHeader('Club health', 'A quick breakdown of club access status.', tenantRows.length)}{tenantLoading ? <Loading /> : tenantError ? <ErrorState error={tenantError} /> : <div className="admin-club-health"><div className="admin-health-bar" aria-label={t('Club status distribution')}><i style={{ width: `${tenantRows.length ? activeClubCount / tenantRows.length * 100 : 0}%` }} /><i style={{ width: `${tenantRows.length ? pendingClubCount / tenantRows.length * 100 : 0}%` }} /><i style={{ width: `${tenantRows.length ? suspendedClubCount / tenantRows.length * 100 : 0}%` }} /></div><div className="admin-health-legend"><span><i className="active" />{t('Active')}<strong>{activeClubCount}</strong></span><span><i className="pending" />{t('Pending approval')}<strong>{pendingClubCount}</strong></span><span><i className="suspended" />{t('Suspended')}<strong>{suspendedClubCount}</strong></span></div></div>}<Button className="admin-text-action" onClick={() => navigateSection('tenants')}>{t('Open club directory')} <ArrowUpLeft size={15} /></Button></section>
        <section className="panel admin-overview-panel admin-activity-overview">{sectionHeader('Operations at a glance', 'Open a focused view when a number needs attention.') }<div className="admin-ops-shortcuts"><button type="button" onClick={() => navigateSection('usage')}><span className="admin-ops-icon ai"><Sparkles size={17} /></span><span><strong>{t('AI requests today')}</strong><small>{t('Across all clubs')}</small></span><b>{aiUsage.isLoading ? '—' : totalAiRequests.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</b><ChevronRight size={16} /></button><button type="button" onClick={() => navigateSection('webhooks')}><span className="admin-ops-icon hook"><Activity size={17} /></span><span><strong>{t('Pending webhooks')}</strong><small>{t('Awaiting processing')}</small></span><b>{webhooks.isLoading ? '—' : pendingWebhookCount.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</b><ChevronRight size={16} /></button><button type="button" onClick={() => navigateSection('audit')}><span className="admin-ops-icon audit"><ClipboardList size={17} /></span><span><strong>{t('Audit events')}</strong><small>{t('Latest page')}</small></span><b>{audit.isLoading ? '—' : objectItems(audit.data).length.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</b><ChevronRight size={16} /></button></div></section></div></div>
  return <div className="admin-dashboard" dir={language === 'ar' ? 'rtl' : 'ltr'}><header className="admin-topbar"><Button className="admin-drawer-toggle" aria-label={drawerOpen ? t('Close menu') : t('Open menu')} aria-expanded={drawerOpen} onClick={() => setDrawerOpen(value => !value)}>{drawerOpen ? <X size={19} /> : <Menu size={19} />}<span>{t('Menu')}</span></Button><Link to="/admin/dashboard" className="brand">Coach<span>Pulse</span><small>{t('Platform administration')}</small></Link><div className="admin-topbar-context"><span className="admin-topbar-dot" /><span>{t('Platform management')}</span></div><div className="admin-topbar-actions"><LanguageToggle /><Button className="admin-refresh-button" onClick={() => void cache.invalidateQueries({ queryKey: ['admin'] })}><RefreshCw size={15} /><span>{t('Refresh data')}</span></Button><Button className="admin-signout-button" onClick={() => void logout()}><LogOut size={15} /><span>{t('Sign out')}</span></Button></div></header>
    <div className={`admin-workspace${drawerOpen ? ' drawer-open' : ''}`}><Button className="admin-drawer-scrim" aria-label={t('Close menu')} onClick={() => setDrawerOpen(false)} tabIndex={drawerOpen ? 0 : -1} /><aside className="admin-drawer" dir={language === 'ar' ? 'rtl' : 'ltr'}><div className="admin-drawer-brand"><span className="admin-drawer-mark"><ShieldCheck size={19} /></span><div><strong>{t('Administration')}</strong><small>{t('Manage and monitor the platform')}</small></div></div><nav aria-label={t('Platform administration')} className="admin-nav-groups">{navGroups.map(group => <div className="admin-nav-group" key={group.label}><div className="admin-drawer-label">{group.label}</div>{group.items.map(({ id, label, icon: Icon }) => <NavLink key={id} to={'/admin/' + id} end className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setDrawerOpen(false)}><Icon size={18} /><span>{label}</span><ChevronRight size={15} className="admin-drawer-arrow" /></NavLink>)}</div>)}</nav><div className="admin-drawer-footer"><span className="admin-admin-avatar">SA</span><div><strong>{t('Platform administrator')}</strong><small>{t('Full platform access')}</small></div></div></aside>
      <main className="admin-main-content" dir={language === 'ar' ? 'rtl' : 'ltr'}><Page title={activePage.label} subtitle={section === 'dashboard' ? t('Platform overview and service health') : t('Platform management')}><div key={section} className="admin-page-content">{pageContent}</div></Page></main></div></div>
}
function PublicTenant() {
  const { slug = '' } = useParams()
  const [input, setInput] = useState(slug)
  const [result, setResult] = useState<unknown>()
  const [plans, setPlans] = useState<unknown>()
  const [available, setAvailable] = useState<unknown>()
  const [error, setError] = useState('')
  const load = async (event: React.FormEvent) => { event.preventDefault(); setError(''); try { const [tenant, activePlans] = await Promise.all([apiFetch<unknown>(`/public/tenants/${encodeURIComponent(input)}`), apiFetch<unknown>(`/public/tenants/${encodeURIComponent(input)}/plans`)]); setResult(tenant); setPlans(activePlans) } catch (cause) { setError(cause instanceof Error ? cause.message : "\u0627\u0644\u0645\u0633\u0627\u062D\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629.") } }
  const checkSlug = async () => { try { setAvailable(await apiFetch<unknown>(`/public/slug-available?slug=${encodeURIComponent(input)}`)) } catch (cause) { setError(cause instanceof Error ? cause.message : "\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0631\u0627\u0628\u0637.") } }
  return <div className="login"><div className="login-card"><div className="brand">Coach<span>Pulse</span></div><h1>استكشف مساحة تدريب</h1><form onSubmit={event => void load(event)}><label>رابط المساحة<Input value={input} onChange={event => setInput(event.target.value)} required /></label><Button>عرض الصفحة والباقات</Button><Button type="button" onClick={() => void checkSlug()}>التحقق ميتوفر الرابط</Button></form>{error && <p>{error}</p>}{result !== undefined && <><JsonPanel value={result} /><h2>الباقات اليشطة</h2><JsonPanel value={plans} /></>}{available !== undefined && <JsonPanel value={available} />}<Link to="/login">تسجيل الدخول</Link></div></div>
}
function PublicInvitation() {
  const { token = '' } = useParams()
  const preview = useQuery({ queryKey: ['public', 'invitation', token], queryFn: () => apiFetch<unknown>(`/public/invitations/${encodeURIComponent(token)}`), enabled: Boolean(token) })
  return <div className="login"><div className="login-card"><h1>CoachPulse</h1>{preview.isLoading ? <Loading /> : preview.isError ? <ErrorState error={preview.error} /> : <><p>{'\u062A\u0645\u062A \u062F\u0639\u0648\u062A\u0643 \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0625\u0644\u0649 CoachPulse. \u0627\u0639\u0631\u0636 \u0627\u0644\u062A\u0641\u0627\u0635\u064A\u0644 \u062B\u0645 \u0623\u0643\u0645\u0644 \u0627\u0644\u062A\u0633\u062C\u064A\u0644.'}</p><JsonPanel value={preview.data} /><Link to={`/register/client?token=${encodeURIComponent(token)}`}>{'\u0625\u0643\u0645\u0627\u0644 \u0627\u0644\u062A\u0633\u062C\u064A\u0644'}</Link></>}</div></div>
}

export default function App() {
  const { language } = useLanguage()
  useEffect(() => {
    const root = document.getElementById('root')
    if (!root) return
    const translate = (node: Node) => {
      if (node instanceof HTMLElement && !node.matches('[data-user-content]')) {
        for (const attribute of ['placeholder', 'title', 'aria-label']) {
          const value = node.getAttribute(attribute)
          if (value) {
            const repaired = repairArabicUiText(value)
            const productCopy = repaired.replaceAll('\uFFFD?', '').replaceAll('\u0645\u0633\u0627\u062D\u0629 \u0645\u062F\u0631\u0628', '\u062D\u0633\u0627\u0628 \u0645\u062F\u0631\u0628').replaceAll('\u0627\u0644\u0645\u0633\u0627\u062D\u0629', '\u0627\u0644\u0646\u0627\u062F\u064A').replaceAll('\u0645\u0633\u0627\u062D\u0629', '\u0646\u0627\u062F\u064A')
            const translated = language === 'en' ? toEnglish(productCopy) : toArabic(productCopy)
            if (translated !== value) node.setAttribute(attribute, translated)
          }
        }
      }
      if (node.nodeType === Node.TEXT_NODE) {
        // Brand names are product identifiers, even when rendered as separate text nodes
        // ("Coach" + "Pulse"). Keep the name unchanged in every UI language.
        if (node.parentElement?.closest('pre,code,textarea,input,[data-user-content],.data-text,.brand,.workspace-mobile-brand')) return
        const original = node.textContent ?? ''
        const trimmed = original.trim()
        const repaired = repairArabicUiText(trimmed)
        const productCopy = repaired.replaceAll('\uFFFD?', '').replaceAll('\u0645\u0633\u0627\u062D\u0629 \u0645\u062F\u0631\u0628', '\u062D\u0633\u0627\u0628 \u0645\u062F\u0631\u0628').replaceAll('\u0627\u0644\u0645\u0633\u0627\u062D\u0629', '\u0627\u0644\u0646\u0627\u062F\u064A').replaceAll('\u0645\u0633\u0627\u062D\u0629', '\u0646\u0627\u062F\u064A')
        const translated = language === 'en' ? toEnglish(productCopy) : toArabic(productCopy)
        if (translated !== trimmed) node.textContent = original.replace(trimmed, translated)
        return
      }
      if (node instanceof HTMLElement && node.matches('pre,code,textarea,input,[data-user-content]')) return
      node.childNodes.forEach(translate)
    }
    const observer = new MutationObserver(records => records.forEach(record => {
      if (record.type === 'characterData') translate(record.target)
      else if (record.type === 'attributes') translate(record.target)
      else record.addedNodes.forEach(translate)
    }))
    translate(root)
    observer.observe(root, { childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'], subtree: true })
    return () => observer.disconnect()
  }, [language])
  return <><div className="global-language-toggle"><LanguageToggle /></div><RouteScrollReset /><Routes>
    <Route path="/first-login-password" element={<FirstLoginPassword />} />
    <Route path="/login" element={<Login />} />
    <Route path="/tenant/:slug" element={<PublicTenant />} />
    <Route path="/invitation/:token" element={<PublicInvitation />} />
    <Route path="/register/tenant" element={<PublicAuth mode="tenant" />} />
    <Route path="/register/client" element={<PublicAuth mode="client" />} />
    <Route path="/accept-staff-invite" element={<PublicAuth mode="staff" />} />
    <Route path="/forgot-password" element={<PublicAuth mode="forgot" />} />
    <Route path="/reset-password" element={<PublicAuth mode="reset" />} />
    <Route path="/confirm-email" element={<PublicAuth mode="confirm" />} />
    <Route path="/resend-confirmation" element={<PublicAuth mode="resend" />} />
    <Route path="/app/*" element={<AppGuard roles={['TenantOwner', 'CoachStaff']}><Shell /></AppGuard>} />
    <Route path="/my/*" element={<AppGuard roles={['Client']}><MyShell /></AppGuard>} />
    <Route path="/admin/*" element={<AppGuard roles={['SuperAdmin']}><Routes><Route path="dashboard" element={<Admin />} /><Route path=":section" element={<Admin />} /><Route path="*" element={<Navigate to="dashboard" replace />} /></Routes></AppGuard>} />
    <Route path="/" element={<Navigate to={accessToken() ? '/app/dashboard' : '/login'} replace />} />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes></>
}

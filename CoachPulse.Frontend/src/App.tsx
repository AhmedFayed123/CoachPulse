import { Button, Input, Select, Table as UiTable, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Textarea } from './components/ui/primitives'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { apiFetch, apiPost, clearSession, endpoints, saveSession, accessToken, downloadFile, uploadFile, getValidAccessToken, HUB_BASE } from './api/client'
import { ApiError, type AcceptStaffInviteRequest, type AuthResponse, type LoginRequest, type RegisterClientRequest, type RegisterTenantRequest, type TenantEmailRequest, type UserRole, type Schema } from './api/types'
import { queryKeys, useChatConversation, useClients, useConversations, useDashboard, useMe, useMyDashboard, useMyMealPlan, useMyProgram, useNotifications, useNotificationsHub, usePayments, useSendClientMessage, useUpdateProfile } from './api/hooks'
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr'
import { Activity, AlertCircle, ArrowUpLeft, BarChart3, Bell, Beef, Building2, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ClipboardList, CreditCard, Droplets, Dumbbell, Flame, Heart, LayoutDashboard, LogOut, Menu, MessageCircle, PanelLeftClose, PanelLeftOpen, Plus, RefreshCw, Salad, ScrollText, Search, Settings, ShieldCheck, Sparkles, UserRound, Users, Utensils, Video, Wheat, X } from 'lucide-react'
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
  const serverFailure = Boolean(apiError?.status && apiError.status >= 500) || /unexpected error occurred/i.test(rawMessage)
  const internalQueryError = /query data cannot be undefined|data is undefined|query key|affected query key|undefined\s*\[/i.test(rawMessage)
  const [heading, fallback] = apiError?.status && labels[apiError.status] ? labels[apiError.status] : serverFailure
    ? ['A temporary server issue occurred', 'The page could not be updated. Your saved information is safe; try again shortly.']
    : internalQueryError
      ? ['This section could not load', 'The information is not available right now. Try again shortly.']
    : ['Could not load data', 'Please try again in a moment.']
  const genericMessages = /^(forbidden|not found|conflict|unprocessable entity|too many requests|service unavailable|request failed)$/i
  const networkError = /failed to fetch|networkerror|load failed/i.test(rawMessage)
  const message = serverFailure || internalQueryError ? fallback : apiError?.status && labels[apiError.status]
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
  week: "\u0627\u0644\u0623\u0633\u0628\u0648\u0639", weeks: "\u0627\u0644\u0623\u0633\u0627\u0628\u064A\u0639", day: "\u0627\u0644\u064A\u0648\u0645", days: "\u0627\u0644\u0623\u064A\u0627\u0645", focus: "\u0627\u0644\u062A\u0631\u0643\u064A\u0632", dailyCalories: "\u0627\u0644\u0633\u0639\u0631\u0627\u062A \u0627\u0644\u062D\u0631\u0627\u0631\u064A\u0629 \u0627\u0644\u064A\u0648\u0645\u064A\u0629", macros: "\u0627\u0644\u0639\u0646\u0627\u0635\u0631 \u0627\u0644\u063A\u0630\u0627\u0626\u064A\u0629", meal: "\u0648\u062C\u0628\u0629", time: "\u0627\u0644\u0648\u0642\u062A",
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
  return <label>{label}<Select value={value} onChange={event => onChange(event.target.value)} required={!optional} disabled={disabled || options.length === 0}><option value="">{options.length ? t(placeholder) : t('No items available')}</option>{options.map(option => <option key={option.id} value={option.id}>{option.label}{option.status ? `  - ${t(option.status)}` : ''}</option>)}</Select></label>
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

async function clearAuthenticatedQueryCache(cache: QueryClient) {
  const isAuthenticatedQuery = (query: { queryKey: readonly unknown[] }) => query.queryKey[0] !== 'public'
  await cache.cancelQueries({ predicate: isAuthenticatedQuery })
  cache.removeQueries({ predicate: isAuthenticatedQuery })
}

function Login() {
  const navigate = useNavigate()
  const cache = useQueryClient()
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
      await clearAuthenticatedQueryCache(cache)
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
  const cache = useQueryClient()
  const { t, language } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const tenant = useQuery({ queryKey: ['tenant'], queryFn: () => apiFetch<unknown>('/tenant'), enabled: me.data?.role === 'TenantOwner' || me.data?.role === 'CoachStaff' })
  const closeDrawer = () => setDrawerOpen(false)
  const logout = async () => {
    try { await apiFetch<void>(endpoints.logout, { method: 'POST', body: JSON.stringify({ refreshToken: sessionStorage.getItem('coachpulse.refreshToken') }) }) }
    finally { clearSession(); await clearAuthenticatedQueryCache(cache); navigate('/login', { replace: true }) }
  }
  const tenantName = stringField(tenant.data, 'name')
  const logoUrl = stringField(tenant.data, 'logoUrl')
  const owner = me.data?.role === 'TenantOwner'
  const coach = me.data?.role === 'CoachStaff'
  const navGroups = owner ? [
    { label: t('Home'), items: [{ to: '/app/dashboard', label: t('Dashboard'), icon: LayoutDashboard }] },
    { label: t('Members'), items: [
      { to: '/app/clients', label: t('Clients'), icon: Users },
      { to: '/app/coaches', label: t('Coaching team'), icon: Building2 },
      { to: '/app/checkins-review', label: t('Check-in reviews'), icon: Activity },
      { to: '/app/conversations', label: t('Conversations'), icon: MessageCircle },
    ] },
    { label: t('Training'), items: [
      { to: '/app/programs', label: t('Open training workspace'), icon: Dumbbell },
    ] },
    { label: t('Business'), items: [
      { to: '/app/plans', label: t('Finance center'), icon: CreditCard },
      { to: '/app/analytics', label: t('Analytics'), icon: BarChart3 },
    ] },
    { label: t('Administration'), items: [
      { to: '/app/settings', label: t('Workspace settings'), icon: Settings },
      { to: '/app/audit', label: t('Audit log'), icon: ScrollText },
    ] },
  ] : coach ? [
    { label: t('Overview'), items: [{ to: '/app/dashboard', label: t('Dashboard'), icon: LayoutDashboard }] },
    { label: t('People and communication'), items: [
      { to: '/app/clients', label: t('Clients'), icon: Users },
      { to: '/app/checkins-review', label: t('Check-in reviews'), icon: Activity },
      { to: '/app/conversations', label: t('Conversations'), icon: MessageCircle },
    ] },
    { label: t('Training'), items: [
      { to: '/app/programs', label: t('Programs'), icon: Dumbbell },
    ] },
    { label: t('Workspace'), items: [
      { to: '/app/subscriptions', label: t('Subscriptions'), icon: CreditCard },
      { to: '/app/payments', label: t('Payments'), icon: CreditCard },
      { to: '/app/notifications', label: t('Notifications'), icon: Bell },
    ] },
  ] : [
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
  ]
  return <div className={`shell workspace-shell${owner ? ' owner-workspace' : ''}${coach ? ' coach-workspace' : ''}${drawerOpen ? ' drawer-open' : ''}${!owner && sidebarCollapsed ? ' sidebar-collapsed' : ''}`} style={tenantThemeStyle(tenant.data)}>
    <Button className="workspace-scrim" aria-label="Close navigation" onClick={closeDrawer} tabIndex={drawerOpen ? 0 : -1} />
    <aside id="workspace-navigation" className={'workspace-drawer' + (coach ? ' coach-drawer' : '')}>
      {coach ? <>
        <div className="coach-drawer-brand"><Link to="/app/dashboard" aria-label="CoachPulse"><span className="coach-drawer-brand-mark">CP</span><span><strong>CoachPulse</strong><small>{t('Coach workspace')}</small></span></Link></div>
        <div className="coach-drawer-club"><span className="coach-drawer-club-mark">{logoUrl ? <img src={logoUrl} alt="" /> : <Building2 size={18} />}</span><span><small>{t('Your workspace')}</small><strong>{tenantName || t('Coaching workspace')}</strong></span><span className="coach-drawer-live-dot" aria-label={t('Active workspace')} /></div>
      </> : <div className="workspace-sidebar-brand"><Link className="brand" to="/app/dashboard">Coach<span>Pulse</span></Link>{owner&&<span className="owner-sidebar-caption">{t('Club workspace')}</span>}{!owner&&<Button type="button" className="workspace-sidebar-collapse" aria-label={sidebarCollapsed ? t('Expand sidebar') : t('Collapse sidebar')} onClick={() => setSidebarCollapsed(value => !value)}>{sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</Button>}</div>}
      {owner&&<div className="owner-drawer-workspace"><span className="owner-drawer-workspace-mark">{logoUrl?<img src={logoUrl} alt=""/>:<Building2 size={17}/>}</span><span><small>{t('Current workspace')}</small><strong>{tenantName||t('Club')}</strong></span><i aria-label={t('Active workspace')}/></div>}
      {!owner&&!coach&&<div className="identity"><span className="identity-name">{tenantName || me.data?.name || 'Workspace'}</span><small>{t(me.data?.role || 'CoachStaff')}</small></div>}
      <nav className="workspace-nav-groups" aria-label={t('Workspace navigation')}>
        {owner ? navGroups.map(group => { const trainingRoutes=['/app/programs','/app/exercises','/app/meal-plans','/app/ai','/app/ai-review']; const financeRoutes=['/app/plans','/app/subscriptions','/app/payments']; const onTraining=trainingRoutes.includes(location.pathname); const onFinance=financeRoutes.includes(location.pathname); return <details className="workspace-nav-group owner-nav-group" key={group.label} open={group.items.some(item => location.pathname === item.to || location.pathname.startsWith(item.to + '/')) || (group.label===t('Training')&&onTraining) || (group.label===t('Business')&&onFinance)}><summary className="workspace-nav-group-label"><span>{group.label}</span><ChevronDown size={14} aria-hidden="true" /></summary>{group.items.map(({ to, label, icon: Icon }) => <NavLink to={to} key={to} title={label} className={({isActive}) => isActive || (to==='/app/programs'&&onTraining) || (to==='/app/plans'&&onFinance) ? 'active' : undefined} onClick={closeDrawer}><Icon size={18} aria-hidden="true" /><span>{label}</span></NavLink>)}</details> }) : navGroups.map(group => <div className="workspace-nav-group" key={group.label}><span className="workspace-nav-group-label">{group.label}</span>{group.items.map(({ to, label, icon: Icon }) => <NavLink to={to} key={to} title={label} className={({isActive}) => isActive ? 'active' : undefined} onClick={closeDrawer}><Icon size={18} aria-hidden="true" /><span>{label}</span></NavLink>)}</div>)}
      </nav>
      {coach ? <footer className="coach-drawer-footer"><Link to="/app/account" onClick={closeDrawer} className="coach-drawer-account"><AccountAvatar fileId={stringField(me.data,'avatarFileId')||''} name={me.data?.name||'Coach'}/><span><strong>{me.data?.name||t('CoachStaff')}</strong><small>{t('Account and preferences')}</small></span><UserRound size={17} /></Link></footer> : owner ? <footer className="owner-sidebar-footer"><AccountAvatar fileId={stringField(me.data,'avatarFileId')||''} name={me.data?.name||tenantName||'Coach'}/><span className="owner-sidebar-footer-copy"><strong>{me.data?.name||t('TenantOwner')}</strong><small>{t('TenantOwner')}</small></span><Link to="/app/account" aria-label={t('Account')} title={t('Account')} onClick={closeDrawer}><UserRound size={17}/></Link></footer> : null}
    </aside>
    <main dir={language === 'ar' ? 'rtl' : 'ltr'}><WorkspaceTopbar owner={owner} coach={coach} name={me.data?.name || 'Workspace'} role={me.data?.role || 'CoachStaff'} tenantName={tenantName} logoUrl={logoUrl} avatarFileId={stringField(me.data, 'avatarFileId') || ''} accountPath="/app/account" onLogout={() => void logout()} onToggleDrawer={() => setDrawerOpen(value => !value)} onToggleSidebar={() => setSidebarCollapsed(value => !value)} drawerOpen={drawerOpen} collapsed={sidebarCollapsed} /><Routes>
      <Route path="dashboard" element={<Dashboard />} /><Route path="clients" element={<Clients />} /><Route path="coaches" element={<CoachTeamWorkspace />} /><Route path="team" element={me.data?.role === 'TenantOwner' ? <CoachTeamWorkspace /> : <Navigate to="/app/dashboard" replace />} /><Route path="checkins-review" element={<PendingCheckInReviews />} /><Route path="programs" element={<CoachPrograms />} /><Route path="exercises" element={<ExerciseLibrary />} /><Route path="meal-plans" element={<MealPlanWorkspace />} /><Route path="plans" element={me.data?.role === 'TenantOwner' ? <TenantPlans /> : <Navigate to="/app/dashboard" replace />} /><Route path="conversations" element={<Conversations />} /><Route path="payments" element={<Payments />} /><Route path="subscriptions" element={<SubscriptionManagement />} /><Route path="notifications" element={<NotificationCenter />} /><Route path="ai" element={<AiWorkspace />} /><Route path="ai-review" element={<AiAdvancedWorkspace />} /><Route path="settings" element={<TenantSettings />} /><Route path="analytics" element={<TenantAnalytics />} /><Route path="audit" element={<TenantAudit />} /><Route path="account" element={<AccountPage />} /><Route path="*" element={<Navigate to="/app/dashboard" replace />} />
    </Routes></main>
  </div>
}

function Page({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const { t } = useLanguage()
  return <div className="page-content"><header className="page-header"><div className="page-heading-copy"><h1>{t(title)}</h1>{subtitle && <p>{t(subtitle)}</p>}</div></header><div className="page-sections">{children}</div></div>
}

function TrainingSectionNav({ active }: { active: 'programs' | 'exercises' | 'meals' | 'ai' }) {
  const { t } = useLanguage()
  const sections = [
    { key: 'programs', to: '/app/programs', label: t('Programs'), icon: ClipboardList },
    { key: 'exercises', to: '/app/exercises', label: t('Exercises'), icon: Dumbbell },
    { key: 'meals', to: '/app/meal-plans', label: t('Meal plans'), icon: Salad },
    { key: 'ai', to: '/app/ai', label: t('AI tools'), icon: Sparkles },
  ] as const
  return <nav className="training-section-nav" data-active={active} aria-label={t('Training')}>
    {sections.map(({ key, to, label, icon: Icon }) => <Link key={key} to={to} className={active === key ? 'active' : undefined} aria-current={active === key ? 'page' : undefined}>
      <span className="training-section-icon"><Icon size={17} aria-hidden="true" /></span><strong>{label}</strong>
    </Link>)}
  </nav>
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

function routeLabel(path: string) {
  const labels: Record<string,string> = {'/app/dashboard':'Dashboard','/app/clients':'Clients','/app/coaches':'Coaching team','/app/checkins-review':'Check-in reviews','/app/conversations':'Conversations','/app/programs':'Programs','/app/exercises':'Exercises','/app/meal-plans':'Meal plans','/app/ai':'AI tools','/app/ai-review':'AI review','/app/plans':'Plans','/app/subscriptions':'Subscriptions','/app/payments':'Payments','/app/analytics':'Analytics','/app/settings':'Workspace settings','/app/audit':'Audit log','/app/notifications':'Notifications','/app/account':'Account'}
  return labels[path] || 'Workspace'
}

function WorkspaceTopbar({ owner = false, coach = false, name, role, tenantName, logoUrl, avatarFileId, accountPath, onLogout, onToggleDrawer, onToggleSidebar, drawerOpen, collapsed }: { owner?: boolean; coach?: boolean; name: string; role: string; tenantName?: string; logoUrl?: string; avatarFileId?: string; accountPath: string; onLogout: () => void; onToggleDrawer: () => void; onToggleSidebar: () => void; drawerOpen: boolean; collapsed: boolean }) {
  const { t } = useLanguage()
  const location = useLocation()
  const client = role === 'Client'
  const clientRouteLabels: Record<string, string> = { '/my/dashboard': 'Overview', '/my/program': 'My program', '/my/workouts': 'Workout log', '/my/meal-plan': 'Meal plan', '/my/progress': 'My progress', '/my/checkins': 'Check-ins', '/my/messages': 'Messages', '/my/notifications': 'Notifications', '/my/payments': 'Subscriptions & payments', '/my/onboarding': 'Getting started', '/my/profile': 'My profile' }
  const notifications = useNotifications(1, 50, true)
  const unreadMessages = useQuery({ queryKey: ['messages', 'unread-count'], queryFn: () => apiFetch<{ count?: number }>('/messages/unread-count'), refetchInterval: 30_000 })
  const unreadData = notifications.data && typeof notifications.data === 'object' ? notifications.data as Record<string, unknown> : {}
  const unreadCount = Number(unreadData.unreadCount ?? unreadData.unreadTotal ?? objectItems(notifications.data).length)
  const unreadMessageCount = Math.max(0, Number(unreadMessages.data?.count ?? 0))
  return <header className="workspace-topbar">
    <div className="workspace-topbar-context"><Button className="workspace-menu-toggle" aria-label={drawerOpen ? t('Close navigation') : t('Open navigation')} aria-expanded={drawerOpen} aria-controls="workspace-navigation" onClick={onToggleDrawer}>{drawerOpen ? <X size={18} /> : <Menu size={18} />}<span>{t('Menu')}</span></Button><div className={`workspace-context-brand${owner?' owner-topbar-brand':coach?' coach-topbar-brand':client?' client-topbar-brand':''}`}>{client ? <span className="workspace-context-mark"><Activity size={17} /></span> : logoUrl ? <img src={logoUrl} alt="" /> : <span className="workspace-context-mark"><Building2 size={17} /></span>}<span><small>{client ? t('Your journey') : tenantName || t('Coaching workspace')}</small><strong>{client ? t(clientRouteLabels[location.pathname] ?? 'My dashboard') : owner||coach ? t(routeLabel(location.pathname)) : t(role)}</strong></span></div></div>
    <div className="workspace-topbar-actions"><Link className="workspace-message-link" to={role === 'Client' ? '/my/messages' : '/app/conversations'} aria-label={`${t('Messages')}${unreadMessageCount ? `, ${unreadMessageCount} ${t('unread')}` : ''}`}><MessageCircle size={18} />{unreadMessageCount > 0 && <span className="workspace-unread-badge">{unreadMessageCount > 99 ? '99+' : unreadMessageCount}</span>}</Link><Link className="workspace-notification-link" to={accountPath.replace(/account|profile$/, 'notifications')} aria-label={`${t('Notifications')}${unreadCount ? `, ${unreadCount} ${t('unread')}` : ''}`}><Bell size={18} />{unreadCount > 0 && <span className="workspace-unread-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}</Link><details className="workspace-user-menu"><summary><AccountAvatar fileId={avatarFileId || ''} name={name} /><span className="workspace-user-copy"><strong>{name}</strong><small>{tenantName || t(role)}</small></span><ChevronDown size={15} /></summary><div className="workspace-user-popover"><Link to={accountPath}><UserRound size={16} />{t('Account')}</Link><Button type="button" onClick={onLogout}><LogOut size={16} />{t('Sign out')}</Button></div></details><LanguageToggle />{!owner&&!coach&&<Button type="button" className="workspace-collapse-toggle" aria-label={collapsed ? t('Expand sidebar') : t('Collapse sidebar')} title={collapsed ? t('Expand sidebar') : t('Collapse sidebar')} onClick={onToggleSidebar}>{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</Button>}</div>
  </header>
}

function DashboardHero({ title, subtitle, image }: { title: string; subtitle: string; image: string }) { const { t } = useLanguage(); return <section className="visual-hero"><img src={image} alt="" loading="lazy" /><div className="visual-hero-shade" /><div className="visual-hero-copy"><span className="eyebrow">COACHPULSE / TRAINING SPACE</span><h2>{t(title)}</h2><p>{t(subtitle)}</p></div><div className="visual-hero-mark" aria-hidden="true"><span>CP</span></div></section> }
function exerciseMediaUrl(value: unknown) { try { const url = new URL(stringField(value, 'videoUrl') || ''); return url.protocol === 'https:' ? url : null } catch { return null } }
function ExerciseVideo({ value }: { value: unknown }) {
  const { t } = useLanguage()
  const url = exerciseMediaUrl(value)
  if (!url) return <p className="exercise-video-unavailable">{t('No demonstration video is available for this exercise yet.')}</p>
  if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) return <video className="exercise-video-player" controls preload="metadata" playsInline src={url.href} aria-label={`${stringField(value, 'name') ?? 'Exercise'} demonstration video`} />
  const youtubeId = url.hostname === 'youtu.be' ? url.pathname.slice(1) : ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname) ? url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.split('/').filter(Boolean).at(-1) : null
  const vimeoId = ['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(url.hostname) ? url.pathname.split('/').filter(Boolean).at(-1) : null
  const embedUrl = youtubeId && /^[\w-]{11}$/.test(youtubeId) ? `https://www.youtube-nocookie.com/embed/${youtubeId}` : vimeoId && /^\d+$/.test(vimeoId) ? `https://player.vimeo.com/video/${vimeoId}` : null
  return <div className="exercise-video-frame">{embedUrl ? <iframe src={embedUrl} title={`${stringField(value, 'name') ?? t('Exercise')} ${t('Video available')}`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : <a className="media-link" href={url.href} target="_blank" rel="noreferrer">{t('Open exercise demonstration')}</a>}</div>
}
function ExerciseMedia({ value }: { value: unknown }) { const { t } = useLanguage(); return <section className="exercise-media"><div className="exercise-media-image"><img src="/media/exercise-training.jpg" alt="" loading="lazy" /></div><div className="exercise-media-copy"><span className="eyebrow">{t('Movement library')}</span><h3>{stringField(value, 'name') ?? t('Exercise preview')}</h3><p>{stringField(value, 'muscleGroup') ?? t('Explore the selected movement and its training details.')}</p><ExerciseVideo value={value} /></div></section> }

function DashboardLegacy() {
  const query = useDashboard()
  if (query.isLoading) return <Loading />
  if (query.isError) return <ErrorState error={query.error} />
  const summary = query.data!
  return <Page title={'\u0646\u0638\u0631\u0629 \u0639\u0627\u0645\u0629'} subtitle={'\u0645\u0644\u062E\u0635 \u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0646\u0627\u062F\u064A'}><DashboardHero title="Build stronger coaching habits" subtitle="Your workspace at a glance: clients, revenue and the next actions that need your attention." image="/media/gym-workspace.jpg" /><div className="cards">
    <Metric label={'\u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0627\u0644\u0646\u0634\u0637\u0648\u0646'} value={summary.activeClients} /><Metric label={'\u0625\u064A\u0631\u0627\u062F \u0627\u0644\u0634\u0647\u0631'} value={summary.monthlyRevenue ?? '\u2014'} /><Metric label={'\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0642\u0627\u0631\u0628\u062A \u0639\u0644\u0649 \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621'} value={summary.expiringSubscriptionsCount} />
  </div><section className="panel"><h2>التيبيهات</h2><p>Check-ins للمراجعة: {summary.alerts.pendingCheckIns ?? '—'}   -  دفعات للتأكيد: {summary.alerts.pendingPayments ?? '—'}   -  رسائل غير مقروءة: {summary.alerts.unreadMessages ?? '—'}</p></section></Page>
}
function Dashboard() {
  const query = useDashboard()
  const me = useMe()
  const { language, t } = useLanguage()
  const isOwner = me.data?.role === 'TenantOwner'
  const pendingActions = useQuery({ queryKey: ['tenant', 'dashboard', 'pending-actions'], queryFn: () => apiFetch<unknown>('/tenant/dashboard/pending-actions'), enabled: isOwner })
  const renewals = useQuery({ queryKey: ['tenant', 'dashboard', 'expiring-subscriptions', 30], queryFn: () => apiFetch<unknown>('/tenant/dashboard/expiring-subscriptions?days=30'), enabled: isOwner })
  if (window.location.protocol === 'file:') return <DashboardLegacy />
  if (query.isLoading) return <Loading />
  if (query.isError) return <ErrorState error={query.error} />
  const summary = query.data!
  if (isOwner) {
    const pending = pendingActions.data && typeof pendingActions.data === 'object' ? pendingActions.data as Record<string, unknown> : {}
    const tasks = [
      { key: 'pendingPayments', label: 'Payments waiting for review', detail: 'Review client transfers and confirm valid payments.', to: '/app/payments', icon: CreditCard },
      { key: 'pendingCheckIns', label: 'Check-ins waiting for review', detail: 'Review measurements and send feedback to clients.', to: '/app/checkins-review', icon: Activity },
      { key: 'pendingInvitations', label: 'Invitations awaiting acceptance', detail: 'Follow up with clients who have not joined yet.', to: '/app/clients', icon: Users },
    ].map(task => ({ ...task, count: Number(pending[task.key] ?? 0) })).filter(task => task.count > 0)
    const expiring = objectItems(renewals.data).slice(0, 5)
    const dateLabel = new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en', { dateStyle: 'full' }).format(new Date())
    return <Page title="Club dashboard" subtitle="Run your club from a clear daily view of people, coaching and revenue.">
      <div className="owner-command-center">
        <section className="owner-command-hero"><div className="owner-command-copy"><span className="owner-command-date">{dateLabel}</span><h2>{t('Your club, moving forward.')}</h2><p>{t('Start with the items that need your attention, then check the next renewals and your club performance.')}</p></div><div className="owner-command-actions"><Link to="/app/clients?invite=1" className="owner-command-primary"><Plus size={17} />{t('Invite a client')}</Link></div><div className="owner-command-orbit" aria-hidden="true" /></section>
        <section className="owner-priority-section"><header className="owner-section-title"><div><span>{t('DAILY OPERATIONS')}</span><h2>{t('Your attention queue')}</h2></div><span className="owner-queue-count">{pendingActions.isLoading ? '…' : tasks.reduce((sum, task) => sum + task.count, 0)} {t('items')}</span></header>{pendingActions.isLoading ? <Loading /> : pendingActions.isError ? <ErrorState error={pendingActions.error} /> : tasks.length === 0 ? <div className="owner-queue-empty"><span><Check size={18} /></span><div><strong>{t('You are all caught up')}</strong><p>{t('New reviews, payments and invitations will appear here.')}</p></div></div> : <div className="owner-queue-list">{tasks.map(({ key, label, detail, to, icon: Icon, count }) => <Link to={to} className="owner-queue-item" key={key}><span className="owner-queue-icon"><Icon size={18} /></span><span className="owner-queue-copy"><strong>{t(label)}</strong><small>{t(detail)}</small></span><b>{count.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</b><ChevronRight size={17} /></Link>)}</div>}</section>
        <section className="owner-performance-section"><header className="owner-section-title"><div><span>{t('CLUB PERFORMANCE')}</span><h2>{t('The business at a glance')}</h2></div></header><div className="owner-performance-grid"><article className="owner-performance-lead"><span>{t('Monthly revenue')}</span><strong>{summary.monthlyRevenue == null ? '—' : Number(summary.monthlyRevenue).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</strong><small>{t('Confirmed payments this month')}</small></article><article><span className="owner-performance-glyph">↗</span><small>{t('Active clients')}</small><strong>{summary.activeClients.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</strong><Link to="/app/clients">{t('View clients')}<ArrowUpLeft size={14} /></Link></article></div></section>
        <section className="owner-renewals-section"><header className="owner-section-title"><div><span>{t('NEXT 30 DAYS')}</span><h2>{t('Upcoming renewals')}</h2></div><Link to="/app/subscriptions">{t('All subscriptions')}<ArrowUpLeft size={15} /></Link></header>{renewals.isLoading ? <Loading /> : renewals.isError ? <ErrorState error={renewals.error} /> : expiring.length === 0 ? <div className="owner-renewals-empty">{t('No active subscriptions are ending in the next 30 days.')}</div> : <div className="owner-renewal-list">{expiring.map((row, index) => <article className="owner-renewal-row" key={String(row.id ?? index)}><span className="owner-renewal-avatar">{String(row.clientName ?? '?').trim().slice(0, 1)}</span><strong>{String(row.clientName ?? t('Client'))}</strong><span>{t('Ends')} {new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en', { dateStyle: 'medium' }).format(new Date(String(row.endDate)))}</span><b>{row.snapshotPrice == null ? '—' : Number(row.snapshotPrice).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}</b></article>)}</div>}</section>
      </div>
    </Page>
  }
  const actions = isOwner
    ? [
      { to: '/app/clients', icon: Users, label: 'Manage clients', detail: 'Track club registrations and client progress.' },
      { to: '/app/coaches', icon: Building2, label: 'Coaching team', detail: 'Manage coaches and balance client assignments.' },
      { to: '/app/plans', icon: CreditCard, label: 'Membership plans', detail: 'Set prices and access periods for your clients.' },
      { to: '/app/analytics', icon: Activity, label: 'Club analytics', detail: 'Review business performance and activity.' },
    ]
    : [
      { to: '/app/clients', icon: Users, label: 'My clients', detail: 'Open client profiles and follow their progress.' },
      { to: '/app/programs', icon: ClipboardList, label: 'Training programs', detail: 'Build programs and assign them to clients.' },
      { to: '/app/checkins-review', icon: Activity, label: 'Check-in reviews', detail: 'Review client measurements and notes.' },
      { to: '/app/conversations', icon: Users, label: 'Client messages', detail: 'Follow conversations and reply in one place.' },
    ]
  return <Page title={isOwner ? 'Club dashboard' : 'Coach dashboard'} subtitle={isOwner ? 'Track clients, your team and club performance from here.' : 'Track your clients, programs and check-ins from here.'}>
    <section className={isOwner ? 'dashboard-welcome owner-dashboard-welcome' : 'dashboard-welcome'}><div><span className="eyebrow">{new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en', { dateStyle: 'full' }).format(new Date())}</span><h2>{t(isOwner ? 'Your training space, all in one place' : 'Welcome to your workspace')}</h2><p>{t(isOwner ? 'A quick view of activity, subscriptions and important tasks.' : 'Everything you need to coach clients and follow their progress.')}</p></div><div className="owner-welcome-actions"><Link to={isOwner ? '/app/clients' : '/app/checkins-review'} className="primary-link"><Users size={16} />{t(isOwner ? 'Manage clients' : 'Review check-ins')}</Link>{isOwner && <Link to="/app/analytics" className="owner-secondary-link"><BarChart3 size={16} />{t('Club analytics')}</Link>}</div></section>
    <div className={isOwner ? 'cards owner-dashboard-metrics' : 'cards coach-dashboard-metrics'}><Metric label={t('Active clients')} value={summary.activeClients} />{isOwner ? <><Metric label={t('Monthly revenue')} value={summary.monthlyRevenue ?? '—'} /><Metric label={t('Subscriptions expiring soon')} value={summary.expiringSubscriptionsCount} /></> : <><Metric label={t('Check-ins waiting for review')} value={summary.alerts.pendingCheckIns ?? 0} /><Metric label={t('Unread messages')} value={summary.alerts.unreadMessages ?? 0} /></>}</div>
    <section className={isOwner ? 'workspace-quick-actions owner-quick-actions' : 'workspace-quick-actions'}><div className="workspace-section-heading"><div><span className="eyebrow">{t('COACHPULSE / WORKSPACE')}</span><h2>{t(isOwner ? 'Manage your club' : 'Quick access')}</h2><p>{t(isOwner ? 'Choose a task to keep your club running smoothly.' : 'Start with the next task for your clients.')}</p></div></div>
      <div className={`workspace-action-grid${isOwner ? ' owner-action-grid' : ''}`}>{actions.map(({ to, icon: Icon, label, detail }) => <Link className="workspace-action-card" to={to} key={to}><span className="workspace-action-icon"><Icon size={19} /></span><span className="workspace-action-copy"><strong>{t(label)}</strong><small>{t(detail)}</small></span><ArrowUpLeft size={17} className="workspace-action-arrow" /></Link>)}</div>
    </section>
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
  const [programSearch, setProgramSearch] = useState('')
  useEffect(() => {
    if (!programId) return
    const frame = window.requestAnimationFrame(() => document.getElementById('program-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    return () => window.cancelAnimationFrame(frame)
  }, [programId])
  const programs = objectItems(query.data)
  const filteredPrograms = programs.filter(item => `${String(item.title ?? item.name ?? '')} ${String(item.clientName ?? '')} ${String(item.status ?? '')}`.toLowerCase().includes(programSearch.trim().toLowerCase()))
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
    <TrainingSectionNav active="programs" />
    <section className="owner-training-intro"><div><span className="eyebrow">{t('Training programs')}</span><h2>{t('Build a plan. Assign it. Track what is active.')}</h2><p>{t('Manage every training plan from one workspace.')}</p></div><span className="owner-training-count"><strong>{programs.length}</strong><small>{t('programs')}</small></span></section>
    <details className="panel owner-create-disclosure program-create-disclosure"><summary><span><strong>{t('Create a program')}</strong><small>{t('Name the plan first. Set its sessions after you create it.')}</small></span><b>{t('New program')} +</b></summary><form className="form-grid" onSubmit={event => void create(event)}><label>{t('Program name')}<Input value={title} onChange={event => setTitle(event.target.value)} required maxLength={160} placeholder={t('Example: Strength foundation')} /></label><details className="training-advanced-fields"><summary>{t('Change the default duration (28 days)')}</summary><div className="training-advanced-fields-grid"><label>{t('Duration in days')}<Input type="number" min={1} max={365} value={durationDays} onChange={event => setDurationDays(Number(event.target.value))} required /></label></div></details><Button type="submit" disabled={creating}>{t(creating ? 'Creating...' : 'Create draft')}</Button></form></details>
    {message && <p role="status" className="form-feedback">{t(message)}</p>}
    <section className="panel owner-library-panel"><div className="owner-library-heading"><div><span className="eyebrow">{t('Your workspace')}</span><h2>{t('Program library')}</h2><p>{t('Find a plan, check its assignment, or continue editing.')}</p></div><label className="owner-library-search">{t('Search programs')}<Input value={programSearch} onChange={event => setProgramSearch(event.target.value)} placeholder={t('Search by program or client')} /></label></div>{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : filteredPrograms.length === 0 ? <div className="empty-state">{programs.length ? t('No programs match your search.') : t('No programs yet. Create your first draft above.')}</div> : <div className="program-card-grid">{filteredPrograms.map((item, index) => { const id = String(item.id ?? ''); return <article className="program-list-card" key={id || index}><div><span className={'subscription-status status-' + String(item.status ?? 'draft').toLowerCase()}>{t(String(item.status ?? 'Draft'))}</span><h3>{String(item.title ?? item.name ?? t('Training program'))}</h3><small>{item.durationDays == null ? t('Duration not set') : String(item.durationDays) + ' ' + t('days')}</small><p>{item.clientName ? t('Assigned to') + ': ' + String(item.clientName) : t('Not assigned')}</p></div><Button type="button" onClick={() => setProgramId(id)} disabled={!id}>{t('Manage')}</Button></article>})}</div>}</section>
    {programId && <section id="program-editor" className="panel owner-program-editor"><div className="section-heading"><div><span className="eyebrow">{t('Editing')}</span><h2>{t('Program setup')}</h2><p>{hasExercises ? t('Program exercises are ready. Assign this program when you are ready.') : t('Step 1 of 2: add at least one exercise. Then assign the program to a client.')}</p></div><Button className="secondary-button" type="button" onClick={() => setProgramId('')}>{t('Close details')}</Button></div><ProgramActions id={programId} onProgramCreated={setProgramId} />{hasExercises ? <form className="form-grid program-assign-form" onSubmit={event => void assign(event)}><div className="program-assign-heading"><span className="program-step-number">02</span><div><h3>{t('Assign to a client')}</h3><p>{t('Choose a client to start this program.')}</p></div></div><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={clients.data} placeholder={t('Choose a client')} /><details className="training-advanced-fields"><summary>{t('Change the start date')}</summary><div className="training-advanced-fields-grid"><label>{t('Start date')}<Input type="date" value={startDate} onChange={event => setStartDate(event.target.value)} required /></label></div></details><Button disabled={!clientId || assigning}>{t(assigning ? 'Assigning...' : 'Assign program')}</Button>{assignmentMessage && <p className="form-feedback assignment-feedback" role="status">{t(assignmentMessage)}</p>}</form> : <div className="empty-state">{selectedExercises.isLoading ? t('Loading program exercises...') : t('Add an exercise above to unlock assignment.')}</div>}</section>}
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
  const [exerciseSearch, setExerciseSearch] = useState('')
  const [sets, setSets] = useState('3')
  const [reps, setReps] = useState('10-12')
  const [day, setDay] = useState('1')
  const [message, setMessage] = useState('')
  const [templateId, setTemplateId] = useState('')
  const [templateClientId, setTemplateClientId] = useState('')
  const [programExerciseId, setProgramExerciseId] = useState('')
  const [editSets, setEditSets] = useState('3')
  const [editReps, setEditReps] = useState('10-12')
  const [editRestSeconds, setEditRestSeconds] = useState('60')
  const [editDay, setEditDay] = useState('1')
  const [exerciseIdsOrder, setExerciseIdsOrder] = useState<string[]>([])
  const [reorderDay, setReorderDay] = useState('1')
  const templates = useQuery({ queryKey: ['program-templates'], queryFn: () => apiFetch<unknown>('/programs/templates') })
  const exercises = useQuery({ queryKey: ['exercises', 'selector', exerciseSearch], queryFn: () => apiFetch<unknown>(`/exercises?page=1&pageSize=100&search=${encodeURIComponent(exerciseSearch)}`) })
  useEffect(() => {
    if (detail.data && typeof detail.data === 'object') {
      const value = detail.data as Record<string, unknown>
      if (typeof value.rowVersion === 'string') setRowVersion(value.rowVersion)
      if (typeof value.title === 'string') setTitle(value.title)
      if (typeof value.durationDays === 'number') setDurationDays(String(value.durationDays))
    }
  }, [detail.data])
  const update = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'ProgramUpdateRequest'> = { title, durationDays: Number(durationDays), rowVersion }; try { await apiFetch<void>(`/programs/${id}`, { method: 'PUT', body: JSON.stringify(body) }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C."); await cache.invalidateQueries({ queryKey: ['program', id] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C.") } }
  const addExercise = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'AddProgramExerciseRequest'> = { exerciseId, sets: Number(sets), reps, day: Number(day), rowVersion }; try { await apiFetch<unknown>(`/programs/${id}/exercises`, { method: 'POST', body: JSON.stringify(body) }); setExerciseId(''); setSets('3'); setReps('10-12'); setDay('1'); setMessage("\u062A\u0645\u062A \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0644\u0644\u0628\u0631\u0646\u0627\u0645\u062C."); await cache.invalidateQueries({ queryKey: ['program', id] }); await cache.invalidateQueries({ queryKey: ['program', id, 'exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631\u062A \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u062A\u0645\u0631\u064A\u0646.") } }
  const act = async (action: 'archive' | 'duplicate' | 'delete') => { if (action === 'delete' && !window.confirm(t('Delete this draft?'))) return; try { if (action === 'archive') await apiFetch<void>('/programs/' + id + '/archive', { method: 'PUT', body: JSON.stringify({ rowVersion } satisfies Schema<'ProgramVersionRequest'>) }); else if (action === 'duplicate') await apiFetch<unknown>('/programs/' + id + '/duplicate', { method: 'POST' }); else await apiFetch<void>('/programs/' + id, { method: 'DELETE', body: JSON.stringify({ rowVersion } satisfies Schema<'ProgramVersionRequest'>) }); setMessage(action === 'delete' ? 'Draft deleted.' : action === 'archive' ? 'Program archived.' : 'Program duplicated.'); await cache.invalidateQueries({ queryKey: ['programs'] }); await cache.invalidateQueries({ queryKey: ['program', id] }); if (action === 'delete') onProgramCreated('') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not complete the program action.') } }
  const saveTemplate = async () => { try { const body: Schema<'CreateProgramRequest'> = { title: title.trim() || stringField(detail.data, 'title') || '' }; await apiFetch<unknown>(`/programs/${id}/save-as-template`, { method: 'POST', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['program-templates'] }); setMessage("\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C \u0643\u0642\u0627\u0644\u0628.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u0642\u0627\u0644\u0628.") } }
  const createFromTemplate = async () => { if (!templateId || !templateClientId) return; const body: Schema<'CreateProgramFromTemplateRequest'> = { clientId: templateClientId }; try { const created = await apiFetch<unknown>(`/programs/${templateId}/from-template`, { method: 'POST', body: JSON.stringify(body) }); const newId = responseId(created); await cache.invalidateQueries({ queryKey: ['programs'] }); setTemplateId(''); setTemplateClientId(''); if (newId) { onProgramCreated(newId); setMessage("\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C. \u062A\u0645 \u0627\u0633\u0646\u0627\u062F\u0647 \u0644\u0644\u0639\u0645\u064A\u0644 \u0627\u0644\u0645\u062E\u062A\u0627\u0631.") } else setMessage("\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C \u0645\u0646 \u0627\u0644\u0642\u0627\u0644\u0628. \u0627\u0641\u062A\u062D\u0647 \u0645\u0646 \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0628\u0631\u0627\u0645\u062C.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C \u0645\u0646 \u0627\u0644\u0642\u0627\u0644\u0628.") } }
  const editExercise = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const body: Schema<'ProgramExerciseUpdateRequest'> = { sets: Number(editSets), reps: editReps, restSeconds: Number(editRestSeconds), dayNumber: Number(editDay), rowVersion }; try { await apiFetch<void>(`/programs/${id}/exercises/${programExerciseId}`, { method: 'PUT', body: JSON.stringify(body) }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062A\u0645\u0631\u064A\u0646 \u0648\u062A\u062D\u062F\u064A\u062B \u0646\u0633\u062E\u0629 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C."); await cache.invalidateQueries({ queryKey: ['program', id] }); await cache.invalidateQueries({ queryKey: ['program', id, 'exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u062A\u0645\u0631\u064A\u0646 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C.") } }
  const removeExercise = async (targetId = programExerciseId) => { if (!targetId || !window.confirm(t('Remove this exercise from the program?'))) return; try { await apiFetch<void>(`/programs/${id}/exercises/${targetId}`, { method: 'DELETE', body: JSON.stringify({ rowVersion } satisfies Schema<'ProgramVersionRequest'>) }); if (targetId === programExerciseId) setProgramExerciseId(''); setMessage('Exercise removed from the program.'); await cache.invalidateQueries({ queryKey: ['program', id] }); await cache.invalidateQueries({ queryKey: ['program', id, 'exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not remove the exercise from the program.') } }
  const reorderExercises = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const body: Schema<'ReorderProgramExercisesRequest'> = { dayNumber: Number(reorderDay), programExerciseIds: exerciseIdsOrder, rowVersion }; try { await apiFetch<void>(`/programs/${id}/exercises/reorder`, { method: 'PUT', body: JSON.stringify(body) }); setMessage("\u062A\u0645 \u062D\u0641\u0638 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646."); await cache.invalidateQueries({ queryKey: ['program', id] }); await cache.invalidateQueries({ queryKey: ['program', id, 'exercises'] }) } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646.") } }
  const program = detail.data && typeof detail.data === 'object' ? detail.data as Record<string, unknown> : {}
  const exerciseRows = objectItems(programExercises.data)
  useEffect(() => {
    const dayRows = exerciseRows.filter(item => Number(item.dayNumber ?? item.day) === Number(reorderDay)).sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))
    setExerciseIdsOrder(dayRows.map(item => String(item.programExerciseId ?? item.id ?? '')).filter(Boolean))
  }, [programExercises.data, reorderDay])
  const moveExerciseInOrder = (index: number, offset: -1 | 1) => setExerciseIdsOrder(current => {
    const nextIndex = index + offset
    if (nextIndex < 0 || nextIndex >= current.length) return current
    const next = [...current]
    ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
    return next
  })
  if (detail.isLoading) return <Loading />
  return <section className="nested-panel">
    <header className="section-heading"><div><span className="eyebrow">{t('Program details')}</span><h3>{String(program.title ?? t('Training program'))}</h3></div><span className="subscription-status">{t(String(program.status ?? 'Draft'))}</span></header>
    {detail.isError ? <ErrorState error={detail.error} /> : <dl className="data-grid program-summary"><div className="data-field"><dt>{t('Duration in days')}</dt><dd>{program.durationDays == null ? '\u2014' : <DataValue value={program.durationDays} />}</dd></div><div className="data-field"><dt>{t('Start date')}</dt><dd><DataValue value={program.startDate} /></dd></div><div className="data-field"><dt>{t('Client')}</dt><dd>{String(program.clientName ?? t('Not assigned'))}</dd></div></dl>}
    <section className="program-exercises-section"><div className="program-exercises-heading"><h4>{t('Program exercises')}</h4><span>{exerciseRows.length} {t('exercises')}</span></div>{programExercises.isLoading ? <Loading /> : programExercises.isError ? <ErrorState error={programExercises.error} /> : exerciseRows.length === 0 ? <p className="empty-state">{t('No exercises added yet.')}</p> : <div className="program-exercise-list">{exerciseRows.map((item, index) => { const exerciseId = String(item.programExerciseId ?? item.id ?? ''); return <article className="program-exercise-row" key={exerciseId || index}><div className="program-exercise-name"><span>{String(index + 1).padStart(2, '0')}</span><strong>{String(item.exerciseName ?? item.name ?? t('Exercise'))}</strong></div><div className="program-exercise-meta"><span>{t('Day')} {String(item.dayNumber ?? item.day ?? '—')}</span><span>{String(item.sets ?? '—')} {t('sets')}</span><span>{String(item.reps ?? '—')} {t('reps')}</span><span>{String(item.restSeconds ?? '—')} {t('seconds rest')}</span></div><Button type="button" className="danger program-exercise-remove" onClick={() => void removeExercise(exerciseId)} disabled={!exerciseId}>{t('Remove')}</Button></article> })}</div>}</section>
    <details className="owner-editor-step"><summary><span className="program-editor-step-symbol"><Settings size={17} aria-hidden="true" /></span><span><strong>{t('Edit program')}</strong><small>{t('Update the name or training duration.')}</small></span><ChevronDown size={16} aria-hidden="true" /></summary><form className="form-grid" onSubmit={event => void update(event)}><label>{t('Program name')}<Input value={title} onChange={event => setTitle(event.target.value)} required maxLength={160} /></label><label>{t('Duration in days')}<Input type="number" min="1" max="365" value={durationDays} onChange={event => setDurationDays(event.target.value)} required /></label><Button>{t('Save changes')}</Button></form></details>
    <section className="program-editor-add-exercise"><header className="section-heading"><div><h4>{t('Add an exercise')}</h4><p>{t('Add a movement to this training plan.')}</p></div></header><form className="form-grid" onSubmit={event => void addExercise(event)}><label>{t('Search exercises')}<Input value={exerciseSearch} onChange={event => { setExerciseSearch(event.target.value); setExerciseId('') }} placeholder={t('Search by exercise name')} /></label><EntitySelect label={t('Exercise')} value={exerciseId} onChange={setExerciseId} data={exercises.data} /><details className="training-advanced-fields"><summary>{t('Workout details (optional)')}</summary><div className="training-advanced-fields-grid"><label>{t('Sets')}<Input type="number" min="1" max="20" value={sets} onChange={event => setSets(event.target.value)} required /></label><label>{t('Reps')}<Input value={reps} onChange={event => setReps(event.target.value)} required /></label><label>{t('Day number')}<Input type="number" min="1" max={Number(durationDays)} value={day} onChange={event => setDay(event.target.value)} required /></label></div></details><Button disabled={!exerciseId}>{t('Add exercise')}</Button></form></section>
    <details className="owner-editor-tools"><summary><span><strong>{t('Additional editing tools')}</strong></span><ChevronDown size={18} aria-hidden="true" /></summary><div className="owner-editor-tools-list">
    <details className="owner-editor-step"><summary><span className="program-editor-step-symbol"><Dumbbell size={17} aria-hidden="true" /></span><span><strong>{t('Edit a program exercise')}</strong><small>{t('Adjust one movement in this training plan.')}</small></span><ChevronDown size={18} aria-hidden="true" /></summary>
    <form className="form-grid" onSubmit={event => void editExercise(event)}><EntitySelect label={t('Choose an exercise to edit')} value={programExerciseId} onChange={value => { const selected = exerciseRows.find(item => String(item.programExerciseId ?? item.id ?? '') === value); setProgramExerciseId(value); setEditSets(String(selected?.sets ?? '3')); setEditReps(String(selected?.reps ?? '10-12')); setEditRestSeconds(String(selected?.restSeconds ?? '60')); setEditDay(String(selected?.dayNumber ?? selected?.day ?? '1')) }} data={programExercises.data} /><label>{t('Sets')}<Input type="number" min="1" max="20" value={editSets} onChange={event => setEditSets(event.target.value)} /></label><label>{t('Reps')}<Input value={editReps} onChange={event => setEditReps(event.target.value)} /></label><label>{t('Rest seconds')}<Input type="number" min="0" max="600" value={editRestSeconds} onChange={event => setEditRestSeconds(event.target.value)} /></label><label>{t('Day number')}<Input type="number" min="1" max={Number(durationDays)} value={editDay} onChange={event => setEditDay(event.target.value)} /></label><div className="actions"><Button disabled={!programExerciseId}>{t('Save exercise changes')}</Button><Button type="button" className="danger" disabled={!programExerciseId} onClick={() => void removeExercise()}>{t('Delete exercise')}</Button></div></form></details>
    <details className="owner-editor-step"><summary><span className="program-editor-step-symbol"><Activity size={17} aria-hidden="true" /></span><span><strong>{t('Reorder exercises')}</strong><small>{t('Change the sequence of movements in this plan.')}</small></span><ChevronDown size={18} aria-hidden="true" /></summary>
    <form className="form-grid program-reorder-form" onSubmit={event => void reorderExercises(event)}><label>{t('Day number')}<Input type="number" min="1" max={Number(durationDays)} value={reorderDay} onChange={event => setReorderDay(event.target.value)} /></label><div className="program-reorder-list" aria-label={t('Exercise order')}>{exerciseIdsOrder.length ? exerciseIdsOrder.map((exerciseId, index) => { const item = exerciseRows.find(row => String(row.programExerciseId ?? row.id ?? '') === exerciseId); return <div className="program-reorder-row" key={exerciseId}><span className="program-reorder-index">{index + 1}</span><strong>{String(item?.exerciseName ?? item?.name ?? t('Exercise'))}</strong><div><Button type="button" className="secondary-button" aria-label={t('Move up')} title={t('Move up')} onClick={() => moveExerciseInOrder(index, -1)} disabled={index === 0}><ChevronUp size={16} aria-hidden="true" /></Button><Button type="button" className="secondary-button" aria-label={t('Move down')} title={t('Move down')} onClick={() => moveExerciseInOrder(index, 1)} disabled={index === exerciseIdsOrder.length - 1}><ChevronDown size={16} aria-hidden="true" /></Button></div></div> }) : <p className="empty-state">{t('No exercises added for this day.')}</p>}</div><Button disabled={!exerciseIdsOrder.length}>{t('Save order')}</Button></form></details>
    <details className="owner-editor-step owner-program-utilities"><summary><span className="program-editor-step-symbol"><Settings size={17} aria-hidden="true" /></span><span><strong>{t('Program actions')}</strong><small>{t('Archive, duplicate, or remove this program.')}</small></span><ChevronDown size={18} aria-hidden="true" /></summary>
    <div className="actions program-actions"><Button onClick={() => void act('archive')}>{t('Archive program')}</Button><Button onClick={() => void act('duplicate')}>{t('Duplicate program')}</Button><Button className="danger" onClick={() => void act('delete')}>{t('Delete draft')}</Button><Button onClick={() => void saveTemplate()}>{t('Save as template')}</Button></div>
    </details>
    <details className="owner-editor-step"><summary><span className="program-editor-step-symbol"><ClipboardList size={17} aria-hidden="true" /></span><span><strong>{t('Templates')}</strong><small>{t('Save this plan as a reusable template, or start from one.')}</small></span><ChevronDown size={18} aria-hidden="true" /></summary><div className="program-templates">{templates.isLoading ? <Loading /> : templates.isError ? <ErrorState error={templates.error} /> : objectItems(templates.data).length === 0 ? <p className="empty-state">{t('No templates available.')}</p> : null}<form className="form-grid" onSubmit={event => { event.preventDefault(); void createFromTemplate() }}><EntitySelect label={t('Choose a template')} value={templateId} onChange={setTemplateId} data={templates.data} /><EntitySelect label={t('Client')} value={templateClientId} onChange={setTemplateClientId} data={clients.data} /><Button disabled={!templateId || !templateClientId}>{t('Create program from template')}</Button></form></div></details>
    </div></details>
    {message && <p role="status" className="form-feedback">{t(message)}</p>}
  </section>
}
function ExerciseLibrary() {
  const cache = useQueryClient()
  const { t, language } = useLanguage()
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
  const categoryLabel = (value: string) => {
    const key = value.trim().replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').replace(/\s+/g, ' ').replace(/\b\w/g, character => character.toUpperCase())
    return language === 'ar' ? t(key) : key
  }
  const total = Number((query.data as Record<string, unknown> | undefined)?.totalCount ?? (query.data as Record<string, unknown> | undefined)?.total ?? rows.length)
  const pageCount = Math.max(1, Math.ceil(total / 20))
  const edit = detail.data && typeof detail.data === 'object' ? detail.data as Record<string, unknown> : null
  useEffect(() => {
    if (!detail.data || typeof detail.data !== 'object') return
    const selected = detail.data as Record<string, unknown>
    setEditName(String(selected.name ?? ''))
    setEditMuscleGroup(String(selected.muscleGroup ?? ''))
    setEditEquipment(String(selected.equipment ?? ''))
    setEditVideoUrl(String(selected.videoUrl ?? ''))
  }, [detail.data])
  useEffect(() => {
    if (!exerciseId) return
    const frame = window.requestAnimationFrame(() => document.getElementById('exercise-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    return () => window.cancelAnimationFrame(frame)
  }, [exerciseId])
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
    <TrainingSectionNav active="exercises" />
    <section className="panel exercise-library-tools">
      <div className="section-heading"><div><h2>{t('Exercise finder')}</h2><p>{t('Search the library, then narrow results by muscle group or equipment.')}</p></div><span className="count-badge">{total} {t('exercises')}</span></div>
      {meta.isError && <ErrorState error={meta.error} />}
      <div className="form-grid exercise-library-filters"><label>{t('Search exercises')}<Input value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder={t('Search by exercise name')} /></label><label>{t('Muscle group')}<Select value={muscleGroup} onChange={event => { setMuscleGroup(event.target.value); setPage(1) }}><option value="">{t('All muscle groups')}</option>{muscleGroups.map(option => <option value={option} key={option}>{categoryLabel(option)}</option>)}</Select></label><label>{t('Equipment')}<Select value={equipment} onChange={event => { setEquipment(event.target.value); setPage(1) }}><option value="">{t('All equipment')}</option>{equipmentOptions.map(option => <option value={option} key={option}>{categoryLabel(option)}</option>)}</Select></label></div>
    </section>
    <details className="panel owner-create-disclosure"><summary><span><strong>{t('Add an exercise')}</strong><small>{t('Add a movement to your reusable exercise library.')}</small></span><b>{t('New exercise')} +</b></summary><div className="owner-create-body"><div className="section-heading"><div><h2>{t('Add an exercise')}</h2><p>{t('Add a name and muscle group. An HTTPS video link is optional.')}</p></div></div><form className="form-grid" onSubmit={event => void add(event)}><label>{t('Exercise name')}<Input value={name} onChange={event => setName(event.target.value)} required maxLength={160} /></label><label>{t('Muscle group')}<Input list="exercise-muscle-groups" value={muscleGroup} onChange={event => setMuscleGroup(event.target.value)} required maxLength={80} /><datalist id="exercise-muscle-groups">{muscleGroups.map(option => <option value={option} key={option} />)}</datalist></label><details className="training-advanced-fields"><summary>{t('Optional exercise details')}</summary><div className="training-advanced-fields-grid"><label>{t('Equipment')}<Input list="exercise-equipment-options" value={equipment} onChange={event => setEquipment(event.target.value)} maxLength={80} /><datalist id="exercise-equipment-options">{equipmentOptions.map(option => <option value={option} key={option} />)}</datalist></label><label>{t('Video link (optional)')}<Input type="url" inputMode="url" value={videoUrl} onChange={event => setVideoUrl(event.target.value)} placeholder="https://..." /></label></div></details><Button type="submit" disabled={!name.trim() || !muscleGroup.trim()}>{t('Add exercise')}</Button></form>
    </div></details>

    {message && <p role="status" className="inline-notice">{t(message)}</p>}
    <section className="panel exercise-library-results">
      <div className="section-heading"><div><h2>{t('Exercise library')}</h2><p>{t('Choose a movement to review its video and update its details.')}</p></div><div className="exercise-library-result-meta">{(search || muscleGroup || equipment) && <Button className="secondary-button" type="button" onClick={() => { setSearch(''); setMuscleGroup(''); setEquipment(''); setPage(1) }}>{t('Clear filters')}</Button>}</div></div>
      {query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : rows.length === 0 ? <div className="empty-state">{t('No exercises match these filters.')}</div> :
        <div className="program-card-grid exercise-card-grid exercise-library-grid">
          {rows.map((item, index) => {
            const id = String(item.id ?? ''); const selected = exerciseId === id
            return <Button type="button" className={selected ? 'exercise-library-card selected' : 'exercise-library-card'} key={id || index} aria-pressed={selected} onClick={() => choose(id)}>
              <span className="exercise-card-topline"><span className="exercise-card-icon" aria-hidden="true"><Dumbbell size={18} /></span>{typeof item.videoUrl === 'string' && item.videoUrl.length > 0 && <span className="exercise-video-indicator"><Video size={13} aria-hidden="true" /> {t('Video available')}</span>}</span>
              <span className="exercise-card-title">{String(item.name ?? t('Exercise'))}</span>
              <span className="exercise-card-tags"><span><small>{t('Muscle group')}</small><b>{item.muscleGroup ? categoryLabel(String(item.muscleGroup)) : t('Not specified')}</b></span><span><small>{t('Equipment')}</small><b>{item.equipment ? categoryLabel(String(item.equipment)) : t('Not specified')}</b></span></span>
              <span className="exercise-card-bottom"><span className="exercise-card-open">{selected ? t('Selected') : t('View details')}</span><ChevronLeft size={16} aria-hidden="true" /></span>
            </Button>
          })}
        </div>
      }
      {pageCount > 1 && <nav className="exercise-pagination" aria-label={t('Exercise library pages')}><Button type="button" className="secondary-button" onClick={() => setPage(current => Math.max(1, current - 1))} disabled={page <= 1}>{t('Previous')}</Button><span aria-live="polite">{t('Page')} {page} {t('of')} {pageCount}</span><Button type="button" className="secondary-button" onClick={() => setPage(current => Math.min(pageCount, current + 1))} disabled={page >= pageCount}>{t('Next')}</Button></nav>}
    </section>
    {exerciseId && <section id="exercise-details" className="panel"><div className="section-heading"><div><h2>{t('Exercise details')}</h2><p>{t('Update its information, video link, or remove it from the library.')}</p></div><Button className="secondary-button" type="button" onClick={() => setExerciseId('')}>{t('Close details')}</Button></div>{detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : <>{edit?.videoUrl && <ExerciseMedia value={detail.data} />}<form className="form-grid" onSubmit={event => void update(event)}><label>{t('Exercise name')}<Input value={editName} onChange={event => setEditName(event.target.value)} required maxLength={160} /></label><label>{t('Muscle group')}<Input value={editMuscleGroup} onChange={event => setEditMuscleGroup(event.target.value)} required maxLength={80} /></label><label>{t('Equipment')}<Input value={editEquipment} onChange={event => setEditEquipment(event.target.value)} maxLength={80} /></label><label>{t('Video link (optional)')}<Input type="url" inputMode="url" value={editVideoUrl} onChange={event => setEditVideoUrl(event.target.value)} placeholder="https://..." /></label><div className="actions"><Button type="submit" disabled={!editName.trim() || !editMuscleGroup.trim()}>{t('Save changes')}</Button><Button type="button" className="danger" onClick={() => void remove()}>{t('Delete exercise')}</Button></div></form></>}</section>}
  </Page>
}function MealPlanWorkspace() {
  const cache = useQueryClient()
  const { t } = useLanguage()
  const [searchParams] = useSearchParams()
  const query = useQuery({ queryKey: ['meal-plans'], queryFn: () => apiFetch<unknown>('/meal-plans') })
  const [title, setTitle] = useState('')
  const [planId, setPlanId] = useState(() => searchParams.get('planId') ?? '')
  const [message, setMessage] = useState('')
  const [planSearch, setPlanSearch] = useState('')
  const plans = objectItems(query.data)
  const visiblePlans = plans.filter(item => (String(item.title ?? '') + ' ' + String(item.clientName ?? '') + ' ' + String(item.status ?? '')).toLowerCase().includes(planSearch.trim().toLowerCase()))
  const create = async (event: React.FormEvent) => { event.preventDefault(); try { const result = await apiFetch<unknown>('/meal-plans', { method: 'POST', body: JSON.stringify({ title, isTemplate: false } satisfies Schema<'MealPlanCreate'>) }); setPlanId(responseId(result) ?? ''); setTitle(''); setMessage('Draft created. Add meals and nutrition details, then assign it to a client.'); await cache.invalidateQueries({ queryKey: ['meal-plans'] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create meal plan.') } }
  const removePlan = async (item: Record<string, unknown>) => {
    const id = String(item.id ?? '')
    if (!id) return
    const status = String(item.status ?? 'Draft')
    const active = status.toLowerCase() === 'active'
    const title = String(item.title ?? t('Meal plan'))
    const actionLabel = active ? t('Archive meal plan') : t('Delete meal plan')
    if (!window.confirm(`${actionLabel}: ${title}?`)) return
    try {
      if (active) await apiFetch<void>(`/meal-plans/${id}/archive`, { method: 'PUT' })
      else await apiFetch<void>(`/meal-plans/${id}`, { method: 'DELETE' })
      if (planId === id) setPlanId('')
      setMessage(active ? 'Meal plan archived.' : 'Meal plan deleted.')
      await Promise.all([cache.invalidateQueries({ queryKey: ['meal-plans'] }), cache.invalidateQueries({ queryKey: ['client-meal-plan'] })])
    } catch (error) { setMessage(error instanceof Error ? error.message : active ? 'Could not archive the meal plan.' : 'Could not delete the meal plan.') }
  }
  return <Page title={t('Meal plans')} subtitle={t('Create a meal plan, add nutrition details, and assign it to a client.')}>
    <TrainingSectionNav active="meals" />
    <section className="owner-training-intro"><div><span className="eyebrow">{t('Nutrition workspace')}</span><h2>{t('Build clear, practical plans for each client.')}</h2><p>{t('Keep meal structure, nutrition details and assignment in one place.')}</p></div><span className="owner-training-count"><strong>{plans.length}</strong><small>{t('plans')}</small></span></section>
    <details className="panel owner-create-disclosure"><summary><span><strong>{t('Create a meal plan')}</strong><small>{t('Start with a simple name. Add meals and nutrition details in the editor.')}</small></span><b>{t('New plan')} +</b></summary><form className="form-grid" onSubmit={event => void create(event)}><label>{t('Plan name')}<Input value={title} onChange={event => setTitle(event.target.value)} required maxLength={160} placeholder={t('Example: Balanced nutrition')} /></label><Button>{t('Create draft')}</Button></form></details>
    {message && <p role="status" className="form-feedback">{t(message)}</p>}
    <section className="panel owner-library-panel"><div className="owner-library-heading"><div><span className="eyebrow">{t('Your workspace')}</span><h2>{t('Meal plan library')}</h2><p>{t('Open a plan to edit its meals or assign it to a client.')}</p></div><label className="owner-library-search">{t('Search plans')}<Input value={planSearch} onChange={event => { setPlanSearch(event.target.value); setPlanId('') }} placeholder={t('Search by plan, client or status')} /></label></div>{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : visiblePlans.length===0 ? <div className="empty-state">{plans.length ? t('No meal plans match your search.') : t('No meal plans yet. Create your first draft above.')}</div> : <div className="program-card-grid">{visiblePlans.map((item,index)=>{const id=String(item.id??'');const active=String(item.status??'').toLowerCase()==='active';return <article className="program-list-card meal-plan-list-card" key={id||index}><div><span className={'subscription-status status-'+String(item.status??'draft').toLowerCase()}>{t(String(item.status??'Draft'))}</span><h3>{String(item.title??t('Meal plan'))}</h3><p>{item.clientName ? t('Client') + ': ' + String(item.clientName) : t('Not assigned')}</p></div><div className="meal-plan-list-actions"><Button type="button" onClick={()=>setPlanId(id)} disabled={!id}>{t('Open workspace')}</Button><Button type="button" className="danger" onClick={()=>void removePlan(item)} disabled={!id}>{t(active ? 'Archive meal plan' : 'Delete meal plan')}</Button></div></article>})}</div>}</section>
    {planId && <section className="panel owner-program-editor"><div className="section-heading"><div><span className="eyebrow">{t('Editing')}</span><h2>{t('Plan workspace')}</h2><p>{t('Update the plan, organize meals, then assign it to the right client.')}</p></div><Button className="secondary-button" type="button" onClick={()=>setPlanId('')}>{t('Close workspace')}</Button></div><MealPlanActions key={planId} id={planId} onPlanRemoved={() => setPlanId('')} /></section>}
  </Page>
}function MealPlanActions({ id, onPlanRemoved }: { id: string; onPlanRemoved: () => void }) {
  const cache = useQueryClient()
  const { t } = useLanguage()
  const clients = useClients()
  const detail = useQuery({ queryKey: ['meal-plan', id], queryFn: () => apiFetch<unknown>(`/meal-plans/${id}`) })
  const mealOptions = { items: nestedRecords(detail.data).filter(meal => typeof meal.name === 'string' && (typeof meal.calories === 'number' || typeof meal.id === 'string')) }
  const [title, setTitle] = useState('')
  const [rowVersion, setRowVersion] = useState('')
  const [mealId, setMealId] = useState('')
  const [clientId, setClientId] = useState('')
  const [mealName, setMealName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [newMealName, setNewMealName] = useState('')
  const [newCalories, setNewCalories] = useState('')
  const [newProtein, setNewProtein] = useState('')
  const [newCarbs, setNewCarbs] = useState('')
  const [newFat, setNewFat] = useState('')
  const [message, setMessage] = useState('')
  const selectedMeal = mealOptions.items.find(meal => String(meal.id ?? '') === mealId)
  const planRecord = detail.data && typeof detail.data === 'object' ? detail.data as Record<string, unknown> : {}
  const nutritionTotals = planRecord.totals && typeof planRecord.totals === 'object' ? planRecord.totals as Record<string, unknown> : {}
  useEffect(() => {
    if (!selectedMeal) return
    setMealName(String(selectedMeal.name ?? ''))
    setCalories(String(selectedMeal.calories ?? ''))
    setProtein(String(selectedMeal.protein ?? ''))
    setCarbs(String(selectedMeal.carbs ?? ''))
    setFat(String(selectedMeal.fat ?? ''))
  }, [mealId, detail.data])
  useEffect(() => {
    if (detail.data && typeof detail.data === 'object') {
      const value = detail.data as Record<string, unknown>
      if (typeof value.rowVersion === 'string') setRowVersion(value.rowVersion)
      if (typeof value.title === 'string') setTitle(value.title)
    }
  }, [detail.data])
  const update = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'MealPlanUpdate'> = { title, rowVersion }; try { await apiFetch<void>(`/meal-plans/${id}`, { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['meal-plan', id] }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062E\u0637\u0629.") } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062E\u0637\u0629.") } }
  const addMeal = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'MealRequest'> = { name: newMealName.trim(), calories: Number(newCalories), protein: Number(newProtein), carbs: Number(newCarbs), fat: Number(newFat) }; try { await apiFetch<unknown>(`/meal-plans/${id}/meals`, { method: 'POST', body: JSON.stringify(body) }); setNewMealName(''); setNewCalories(''); setNewProtein(''); setNewCarbs(''); setNewFat(''); await cache.invalidateQueries({ queryKey: ['meal-plan', id] }); setMessage('Meal added.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not add the meal.') } }
  const updateMeal = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'MealRequest'> = { name: mealName.trim(), calories: Number(calories), protein: Number(protein), carbs: Number(carbs), fat: Number(fat) }; try { await apiFetch<void>(`/meal-plans/${id}/meals/${mealId}`, { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['meal-plan', id] }); setMessage('Meal updated.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not update the meal.') } }
  const assign = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'MealPlanAssign'> = { clientId }; try { await apiFetch<void>(`/meal-plans/${id}/assign`, { method: 'PUT', body: JSON.stringify(body) }); setClientId(''); setMessage('Meal plan assigned.'); await Promise.all([cache.invalidateQueries({ queryKey: ['meal-plan', id] }), cache.invalidateQueries({ queryKey: ['meal-plans'] }), cache.invalidateQueries({ queryKey: ['client-meal-plan'] })]) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not assign the meal plan.') } }
  const removePlan = async () => {
    const active = String(planRecord.status ?? '').toLowerCase() === 'active'
    const action = active ? 'Archive meal plan' : 'Delete meal plan'
    if (!window.confirm(`${t(action)}: ${title || t('Meal plan')}?`)) return
    try {
      await apiFetch<void>(active ? `/meal-plans/${id}/archive` : `/meal-plans/${id}`, { method: active ? 'PUT' : 'DELETE' })
      setMessage(active ? 'Meal plan archived.' : 'Meal plan deleted.')
      await Promise.all([cache.invalidateQueries({ queryKey: ['meal-plan', id] }), cache.invalidateQueries({ queryKey: ['meal-plans'] }), cache.invalidateQueries({ queryKey: ['client-meal-plan'] })])
      onPlanRemoved()
    } catch (error) { setMessage(error instanceof Error ? error.message : active ? 'Could not archive the meal plan.' : 'Could not delete the meal plan.') }
  }
  if (detail.isLoading) return <Loading />
  if (detail.isError) return <ErrorState error={detail.error} />
  return <div className="owner-plan-editor"><details className="owner-editor-step"><summary><span><b>01</b><strong>{t('Plan basics')}</strong><small>{t('Name and current plan details')}</small></span><span aria-hidden="true">+</span></summary><div className="owner-plan-summary"><div><span>{t('Status')}</span><strong>{t(String(planRecord.status ?? 'Draft'))}</strong></div><div><span>{t('Meals')}</span><strong>{mealOptions.items.length}</strong></div><div><span>{t('Client')}</span><strong>{String(planRecord.clientName ?? t('Not assigned'))}</strong></div></div><form className="form-grid" onSubmit={event => void update(event)}><label>{t('Plan name')}<Input value={title} onChange={event => setTitle(event.target.value)} required maxLength={200} /></label><Button>{t('Save plan details')}</Button></form></details>
    <section className="owner-meal-overview"><div className="owner-meal-overview-heading"><div><span className="eyebrow">{t('Meals and nutrition')}</span><h3>{t('Plan nutrition summary')}</h3></div><span className="count-badge">{mealOptions.items.length} {t('Meals')}</span></div>{mealOptions.items.length === 0 ? <p className="empty-state">{t('No meals added yet. Add the first meal below.')}</p> : <><div className="owner-meal-total-grid">{[['Calories', 'calories', 'kcal'], ['Protein', 'protein', 'g'], ['Carbs', 'carbs', 'g'], ['Fat', 'fat', 'g']].map(([label, key, unit]) => <article key={key}><span>{t(label)}</span><strong>{String(nutritionTotals[key] ?? 0)} <small>{unit}</small></strong></article>)}</div><div className="owner-meal-list">{mealOptions.items.map((meal, index) => <article className="owner-meal-row" key={String(meal.id ?? index)}><div><strong>{String(meal.name ?? t('Meal'))}</strong>{meal.macroWarning === true && <span className="owner-meal-warning">{t('Nutrition values may need review')}</span>}</div><span>{String(meal.calories ?? 0)} {t('kcal')}</span><span>{t('Protein')} {String(meal.protein ?? 0)}g</span><span>{t('Carbs')} {String(meal.carbs ?? 0)}g</span><span>{t('Fat')} {String(meal.fat ?? 0)}g</span></article>)}</div></>}</section>
    <details className="owner-editor-step" open><summary><span><b>02</b><strong>{t('Meals and nutrition')}</strong><small>{t('Add a meal or update an existing one')}</small></span><ChevronDown size={16} aria-hidden="true" /></summary><form className="form-grid" onSubmit={event => void addMeal(event)}><h4>{t('Add a meal')}</h4><label>{t('Meal name')}<Input value={newMealName} onChange={event => setNewMealName(event.target.value)} required maxLength={200} /></label><label>{t('Calories')}<Input type="number" min="0" max="10000" value={newCalories} onChange={event => setNewCalories(event.target.value)} required /></label><details className="training-advanced-fields"><summary>{t('Optional nutrition details')}</summary><div className="training-advanced-fields-grid"><label>{t('Protein')}<Input type="number" min="0" max="1000" value={newProtein} onChange={event => setNewProtein(event.target.value)} /></label><label>{t('Carbs')}<Input type="number" min="0" max="1500" value={newCarbs} onChange={event => setNewCarbs(event.target.value)} /></label><label>{t('Fat')}<Input type="number" min="0" max="500" value={newFat} onChange={event => setNewFat(event.target.value)} /></label></div></details><Button disabled={!newMealName.trim()}>{t('Add meal')}</Button></form><details className="owner-editor-step owner-meal-edit-step"><summary><span><strong>{t('Edit or remove a meal')}</strong><small>{t('Choose an existing meal to make changes.')}</small></span><ChevronDown size={16} aria-hidden="true" /></summary><form className="form-grid" onSubmit={event => void updateMeal(event)}><EntitySelect label={t('Choose a meal')} value={mealId} onChange={value => { setMealId(value); setMessage('') }} data={mealOptions} /><label>{t('Meal name')}<Input value={mealName} onChange={event => setMealName(event.target.value)} required maxLength={200} disabled={!mealId} /></label><label>{t('Calories')}<Input type="number" min="0" max="10000" value={calories} onChange={event => setCalories(event.target.value)} required disabled={!mealId} /></label><label>{t('Protein')}<Input type="number" min="0" max="1000" value={protein} onChange={event => setProtein(event.target.value)} required disabled={!mealId} /></label><label>{t('Carbs')}<Input type="number" min="0" max="1500" value={carbs} onChange={event => setCarbs(event.target.value)} required disabled={!mealId} /></label><label>{t('Fat')}<Input type="number" min="0" max="500" value={fat} onChange={event => setFat(event.target.value)} required disabled={!mealId} /></label><Button disabled={!mealId}>{t('Save meal changes')}</Button><Button type="button" className="danger" onClick={async () => { if (!mealId || !window.confirm(t('Delete this meal?'))) return; try { await apiFetch<void>('/meal-plans/' + id + '/meals/' + mealId, { method: 'DELETE' }); await cache.invalidateQueries({ queryKey: ['meal-plan', id] }); setMealId(''); setMessage('Meal deleted.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not delete the meal.') } }} disabled={!mealId}>{t('Delete meal')}</Button></form></details></details>
    <details className="owner-editor-step"><summary><span><b>03</b><strong>{t('Assign to a client')}</strong><small>{t('Choose who this plan is for')}</small></span><ChevronDown size={16} aria-hidden="true" /></summary><form className="form-grid" onSubmit={event => void assign(event)}><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={clients.data} /><Button disabled={!clientId}>{t('Assign meal plan')}</Button></form></details>
    <section className="owner-editor-step owner-editor-danger owner-plan-remove"><div><strong>{t('Remove plan')}</strong><small>{t(String(planRecord.status ?? '').toLowerCase() === 'active' ? 'Archive this assigned plan to stop using it as the current plan.' : 'Delete this draft if it is no longer needed')}</small></div><Button type="button" className="danger" onClick={() => void removePlan()}>{t(String(planRecord.status ?? '').toLowerCase() === 'active' ? 'Archive meal plan' : 'Delete meal plan')}</Button></section>{message && <p role="status" className="inline-notice">{t(message)}</p>}</div>

}
function FinanceSectionNav({ active }: { active: 'plans' | 'subscriptions' | 'payments' }) {
  const { t } = useLanguage()
  const me = useMe()
  const sections = [
    ...(me.data?.role === 'TenantOwner' ? [{ key: 'plans' as const, to: '/app/plans', label: t('Plans'), description: t('Set the price and access period. Clients can request an active plan from their subscription page.'), icon: ClipboardList }] : []),
    { key: 'subscriptions' as const, to: '/app/subscriptions', label: t('Subscriptions'), description: t('Review status and dates. Select a subscription to manage it.'), icon: Users },
    { key: 'payments' as const, to: '/app/payments', label: t('Payments'), description: t('Review incoming transfers first. Record cash, handle refunds, and find past transactions when needed.'), icon: CreditCard },
  ]
  return <nav className="finance-section-nav" aria-label={t('Financial management')}>
    {sections.map(({ key, to, label, description, icon: Icon }) => <Link key={key} to={to} aria-current={active === key ? 'page' : undefined}>
      <span className="finance-nav-icon"><Icon size={19} aria-hidden="true" /></span><span className="finance-nav-copy"><strong>{label}</strong><small>{description}</small></span><ChevronLeft size={16} className="finance-nav-arrow" aria-hidden="true" />
    </Link>)}
  </nav>
}
function financeErrorMessage(error: unknown, t: (text: string) => string, fallback: string) {
  if (error instanceof ApiError) {
    if (/paymob is disabled for this tenant/i.test(error.message)) return t('Online payments are not enabled by this club. Choose another available method or contact the club owner.')
    if (error.status === 409) return t('This financial record has changed or is no longer available. Refresh the page and try again.')
    if (error.status === 422) return t('Check the amount and required details, then try again.')
    if (error.status && error.status >= 500) return t('A temporary server issue occurred. Your information is safe; try again shortly.')
  }
  if (error instanceof Error && /unexpected error occurred/i.test(error.message)) return t('A temporary server issue occurred. Your information is safe; try again shortly.')
  return error instanceof Error ? t(error.message) : t(fallback)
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
  const [planSearch, setPlanSearch] = useState('')
  const selectedPlan = useQuery({ queryKey: ['tenant', 'plan', selectedPlanId], queryFn: () => apiFetch<unknown>(`/plans/${selectedPlanId}`), enabled: Boolean(selectedPlanId) })
  const create = async (event: React.FormEvent) => { event.preventDefault(); const body: Schema<'CreatePlanRequest'> = { name, price: Number(price), durationDays: Number(durationDays) }; try { await apiFetch<unknown>('/tenant/plans', { method: 'POST', body: JSON.stringify(body) }); setName(''); setPrice(''); setDurationDays('30'); setMessage(t('Plan created. Clients can now request it.')); await cache.invalidateQueries({ queryKey: ['tenant', 'plans'] }); await cache.invalidateQueries({ queryKey: ['public', 'plans'] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not create the plan.')) } }
  const update = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); const body: Schema<'PlanUpdate'> = { name: String(form.get('name') ?? ''), price: Number(form.get('price')), durationDays: Number(form.get('durationDays')) }; try { await apiFetch<void>(`/tenant/plans/${selectedPlanId}`, { method: 'PUT', body: JSON.stringify(body) }); setMessage(t('Plan updated. Existing subscriptions keep their original price and duration.')); await cache.invalidateQueries({ queryKey: ['tenant', 'plans'] }); await cache.invalidateQueries({ queryKey: ['tenant', 'plan', selectedPlanId] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not update the plan.')) } }
  const archive = async () => { if (!selectedPlanId || !window.confirm(t('Archive this plan? Clients can no longer request it.'))) return; try { await apiFetch<void>(`/tenant/plans/${selectedPlanId}/archive`, { method: 'PUT' }); setMessage(t('Plan archived. Existing subscriptions are unchanged.')); await cache.invalidateQueries({ queryKey: ['tenant', 'plans'] }); await cache.invalidateQueries({ queryKey: ['tenant', 'plan', selectedPlanId] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not archive the plan.')) } }
  const removePlan = async (planId: string, planName: string) => { if (!planId || !window.confirm(`${t('Delete this plan permanently?')}\n${planName}`)) return; try { await apiFetch<void>(`/tenant/plans/${planId}`, { method: 'DELETE' }); if (selectedPlanId === planId) setSelectedPlanId(''); setMessage(t('Plan deleted.')); await cache.invalidateQueries({ queryKey: ['tenant', 'plans'] }); await cache.invalidateQueries({ queryKey: ['public', 'plans'] }) } catch (error) { setMessage(error instanceof ApiError && error.status === 409 ? t('This plan has subscription history and cannot be deleted. Archive it to stop new requests while preserving client records.') : error instanceof Error ? error.message : t('Could not delete the plan.')) } }
  const planRows = objectItems(plans.data)
  const visiblePlans = planRows.filter(plan => (String(plan.name ?? '') + ' ' + String(plan.price ?? '') + ' ' + String(plan.durationDays ?? '')).toLowerCase().includes(planSearch.trim().toLowerCase()))
  const activePlanCount = planRows.filter(plan => plan.isActive !== false).length
  const selected = selectedPlan.data && typeof selectedPlan.data === 'object' ? selectedPlan.data as Record<string, unknown> : {}
  return <Page title={t('Plans')} subtitle={t('Create clear membership offers and manage what clients can request.')}>
    <section className="finance-overview"><div><span className="eyebrow">{t('Membership management')}</span><h2>{t('Clear plans. Predictable access. One place to manage both.')}</h2><p>{t('Set the offer once, then update or archive it without changing existing subscriptions.')}</p></div><div className="finance-overview-stats"><article><strong>{activePlanCount}</strong><span>{t('Active plans')}</span></article><article><strong>{planRows.length-activePlanCount}</strong><span>{t('Archived')}</span></article></div></section>
    <FinanceSectionNav active="plans" />
    <details className="panel finance-create-disclosure"><summary><span><strong>{t('Create a membership plan')}</strong><small>{t('Set the price and access period. Clients can request an active plan from their subscription page.')}</small></span><b>{t('Create plan')} +</b></summary><form className="form-grid plan-create-form" onSubmit={event => void create(event)}><label>{t('Plan name')}<Input value={name} onChange={event => setName(event.target.value)} placeholder={t('Example: 12-week coaching')} maxLength={120} required /></label><label>{t('Price')}<Input type="number" min="0" step="0.01" value={price} onChange={event => setPrice(event.target.value)} required /></label><label>{t('Duration in days')}<Input type="number" min="1" max="3650" value={durationDays} onChange={event => setDurationDays(event.target.value)} required /></label><Button disabled={plans.isPending}>{t('Create plan')}</Button></form></details>
    {message && <p role="status" className="form-feedback">{message}</p>}
    <section className="panel finance-library"><div className="finance-library-heading"><div><span className="eyebrow">{t('Offers')}</span><h2>{t('Your membership plans')}</h2><p>{t('Active plans appear to clients. Existing subscriptions keep their original price and duration.')}</p></div><label>{t('Search plans')}<Input value={planSearch} onChange={event => setPlanSearch(event.target.value)} placeholder={t('Search by plan name')} /></label></div>
      {plans.isLoading ? <Loading /> : plans.isError ? <ErrorState error={plans.error} /> : visiblePlans.length === 0 ? <div className="empty-state"><strong>{planRows.length ? t('No plans match your search.') : t('No plans yet')}</strong><p>{planRows.length ? '' : t('Create your first plan above. Then clients can request it and pay online, by InstaPay or through a recorded cash payment.')}</p></div> : <div className="owner-plan-grid">{visiblePlans.map((plan,index) => { const id=String(plan.id??''); const planName=String(plan.name??t('Membership plan')); const currency=/^[A-Z]{3}$/.test(String(plan.currency??''))?String(plan.currency):'EGP'; return <article className="owner-plan-card" key={id||index}><div className="owner-plan-card-heading"><span className={'status-pill '+(plan.isActive===false?'':'positive')}>{t(plan.isActive===false?'Archived':'Active')}</span><strong>{planName}</strong></div><div className="owner-plan-price">{new Intl.NumberFormat(undefined,{style:'currency',currency}).format(Number(plan.price??0))}</div><p>{String(plan.durationDays??'?')} {t('days of access')}</p><div className="owner-plan-card-actions"><Button type="button" className="secondary-button" onClick={()=>setSelectedPlanId(id)}>{t('Edit plan')}</Button><Button type="button" className="danger" onClick={()=>void removePlan(id,planName)}>{t('Delete plan')}</Button></div></article> })}</div>}
    </section>
    {selectedPlanId && <section className="panel finance-edit-panel"><div className="section-heading"><div><span className="eyebrow">{t('Selected plan')}</span><h2>{t('Edit or archive a plan')}</h2><p>{t('Archiving prevents new requests but preserves existing subscriptions.')}</p></div><Button className="secondary-button" onClick={()=>setSelectedPlanId('')}>{t('Close')}</Button></div>{selectedPlan.isLoading?<Loading/>:selectedPlan.isError?<ErrorState error={selectedPlan.error}/>:<><div className="finance-selected-summary"><strong>{String(selected.name??t('Membership plan'))}</strong><span>{String(selected.durationDays??'?')} {t('days of access')}</span><span>{String(selected.price??'?')} {String(selected.currency??'EGP')}</span><span className={'status-pill '+(selected.isActive===false?'':'positive')}>{t(selected.isActive===false?'Archived':'Active')}</span></div><form className="form-grid" key={selectedPlanId} onSubmit={event=>void update(event)}><label>{t('Plan name')}<Input name="name" defaultValue={String(selected.name??'')} required /></label><label>{t('Price')}<Input name="price" type="number" min="0" step="0.01" defaultValue={String(selected.price??'')} required /></label><label>{t('Duration in days')}<Input name="durationDays" type="number" min="1" max="3650" defaultValue={String(selected.durationDays??'')} required /></label><div className="actions"><Button>{t('Save changes')}</Button><Button type="button" className="danger" onClick={()=>void archive()}>{t('Archive plan')}</Button></div></form></>}</section>}
  </Page>
}
function Clients() {
  const { t } = useLanguage()
  const me = useMe()
  const cache = useQueryClient()
  const [searchParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(() => searchParams.get('clientId'))
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [inviteName, setInviteName] = useState('')
  const [message, setMessage] = useState('')
  const [invitationToken, setInvitationToken] = useState('')
  const [copied, setCopied] = useState(false)
  const query = useQuery({ queryKey: ['clients', 'directory', page, search, statusFilter], queryFn: () => apiFetch<Schema<'ClientListItemPagedResult'>>('/clients?page=' + page + '&pageSize=20' + (search ? '&search=' + encodeURIComponent(search) : '') + (statusFilter !== 'All' ? '&status=' + encodeURIComponent(statusFilter) : '')), placeholderData: previous => previous })
  const totalClients = useQuery({ queryKey: ['clients', 'directory-total-count'], queryFn: () => apiFetch<Schema<'ClientListItemPagedResult'>>('/clients?page=1&pageSize=1') })
  const activeClients = useQuery({ queryKey: ['clients', 'directory-active-count'], queryFn: () => apiFetch<Schema<'ClientListItemPagedResult'>>('/clients?status=Active&page=1&pageSize=1') })
  const invitations = useQuery({ queryKey: ['client-invitations'], queryFn: () => apiFetch<unknown>('/clients/invitations') })
  const coaches = useQuery({ queryKey: ['tenant', 'coaches'], queryFn: () => apiFetch<unknown>('/tenant/coaches?page=1&pageSize=100'), enabled: me.data?.role === 'TenantOwner' })
  useEffect(() => { const timeout = window.setTimeout(() => { setSearch(searchInput.trim()); setPage(1) }, 250); return () => window.clearTimeout(timeout) }, [searchInput])
  const directoryStateKey = useRef(JSON.stringify([page, search, statusFilter]))
  useEffect(() => { const key = JSON.stringify([page, search, statusFilter]); if (directoryStateKey.current !== key) setSelectedId(null); directoryStateKey.current = key }, [page, search, statusFilter])
  const rows = query.data?.items ?? []
  const clientPageCount = Math.max(1, Math.ceil((query.data?.totalCount ?? rows.length) / 20))
  const statuses = ['All', 'Active', 'Paused', 'Archived']
  const pendingInvitationCount = objectItems(invitations.data).filter(item => String(item.status ?? '').toLowerCase() === 'pending').length
  const invite = async (event: React.FormEvent) => { event.preventDefault(); setMessage(''); setInvitationToken(''); try { const body: Schema<'CreateClientInvitationRequest'> = { email: email.trim(), name: inviteName.trim() || null }; const result = await apiFetch<unknown>('/clients/invite', { method: 'POST', body: JSON.stringify(body) }); setInvitationToken(result && typeof result === 'object' && 'invitationToken' in result && typeof result.invitationToken === 'string' ? result.invitationToken : ''); setEmail(''); setInviteName(''); setMessage(t('Invitation sent.')); setCopied(false); await Promise.all([cache.invalidateQueries({ queryKey: ['clients'] }), cache.invalidateQueries({ queryKey: ['client-invitations'] })]) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not send invitation.')) } }
  const inviteUrl = invitationToken ? window.location.origin + '/register/client?token=' + encodeURIComponent(invitationToken) : ''
  const copyInviteLink = async () => { try { await navigator.clipboard.writeText(inviteUrl); setCopied(true) } catch { setMessage(t('Could not copy invitation link.')) } }
  if (query.isLoading) return <Page title={t('Clients')}><Loading /></Page>
  if (query.isError) return <Page title={t('Clients')}><ErrorState error={query.error} /></Page>
  return <Page title={t('Clients')} subtitle={t('Manage your client list, review their status, and open a profile when you need more detail.')}>
    <section className="coach-people-overview"><div className="coach-people-intro"><span className="eyebrow">{t('People and coaching')}</span><h2>{t('Every client, one clear workspace.')}</h2><p>{t('Search the roster, check who needs follow-up, or invite someone new.')}</p></div><div className="coach-people-stats"><article><strong>{totalClients.data?.totalCount ?? 0}</strong><span>{t('Clients')}</span></article><article><strong>{activeClients.data?.totalCount ?? '—'}</strong><span>{t('Active')}</span></article><article><strong>{pendingInvitationCount}</strong><span>{t('Pending invitations')}</span></article></div><Button type="button" className="coach-invite-trigger" onClick={() => { setInviteOpen(value => !value); setMessage('') }}><Users size={17} />{t(inviteOpen ? 'Close invitation form' : 'Invite a client')}</Button></section>
    {message && <p role="status" className="coach-inline-feedback">{message}</p>}
    {invitationToken && <section className="coach-invite-result"><div><strong>{t('Invitation link ready')}</strong><span>{t('Share this link with the client if they did not receive the email.')}</span></div><Button type="button" className="secondary-button" onClick={() => void copyInviteLink()}>{t(copied ? 'Link copied' : 'Copy invite link')}</Button><a href={inviteUrl}>{t('Open registration')}</a></section>}
    {inviteOpen && <section className="panel coach-invite-panel"><div className="section-heading"><div><span className="eyebrow">{t('New client')}</span><h2>{t('Send a client invitation')}</h2><p>{t('Enter their name and email. They can finish setting up their account from the invite.')}</p></div></div><form className="coach-invite-form" onSubmit={event => void invite(event)}><label>{t('Name')}<Input value={inviteName} onChange={event => setInviteName(event.target.value)} autoComplete="name" /></label><label>{t('Email address')}<Input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="email" /></label><Button type="submit" disabled={!email.trim()}>{t('Send invitation')}</Button></form></section>}
    {me.data?.role === 'TenantOwner' && <section className="coach-team-entry"><div><span className="eyebrow">{t('Team')}</span><h2>{t('Coaching team')}</h2><p>{t('Manage staff access and assign clients to their responsible coach.')}</p></div><span className="count-badge">{objectItems(coaches.data).filter(row => row.role === 'CoachStaff').length} {t('coaches')}</span><Link className="primary-button" to="/app/team">{t('Manage coaches and assignments')}</Link></section>}
    <section className="panel coach-client-directory"><header className="coach-directory-heading"><div><span className="eyebrow">{t('Client directory')}</span><h2>{t('Your clients')}</h2><p>{t('Select a client to view their plan, progress, and account details.')}</p></div><span className="count-badge">{query.data?.totalCount ?? 0} {t(search || statusFilter !== 'All' ? 'results' : 'clients')}</span></header><div className="coach-directory-tools"><label className="coach-directory-search"><Search size={17} /><Input value={searchInput} onChange={event => setSearchInput(event.target.value)} placeholder={t('Search clients by name or email')} aria-label={t('Search clients')} /></label><div className="coach-directory-filters" aria-label={t('Filter by status')}>{statuses.map(status => <Button type="button" key={status} className={statusFilter === status ? 'active' : ''} aria-pressed={statusFilter === status} onClick={() => { setPage(1); setStatusFilter(status) }}>{t(status)}</Button>)}</div></div>{rows.length === 0 ? <div className="coach-directory-empty"><span><Users size={20} /></span><strong>{(search || statusFilter !== 'All') ? t('No clients match these filters.') : t('No clients yet. Invite your first client to get started.')}</strong>{(search || statusFilter !== 'All') && <Button type="button" className="secondary-button" onClick={() => { setSearchInput(''); setSearch(''); setStatusFilter('All'); setPage(1) }}>{t('Clear filters')}</Button>}</div> : <div className="coach-client-directory-grid">{rows.map((client, index) => { const id = String(client.id ?? ''); const active = selectedId === id; return <Button type="button" key={id || index} className={'coach-client-directory-card' + (active ? ' selected' : '')} aria-pressed={active} onClick={() => setSelectedId(active ? null : id)}><span className="coach-directory-avatar">{String(client.name ?? client.email ?? 'C').trim().slice(0, 1).toUpperCase()}</span><span className="coach-directory-copy"><strong>{String(client.name ?? t('Client'))}</strong><small>{String(client.email ?? t('Email unavailable'))}</small></span><span className={'coach-client-status status-' + String(client.status ?? 'unknown').toLowerCase()}>{t(String(client.status ?? 'Unknown'))}</span><span className="coach-client-risk"><small>{t('Risk level')}</small><strong>{t(String(client.riskLevel ?? 'Not available'))}</strong></span><ChevronLeft size={16} className="coach-directory-arrow" /></Button>})}</div>}
      {clientPageCount > 1 && <nav className="coach-review-pagination" aria-label={t('Pagination')}><Button type="button" className="secondary-button" onClick={() => setPage(value => Math.max(1,value-1))} disabled={page <= 1}>{t('Previous')}</Button><span>{t('Page')} {page} <small>/</small> {clientPageCount}</span><Button type="button" className="secondary-button" onClick={() => setPage(value => Math.min(clientPageCount, value+1))} disabled={page >= clientPageCount}>{t('Next')}</Button></nav>}
    </section>
    {selectedId && <div className="coach-client-detail-stack"><ClientDetails id={selectedId} canAssignCoach={me.data?.role === 'TenantOwner'} /><ClientEditActions id={selectedId} /><ClientAdditionalReads id={selectedId} /></div>}
    <details className="panel coach-invitation-history"><summary><span><strong>{t('Invitations')}</strong><small>{t('Review pending invitations and resend or cancel them.')}</small></span><span className="count-badge">{objectItems(invitations.data).length}</span></summary>{invitations.isLoading ? <Loading /> : invitations.isError ? <ErrorState error={invitations.error} /> : objectItems(invitations.data).length === 0 ? <div className="coach-directory-empty compact"><strong>{t('No pending invitations.')}</strong></div> : <div className="coach-invitation-list">{objectItems(invitations.data).map((invitation, index) => <InvitationRow key={stringField(invitation, 'id') ?? index} invitation={invitation} />)}</div>}</details>
  </Page>
}
function InvitationRow({ invitation }: { invitation: Record<string, unknown> }) {
  const { t } = useLanguage()
  const cache = useQueryClient()
  const id = stringField(invitation, 'id')
  const [message, setMessage] = useState('')
  const update = async (action: 'resend' | 'delete') => { if (!id) return; setMessage(''); try { if (action === 'resend') await apiFetch<void>('/clients/invitations/' + id + '/resend', { method: 'POST' }); else await apiFetch<void>('/clients/invitations/' + id, { method: 'DELETE' }); await cache.invalidateQueries({ queryKey: ['client-invitations'] }); setMessage(t(action === 'resend' ? 'Invitation resent.' : 'Invitation cancelled.')) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not update invitation.')) } }
  const status = String(invitation.status ?? 'Unknown')
  return <div className="invitation-row coach-invitation-row"><span className="invitation-row-copy"><strong>{stringField(invitation, 'email') ?? t('Email unavailable')}</strong><small>{t(status)}</small></span>{status.toLowerCase() === 'pending' && <span className="invitation-row-actions"><Button type="button" className="secondary-button" onClick={() => void update('resend')}>{t('Resend invitation')}</Button><Button type="button" className="danger" onClick={() => void update('delete')}>{t('Cancel invitation')}</Button></span>}{message && <small role="status" className="invitation-row-feedback">{message}</small>}</div>
}

function CoachTeamWorkspace() {
  const me = useMe(); const cache = useQueryClient(); const { t } = useLanguage()
  const coaches = useQuery({ queryKey: ['tenant', 'coaches'], queryFn: () => apiFetch<unknown>('/tenant/coaches?page=1&pageSize=100'), enabled: me.data?.role === 'TenantOwner' })
  const clientsQuery = useClients(1, 100)
  const [coachId, setCoachId] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [displayName, setDisplayName] = useState(''); const [editEmail, setEditEmail] = useState(''); const [clientId, setClientId] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false)
  const detail = useQuery({ queryKey: ['tenant', 'coach', coachId], queryFn: () => apiFetch<unknown>(`/tenant/coaches/${coachId}`), enabled: Boolean(coachId) && me.data?.role === 'TenantOwner' })
  const assignedResponse = useQuery({ queryKey: ['tenant', 'coach', coachId, 'clients'], queryFn: () => apiFetch<unknown>(`/tenant/coaches/${coachId}/clients?page=1&pageSize=100`), enabled: Boolean(coachId) && me.data?.role === 'TenantOwner' })
  const staff = objectItems(coaches.data).filter(row => row.role === 'CoachStaff'); const allClients = objectItems(clientsQuery.data); const selected = staff.find(row => String(row.id ?? '') === coachId)
  const assigned = objectItems(assignedResponse.data); const available = allClients.filter(row => String(row.coachId ?? '') !== coachId && String(row.status ?? 'Active') !== 'Archived')
  useEffect(() => { const row = detail.data && typeof detail.data === 'object' ? detail.data as Record<string, unknown> : null; setDisplayName(String(row?.name ?? '')); setEditEmail(String(row?.email ?? '')) }, [coachId, detail.data])
  if (me.data?.role !== 'TenantOwner') return <Navigate to="/app/dashboard" replace />
  const create = async (event: React.FormEvent) => { event.preventDefault(); setBusy(true); setMessage(''); try { await apiFetch<void>('/tenant/coaches', { method: 'POST', body: JSON.stringify({ email, password } satisfies Schema<'CreateCoachRequest'>) }); setEmail(''); setPassword(''); setMessage('Coach added successfully.'); await cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not add the coach.') } finally { setBusy(false) } }
  const save = async (event: React.FormEvent) => { event.preventDefault(); setBusy(true); try { await apiFetch<void>(`/tenant/coaches/${coachId}`, { method: 'PUT', body: JSON.stringify({ name: displayName || null, email: editEmail || null } satisfies Schema<'UpdateCoachRequest'>) }); setMessage('Coach details saved.'); await Promise.all([cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }), cache.invalidateQueries({ queryKey: ['tenant', 'coach', coachId] })]) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save coach details.') } finally { setBusy(false) } }
  const setAccess = async (action: 'activate' | 'deactivate') => { setBusy(true); try { await apiFetch<void>(`/tenant/coaches/${coachId}/${action}`, { method: 'PUT' }); setMessage(action === 'activate' ? 'Coach access enabled.' : 'Coach access paused.'); await Promise.all([cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }), cache.invalidateQueries({ queryKey: ['tenant', 'coach', coachId] })]) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not change coach access.') } finally { setBusy(false) } }
  const assign = async (event: React.FormEvent) => { event.preventDefault(); if (!clientId || busy) return; setBusy(true); try { await apiFetch<void>(`/clients/${clientId}/assign-coach`, { method: 'PUT', body: JSON.stringify({ coachId } satisfies Schema<'AssignCoachRequest'>) }); setMessage('Client assigned to this coach.'); setClientId(''); await Promise.all([cache.invalidateQueries({ queryKey: queryKeys.clients }), cache.invalidateQueries({ queryKey: ['tenant', 'coach', coachId, 'clients'] }), cache.invalidateQueries({ queryKey: ['tenant', 'coaches'] }), cache.invalidateQueries({ queryKey: ['client', clientId] })]) } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not assign this client.') } finally { setBusy(false) } }
  const coachRecord = detail.data && typeof detail.data === 'object' ? detail.data as Record<string, unknown> : undefined
  return <Page title={t('Coach team')} subtitle={t('Manage staff access and assign clients to their responsible coach.')}>
    <section className="panel coach-team-create"><div className="section-heading"><div><span className="eyebrow">{t('Team access')}</span><h2>{t('Add a coach')}</h2><p>{t('Create a staff account using their email and temporary password.')}</p></div></div><form className="form-grid" onSubmit={event => void create(event)}><label>{t('Email address')}<Input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="off" placeholder="coach@example.com" /></label><label>{t('Temporary password')}<Input type="password" minLength={8} value={password} onChange={event => setPassword(event.target.value)} required autoComplete="new-password" /></label><Button disabled={busy || !email.trim() || password.length < 8}>{t(busy ? 'Saving...' : 'Add coach')}</Button></form>{message && <p className="form-feedback" role="status">{t(message)}</p>}</section>
    <div className="coach-team-layout"><section className="panel coach-team-workspace"><div className="section-heading"><div><span className="eyebrow">{t('Team')}</span><h2>{t('Staff coaches')}</h2><p>{t('Select a coach to manage their account and clients.')}</p></div><span className="count-badge">{staff.length} {t('coaches')}</span></div>{coaches.isLoading ? <Loading /> : coaches.isError ? <ErrorState error={coaches.error} /> : staff.length === 0 ? <div className="empty-state">{t('No staff coaches yet. Add the first coach above.')}</div> : <div className="coach-team-grid">{staff.map((row, index) => { const id = String(row.id ?? ''); return <Button type="button" key={id || index} aria-pressed={coachId === id} className={coachId === id ? 'coach-team-card selected' : 'coach-team-card'} onClick={() => { setCoachId(id); setMessage('') }}><span className="coach-team-avatar">{String(row.name ?? row.email ?? 'C').slice(0, 1).toUpperCase()}</span><span className="coach-team-card-copy"><strong>{String(row.name ?? t('Coach'))}</strong><small>{String(row.email ?? '')}</small></span><span className={row.isActive === false ? 'status-pill' : 'status-pill positive'}>{t(row.isActive === false ? 'Inactive' : 'Active')}</span></Button> })}</div>}</section>
    {coachId && <section className="panel coach-team-detail">{detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : <><div className="section-heading"><div><span className="eyebrow">{t('Coach profile')}</span><h2>{String(coachRecord?.name ?? selected?.name ?? t('Coach'))}</h2><p>{String(coachRecord?.email ?? selected?.email ?? '')}</p></div><span className={coachRecord?.isActive === true ? 'status-pill positive' : 'status-pill'}>{t(coachRecord?.isActive === true ? 'Active' : 'Inactive')}</span></div><form className="form-grid coach-profile-form" onSubmit={event => void save(event)}><label>{t('Display name')}<Input value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={150} placeholder={t('Coach name')} /></label><label>{t('Email address')}<Input type="email" value={editEmail} onChange={event => setEditEmail(event.target.value)} maxLength={255} required /></label><Button disabled={busy}>{t(busy ? 'Saving...' : 'Save changes')}</Button></form><div className="actions coach-access-actions"><Button type="button" disabled={busy || coachRecord?.isActive === true} onClick={() => void setAccess('activate')}>{t('Enable access')}</Button><Button type="button" className="secondary-button" disabled={busy || coachRecord?.isActive !== true} onClick={() => void setAccess('deactivate')}>{t('Pause access')}</Button></div></>}
      <section className="coach-assignment-panel"><div className="section-heading"><div><h3>{t('Clients assigned to this coach')}</h3><p>{t('Assign an unassigned client or move one from another coach.')}</p></div><span className="count-badge">{assigned.length} {t('clients')}</span></div>{clientsQuery.isLoading || assignedResponse.isLoading ? <Loading /> : clientsQuery.isError ? <ErrorState error={clientsQuery.error} /> : assignedResponse.isError ? <ErrorState error={assignedResponse.error} /> : <><form className="form-grid coach-assign-form" onSubmit={event => void assign(event)}><label>{t('Client to assign')}<Select value={clientId} onChange={event => setClientId(event.target.value)} required disabled={!available.length}><option value="">{available.length ? t('Choose a client') : t('All clients are already assigned to this coach')}</option>{available.map((client, index) => <option key={String(client.id ?? index)} value={String(client.id ?? '')}>{String(client.name ?? t('Client'))} {'\u00B7'} {String(client.email ?? '')}{client.coachId ? '  -  ' + t('Currently assigned') : '  -  ' + t('Unassigned')}</option>)}</Select></label><Button disabled={!clientId || busy}>{t(busy ? 'Assigning...' : 'Assign client')}</Button></form>{!assigned.length ? <div className="empty-state">{t('No clients assigned yet. Choose a client above to assign one.')}</div> : <div className="coach-client-grid">{assigned.map((client, index) => { const id = String(client.id ?? ''); const name = String(client.name ?? '').trim() || String(client.email ?? '').trim() || t('Client'); const status = String(client.status ?? 'Active'); return <Link className="coach-client-card" key={id || index} to={`/app/clients?clientId=${encodeURIComponent(id)}`} aria-label={`${t('View profile for')} ${name}`}><span className="coach-team-avatar small">{name.slice(0, 1).toLocaleUpperCase()}</span><span className="coach-client-card-identity"><strong>{name}</strong><small>{String(client.email ?? t('Email unavailable'))}</small></span><span className="coach-client-card-state"><small>{t('Client status')}</small><b className={'subscription-status status-' + status.toLowerCase()}>{t(status)}</b></span><ChevronLeft className="coach-client-card-arrow" size={16} aria-hidden="true" /></Link>})}</div>}</>}</section>{message && <p className="form-feedback" role="status">{t(message)}</p>}</section>}{!coachId && <section className="panel coach-team-prompt"><span className="coach-team-prompt-icon"><Users size={22} /></span><h2>{t('Choose a coach')}</h2><p>{t('Select a coach to see their account details and client assignments.')}</p></section>}</div>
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
        {exerciseRows.length === 0 ? <div className="admin-data-empty"><Dumbbell size={23} /><strong>{t('No public exercises yet')}</strong><span>{t('Create the first exercise or import your catalog.')}</span></div> : filteredExercises.length === 0 ? <div className="admin-exercise-no-results">{t('No exercises match this search.')}</div> : <div className="admin-exercise-list">{filteredExercises.map((row, index) => { const rowId = String(row.id ?? row.Id ?? index); const active = id === rowId; return <button type="button" key={rowId} className={`admin-exercise-row${active ? ' active' : ''}`} onClick={() => { setId(rowId); setMessage('') }}><span className="admin-exercise-row-icon"><Dumbbell size={17} /></span><span className="admin-exercise-row-copy"><strong>{String(row.name ?? row.Name ?? t('Unnamed exercise'))}</strong><small>{String(row.muscleGroup ?? row.MuscleGroup ?? t('Uncategorized'))}{(row.equipment ?? row.Equipment) ? `  -  ${String(row.equipment ?? row.Equipment)}` : ''}</small></span>{Boolean(row.videoUrl ?? row.VideoUrl) && <Video size={15} className="admin-exercise-video-mark" />}</button>})}</div>}
      </aside>
      <section className="admin-exercise-editor"><header><div><span className="admin-section-kicker">{id ? t('EDIT MOVEMENT') : t('NEW MOVEMENT')}</span><h3>{id ? String(selectedExercise?.name ?? t('Edit exercise')) : t('Create a shared exercise')}</h3><p>{id ? t('Changes are available to every club using the shared catalog.') : t('Add a movement to the platform library.')}</p></div>{id && <span className="admin-exercise-id">{t('Shared')}</span>}</header><form onSubmit={event => { event.preventDefault(); void save(id ? 'PUT' : 'POST') }}><label>{t('Exercise name')}<Input value={name} onChange={event => setName(event.target.value)} maxLength={120} required placeholder={t('Example: Dumbbell Romanian deadlift')} /></label><div className="admin-exercise-form-row"><label>{t('Muscle group')}<Input value={muscleGroup} onChange={event => setMuscleGroup(event.target.value)} maxLength={80} required placeholder={t('Example: Hamstrings')} /></label><label>{t('Equipment')}<Input value={equipment} onChange={event => setEquipment(event.target.value)} maxLength={100} placeholder={t('Example: Dumbbells')} /></label></div><label>{t('Demonstration video URL')}<Input type="url" value={videoUrl} onChange={event => setVideoUrl(event.target.value)} placeholder="https://" /></label><p className="admin-exercise-help">{t('Use a public HTTPS video link so coaches can preview the movement.')}</p><div className="admin-exercise-editor-actions"><Button type="submit" className="admin-exercise-save">{id ? t('Save exercise') : t('Add to library')}</Button>{id && <Button type="button" className="admin-exercise-delete" onClick={() => void remove()}>{t('Delete')}</Button>}</div></form>{message && <p className="admin-action-feedback" role="status">{message}</p>}</section>
    </div>}
  </section>
}

function ClientDetails({ id, canAssignCoach }: { id: string; canAssignCoach: boolean }) {
  const { t } = useLanguage()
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
  const overviewRecord = overview.data && typeof overview.data === 'object' ? overview.data as Record<string, unknown> : {}
  const programRecord = overviewRecord.currentProgram && typeof overviewRecord.currentProgram === 'object' ? overviewRecord.currentProgram as Record<string, unknown> : {}
  const subscriptionRecord = overviewRecord.subscription && typeof overviewRecord.subscription === 'object' ? overviewRecord.subscription as Record<string, unknown> : {}
  const latestCheckIn = overviewRecord.latestCheckIn && typeof overviewRecord.latestCheckIn === 'object' ? overviewRecord.latestCheckIn as Record<string, unknown> : {}
  const churnRecord = overviewRecord.churnRisk && typeof overviewRecord.churnRisk === 'object' ? overviewRecord.churnRisk as Record<string, unknown> : {}
  const dateLabel = (value: unknown) => { if (!value) return '?'; const parsed = new Date(String(value)); return Number.isNaN(parsed.valueOf()) ? String(value) : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(parsed) }
  const checkInRows = objectItems(checkIns.data)
  const currentStatus = stringField(client.data, 'status') ?? 'Active'
  return <section className="panel coach-client-profile">
    <header className="coach-client-profile-header"><span className="coach-directory-avatar"><UserRound size={21} /></span><div><span className="eyebrow">{t('Client profile')}</span><h2>{stringField(client.data, 'name') ?? t('Client')}</h2><p>{stringField(client.data, 'email') ?? t('Email unavailable')}</p></div><span className={'coach-client-status status-' + currentStatus.toLowerCase()}>{t(currentStatus)}</span></header>
    {message && <p className="coach-inline-feedback" role="status">{t(message)}</p>}
    <div className="coach-client-overview-grid">
      <article><span>{t('Current program')}</span><strong>{String(programRecord.title ?? t('No active program'))}</strong><small>{programRecord.createdAt ? dateLabel(programRecord.createdAt) : t('Not assigned')}</small></article>
      <article><span>{t('Subscription')}</span><strong>{String(subscriptionRecord.planName ?? t('No subscription'))}</strong><small>{subscriptionRecord.status ? t(String(subscriptionRecord.status)) : t('No active subscription')}</small></article>
      <article><span>{t('Latest check-in')}</span><strong>{latestCheckIn.weight == null ? '?' : String(latestCheckIn.weight) + ' ' + t('kg')}</strong><small>{dateLabel(latestCheckIn.date)}</small></article>
      <article><span>{t('Risk level')}</span><strong>{churnRecord.riskLevel ? t(String(churnRecord.riskLevel)) : t('Not available')}</strong><small>{churnRecord.riskScore == null ? '' : t('Risk score') + ': ' + String(churnRecord.riskScore)}</small></article>
    </div>
    <section className="coach-client-status-actions"><div><strong>{t('Account status')}</strong><small>{t('Change client access status.')}</small></div><div><Button type="button" className={currentStatus === 'Active' ? 'active' : 'secondary-button'} onClick={() => void setStatus('Active')} disabled={currentStatus === 'Active'}>{t('Set active')}</Button><Button type="button" className={currentStatus === 'Paused' ? 'active' : 'secondary-button'} onClick={() => void setStatus('Paused')} disabled={currentStatus === 'Paused'}>{t('Pause')}</Button><Button type="button" className={currentStatus === 'Archived' ? 'active' : 'secondary-button'} onClick={() => void setStatus('Archived')} disabled={currentStatus === 'Archived'}>{t('Archive')}</Button></div></section>
    {canAssignCoach && <details className="coach-client-section"><summary><span><strong>{t('Assign this client to a coach')}</strong><small>{t('Only active staff coaches in this club are listed.')}</small></span><ChevronDown size={17} /></summary>{coaches.isLoading ? <Loading /> : coaches.isError ? <ErrorState error={coaches.error} /> : coachRows.length === 0 ? <div className="empty-state">{t('No active staff coaches are available. Add or activate a coach first.')}</div> : <form className="form-grid" onSubmit={event => void assignCoach(event)}><label>{t('Staff coach')}<Select value={coachId || assignedCoachId} onChange={event => setCoachId(event.target.value)} required><option value="">{t('Choose a staff coach')}</option>{coachRows.map(coach => <option key={String(coach.id)} value={String(coach.id)}>{String(coach.name ?? coach.email ?? t('Staff coach'))}</option>)}</Select></label><Button disabled={!(coachId || assignedCoachId)}>{t('Assign coach')}</Button></form>}</details>}
    <details className="coach-client-section"><summary><span><strong>{t('Check-in schedule')}</strong><small>{t('Choose how often this client should send progress updates.')}</small></span><ChevronDown size={17} /></summary><form className="form-grid" onSubmit={event => void saveSchedule(event)}><label>{t('Check-in frequency')}<Select value={frequency} onChange={event => setFrequency(event.target.value)}><option value="Weekly">{t('Weekly')}</option><option value="BiWeekly">{t('Every two weeks')}</option><option value="Monthly">{t('Monthly')}</option></Select></label><label>{t('Day of week')}<Select value={dayOfWeek} onChange={event => setDayOfWeek(event.target.value as Schema<'DayOfWeek'>)}>{['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map(day => <option key={day} value={day}>{t(day)}</option>)}</Select></label><Button>{t('Save check-in schedule')}</Button></form></details>
    <details className="coach-client-section"><summary><span><strong>{t('Check-ins and feedback')}</strong><small>{t('Review recent progress and leave a note for the client.')}</small></span><span className="count-badge">{checkInRows.length}</span></summary>{checkIns.isLoading ? <Loading /> : checkIns.isError ? <ErrorState error={checkIns.error} /> : checkInRows.length === 0 ? <div className="coach-directory-empty compact"><strong>{t('No check-ins yet.')}</strong></div> : <div className="coach-client-checkins">{checkInRows.map((item,index) => { const itemId = String(item.id ?? ''); const selected = checkInId === itemId; return <Button type="button" key={itemId || index} className={'coach-client-checkin' + (selected ? ' selected' : '')} onClick={() => setCheckInId(itemId)}><span><strong>{dateLabel(item.date)}</strong><small>{t('Weight')}</small></span><b>{item.weight == null ? '?' : String(item.weight) + ' ' + t('kg')}</b></Button> })}</div>}{checkInId && <div className="coach-client-checkin-detail">{selectedCheckIn.isLoading ? <Loading /> : selectedCheckIn.isError ? <ErrorState error={selectedCheckIn.error} /> : <JsonPanel value={selectedCheckIn.data} />}<form onSubmit={event => void sendFeedback(event)}><label>{t('Your feedback')}<Textarea value={feedback} onChange={event => setFeedback(event.target.value)} maxLength={2000} required placeholder={t('Write a helpful response for this client...')} /></label><Button disabled={!feedback.trim()}>{t('Save feedback')}</Button></form></div>}</details>
    <details className="coach-client-section"><summary><span><strong>{t('Progress and adherence')}</strong><small>{t('See recent training activity and weekly consistency.')}</small></span><ChevronDown size={17} /></summary><div className="coach-client-data-columns"><div><h3>{t('Weekly adherence')}</h3>{adherence.isLoading ? <Loading /> : adherence.isError ? <ErrorState error={adherence.error} /> : <JsonPanel value={adherence.data} />}</div><div><h3>{t('Workout history')}</h3>{workouts.isLoading ? <Loading /> : workouts.isError ? <ErrorState error={workouts.error} /> : <JsonPanel value={workouts.data} />}</div></div></details>
    <details className="coach-client-section"><summary><span><strong>{t('Private health information')}</strong><small>{t('Only open this when health context is relevant to coaching.')}</small></span><ChevronDown size={17} /></summary><Button type="button" className="secondary-button" onClick={() => void loadHealth()}>{t('Load health information')}</Button>{health !== undefined && <JsonPanel value={health} />}</details>
    <details className="coach-client-section"><summary><span><strong>{t('Coach notes')}</strong><small>{t('Private notes for the coaching team.')}</small></span><ChevronDown size={17} /></summary><Button type="button" className="secondary-button" onClick={() => void loadNotes()}>{t('Load notes')}</Button>{notes !== undefined && <JsonPanel value={notes} />}<form className="coach-client-note-form" onSubmit={event => void addNote(event)}><label>{t('New note')}<Textarea value={note} onChange={event => setNote(event.target.value)} maxLength={4000} required /></label><Button disabled={!note.trim()}>{t('Add note')}</Button></form></details>
  </section>
}
function Conversations() {
  const { t, language } = useLanguage()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [selectedClient, setSelectedClient] = useState<string | null>(null)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [mobileChatOpen, setMobileChatOpen] = useState(false)
  const query = useConversations(page, 20, search, unreadOnly)
  useEffect(() => { const timeout = window.setTimeout(() => { setSearch(searchInput.trim()); setPage(1) }, 250); return () => window.clearTimeout(timeout) }, [searchInput])
  useEffect(() => { setSelectedClient(null); setMobileChatOpen(false) }, [page, search, unreadOnly])
  if (query.isLoading) return <Page title={t('Messages')}><Loading /></Page>
  if (query.isError) return <Page title={t('Messages')}><ErrorState error={query.error} /></Page>
  const conversations = query.data?.items ?? []
  const visible = conversations
  const active = visible.find(item => item.clientId === selectedClient) ?? visible[0]
  const pageCount = Math.max(1, Math.ceil((query.data?.totalCount ?? 0) / 20))
  const unreadTotal = conversations.reduce((sum, item) => sum + (item.unreadCount ?? 0), 0)
  return <Page title={t('Messages')} subtitle={t('Follow your client conversations and reply from one place.')}>
    <section dir={language === 'ar' ? 'rtl' : 'ltr'} className={'conversation-workspace' + (mobileChatOpen ? ' mobile-chat-open' : '')}>
      <aside className={'conversation-sidebar' + (mobileChatOpen ? ' mobile-hidden' : '')}>
        <header className="conversation-sidebar-header"><div><strong>{t('Inbox')}</strong><small>{query.data?.totalCount ?? 0} {t('conversations')}</small></div><span className="conversation-total-unread" title={t('Unread messages in this page')}><b>{unreadTotal}</b><small>{t('Unread')}</small></span></header>
        <label className="conversation-search"><span>{t('Search clients')}</span><Input value={searchInput} onChange={event => setSearchInput(event.target.value)} placeholder={t('Type a client name')} /></label>
        <div className="conversation-filter-row"><span>{t('Your conversations')}</span><Button type="button" className={'conversation-filter ' + (unreadOnly ? 'active' : '')} onClick={() => setUnreadOnly(value => !value)} aria-pressed={unreadOnly}>{unreadOnly ? t('Show all conversations') : t('Unread only')}</Button></div>
        <div className="conversation-list" role="list" aria-label={t('Your conversations')}>
          {visible.map(item => <div key={item.clientId} role="listitem"><Button className={'conversation-list-item ' + (active?.clientId === item.clientId ? 'active' : '')} onClick={() => { setSelectedClient(item.clientId ?? null); setMobileChatOpen(true) }} aria-current={active?.clientId === item.clientId ? 'true' : undefined}>
            <span className="conversation-avatar">{(item.name ?? '?').trim().slice(0, 1)}</span><span className="conversation-item-copy"><strong>{item.name || t('Client')}</strong><small>{item.lastMessage?.content || t('No messages yet. Start the conversation.')}</small></span>
            <span className="conversation-item-meta">{item.lastMessage?.timestamp ? new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en', { hour: '2-digit', minute: '2-digit' }).format(new Date(item.lastMessage.timestamp)) : ''}{(item.unreadCount ?? 0) > 0 && <b>{item.unreadCount}</b>}</span>
          </Button></div>)}
          {visible.length === 0 && <div className="conversation-list-empty"><strong>{conversations.length ? t('No unread conversations on this page.') : search ? t('No conversations match your search.') : t('No conversations yet. Client messages will appear here.')}</strong>{(search || unreadOnly) && <Button type="button" className="secondary-button" onClick={() => { setSearchInput(''); setSearch(''); setUnreadOnly(false); setPage(1) }}>{t('Clear filters')}</Button>}</div>}
        </div>
        <nav className="conversation-pagination" aria-label={t('Pagination')}><Button type="button" className="secondary-button" onClick={() => setPage(value => Math.max(1,value-1))} disabled={page <= 1}>{t('Previous')}</Button><span>{page} / {pageCount}</span><Button type="button" className="secondary-button" onClick={() => setPage(value => value+1)} disabled={page >= pageCount}>{t('Next')}</Button></nav>
      </aside>
      <div className={'conversation-main' + (mobileChatOpen ? ' mobile-active' : '')}>{active?.clientId ? <ChatPanel key={active.clientId} clientId={active.clientId} clientName={active.name ?? t('Client')} unreadCount={active.unreadCount ?? 0} onBack={() => setMobileChatOpen(false)} /> : <div className="conversation-welcome"><span aria-hidden="true"><MessageCircle size={24} /></span><strong>{t(search || unreadOnly ? 'No conversation selected' : 'Select a conversation')}</strong><small>{t(search || unreadOnly ? 'Choose a conversation from the filtered list.' : 'Messages and client updates will appear here.')}</small></div>}</div>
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
  const [chatNotice, setChatNotice] = useState('')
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
    } catch (error) { setChatNotice(error instanceof Error ? error.message : t('Could not update read status.')) }
  }, [cache, clientId, lastMessageId, t])
  useEffect(() => { if (typeof lastMessageId === 'string' && markedMessageRef.current !== lastMessageId) void markRead() }, [lastMessageId, markRead])
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const files = attachments
    if (!content.trim() && files.length === 0) return
    setChatNotice('')
    if (files.length > 10) { setChatNotice(t('You can attach up to 10 files per message.')); return }
    const oversized = files.find(file => file.size > (file.type.startsWith('video/') ? 100 : 10) * 1024 * 1024)
    if (oversized) { setChatNotice(t('File is too large. Videos can be up to 100 MB; other files up to 10 MB.')); return }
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
    } catch (error) { setFailedSend(true); setChatNotice(error instanceof Error ? error.message : t('Could not send the message.')) }
    finally { setUploading(false) }
  }
  const deleteMessage = async () => {
    if (!deleteMessageId || !window.confirm(t('Delete your message?'))) return
    try {
      await apiFetch<void>('/messages/' + deleteMessageId, { method: 'DELETE' })
      setDeleteMessageId('')
      await cache.invalidateQueries({ queryKey: ['messages', clientId] })
      await cache.invalidateQueries({ queryKey: queryKeys.conversations })
    } catch (error) { setChatNotice(error instanceof Error ? error.message : t('Could not delete the message.')) }
  }
  if (messages.isLoading) return <div className="conversation-inline-state"><Loading /></div>
  if (messages.isError) return <div className="conversation-inline-state"><ErrorState error={messages.error} /></div>
  return <section dir={language === 'ar' ? 'rtl' : 'ltr'} className="panel chat-panel conversation-chat">
    <header className="chat-partner">
      <Button type="button" className="conversation-back" onClick={onBack} aria-label={t('Back to conversations')}><span aria-hidden="true">&#8592;</span><span>{t('Inbox')}</span></Button>
      <div className="chat-avatar">{clientName.trim().slice(0, 1)}</div>
      <div className="conversation-contact-copy"><strong>{clientName}</strong><small>{t('Client conversation')}</small></div>
      <span className={'chat-presence ' + (messages.partnerOnline ? 'online' : '')}><i />{messages.isTyping ? t('Typing&') : messages.partnerOnline === null ? t('Presence unknown') : messages.partnerOnline ? t('Online now') : t('Offline')}</span>
      <span className={'chat-connection-state ' + messages.connectionStatus} role="status"><i />{t('Realtime connection')}: {t(messages.connectionStatus === 'connected' ? 'Connected' : messages.connectionStatus === 'reconnecting' ? 'Reconnecting' : messages.connectionStatus === 'offline' ? 'Offline' : 'Connecting&')}</span>
    </header>
    <div className="conversation-chat-toolbar"><span className="conversation-unread-label"><b>{unreadCount}</b> {t('Unread')}</span><div className="conversation-thread-actions"><Button type="button" className="chat-read-button" onClick={() => void markRead()} disabled={unreadCount <= 0 || typeof lastMessageId !== 'string'}>{t('Mark as read')}</Button><details className="conversation-message-actions"><summary>{t('Manage my messages')}</summary><div><EntitySelect label={t('Select a message to delete')} value={deleteMessageId} onChange={setDeleteMessageId} data={{ items: objectItems(messages.data).filter(item => item.senderId === me.data?.id) }} /><Button type="button" className="danger" onClick={() => void deleteMessage()} disabled={!deleteMessageId}>{t('Delete my message')}</Button></div></details></div></div>
    {chatNotice && <p className="conversation-feedback" role="alert">{chatNotice}</p>}
    <ChatTranscript value={messages.data} ownUserId={me.data?.id} />
    {(optimisticMessage !== null || failedSend) && <div className={'chat-delivery-pending' + (failedSend ? ' failed' : '')} role={failedSend ? 'alert' : 'status'}><span>{optimisticMessage}</span><small>{t(failedSend ? 'Message not sent' : 'Message sending')}</small>{failedSend && <Button type="button" onClick={() => formRef.current?.requestSubmit()}>{t('Retry send')}</Button>}</div>}
    {attachments.length > 0 && <div className="chat-selected-files" aria-live="polite">{attachments.map((file,index) => <span className="chat-selected-file" key={file.name + index}><span aria-hidden="true">{String.fromCharCode(file.type.startsWith('image/') ? 9639 : file.type.startsWith('video/') ? 9654 : 8613)}</span><span title={file.name}>{file.name}</span><Button type="button" onClick={() => setAttachments(current => current.filter((_,itemIndex) => itemIndex !== index))} aria-label={t('Remove attachment')}>&times;</Button></span>)}</div>}
    <form ref={formRef} className="chat-compose conversation-compose" onSubmit={event => void submit(event)}>
      <label>{t('Message')}<Textarea value={content} onChange={event => { setContent(event.target.value); messages.sendTyping() }} maxLength={2000} placeholder={t('Write to') + ' ' + clientName} rows={2} /></label>
      <label className="chat-file-label"><span aria-hidden="true">&#43;</span> {t('Attach photos, videos or files')}<Input name="attachments" type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,.pdf,.doc,.docx" onChange={event => setAttachments(Array.from(event.target.files ?? []).slice(0, 10))} /></label>
      <Button disabled={send.isPending || uploading || (!content.trim() && attachments.length === 0)}>{uploading ? t('Uploading files&') : send.isPending ? t('Sending...') : t('Send message')}</Button>
    </form>
    {send.isError && <ErrorState error={send.error} />}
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
  const [refundId,setRefundId]=useState(''); const [refundAmount,setRefundAmount]=useState(''); const [refundReason,setRefundReason]=useState(''); const [manualSubscription,setManualSubscription]=useState(''); const [manualAmount,setManualAmount]=useState(''); const [message,setMessage]=useState(''); const [paymentSearch,setPaymentSearch]=useState(''); const [rejectPaymentId,setRejectPaymentId]=useState(''); const [rejectReason,setRejectReason]=useState('')
  const pendingSubscriptions=objectItems(subscriptions.data).filter(row=>String(row.status??'').toLowerCase()==='pending')
  const paymentRows=query.data?.items??[]
  const visiblePayments=paymentRows.filter(payment=>{const sub=objectItems(subscriptions.data).find(row=>String(row.id??'')===String(payment.subscriptionId??''));const client=objectItems(clients.data).find(row=>String(row.id??'')===String(sub?.clientId??''));return (String(client?.name??'')+' '+String(payment.method??'')+' '+String(payment.status??'')).toLowerCase().includes(paymentSearch.trim().toLowerCase())})
  useEffect(()=>{const row=objectItems(subscriptions.data).find(item=>String(item.status??'').toLowerCase()==='pending'&&String(item.id??'')===manualSubscription);if(row)setManualAmount(String(row.price??row.snapshotPrice??''))},[manualSubscription,subscriptions.data])
  const review=async(id:string,confirm:boolean,reasonText='')=>{try{if(confirm)await apiFetch<void>(`/payments/instapay/${id}/confirm`,{method:'PUT'});else{const reason:Schema<'RejectPaymentRequest'>={reason:reasonText.trim()};if(!reason.reason)return;await apiFetch<void>(`/payments/instapay/${id}/reject`,{method:'PUT',body:JSON.stringify(reason)})}await cache.invalidateQueries({queryKey:queryKeys.payments});await cache.invalidateQueries({queryKey:['tenant','payments','pending']});await cache.invalidateQueries({queryKey:['tenant','subscriptions']});setRejectPaymentId('');setRejectReason('');setMessage(t(confirm?'Payment confirmed and subscription activated.':'Payment rejected.'))}catch(error){setMessage(financeErrorMessage(error,t,'Could not review the payment.'))}}
  const refund=async(event:React.FormEvent)=>{event.preventDefault();const body:Schema<'RefundRequest'>={amount:Number(refundAmount),reason:refundReason};try{await apiPost(`/payments/${refundId}/refund`,body,true);setRefundId('');setRefundAmount('');setRefundReason('');setMessage(t('Refund recorded.'));await cache.invalidateQueries({queryKey:queryKeys.payments})}catch(error){setMessage(financeErrorMessage(error,t,'Could not process the refund.'))}}
  const manual=async(event:React.FormEvent)=>{event.preventDefault();if(!manualSubscription)return;const body:Schema<'ManualPaymentRequest'>={subscriptionId:manualSubscription,amount:Number(manualAmount)};try{await apiPost('/tenant/payments/manual',body,true);setMessage(t('Cash payment recorded and subscription activated.'));setManualSubscription('');setManualAmount('');await cache.invalidateQueries({queryKey:queryKeys.payments});await cache.invalidateQueries({queryKey:['tenant','payments','pending']});await cache.invalidateQueries({queryKey:['tenant','subscriptions']})}catch(error){setMessage(financeErrorMessage(error,t,'Could not record the cash payment.'))}}
  const exportCsv=async()=>{try{const file=await downloadFile('/tenant/payments/export');const url=URL.createObjectURL(file.blob);const anchor=document.createElement('a');anchor.href=url;anchor.download=file.filename;anchor.click();URL.revokeObjectURL(url)}catch(error){setMessage(financeErrorMessage(error,t,'Could not download the report.'))}}
  return <Page title={t('Payments')} subtitle={t('Review client transfers, record cash collections and manage refunds.')}>
    <section className="finance-overview"><div><span className="eyebrow">{t('Payments')}</span><h2>{t('Payments, made easier to review and reconcile.')}</h2><p>{t('Review incoming transfers first. Record cash, handle refunds, and find past transactions when needed.')}</p></div><div className="finance-overview-stats"><article><strong>{pending.isLoading?'…':pending.isError?'—':pending.data?.items?.length??0}</strong><span>{t('Transfers to review')}</span></article><article><strong>{query.isLoading?'…':query.isError?'—':paymentRows.length}</strong><span>{t('Recent transactions')}</span></article></div></section>
    <FinanceSectionNav active="payments" />
    <section className="panel finance-queue"><div className="section-heading"><div><span className="eyebrow">01 / {t('Review')}</span><h2>{t('Transfers awaiting review')}</h2><p>{t('Confirm only after matching the transfer reference and receipt.')}</p></div></div>{pending.isLoading?<Loading/>:pending.isError?<ErrorState error={pending.error}/>:!pending.data?.items?.length?<div className="empty-state">{t('No transfers are waiting for review.')}</div>:<div className="table-wrap"><UiTable><TableHead><TableRow><TableHeaderCell>{t('Client')}</TableHeaderCell><TableHeaderCell>{t('Amount')}</TableHeaderCell><TableHeaderCell>{t('Method')}</TableHeaderCell><TableHeaderCell>{t('Status')}</TableHeaderCell><TableHeaderCell>{t('Receipt')}</TableHeaderCell><TableHeaderCell>{t('Review')}</TableHeaderCell></TableRow></TableHead><TableBody>{pending.data.items.map((payment,index)=><TableRow key={payment.id??index}><TableCell><div className="payment-client"><strong>{payment.clientName||t('Client')}</strong><span>{payment.clientEmail||'—'}</span></div></TableCell><TableCell>{payment.amount??0} {payment.currency??''}</TableCell><TableCell>{t(String(payment.method??''))}</TableCell><TableCell>{t(String(payment.status??''))}</TableCell><TableCell>{payment.receiptFileId?<PaymentReceiptPreview fileId={payment.receiptFileId} />:<span className="data-muted">{t('No receipt attached')}</span>}</TableCell><TableCell>{payment.id&&(me.data?.role==='TenantOwner'?<><Button onClick={()=>void review(payment.id!,true)}>{t('Confirm and activate')}</Button>{rejectPaymentId===payment.id?<div className="payment-rejection-form"><label>{t('Rejection reason')}<Input autoFocus value={rejectReason} onChange={event=>setRejectReason(event.target.value)} maxLength={500} required/></label><Button type="button" className="danger" disabled={!rejectReason.trim()} onClick={()=>void review(payment.id!,false,rejectReason)}>{t('Confirm rejection')}</Button><Button type="button" className="secondary-button" onClick={()=>{setRejectPaymentId('');setRejectReason('')}}>{t('Cancel')}</Button></div>:<Button type="button" className="danger" onClick={()=>{setRejectPaymentId(payment.id!);setRejectReason('')}}>{t('Reject')}</Button>}</>:<span className="data-muted">{t('Awaiting owner review')}</span>)}</TableCell></TableRow>)}</TableBody></UiTable></div>}</section>
    {me.data?.role==='TenantOwner'&&<details className="panel finance-action-disclosure"><summary><span><strong>{t('Record a cash payment')}</strong><small>{t('Only a pending client request can be recorded. The exact plan price is filled in automatically.')}</small></span><b>+</b></summary><div className="finance-action-content">{subscriptions.isLoading?<Loading/>:subscriptions.isError?<ErrorState error={subscriptions.error}/>:pendingSubscriptions.length===0?<div className="empty-state">{t('No pending requests. Ask the client to choose a plan and submit a subscription request first.')}</div>:<form onSubmit={event=>void manual(event)}><EntitySelect label={t('Pending client request')} value={manualSubscription} onChange={setManualSubscription} data={{items:pendingSubscriptions.map(row=>({...row,id:row.id,name:`${String(objectItems(clients.data).find(client=>String(client.id??'')===String(row.clientId??''))?.name??t('Client'))} - ${String(row.planName??'Plan')} - ${String(row.price??row.snapshotPrice??'')} ${String(row.currency??'EGP')}`}))}}/><label>{t('Amount')}<Input type="number" step="0.01" min="0.01" value={manualAmount} readOnly required/></label><Button disabled={!manualSubscription}>{t('Record cash and activate')}</Button></form>}</div></details>}
    {me.data?.role==='TenantOwner'&&<details className="panel finance-action-disclosure"><summary><span><strong>{t('Refund a payment')}</strong><small>{t('Record a refund against a completed payment.')}</small></span><b>+</b></summary><div className="finance-action-content"><form onSubmit={event=>void refund(event)}><EntitySelect label={t('Choose a payment')} value={refundId} onChange={setRefundId} data={query.data}/><label>{t('Amount')}<Input type="number" step="0.01" min="0.01" value={refundAmount} onChange={event=>setRefundAmount(event.target.value)} required/></label><label>{t('Reason')}<Input value={refundReason} onChange={event=>setRefundReason(event.target.value)} required/></label><Button disabled={!refundId}>{t('Process refund')}</Button></form><Button className="secondary-button" onClick={()=>void exportCsv()}>{t('Export CSV')}</Button></div></details>}
    <section className="panel finance-history">
      <div className="finance-library-heading">
        <div><span className="eyebrow">02 / {t('History')}</span><h2>{t('Recent payments')}</h2><p>{t('Search the latest payment records by client, method, or status.')}</p></div>
        <label>{t('Search payments')}<Input value={paymentSearch} onChange={event => setPaymentSearch(event.target.value)} placeholder={t('Search by client or payment status')} /></label>
      </div>
      {query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : <Table
        headers={[t('Client'), t('Amount'), t('Method'), t('Status')]}
        rows={visiblePayments.map(payment => {
          const subscription = objectItems(subscriptions.data).find(row => String(row.id ?? '') === String(payment.subscriptionId ?? ''))
          const client = objectItems(clients.data).find(row => String(row.id ?? '') === String(subscription?.clientId ?? ''))
          return [String(client?.name ?? t('Client')), `${payment.amount ?? 0} ${payment.currency ?? ''}`, t(String(payment.method ?? '')), t(String(payment.status ?? ''))]
        })}
      />}
    </section>
    {message && <p role="status" className="form-feedback">{message}</p>}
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
function ClientCommunicationNav() {
  const { t } = useLanguage()
  return <nav className="client-communication-nav" aria-label={t('Communication')}><strong><MessageCircle size={17}/>{t('Communication')}</strong><div><NavLink to="/my/messages"><MessageCircle size={16}/>{t('Messages')}</NavLink><NavLink to="/my/notifications"><Bell size={16}/>{t('Notifications')}</NavLink></div></nav>
}
function NotificationCenter() {
  const { t, language } = useLanguage()
  const clientQuery = useMe()
  const isClient = clientQuery.data?.role === 'Client'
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
  return <Page title={t('Notifications')} subtitle={t(isClient?'Your training, coach, and account updates.':'Your updates, reminders and account activity.')}>
    {isClient&&<ClientCommunicationNav/>}
    <div className={'notification-workspace'+(isClient?' client-notification-workspace':'')}>
    <section className="notification-summary"><div><span className="notification-kicker">{t('INBOX')}</span><h2>{t('Your notifications')}</h2><p>{t(isClient?'Updates from your coach, training, and account.':'Important updates from your coaching workspace.')}</p></div><div className="notification-summary-count"><strong>{Number.isFinite(unreadCount)?unreadCount:0}</strong><span>{t('unread')}</span></div><Button className="notification-read-all" onClick={()=>void readAll()} disabled={unreadCount===0}><Check size={16}/>{t('Mark all as read')}</Button></section>
    <div className="notification-inbox-layout">
      <div className="notification-inbox-toolbar" role="group" aria-label={t('Your inbox')}>
        <Button type="button" className={!unreadOnly?'notification-filter-link active':''} aria-pressed={!unreadOnly} onClick={()=>{setPage(1);setUnreadOnly(false)}}><Bell size={17}/><span>{t('All notifications')}</span>{!unreadOnly&&<strong>{total}</strong>}</Button>
        <Button type="button" className={unreadOnly?'notification-filter-link active':''} aria-pressed={unreadOnly} onClick={()=>{setPage(1);setUnreadOnly(true)}}><Activity size={17}/><span>{t('Unread')}</span><strong>{Number.isFinite(unreadCount)?unreadCount:0}</strong></Button>
        <span className="notification-toolbar-note"><ShieldCheck size={16}/>{t('Security and payment critical alerts are always enabled.')}</span>
      </div>
      <section className="panel notification-panel">
        <header className="notification-list-heading"><div><span className="eyebrow">{t(unreadOnly?'Unread':'All notifications')}</span><h2>{t(unreadOnly?'Unread updates':'Recent updates')}</h2><p>{t(isClient?'Your latest training, coach, and account updates.':'Your latest account, client, and workspace activity.')}</p></div><span className="count-badge">{total} {t('items')}</span></header>
        {message&&<p className="notification-feedback" role="status">{t(message)}</p>}
        {items.length===0?<div className="notification-empty"><span aria-hidden="true"><Bell size={22}/></span><h3>{unreadOnly?t('You are all caught up'):t('No notifications yet')}</h3><p>{unreadOnly?t('There are no unread updates.'):t('Updates and reminders will appear here when they arrive.')}</p></div>:<div className="notification-list">{items.map((item,index)=>{const id=typeof item.id==='string'?item.id:'';const isRead=item.isRead===true;const type=String(item.type??'');const Icon=type.toLowerCase().includes('payment')?CreditCard:type.toLowerCase().includes('message')?MessageCircle:type.toLowerCase().includes('security')?ShieldCheck:Activity;const date=typeof item.createdAt==='string'?new Date(item.createdAt):null;return <article className={`notification-card${isRead?' is-read':''}`} key={id||index}><span className="notification-card-icon"><Icon size={18}/></span><div className="notification-card-content"><div className="notification-card-heading"><h3>{notificationText(item,'title',t)}</h3><span className={isRead?'notification-state':'notification-state unread'}>{t(isRead?'Read':'New')}</span></div><p>{notificationText(item,'body',t)}</p><small>{date&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium',timeStyle:'short'}).format(date):''}</small></div><div className="notification-card-actions">{id&&!isRead&&<Button className="notification-icon-button" aria-label={t('Mark as read')} title={t('Mark as read')} onClick={()=>void changeNotification(id,'read')}><Check size={17}/></Button>}{id&&<Button className="notification-icon-button danger" aria-label={t('Delete notification')} title={t('Delete notification')} onClick={()=>void changeNotification(id,'delete')}><X size={17}/></Button>}</div></article>})}</div>}
        <div className="notification-pagination"><Button className="secondary-button" onClick={()=>setPage(value=>Math.max(1,value-1))} disabled={page<=1}>{t('Previous')}</Button><span>{t('Page')} {page} {t('of')} {Math.max(1,Math.ceil(total/20))}</span><Button className="secondary-button" onClick={()=>setPage(value=>value+1)} disabled={page*20>=total}>{t('Next')}</Button></div>
      </section>
    </div>
    <details className="panel notification-preferences"><summary><span><strong>{t('Notification preferences')}</strong><small>{t('Choose where each type of update is delivered.')}</small></span><span className="count-badge">{preferences.length} {t('types')}</span></summary>{preferenceQuery.isLoading?<Loading/>:preferenceQuery.isError?<ErrorState error={preferenceQuery.error}/>:<><div className="notification-preference-grid">{preferences.map((pref,index)=><article className="notification-preference-card" key={pref.type}><div><strong>{displayLabel(pref.type,language)}</strong>{criticalTypes.has(pref.type)&&<small>{t('Always enabled for account safety.')}</small>}</div><label><Input aria-label={pref.type+' in app'} type="checkbox" checked={criticalTypes.has(pref.type)||pref.inAppEnabled} disabled={criticalTypes.has(pref.type)} onChange={event=>setPreferences(rows=>rows.map((row,i)=>i===index?{...row,inAppEnabled:event.target.checked}:row))}/><span>{t('In app')}</span></label><label><Input aria-label={pref.type+' email'} type="checkbox" checked={criticalTypes.has(pref.type)||pref.emailEnabled} disabled={criticalTypes.has(pref.type)} onChange={event=>setPreferences(rows=>rows.map((row,i)=>i===index?{...row,emailEnabled:event.target.checked}:row))}/><span>{t('Email')}</span></label></article>)}</div><div className="notification-preference-footer"><p>{t('Security and payment critical alerts are always enabled.')}</p><Button onClick={()=>void savePreferences()}>{t('Save preferences')}</Button></div></>}</details>
    </div>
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

function MealLogAction() {
  const { t, language } = useLanguage()
  const cache = useQueryClient()
  const plan = useMyMealPlan()
  const meals = { items: nestedRecords(plan.data).filter(item => typeof item.mealId === 'string' || typeof item.mealName === 'string' || typeof item.calories === 'number') }
  const [mealId, setMealId] = useState('')
  const [loggedOn, setLoggedOn] = useState(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10))
  const [message, setMessage] = useState('')
  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    try {
      await apiPost('/my/meal-logs', { mealId, loggedOn } satisfies Schema<'MyMealLogRequest'>)
      setMessage(t('Meal logged successfully.')); setMealId('')
      await cache.invalidateQueries({ queryKey: ['my', 'meal-plan'] }); await cache.invalidateQueries({ queryKey: ['my', 'meal-logs'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not log this meal.')) }
  }
  return <section className="client-meal-log-card"><div className="client-meal-log-heading"><span className="client-meal-log-icon"><Utensils size={19}/></span><div><span className="eyebrow">{t('Daily nutrition')}</span><h2>{t('Log a meal from my plan')}</h2><p>{t('Record a planned meal to keep your coach up to date with your routine.')}</p></div></div>{meals.items.length ? <form className="client-meal-log-form" onSubmit={event => void submit(event)}><EntitySelect label={t('Choose a meal')} value={mealId} onChange={setMealId} data={meals} /><label>{t('Date')}<Input type="date" value={loggedOn} onChange={event => setLoggedOn(event.target.value)} required /></label><Button disabled={!mealId || plan.isLoading}>{t('Log meal adherence')}<ChevronLeft size={16}/></Button></form> : <div className="client-meal-log-empty"><Salad size={19}/><span><strong>{t('No meals in your plan yet')}</strong><small>{t('Your coach can add meals to your plan before you log them.')}</small></span><Link to="/my/messages">{t('Message your coach')}</Link></div>}{message && <p role="status" className="form-feedback">{message}</p>}<small className="client-meal-log-locale">{t('Selected date')}: {new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US',{dateStyle:'medium'}).format(new Date(loggedOn+'T12:00:00'))}</small></section>
}
function ClientSubscriptionLifecycle() {
  const {t,language}=useLanguage();const cache=useQueryClient()
  const history=useQuery({queryKey:['my','subscriptions'],queryFn:()=>apiFetch<unknown>('/my/subscriptions')})
  const plans=useQuery({queryKey:['public','plans'],queryFn:()=>apiFetch<unknown>('/plans')})
  const [planId,setPlanId]=useState('');const [cancelId,setCancelId]=useState('');const [reason,setReason]=useState('');const [message,setMessage]=useState('')
  const rows=objectItems(history.data);const planRows=objectItems(plans.data);const active=rows.filter(row=>String(row.status??'').toLowerCase()==='active')
  const renew=async(event:React.FormEvent)=>{event.preventDefault();try{await apiPost('/my/subscription/renew',{planId} satisfies Schema<'RenewSubscriptionRequest'>,true);setMessage(t('Renewal request created. Complete payment to extend your access.'));await cache.invalidateQueries({queryKey:['my','subscriptions']})}catch(error){setMessage(error instanceof Error?error.message:t('Could not request renewal.'))}}
  const cancel=async()=>{if(!cancelId||!reason.trim())return;try{await apiFetch<void>('/my/subscription/cancel',{method:'PUT',body:JSON.stringify({subscriptionId:cancelId,reason:reason.trim()})});setMessage(t('Subscription cancelled.'));setCancelId('');setReason('');await cache.invalidateQueries({queryKey:['my','subscriptions']});await cache.invalidateQueries({queryKey:['my','subscription']})}catch(error){setMessage(error instanceof Error?error.message:t('Could not cancel subscription.'))}}
  return <section id="billing-subscriptions" className="panel subscription-flow-panel client-billing-record-card"><div className="subscription-step-heading"><span><ScrollText size={17}/></span><div><h2>{t('Subscription history & changes')}</h2><p>{t('Review past requests, request a renewal, or cancel an active subscription.')}</p></div></div>
    {history.isLoading?<Loading/>:history.isError?<ErrorState error={history.error}/>:rows.length===0?<div className="empty-state subscription-empty">{t('No subscription requests yet. Choose a plan above to begin.')}</div>:<div className="subscription-history-list">{rows.map((row,index)=>{const id=String(row.id??'');const status=String(row.status??'Pending');return <article className="subscription-history-item" key={id||index}><div><strong>{String(row.planName??t('Training plan'))}</strong><small>{row.startDate?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium'}).format(new Date(String(row.startDate))):t('Request submitted')}</small></div><strong>{new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US',{style:'currency',currency:/^[A-Z]{3}$/.test(String(row.currency??''))?String(row.currency):'EGP'}).format(Number(row.price??row.snapshotPrice??0))}</strong><span className={'subscription-status status-'+status.toLowerCase()}>{t(status)}</span>{status.toLowerCase()==='active'&&<Button type="button" className="secondary-button" onClick={()=>{setCancelId(id);setReason('')}}>{t('Cancel')}</Button>}</article>})}</div>}
    {planRows.length>0&&<form className="subscription-renew-form" onSubmit={event=>void renew(event)}><EntitySelect label={t('Choose a plan to renew or change your subscription')} value={planId} onChange={setPlanId} data={{items:planRows.map(plan=>({...plan,name:`${String(plan.name??t('Training plan'))} - ${String(plan.durationDays??'-')} ${t('days')} - ${String(plan.price??'')} ${String(plan.currency??'EGP')}`}))}}/><Button disabled={!planId||plans.isLoading}>{t('Request renewal')}</Button></form>}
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
  const paymentRecord = payment.data && typeof payment.data === 'object' ? payment.data as Record<string,unknown> : {}
  const statusValue = stringField(status.data,'status') ?? stringField(payment.data,'status') ?? 'Pending'
  const paymentDate = paymentRecord.createdAt ?? paymentRecord.createdAtUtc
  return <section id="billing-payments" className="panel subscription-flow-panel client-payment-details client-billing-record-card"><header className="client-payment-history-heading"><div><span className="eyebrow">{t('Account')}</span><h2>{t('Payment history')}</h2><p>{t('Review payment status and open an invoice after it is confirmed.')}</p></div><span className="count-badge">{rows.length} {t('Records')}</span></header>
    {payments.isLoading?<Loading/>:payments.isError?<ErrorState error={payments.error}/>:rows.length===0?<div className="empty-state subscription-empty">{t('There are no payments to review yet.')}</div>:<div className="payment-history-list">{rows.map((row,index)=>{const paymentId=String(row.id??'');const date=row.createdAt??row.createdAtUtc;return <Button type="button" className={'payment-history-item selectable'+(id===paymentId?' selected':'')} key={paymentId||index} onClick={()=>{setId(paymentId);setMessage('')}}><div><strong>{money(row)}</strong><small>{String(row.method??t('Payment'))}{date?'  -  '+new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium',timeStyle:'short'}).format(new Date(String(date))):'  -  '+t('Date unavailable')}</small></div><span className={'subscription-status status-'+String(row.status??'pending').toLowerCase()}>{t(String(row.status??'Pending'))}</span><ChevronLeft size={15}/></Button>})}</div>}
    {id&&(payment.isLoading||status.isLoading)?<Loading/>:id&&(payment.isError||status.isError)?<ErrorState error={payment.error??status.error}/>:id&&<div className="payment-detail-card"><div className="section-heading"><div><span className="eyebrow">{t('Server verified')}</span><h3>{t('Payment details')}</h3><p>{t('The status shown here is confirmed directly with the payment service.')}</p></div><Button type="button" className="secondary-button" onClick={()=>setRefresh(value=>value+1)}><RefreshCw size={15}/>{t('Refresh status')}</Button></div><div className="client-payment-summary"><div><small>{t('Amount')}</small><strong>{money(paymentRecord)}</strong></div><div><small>{t('Payment method')}</small><strong>{t(String(paymentRecord.method??t('Payment')))}</strong></div><div><small>{t('Date')}</small><strong>{paymentDate?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium',timeStyle:'short'}).format(new Date(String(paymentDate))):t('Date unavailable')}</strong></div><div><small>{t('Status')}</small><strong><span className={'subscription-status status-'+String(statusValue).toLowerCase()}>{t(statusValue)}</span></strong></div></div><Button type="button" disabled={statusValue!=='Confirmed'} onClick={()=>void invoice()}><CreditCard size={15}/>{t('Download invoice (PDF)')}</Button></div>}
    {message&&<p role="status" className="form-feedback">{message}</p>}
  </section>
}
function PaymobCheckoutAction({planId,disabled=false}:{planId:string;disabled?:boolean}) {
  const {t}=useLanguage(); const [error,setError]=useState(''); const [busy,setBusy]=useState(false)
  const start=async()=>{if(!planId||disabled)return;setBusy(true);setError('');try{const request:Schema<'CreatePaymentRequest'>={planId};const intention=await apiPost<{paymentId:string;checkoutUrl:string}>('/payments/paymob/create-intention',request,true);const checkout=new URL(intention.checkoutUrl);if(checkout.protocol!=='https:'||!checkout.pathname.endsWith('/unifiedcheckout/'))throw new Error(t('The payment provider returned an invalid checkout link.'));sessionStorage.setItem('coachpulse.paymob.paymentId',intention.paymentId);sessionStorage.setItem('coachpulse.paymob.startedAt',String(Date.now()));window.location.assign(checkout.href)}catch(cause){setError(financeErrorMessage(cause,t,'Could not start Paymob checkout.'));setBusy(false)}}
  return <div className="paymob-action">{error?<div className="payment-method-unavailable" role="status"><strong>{t('Online payment is unavailable')}</strong><span>{error}</span><small>{t('You can use another enabled payment method below, or ask the club owner to enable online payments.')}</small></div>:<Button type="button" disabled={busy||disabled||!planId} onClick={()=>void start()}>{busy?t('Opening secure checkout...'):t('Continue to Paymob')}</Button>}</div>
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

function ReadablePlanValue({ value }: { value: unknown }): React.ReactNode {
  const { t, language } = useLanguage()
  const parsed = (() => {
    if (typeof value !== 'string') return value
    const text = value.trim()
    if (text.startsWith('{') || text.startsWith('[')) { try { return JSON.parse(text) as unknown } catch { return value } }
    return value
  })()
  if (parsed == null || parsed === '') return <p className="ai-plan-empty">{t('No plan details available.')}</p>
  if (Array.isArray(parsed)) return parsed.length ? <div className="ai-plan-list">{parsed.map((item, index) => <article className="ai-plan-item" key={stringField(item, 'id') ?? index}><span className="ai-plan-index">{String(index + 1).padStart(2, '0')}</span><ReadablePlanValue value={item} /></article>)}</div> : <p className="ai-plan-empty">{t('No items')}</p>
  if (typeof parsed === 'object') {
    const fields = Object.entries(parsed as Record<string, unknown>).filter(([key, item]) => item != null && !/^(id|.*Id|rowVersion|createdAt|updatedAt)$/i.test(key))
    if (!fields.length) return <p className="ai-plan-empty">{t('No plan details available.')}</p>
    return <dl className="ai-plan-fields">{fields.map(([key, item]) => <div className="ai-plan-field" key={key}><dt>{t(displayLabel(key, language))}</dt><dd><ReadablePlanValue value={item} /></dd></div>)}</dl>
  }
  if (typeof parsed === 'boolean' || typeof parsed === 'number') return <span className="ai-plan-value"><DataValue value={parsed} /></span>
  return <span className="ai-plan-value">{t(String(parsed))}</span>
}

function parsePlanValue(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const text = value.trim()
  if (!text.startsWith('{') && !text.startsWith('[')) return value
  try { return JSON.parse(text) as unknown } catch { return value }
}

function planRecord(value: unknown): Record<string, unknown> {
  const parsed = parsePlanValue(value)
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {}
}

function planText(value: unknown, fallback: string): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : fallback
}

function TrainingPlanPreview({ value }: { value: unknown }) {
  const { t } = useLanguage()
  const plan = planRecord(value)
  const rawWeeks = objectItems(plan.weeks)
  const weeks = rawWeeks.length ? rawWeeks : objectItems(plan.days).length ? [{ week: 1, days: plan.days }] : []
  if (!weeks.length) return <ReadablePlanValue value={value} />
  return <div className="ai-workout-weeks">{weeks.map((rawWeek, weekIndex) => {
    const week = planRecord(rawWeek)
    const days = objectItems(week.days)
    const weekLabel = planText(week.week ?? week.weekNumber, String(weekIndex + 1))
    return <section className="ai-workout-week" key={String(week.week ?? weekIndex)}><header><span className="ai-plan-index">{String(weekLabel).padStart(2, '0')}</span><div><small>{t('Training week')}</small><h4>{t('Week')} {weekLabel}</h4></div><span className="ai-plan-count">{days.length} {t('sessions')}</span></header>{days.length ? <div className="ai-workout-days">{days.map((rawDay, dayIndex) => {
      const day = planRecord(rawDay)
      const exercises = objectItems(day.exercises)
      const dayName = planText(day.day ?? day.name, `${t('Day')} ${dayIndex + 1}`)
      return <article className="ai-workout-day" key={String(day.id ?? dayIndex)}><div className="ai-workout-day-heading"><span className="ai-workout-day-number">{String(dayIndex + 1).padStart(2, '0')}</span><div><h5>{t(dayName)}</h5>{day.focus != null && <span>{t(String(day.focus))}</span>}</div><small>{exercises.length} {t('exercises')}</small></div>{exercises.length ? <ul>{exercises.map((rawExercise, exerciseIndex) => {
        const exercise = planRecord(rawExercise)
        const name = planText(exercise.name ?? exercise.exerciseName ?? exercise.title, `${t('Exercise')} ${exerciseIndex + 1}`)
        const stats = [exercise.sets != null && `${exercise.sets} ${t('sets')}`, exercise.reps != null && `${exercise.reps} ${t('reps')}`, exercise.restSeconds != null && `${exercise.restSeconds} ${t('seconds rest')}`].filter(Boolean)
        return <li key={String(exercise.exerciseId ?? exercise.id ?? exerciseIndex)}><span>{t(name)}</span>{stats.length > 0 && <small>{stats.join(' · ')}</small>}</li>
      })}</ul> : <p className="ai-plan-empty">{t('No exercises')}</p>}</article>
    })}</div> : <p className="ai-plan-empty">{t('No sessions')}</p>}</section>
  })}</div>
}

function MealPlanPreview({ value }: { value: unknown }) {
  const { t } = useLanguage()
  const plan = planRecord(value)
  const macros = planRecord(plan.macros ?? plan.targets)
  const days = objectItems(plan.days)
  const metrics: Array<[string, unknown, string]> = [
    [t('Daily calories'), plan.dailyCalories ?? plan.calories, t('kcal')],
    [t('Protein'), macros.proteinG ?? macros.protein, t('g')],
    [t('Carbohydrates'), macros.carbsG ?? macros.carbs, t('g')],
    [t('Fat'), macros.fatG ?? macros.fat, t('g')]
  ].filter((item) => item[1] != null) as Array<[string, unknown, string]>
  if (!metrics.length && !days.length) return <ReadablePlanValue value={value} />
  return <div className="ai-meal-plan-view">{metrics.length > 0 && <div className="ai-meal-targets" aria-label={t('Nutrition targets')}>{metrics.map(([label, amount, unit]) => <article key={label}><small>{label}</small><strong>{String(amount)} <span>{unit}</span></strong></article>)}</div>}{days.length > 0 ? <div className="ai-meal-days">{days.map((rawDay, dayIndex) => {
    const day = planRecord(rawDay)
    const meals = objectItems(day.meals)
    const dayName = planText(day.day ?? day.name, `${t('Day')} ${dayIndex + 1}`)
    return <section className="ai-meal-day" key={String(day.id ?? dayIndex)}><header><span className="ai-plan-index">{String(dayIndex + 1).padStart(2, '0')}</span><h4>{t(dayName)}</h4><small>{meals.length} {t('meals')}</small></header>{meals.length ? <ul>{meals.map((rawMeal, mealIndex) => {
      const meal = planRecord(rawMeal)
      const name = planText(meal.name ?? meal.title, `${t('Meal')} ${mealIndex + 1}`)
      const macrosText = [[meal.calories, t('kcal')], [meal.proteinG ?? meal.protein, t('g')], [meal.carbsG ?? meal.carbs, t('g')], [meal.fatG ?? meal.fat, t('g')]].filter(([amount]) => amount != null).map(([amount, unit]) => `${String(amount)} ${String(unit)}`)
      return <li key={String(meal.id ?? mealIndex)}><span className="ai-meal-name"><strong>{t(name)}</strong>{meal.time != null && <small>{t(String(meal.time))}</small>}</span>{meal.description != null && <p>{String(meal.description)}</p>}{macrosText.length > 0 && <small className="ai-meal-macros">{macrosText.join(' · ')}</small>}</li>
    })}</ul> : <p className="ai-plan-empty">{t('No meals have been added to this day.')}</p>}</section>
  })}</div> : <p className="ai-plan-empty">{t('No daily meal details')}</p>}</div>
}

function AiAdvancedWorkspace() {
  const cache = useQueryClient()
  const [searchParams] = useSearchParams()
  const { language, t } = useLanguage()
  const clients = useClients(1, 100)
  const drafts = useQuery({ queryKey: ['ai', 'generated-programs'], queryFn: () => apiFetch<unknown>('/ai/generated-programs?page=1&pageSize=100') })
  const [programId, setProgramId] = useState(() => searchParams.get('draft') ?? '')
  const [clientId, setClientId] = useState('')
  const [revisionNotes, setRevisionNotes] = useState('')
  const [summaryNotes, setSummaryNotes] = useState('')
  const [workoutPlan, setWorkoutPlan] = useState('')
  const [mealPlan, setMealPlan] = useState('')
  const [unmatched, setUnmatched] = useState('')
  const [approvalResult, setApprovalResult] = useState<Record<string, unknown> | null>(null)
  const [progressResult, setProgressResult] = useState<Record<string, unknown> | null>(null)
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
      const created = await apiPost<unknown>(`/ai/generated-programs/${programId}/regenerate`, { coachNotes: revisionNotes } satisfies Schema<'AiRegenerateApiRequest'>)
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
        setApprovalResult(approved && typeof approved === 'object' ? approved as Record<string, unknown> : {})
        setMessage('Approved. A draft training program and meal plan were created. They still need to be assigned to a client.')
      } else {
        await apiFetch<void>(`/ai/generated-programs/${programId}/reject`, { method: 'PUT' })
        setApprovalResult(null)
        setMessage('Draft rejected.')
      }
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-program', programId] })
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-programs'] })
      await cache.invalidateQueries({ queryKey: ['programs'] })
      await cache.invalidateQueries({ queryKey: ['meal-plans'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : `Could not ${approve ? 'approve' : 'reject'} this draft.`) }
  }
  const progress = async () => {
    try { setProgressResult(await apiPost(`/ai/progress-summary/${clientId}`, { language, coachNotes: summaryNotes } satisfies Schema<'AiProgressSummaryRequest'>) as Record<string, unknown>); setMessage('Progress summary created.') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create the progress summary.') }
  }
  const draftRows = objectItems(drafts.data)
  const clientName = stringField(detailClient.data, 'name') ?? objectItems(clients.data).find(item => String(item.id) === detailClientId)?.name
  const clientEmail = stringField(detailClient.data, 'email')
  const draftStatus = stringField(detail.data, 'status') ?? 'Draft'
  const usesMockModel = /mock|stub|demo|placeholder/i.test(stringField(detail.data, 'modelVersion') ?? '')
  return <Page title={t('AI draft review')} subtitle={t('Review generated training and meal plans before adding them to your workspace.')}>
    <TrainingSectionNav active="ai" />
    <section className="panel ai-review-drafts">
      <div className="section-heading"><div><h2>{t('Saved AI drafts')}</h2><p>{t('Choose a draft to inspect its plan, resolve unmatched exercises, and approve it.')}</p></div><Link className="secondary-button" to="/app/ai">{t('Back to AI tools')}</Link></div>
      {drafts.isLoading ? <Loading /> : drafts.isError ? <ErrorState error={drafts.error} /> : draftRows.length === 0 ? <div className="empty-state">{t('No saved drafts yet. Generate a program first.')}</div> : <div className="ai-review-draft-grid">{draftRows.map((item, index) => { const id = String(item.id ?? ''); const client = objectItems(clients.data).find(row => String(row.id) === String(item.clientId)); const status = String(item.status ?? 'Draft'); const isSelected = programId === id; const createdAt = item.createdAt ? new Date(String(item.createdAt)) : null; const createdLabel = createdAt && !Number.isNaN(createdAt.valueOf()) ? new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US', { dateStyle: 'medium' }).format(createdAt) : ''; return <Button type="button" aria-pressed={isSelected} className={isSelected ? 'ai-review-draft-card active' : 'ai-review-draft-card'} key={id || index} onClick={() => { if (!id) return; setProgramId(id); setApprovalResult(null); setMessage('') }}><span className="ai-review-draft-card-top"><span className="ai-review-draft-status">{t(status)}</span>{createdLabel && <time>{createdLabel}</time>}</span><span className="ai-review-draft-person"><span className="ai-review-avatar" aria-hidden="true">{String(client?.name ?? t('Client')).trim().charAt(0).toUpperCase()}</span><span><strong>{String(client?.name ?? t('Client'))}</strong><small>{String(client?.email ?? t('Client details appear when selected'))}</small></span></span><span className="ai-review-draft-open">{isSelected ? t('Currently reviewing') : t(status.toLowerCase() === 'draft' ? 'Review draft' : 'View draft')}<ChevronLeft size={16} aria-hidden="true" /></span></Button> })}</div>}
    </section>
    {programId && <section className="panel ai-review-detail">
      {detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : detail.data ? <>
        <header className="ai-review-client ai-review-client-v2"><span className="ai-review-avatar" aria-hidden="true">{String(clientName ?? t('Client')).trim().charAt(0).toUpperCase()}</span><div className="ai-review-client-copy"><span className="eyebrow">{t('Client draft')}</span><h2>{String(clientName ?? t('Client'))}</h2><p>{clientEmail ?? (detailClient.isLoading ? t('Loading client details...') : t('Client email unavailable'))}</p></div><div className="ai-review-client-meta"><span className="ai-review-draft-status">{t(draftStatus)}</span><strong>{t('Coach review required')}</strong>{usesMockModel && <small>{t('Demo provider  -  draft preview')}</small>}</div></header>
        {unmatchedItems.length > 0 && <div className="form-error"><strong>{t('Exercises need attention before approval')}</strong><p>{t('Replace unmatched exercises with items from the exercise library, then save the draft.')}</p><div className="data-chips">{unmatchedItems.map((item, index) => <span className="data-chip" key={index}>{item}</span>)}</div></div>}
        <div className="ai-review-preview-grid"><section className="ai-review-preview"><div className="ai-plan-heading"><span className="ai-plan-icon"><Dumbbell size={18}/></span><div><h3>{t('Training plan preview')}</h3><p>{t('Review the weekly structure and each session.')}</p></div></div><TrainingPlanPreview value={draftContent.workoutPlan} /></section><section className="ai-review-preview"><div className="ai-plan-heading"><span className="ai-plan-icon"><Salad size={18}/></span><div><h3>{t('Meal plan preview')}</h3><p>{t('Review the nutrition targets and meal suggestions.')}</p></div></div><MealPlanPreview value={draftContent.mealPlan} /></section></div>
        {draftStatus === 'Draft' && <details className="nested-panel"><summary>{t('Advanced draft editing')}</summary><p>{t('Edit structured plan JSON only when needed. Invalid JSON will not be saved.')}</p><form onSubmit={event => void save(event)}><label>{t('Training plan JSON')}<Textarea rows={12} value={workoutPlan} onChange={event => setWorkoutPlan(event.target.value)} /></label><label>{t('Meal plan JSON')}<Textarea rows={10} value={mealPlan} onChange={event => setMealPlan(event.target.value)} /></label><label>{t('Unmatched exercise names, one per line')}<Textarea rows={3} value={unmatched} onChange={event => setUnmatched(event.target.value)} /></label><Button type="submit" disabled={detail.isFetching}>{t('Save draft changes')}</Button></form></details>}
        {draftStatus === 'Draft' && <section className="nested-panel"><h3>{t('Request a revision')}</h3><p>{t('A revised draft is created separately. This draft remains available.')}</p><label>{t('Notes for the coach assistant')}<Textarea maxLength={2000} value={revisionNotes} onChange={event => setRevisionNotes(event.target.value)} /></label><Button onClick={() => void regenerate()} disabled={!revisionNotes.trim()}>{t('Create revised draft')}</Button></section>}
        {draftStatus === 'Draft' && <div className="actions"><Button onClick={() => void review(true)} disabled={unmatchedItems.length > 0}>{t('Approve and create program')}</Button><Button className="danger" onClick={() => void review(false)}>{t('Reject draft')}</Button></div>}
        {approvalResult && <div className="owner-flow-next"><div><strong>{t('Created successfully')}</strong><p>{t('The training program and meal plan are saved as drafts. Open them to review details, add exercises if needed, and assign them to a client.')}</p></div>{typeof approvalResult.programId === 'string' && <Link className="primary-button" to={`/app/programs?programId=${encodeURIComponent(approvalResult.programId)}`}>{t('Manage training program')}</Link>}{typeof approvalResult.mealPlanId === 'string' && <Link className="secondary-button" to={`/app/meal-plans?planId=${encodeURIComponent(approvalResult.mealPlanId)}`}>{t('Manage meal plan')}</Link>}</div>}
      </> : <div className="empty-state">{t('Select a draft above.')}</div>}
    </section>}
    <details className="panel training-ai-optional"><summary><span><strong>{t('Client progress summary')}</strong><small>{t('Generate a written summary from a client progress when needed.')}</small></span><ChevronDown size={17} aria-hidden="true" /></summary><div className="training-ai-optional-content"><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={clients.data} placeholder={t('Choose a client')} /><label>{t('Coach notes')}<Textarea maxLength={2000} value={summaryNotes} onChange={event => setSummaryNotes(event.target.value)} /></label><Button onClick={() => void progress()} disabled={!clientId}>{t('Generate summary')}</Button>{progressResult && <DataValue value={progressResult} />}</div></details>
    <details className="panel training-ai-optional"><summary><span><strong>{t('Churn risk history')}</strong><small>{t('Review previous retention scores for a client.')}</small></span><ChevronDown size={17} aria-hidden="true" /></summary><div className="training-ai-optional-content"><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={clients.data} placeholder={t('Choose a client')} />{history.isLoading ? <Loading /> : history.isError ? <ErrorState error={history.error} /> : clientId ? <DataValue value={history.data} /> : <p>{t('Select a client to see historical scores.')}</p>}</div></details>
    {message && <p role="status" className="inline-notice">{t(message)}</p>}
  </Page>
}
function ClientEditActions({ id }: { id: string }) {
  const cache = useQueryClient()
  const { t } = useLanguage()
  const client = useQuery({ queryKey: ['client', id], queryFn: () => apiFetch<unknown>('/clients/' + id) })
  const notesData = useQuery({ queryKey: ['client', id, 'notes'], queryFn: () => apiFetch<unknown>('/clients/' + id + '/notes') })
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [goals, setGoals] = useState('')
  const [noteId, setNoteId] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => { if (client.data) { setName(stringField(client.data, 'name') ?? ''); setPhone(stringField(client.data, 'phone') ?? ''); setGoals(stringField(client.data, 'goals') ?? '') } }, [client.data])
  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    const body: Schema<'UpdateClientRequest'> = { name: name.trim() || null, phone: phone.trim() || null, goals: goals.trim() || null }
    try { await apiFetch<void>('/clients/' + id, { method: 'PUT', body: JSON.stringify(body) }); setMessage(t('Client details saved.')); await cache.invalidateQueries({ queryKey: ['client', id] }); await cache.invalidateQueries({ queryKey: ['clients'] }) }
    catch (error) { setMessage(error instanceof Error ? error.message : t('Could not save client details.')) }
  }
  const deleteNote = async () => {
    if (!noteId || !window.confirm(t('Delete this note?'))) return
    try { await apiFetch<void>('/clients/' + id + '/notes/' + noteId, { method: 'DELETE' }); setMessage(t('Note deleted.')); setNoteId(''); await cache.invalidateQueries({ queryKey: ['client', id, 'notes'] }) }
    catch (error) { setMessage(error instanceof Error ? error.message : t('Could not delete the note.')) }
  }
  return <details className="coach-client-section coach-client-edit"><summary><span><strong>{t('Client details and notes')}</strong><small>{t('Update profile information or remove an outdated private note.')}</small></span><ChevronDown size={17} /></summary>{client.isLoading ? <Loading /> : client.isError ? <ErrorState error={client.error} /> : <form className="coach-client-edit-form" onSubmit={event => void save(event)}><label>{t('Name')}<Input value={name} onChange={event => setName(event.target.value)} /></label><label>{t('Phone')}<Input value={phone} onChange={event => setPhone(event.target.value)} /></label><label>{t('Goals')}<Textarea value={goals} onChange={event => setGoals(event.target.value)} /></label><Button>{t('Save changes')}</Button></form>}{notesData.isLoading ? <Loading /> : notesData.isError ? <ErrorState error={notesData.error} /> : objectItems(notesData.data).length > 0 && <div className="coach-delete-note"><EntitySelect label={t('Select a note to delete')} value={noteId} onChange={setNoteId} data={notesData.data} /><Button type="button" className="danger" onClick={() => void deleteNote()} disabled={!noteId}>{t('Delete note')}</Button></div>}{message && <p role="status" className="coach-inline-feedback">{message}</p>}</details>
}
function ClientAdditionalReads({ id }: { id: string }) {
  const { t } = useLanguage()
  const mealPlan = useQuery({ queryKey: ['client', id, 'meal-plan'], queryFn: async () => (await apiFetch<unknown | null>('/clients/' + id + '/meal-plan')) ?? null })
  const programs = useQuery({ queryKey: ['client', id, 'programs'], queryFn: async () => (await apiFetch<unknown | null>('/clients/' + id + '/programs')) ?? null })
  const progress = useQuery({ queryKey: ['client', id, 'progress'], queryFn: async () => (await apiFetch<unknown | null>('/clients/' + id + '/progress')) ?? null })
  const sections = [
    { title: t('Nutrition plan'), icon: Salad, query: mealPlan, empty: mealPlan.data == null ? t('No nutrition plan assigned') : '' },
    { title: t('Training programs'), icon: Dumbbell, query: programs, empty: programs.data == null || (Array.isArray(programs.data) && programs.data.length === 0) ? t('No training programs assigned') : '' },
    { title: t('Progress history'), icon: Activity, query: progress, empty: progress.data == null || (Array.isArray(progress.data) && progress.data.length === 0) ? t('No progress updates yet') : '' },
  ]
  return <section className="coach-client-related-grid">{sections.map(({ title, icon: Icon, query, empty }) => <article className="coach-client-related" key={title}><header><span><Icon size={17} /></span><h3>{title}</h3></header>{query.isLoading ? <Loading /> : query.isError ? <ErrorState error={query.error} /> : empty ? <div className="coach-client-related-empty"><strong>{empty}</strong>{title === t('Nutrition plan') && <small>{t('Assign a meal plan to this client to show it here.')}</small>}</div> : <DataValue value={query.data} />}</article>)}</section>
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
      <details className="admin-danger-zone"><summary>{t('Danger zone')}  -  {t('Schedule club deletion')}</summary><p>{t('Deletion is delayed. Enter the club URL to confirm this request.')}</p><label>{t('Club URL')}<Input value={confirmSlug} onChange={event => setConfirmSlug(event.target.value)} placeholder={selectedSlug || 'club-url'} /></label><Button className="danger" onClick={() => void scheduleDelete()} disabled={!selectedSlug || confirmSlug.trim() !== selectedSlug}>{t('Confirm scheduled deletion')}</Button></details>{message && <p className="admin-action-feedback" role="status">{message}</p>}</div>}</div></div>
  </section>
}
function PendingCheckInReviews() {
  const { t } = useLanguage()
  const cache = useQueryClient()
  const [page, setPage] = useState(1)
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const query = useQuery({ queryKey: ['checkins', 'pending-review', page], queryFn: () => apiFetch<unknown>('/checkins/pending-review?page=' + page + '&pageSize=20') })
  const rows = objectItems(query.data)
  const send = async (clientId: string, checkInId: string) => {
    const text = feedback[checkInId]?.trim()
    if (!text) return
    try {
      await apiFetch<void>('/clients/' + clientId + '/checkins/' + checkInId + '/feedback', { method: 'POST', body: JSON.stringify({ feedback: text } satisfies Schema<'CheckInFeedbackRequest'>) })
      setMessage(t('Feedback sent.'))
      setFeedback(current => ({ ...current, [checkInId]: '' }))
      await cache.invalidateQueries({ queryKey: ['checkins', 'pending-review'] })
    } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not send feedback.')) }
  }
  const total = query.data && typeof query.data === 'object' && 'totalCount' in query.data && typeof query.data.totalCount === 'number' ? query.data.totalCount : query.data && typeof query.data === 'object' && 'total' in query.data && typeof query.data.total === 'number' ? query.data.total : rows.length
  const date = (value: unknown) => { if (!value) return t('Date unavailable'); const parsed = new Date(String(value)); return Number.isNaN(parsed.valueOf()) ? String(value) : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(parsed) }
  return <Page title={t('Check-in reviews')} subtitle={t('Review client progress and send useful feedback from one focused queue.')}>
    <section className="coach-review-overview"><div><span className="eyebrow">{t('Needs your attention')}</span><h2>{t('A clear queue for client progress.')}</h2><p>{t('Work through the oldest submissions first. Your feedback is saved to the client record.')}</p></div><div className="coach-review-count"><strong>{total}</strong><span>{t('Waiting for review')}</span></div></section>
    {message && <p className="coach-inline-feedback" role="status">{message}</p>}
    {query.isLoading ? <section className="panel"><Loading /></section> : query.isError ? <section className="panel"><ErrorState error={query.error} /></section> : rows.length === 0 ? <section className="coach-review-empty"><span aria-hidden="true"><Check size={24} /></span><h2>{t('You are all caught up.')}</h2><p>{t('New client check-ins will appear here when they are ready for review.')}</p><Link className="primary-link" to="/app/clients">{t('Open client directory')}</Link></section> : <section className="coach-review-queue" aria-label={t('Check-in reviews')}>
      {rows.map((item, index) => { const checkInId = typeof item.id === 'string' ? item.id : ''; const clientId = typeof item.clientId === 'string' ? item.clientId : ''; const name = String(item.clientName ?? t('Client')); return <article className="coach-checkin-card" key={checkInId || index}>
        <header className="coach-checkin-header"><span className="coach-directory-avatar">{name.trim().slice(0, 1).toUpperCase()}</span><div><span className="eyebrow">{t('Progress update')}</span><h2>{name}</h2></div><span className="coach-review-status">{t('Needs review')}</span></header>
        <div className="coach-checkin-measures"><div><small>{t('Submitted on')}</small><strong>{date(item.date ?? item.createdAt)}</strong></div><div><small>{t('Weight')}</small><strong>{item.weight == null || item.weight === '' ? '—' : String(item.weight) + ' ' + t('kg')}</strong></div></div>
        <form className="coach-checkin-feedback" onSubmit={event => { event.preventDefault(); void send(clientId, checkInId) }}><label>{t('Your feedback')}<Textarea maxLength={2000} value={feedback[checkInId] ?? ''} onChange={event => setFeedback(current => ({ ...current, [checkInId]: event.target.value }))} placeholder={t('Acknowledge progress and give the client one clear next step.')} required /></label><div><small>{(feedback[checkInId] ?? '').length} / 2000</small><Button type="submit" disabled={!feedback[checkInId]?.trim()}>{t('Send feedback')}</Button></div></form>
      </article>})}
      {total > 20 && <nav className="coach-review-pagination" aria-label={t('Pagination')}><Button className="secondary-button" type="button" onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page <= 1}>{t('Previous')}</Button><span>{t('Page')} {page} <small>/</small> {Math.max(1, Math.ceil(total / 20))}</span><Button className="secondary-button" type="button" onClick={() => setPage(value => value + 1)} disabled={page * 20 >= total}>{t('Next')}</Button></nav>}
    </section>}
  </Page>
}

function SubscriptionManagement() {
  const { t } = useLanguage()
  const cache = useQueryClient(); const me = useMe(); const clients = useClients(1,100)
  const plans = useQuery({ queryKey:['tenant','plans'], queryFn:()=>apiFetch<unknown>('/plans') })
  const subscriptions = useQuery({ queryKey:['tenant','subscriptions'], queryFn:()=>apiFetch<unknown>('/subscriptions') })
  const [subscriptionId,setSubscriptionId]=useState(''); const [clientId,setClientId]=useState(''); const [planId,setPlanId]=useState(''); const [actionReason,setActionReason]=useState(''); const [days,setDays]=useState('30'); const [message,setMessage]=useState(''); const [subscriptionSearch,setSubscriptionSearch]=useState('')
  const rows=objectItems(subscriptions.data); const clientRows=objectItems(clients.data); const planRows=objectItems(plans.data); const selected=rows.find(row=>String(row.id??'')===subscriptionId); const owner=me.data?.role==='TenantOwner'; const visibleRows=rows.filter(row=>{const client=clientRows.find(item=>String(item.id??'')===String(row.clientId??''));return (String(client?.name??client?.email??'')+' '+String(row.planName??'')+' '+String(row.status??'')).toLowerCase().includes(subscriptionSearch.trim().toLowerCase())}); const activeCount=rows.filter(row=>String(row.status??'').toLowerCase()==='active').length; const pendingCount=rows.filter(row=>String(row.status??'').toLowerCase()==='pending').length
  const detail=useQuery({queryKey:['tenant','subscription',subscriptionId],queryFn:()=>apiFetch<unknown>(`/subscriptions/${subscriptionId}`),enabled:Boolean(subscriptionId)})
  const create=async(event:React.FormEvent)=>{event.preventDefault();if(!clientId||!planId)return;try{await apiPost('/subscriptions',{clientId,planId,reason:null} satisfies Schema<'ManualSubscriptionRequest'>);setMessage(t('Subscription activated.'));await cache.invalidateQueries({queryKey:['tenant','subscriptions']})}catch(error){setMessage(error instanceof Error?error.message:t('Could not activate subscription.'))}}
  const act=async(action:'extend'|'pause'|'resume'|'cancel')=>{if(!subscriptionId||!actionReason.trim())return;if(action==='cancel'&&!window.confirm(t('Cancel this subscription?')))return;try{await apiFetch<void>(`/subscriptions/${subscriptionId}/${action}`,{method:'PUT',body:JSON.stringify({reason:actionReason.trim(),days:action==='extend'?Number(days):null} satisfies Schema<'SubscriptionActionRequest'>)});setMessage(t('Subscription updated.'));setActionReason('');await cache.invalidateQueries({queryKey:['tenant','subscriptions']});await cache.invalidateQueries({queryKey:['tenant','subscription',subscriptionId]})}catch(error){setMessage(error instanceof Error?error.message:t('Could not update the subscription.'))}}
  return <Page title={t('Subscriptions')} subtitle={t('A clear path from published plan to active client access.')}>
    <section className="finance-overview"><div><span className="eyebrow">{t('Membership access')}</span><h2>{t('Know who has access, what they are on, and what needs attention.')}</h2><p>{t('Find a client subscription, review its dates, and take action from the same workspace.')}</p></div><div className="finance-overview-stats"><article><strong>{activeCount}</strong><span>{t('Active')}</span></article><article><strong>{pendingCount}</strong><span>{t('Pending')}</span></article></div></section>

    <FinanceSectionNav active="subscriptions" />
    {owner&&<details className="panel finance-action-disclosure"><summary><span><strong>{t('Activate without online payment')}</strong><small>{t('Use this only when you want to grant access manually without recording a payment in the ledger.')}</small></span><b>+</b></summary><div className="finance-action-content">{clients.isError?<ErrorState error={clients.error}/>:plans.isError?<ErrorState error={plans.error}/>:<form className="form-grid" onSubmit={event=>void create(event)}><EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={{items:clientRows.map(row=>({...row,id:row.id,name:row.name??row.email??t('Client')}))}}/><EntitySelect label={t('Plan')} value={planId} onChange={setPlanId} data={{items:planRows.filter(row=>row.isActive!==false).map(row=>({...row,id:row.id,name:String(row.name??t('Plan'))+' - '+String(row.price??'')+' '+String(row.currency??'EGP')+' - '+String(row.durationDays??'')+' '+t('days')}))}}/><Button disabled={!clientId||!planId}>{t('Activate subscription')}</Button></form>}</div></details>}
    <section className="panel finance-library"><div className="finance-library-heading"><div><span className="eyebrow">{t('Client access')}</span><h2>{t('Client subscriptions')}</h2><p>{t('Review status and dates. Select a subscription to manage it.')}</p></div><label>{t('Search subscriptions')}<Input value={subscriptionSearch} onChange={event=>setSubscriptionSearch(event.target.value)} placeholder={t('Search by client, plan, or status')}/></label></div><span className="count-badge">{rows.length} {t('subscriptions')}</span>{subscriptions.isLoading?<Loading/>:subscriptions.isError?<ErrorState error={subscriptions.error}/>:visibleRows.length===0?<div className="empty-state"><strong>{rows.length?t('No subscriptions match your search.'):t('No subscriptions yet.')}</strong>{rows.length===0&&<><p>{t('Publish a plan, then invite clients to request it.')}</p><Link to="/app/plans">{t('Manage plans')} &gt;</Link></>}</div>:<div className="table-wrap"><UiTable><TableHead><TableRow><TableHeaderCell>{t('Client')}</TableHeaderCell><TableHeaderCell>{t('Plan')}</TableHeaderCell><TableHeaderCell>{t('Status')}</TableHeaderCell><TableHeaderCell>{t('Price')}</TableHeaderCell><TableHeaderCell>{t('End date')}</TableHeaderCell><TableHeaderCell/></TableRow></TableHead><TableBody>{visibleRows.map((row,index)=>{const id=String(row.id??'');const client=clientRows.find(item=>String(item.id??'')===String(row.clientId??''));return <TableRow key={id||index} className={id===subscriptionId?'selected-row':''}><TableCell>{String(client?.name??client?.email??t('Client'))}</TableCell><TableCell>{String(row.planName??t('Plan'))}</TableCell><TableCell><span className={'subscription-status status-'+String(row.status??'').toLowerCase()}>{t(String(row.status??'Unknown'))}</span></TableCell><TableCell>{String(row.price??'-')} {String(row.currency??'')}</TableCell><TableCell>{formatAdminValue(row.endDate,'endDate')}</TableCell><TableCell><Button type="button" className="table-action" onClick={()=>{setSubscriptionId(id);setActionReason('')}}>{t('Manage')}</Button></TableCell></TableRow>})}</TableBody></UiTable></div>}</section>
    {subscriptionId&&<section className="panel"><div className="section-heading"><div><h2>{t('Subscription details')}</h2><p>{selected?`${String(selected.planName??t('Plan'))} - ${t(String(selected.status??''))}`:t('Loading subscription')}</p></div><Button className="secondary-button" onClick={()=>setSubscriptionId('')}>{t('Close')}</Button></div>{detail.isLoading?<Loading/>:detail.isError?<ErrorState error={detail.error}/>:<div className="subscription-summary">{[[t('Client'),clientRows.find(item=>String(item.id??'')===String(selected?.clientId??''))?.name??'-'],[t('Plan'),selected?.planName??'-'],[t('Price'),selected?.price??'-'],[t('Start date'),formatAdminValue(selected?.startDate,'startDate')],[t('End date'),formatAdminValue(selected?.endDate,'endDate')],[t('Status'),t(String(selected?.status??''))]].map(([label,value])=><div key={String(label)}><small>{String(label)}</small><strong>{String(value)}</strong></div>)}</div>}{owner&&<div className="subscription-actions"><label>{t('Reason')}<Input value={actionReason} onChange={event=>setActionReason(event.target.value)} required placeholder={t('Reason for this change')}/></label><label>{t('Extension days')}<Input type="number" min="1" max="3650" value={days} onChange={event=>setDays(event.target.value)}/></label><div className="actions"><Button onClick={()=>void act('extend')} disabled={!actionReason.trim()}>{t('Extend')}</Button><Button onClick={()=>void act('pause')} disabled={!actionReason.trim()||String(selected?.status).toLowerCase()!=='active'}>{t('Pause')}</Button><Button onClick={()=>void act('resume')} disabled={!actionReason.trim()||String(selected?.status).toLowerCase()!=='paused'}>{t('Resume')}</Button><Button className="danger" onClick={()=>void act('cancel')} disabled={!actionReason.trim()||['cancelled','expired'].includes(String(selected?.status).toLowerCase())}>{t('Cancel')}</Button></div></div>}</section>}{message&&<p role="status" className="form-feedback">{message}</p>}</Page>
}function TenantPaymentInsights() {
  const [id, setId] = useState('')
  const payments = usePayments()
  const [from, setFrom] = useState(new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10))
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10))
  const detail = useQuery({ queryKey: ['tenant', 'payment', id], queryFn: () => apiFetch<unknown>(`/tenant/payments/${id}`), enabled: Boolean(id) })
  const summary = useQuery({ queryKey: ['tenant', 'payment-summary', from, to], queryFn: () => apiFetch<unknown>(`/tenant/payments/summary?from=${encodeURIComponent(new Date(`${from}T00:00:00Z`).toISOString())}&to=${encodeURIComponent(new Date(`${to}T23:59:59Z`).toISOString())}`) })
  return <section className="panel"><h2>ملخص المدفوعات</h2><div className="actions"><label>مي<Input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label><label>إلى<Input type="date" value={to} onChange={event => setTo(event.target.value)} /></label></div>{summary.isLoading ? <Loading /> : summary.isError ? <ErrorState error={summary.error} /> : <JsonPanel value={summary.data} />}<h3>تفاصيل دفعة</h3><EntitySelect label={'\u0627\u062E\u062A\u0631 \u062F\u0641\u0639\u0629'} value={id} onChange={setId} data={payments.data} /><>{detail.isLoading ? <Loading /> : detail.isError ? <ErrorState error={detail.error} /> : detail.data !== undefined && <DataValue value={detail.data} />}</></section>
}
function ClientAccountNav() {
  const { t } = useLanguage()
  return <nav className="client-account-nav" aria-label={t('Account')}><strong><UserRound size={17}/>{t('Account')}</strong><div><NavLink to="/my/payments"><CreditCard size={16}/>{t('Subscription & payments')}</NavLink><NavLink to="/my/onboarding"><ClipboardList size={16}/>{t('Getting started')}</NavLink><NavLink to="/my/profile"><Settings size={16}/>{t('My profile')}</NavLink></div></nav>
}
function OnboardingPage() {
  const { t } = useLanguage()
  const [goals, setGoals] = useState(''); const [healthInfo, setHealthInfo] = useState(''); const [weight, setWeight] = useState(''); const [measurements, setMeasurements] = useState(''); const [message, setMessage] = useState(''); const [saving,setSaving]=useState(false)
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setSaving(true); const body: Schema<'OnboardingRequest'> = { goals, healthInfo, weight: weight ? Number(weight) : null, measurements: measurements || null }; try { await apiFetch<unknown>('/my/onboarding', { method: 'POST', body: JSON.stringify(body) }); setMessage(t('Your starting details were sent to your coach.')); await Promise.resolve() } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not save your starting details.')) } finally { setSaving(false) } }
  return <Page title={t('Getting started')} subtitle={t('Share the basics that help your coach shape a plan around you.')}>
    <section className="client-onboarding-hero client-onboarding-hero-v2"><span className="client-onboarding-mark"><ClipboardList size={22}/></span><div><span className="eyebrow">{t('Your first step')}</span><h2>{t('Build a plan that starts with you.')}</h2><p>{t('A few details help your coach understand your goals, adapt your training, and support you safely.')}</p></div><span className="client-onboarding-progress"><strong>01</strong><small>{t('Your starting point')}</small></span></section>
    <div className="client-onboarding-layout">
      <section className="panel client-onboarding-form-panel"><div className="client-onboarding-form-heading"><div><span className="eyebrow">{t('Personal setup')}</span><h2>{t('Tell us where you want to go.')}</h2><p>{t('Complete what you can now. You can update these details later.')}</p></div><span className="client-onboarding-required">{t('Required fields marked')}</span></div>
        <form className="client-onboarding-form" onSubmit={event=>void submit(event)}>
          <section className="client-onboarding-field-group"><div className="client-onboarding-group-heading"><span>01</span><div><h3>{t('Your goal')}</h3><p>{t('What would you most like to achieve?')}</p></div></div><label>{t('Your goals')}<Textarea value={goals} onChange={event=>setGoals(event.target.value)} rows={4} required placeholder={t('What would you like to work toward?')}/></label></section>
          <section className="client-onboarding-field-group"><div className="client-onboarding-group-heading"><span>02</span><div><h3>{t('Health and comfort')}</h3><p>{t('Share context that helps your coach adapt your plan.')}</p></div></div><label>{t('Health information')}<Textarea value={healthInfo} onChange={event=>setHealthInfo(event.target.value)} rows={3} placeholder={t('Share any relevant limitations or health context')}/></label></section>
          <section className="client-onboarding-field-group"><div className="client-onboarding-group-heading"><span>03</span><div><h3>{t('Starting measurements')}</h3><p>{t('Optional details give you and your coach a useful baseline.')}</p></div></div><div className="client-onboarding-measurements"><label>{t('Starting weight (kg)')}<Input type="number" min="1" max="500" step="0.1" value={weight} onChange={event=>setWeight(event.target.value)} placeholder="—"/></label><label>{t('Measurements and notes')}<Textarea value={measurements} onChange={event=>setMeasurements(event.target.value)} rows={3} placeholder={t('Add measurements or anything else you would like to note')}/></label></div></section>
          <div className="client-onboarding-submit-row"><span><ShieldCheck size={17}/>{t('Your information is shared with your coaching team.')}</span><Button disabled={saving}>{saving?t('Saving...'):t('Send details to my coach')}<ChevronLeft size={16}/></Button></div>
        </form>{message&&<p role="status" className="form-feedback client-onboarding-feedback">{message}</p>}
      </section>
      <aside className="client-onboarding-aside"><div className="client-onboarding-aside-card"><span className="client-onboarding-aside-icon"><Sparkles size={18}/></span><h3>{t('What happens next?')}</h3><p>{t('Your coach reviews your answers and uses them to tailor your training and follow-up.')}</p><ol><li><span>1</span>{t('You share your starting point')}</li><li><span>2</span>{t('Your coach reviews your details')}</li><li><span>3</span>{t('Your plan is tailored to you')}</li></ol></div><div className="client-onboarding-private-note"><ShieldCheck size={17}/><span><strong>{t('Your privacy matters')}</strong><small>{t('Health details are only used to support your coaching.')}</small></span></div></aside>
    </div>
  </Page>
}
function ClientProfile() {
  const { t } = useLanguage()
  const profile = useQuery({ queryKey: ['my', 'profile'], queryFn: () => apiFetch<unknown>('/my/profile') })
  const health = useQuery({ queryKey: ['my', 'health-info'], queryFn: () => apiFetch<unknown>('/my/health-info') })
  const cache = useQueryClient()
  const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [language, setLanguage] = useState('ar'); const [avatarFileId, setAvatarFileId] = useState(''); const [avatarUploading, setAvatarUploading] = useState(false); const [healthInfo, setHealthInfo] = useState(''); const [message, setMessage] = useState(''); const [savingProfile, setSavingProfile] = useState(false); const [savingHealth, setSavingHealth] = useState(false)
  useEffect(() => { if (profile.data && typeof profile.data === 'object') { setName(stringField(profile.data, 'name') ?? ''); setPhone(stringField(profile.data, 'phone') ?? ''); setLanguage(stringField(profile.data, 'language') ?? 'ar'); setAvatarFileId(stringField(profile.data, 'avatarFileId') ?? '') } }, [profile.data])
  useEffect(() => { if (health.data && typeof health.data === 'object') setHealthInfo(stringField(health.data, 'healthInfo') ?? stringField(health.data, 'notes') ?? '') }, [health.data])
  const uploadClientAvatar = async (file?: File) => { if (!file) return; setMessage(''); if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setMessage(t('Choose a JPG, PNG, or WebP image.')); return } if (file.size > 5 * 1024 * 1024) { setMessage(t('Profile images must be 5 MB or smaller.')); return } setAvatarUploading(true); try { const form = new FormData(); form.append('File', file); form.append('Purpose', 'avatar'); const result = await uploadFile<unknown>('/files/upload', form); if (!result || typeof result !== 'object' || !('id' in result) || typeof result.id !== 'string') throw new Error(t('Could not read the uploaded image.')); setAvatarFileId(result.id); setMessage(t('Image uploaded. Save your profile to apply it.')) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not upload the profile image.')) } finally { setAvatarUploading(false) } }
  const saveProfile = async (event: React.FormEvent) => { event.preventDefault(); setSavingProfile(true); setMessage(''); const body: Schema<'ProfileUpdate'> = { name: name || stringField(profile.data, 'name'), phone: phone || stringField(profile.data, 'phone'), language: language || stringField(profile.data, 'language'), avatarFileId: avatarFileId || stringField(profile.data, 'avatarFileId') }; try { await apiFetch<void>('/my/profile', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['my', 'profile'] }); await cache.invalidateQueries({ queryKey: ['account', 'me'] }); setMessage(t('Profile saved.')) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not save your profile.')) } finally { setSavingProfile(false) } }
  const saveHealth = async (event: React.FormEvent) => { event.preventDefault(); setSavingHealth(true); setMessage(''); const body: Schema<'HealthInfoUpdate'> = { healthInfo }; try { await apiFetch<void>('/my/health-info', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['my', 'health-info'] }); setMessage(t('Health information saved.')) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not save health information.')) } finally { setSavingHealth(false) } }
  return <Page title={t('My profile')} subtitle={t('Manage your contact details and private health notes.')}><section className="client-profile-overview"><div className="client-profile-avatar"><AccountAvatar fileId={avatarFileId||''} name={name||stringField(profile.data,'name')||'Client'}/><label className={'client-avatar-upload'+(avatarUploading?' is-uploading':'')}>{t(avatarUploading?'Uploading...':'Change profile photo')}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={avatarUploading} onChange={event=>{void uploadClientAvatar(event.target.files?.[0]);event.currentTarget.value=''}}/></label></div><div className="client-profile-identity"><span className="eyebrow">{t('Your account')}</span><h2>{name||stringField(profile.data,'name')||t('My profile')}</h2><p>{stringField(profile.data,'email')||''}</p></div><span className="client-profile-role">{t('Client')}</span></section><div className="client-profile-layout"><div className="client-profile-forms">
    <section className="panel client-profile-panel client-profile-personal"><div className="section-heading"><span className="client-profile-step">01</span><div><span className="eyebrow">{t('Contact')}</span><h2>{t('Personal details')}</h2><p>{t('Keep your contact details up to date so your coach can reach you.')}</p></div></div>{profile.isLoading?<Loading/>:profile.isError?<ErrorState error={profile.error}/>:<form onSubmit={event=>void saveProfile(event)}><label>{t('Name')}<Input value={name} onChange={event=>setName(event.target.value)} required autoComplete="name"/></label><label>{t('Phone')}<Input value={phone} onChange={event=>setPhone(event.target.value)} autoComplete="tel"/></label><label>{t('Preferred language')}<Select value={language} onChange={event=>setLanguage(event.target.value)}><option value="ar">{t('Arabic')}</option><option value="en">{t('English')}</option></Select></label><Button disabled={savingProfile||avatarUploading}>{savingProfile?t('Saving...'):t('Save profile')}</Button></form>}{message&&<p role="status" className="form-feedback">{message}</p>}</section>
    <section className="panel client-profile-panel client-profile-health"><div className="section-heading"><span className="client-profile-step"><ShieldCheck size={16}/></span><div><span className="eyebrow">{t('Private to your coaching team')}</span><h2>{t('Health information')}</h2><p>{t('Only share details that help your coach adapt your plan safely.')}</p></div></div>{health.isLoading?<Loading/>:health.isError?<ErrorState error={health.error}/>:<form onSubmit={event=>void saveHealth(event)}><label>{t('Health notes')}<Textarea value={healthInfo} onChange={event=>setHealthInfo(event.target.value)} rows={5} placeholder={t('Share relevant health context')}/></label><div className="client-profile-health-footer"><small><ShieldCheck size={14}/>{t('Only share details that help your coach adapt your plan safely.')}</small><Button disabled={savingHealth}>{savingHealth?t('Saving...'):t('Save health information')}</Button></div></form>}</section>
    {message&&<p role="status" className="form-feedback client-profile-feedback">{message}</p>}</div><aside className="client-profile-guidance"><span><UserRound size={19}/></span><h3>{t('Your account, your details')}</h3><p>{t('Keep your contact details current so your coach can support you without interrupting your training.')}</p><div><ShieldCheck size={16}/><small>{t('Health information is shared with your coaching team to help adapt your plan.')}</small></div></aside></div></Page>
}
function CheckInsPage() {
  const cache = useQueryClient()
  const { t, language } = useLanguage()
  const query = useQuery({ queryKey: ['my', 'checkins'], queryFn: () => apiFetch<unknown>('/my/checkins') })
  const [weight, setWeight] = useState('')
  const [measurements, setMeasurements] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setMessage('')
    const formElement = event.currentTarget
    const photos = Array.from((formElement.elements.namedItem('photos') as HTMLInputElement | null)?.files ?? [])
    if (photos.length > 4) { setMessage(t('Choose up to four progress photos.')); return }
    setSending(true)
    try {
      const form = new FormData(); form.append('Weight', weight); form.append('Measurements', measurements)
      for (const photo of photos) {
        const data = new FormData(); data.append('File', photo); data.append('Purpose', 'checkin-photo')
        const uploaded = await uploadFile<unknown>('/files/upload', data); const id = responseId(uploaded)
        if (!id) throw new Error(t('The uploaded photo could not be identified.'))
        form.append('PhotoFileIds', id)
      }
      await uploadFile<unknown>('/my/checkins', form)
      formElement.reset(); setWeight(''); setMeasurements(''); setMessage(t('Check-in sent.'))
      await Promise.all([cache.invalidateQueries({ queryKey: ['my','checkins'] }), cache.invalidateQueries({ queryKey: ['my','progress'] }), cache.invalidateQueries({ queryKey: ['my','dashboard'] })])
    } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not send this check-in.')) }
    finally { setSending(false) }
  }
  return <Page title={t('Check-ins')} subtitle={t('Share a progress update with your coach.')}>
    <ClientProgressNav />
    <section className="client-checkins-hero"><div><span className="eyebrow">{t('Progress tracking')}</span><h2>{t('A little consistency makes progress visible.')}</h2><p>{t('Check in when it works for you. Your coach can use these updates to understand what is changing and guide your next step.')}</p></div><div className="client-checkins-hero-stat"><span><Activity size={19}/></span><strong>{new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US').format(objectItems(query.data).length)}</strong><small>{t('updates shared')}</small></div></section>
    <div className="client-checkins-layout"><section id="checkin-form" className="client-checkins-submit-card"><div className="client-checkins-section-heading"><span className="client-checkins-step">01</span><div><span className="eyebrow">{t('Your update')}</span><h2>{t('How are things going?')}</h2><p>{t('Only share what you are comfortable sharing with your coaching team.')}</p></div></div>
      <form className="client-checkins-form" onSubmit={event => void submit(event)}><label className="client-checkins-weight-field">{t('Current weight (kg)')}<Input type="number" min="1" max="500" step="0.1" value={weight} onChange={event => setWeight(event.target.value)} required placeholder="—"/><small>{t('A current measurement helps you track changes over time.')}</small></label><label className="client-checkins-notes-field">{t('Measurements and notes')}<Textarea value={measurements} onChange={event => setMeasurements(event.target.value)} rows={4} placeholder={t('Anything you would like your coach to know')} /><small>{t('Add measurements, energy levels, or anything you want your coach to know.')}</small></label><label className="client-checkins-photos-field">{t('Progress photos')}<Input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple/><small>{t('Optional. Choose up to four JPG, PNG, or WebP images.')}</small></label><div className="client-checkins-submit-footer"><span><ShieldCheck size={16}/>{t('Your update is only visible to your coaching team.')}</span><Button disabled={sending}>{sending?t('Sending update...'):t('Send check-in')}<ChevronLeft size={16}/></Button></div></form>{message&&<p role="status" className="form-feedback">{message}</p>}
    </section><aside className="client-checkins-side"><div className="client-checkins-coach-note"><span><Sparkles size={18}/></span><h3>{t('Your coach is here to help')}</h3><p>{t('Honest updates help your coach adjust your plan to your real life. There is no perfect check-in.')}</p><Link to="/my/messages">{t('Message your coach')}<ChevronLeft size={14}/></Link></div><div className="client-checkins-photo-note"><ShieldCheck size={17}/><span><strong>{t('Share only what feels right')}</strong><small>{t('Photos and notes are optional. You choose what to include.')}</small></span></div></aside></div>
    <section className="client-checkins-history"><div className="client-checkins-history-heading"><div><span className="eyebrow">{t('Your timeline')}</span><h2>{t('Check-in history')}</h2><p>{t('See what you have shared and when it was sent.')}</p></div><span className="client-checkins-count">{new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US').format(objectItems(query.data).length)} {t('Records')}</span></div>{query.isLoading?<Loading/>:query.isError?<ErrorState error={query.error}/>:objectItems(query.data).length?<div className="client-checkins-timeline">{objectItems(query.data).map((item,index)=>{const value=item.date??item.createdAt;const date=new Date(String(value??''));return <article key={String(item.id??index)}><span className="client-checkins-timeline-mark"><Check size={16}/></span><span className="client-checkins-timeline-copy"><strong>{value&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'long'}).format(date):t('Check-in')}</strong><small>{item.weight!=null?new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US',{maximumFractionDigits:1}).format(Number(item.weight))+' '+t('kg'):t('Progress update')}{item.status?'  -  '+t(String(item.status)):''}</small>{typeof item.measurements==='string'&&item.measurements&&<p>{item.measurements}</p>}</span><ChevronLeft size={16}/></article>})}</div>:<div className="client-checkins-empty"><span><Activity size={20}/></span><div><strong>{t('Your first check-in starts your timeline.')}</strong><p>{t('After you send an update, you will find its date and details here.')}</p></div><Link to="#checkin-form">{t('Add your first update')}</Link></div>}</section>
  </Page>
}
function ClientBillingPage() {
  const { t } = useLanguage()
  return <Page title={t('Subscriptions & payments')} subtitle={t('Manage your plan, payments, and billing history in one place.')}>
    <section className="client-billing-hero"><div className="client-billing-hero-copy"><span className="client-billing-mark"><CreditCard size={21}/></span><span className="eyebrow">{t('Account & billing')}</span><h2>{t('Your membership, clearly managed.')}</h2><p>{t('Compare plans, complete a secure payment, and track every request from one workspace.')}</p></div><div className="client-billing-flow"><span><b>01</b>{t('Choose your plan')}</span><i aria-hidden="true"/><span><b>02</b>{t('Complete payment')}</span><i aria-hidden="true"/><span><b>03</b>{t('Track confirmation')}</span></div></section>
    <ClientSubscriptionPage />
    <div className="client-billing-records"><ClientSubscriptionLifecycle /><ClientPaymentDetails /></div>
  </Page>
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
   const existingSubscription=objectItems(history.data).find(x=>String(x.planId??'')===planId&&['pending','active'].includes(String(x.status??'').toLowerCase()))
   const pendingSubscription=existingSubscription&&String(existingSubscription.status??'').toLowerCase()==='pending'?existingSubscription:undefined
   const activeSubscription=existingSubscription&&String(existingSubscription.status??'').toLowerCase()==='active'?existingSubscription:undefined
   const pending=Boolean(pendingSubscription)
  const money=(value:unknown,currency:unknown)=>{const code=typeof currency==='string'&&/^[A-Z]{3}$/.test(currency)?currency:'EGP';return new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US',{style:'currency',currency:code}).format(Number(value??0))}
  const create=async()=>{if(!planId||activeSubscription||history.isLoading||history.isError)return;setCreating(true);setMessage('');try{const result=await apiPost<unknown>('/my/subscriptions',{planId} satisfies Schema<'CreateSubscriptionRequest'>,true);setSubscriptionId(responseId(result)??'');setAmount(String(selected?.price??''));setMessage(t('Your request is ready. Choose a payment method below.'));await cache.invalidateQueries({queryKey:['my','subscriptions']})}catch(e){if(e instanceof ApiError&&e.status===409){await cache.invalidateQueries({queryKey:['my','subscriptions']});const existing=objectItems(cache.getQueryData(['my','subscriptions'])).find(row=>String(row.planId??'')===planId&&['pending','active'].includes(String(row.status??'').toLowerCase()));if(existing&&String(existing.status??'').toLowerCase()==='pending'){setSubscriptionId(String(existing.id??''));setAmount(String(existing.snapshotPrice??selected?.price??''));setMessage(t('You already have a pending request for this plan. Continue below to pay without creating another request.'))}else if(existing){setSubscriptionId('');setMessage(t('You already have an active subscription for this plan.'))}else{setSubscriptionId('');setMessage(t('A pending or active subscription for this plan already exists.'))}}else setMessage(e instanceof Error?e.message:t('Could not start the subscription.'))}finally{setCreating(false)}}
  const uploadReceipt=async(file?:File)=>{if(!file)return;const form=new FormData();form.append('File',file);form.append('Purpose','receipt');try{const result=await uploadFile<unknown>('/files/upload',form);setReceiptFileId(responseId(result)??'');setMessage(t('Receipt uploaded.'))}catch(e){setMessage(e instanceof Error?e.message:t('Could not upload the receipt.'))}}
  const submit=async(event:React.FormEvent)=>{event.preventDefault();setSubmitting(true);setMessage('');try{await apiPost('/payments/instapay/submit',{subscriptionId,receiptFileId,referenceNumber:referenceNumber.trim(),amount:Number(amount)} satisfies Schema<'InstaPaySubmitRequest'>,true);setMessage(t('Transfer submitted. The club will review it before activating your subscription.'));setSubscriptionId('');setReceiptFileId('');setReferenceNumber('');setAmount('');await cache.invalidateQueries({queryKey:['my','payments']});await cache.invalidateQueries({queryKey:['my','subscriptions']})}catch(e){setMessage(e instanceof Error?e.message:t('Could not submit the transfer.'))}finally{setSubmitting(false)}}
  const current=currentQuery.data&&typeof currentQuery.data==='object'?currentQuery.data as Record<string,unknown>:null
  return <>
    <section id="billing-plans" className="panel subscription-flow-panel"><div className="subscription-step-heading"><span>1</span><div><h2>{t('Choose a plan')}</h2><p>{t('Compare the active plans offered by your club.')}</p></div></div>
      {plans.isLoading?<Loading/>:plans.isError?<ErrorState error={plans.error}/>:rows.length===0?<div className="empty-state subscription-empty"><strong>{t('No active plans are available')}</strong><p>{t('Ask your coach or club owner to publish a plan before you request a subscription.')}</p></div>:<div className="client-plan-options">{rows.map((plan,index)=>{const id=String(plan.id??'');const features=Array.isArray(plan.features)?plan.features.filter((x):x is string=>typeof x==='string'):[];return <Button type="button" key={id||index} className={'client-plan-option'+(id===planId?' selected':'')} aria-pressed={id===planId} onClick={()=>{const existing=objectItems(history.data).find(x=>String(x.planId??'')===id&&String(x.status??'').toLowerCase()==='pending');setPlanId(id);setSubscriptionId(existing?String(existing.id??''):'');setAmount(String(existing?.snapshotPrice??plan.price??''));setMessage('')}}><span className="client-plan-radio" aria-hidden="true">{id===planId?'Selected':''}</span><strong>{String(plan.name??t('Training plan'))}</strong><span className="client-plan-price">{money(plan.price,plan.currency)}</span><small>{String(plan.durationDays??'—')} {t('days')}</small>{features.length>0&&<span className="client-plan-features">{features.slice(0,3).join(' | ')}</span>}</Button>})}</div>}
      <Button type="button" className="subscription-primary-action" disabled={!planId||creating||history.isLoading||history.isError||Boolean(subscriptionId)||Boolean(activeSubscription)} onClick={()=>void create()}>{creating?t('Creating request...'):activeSubscription?t('Already subscribed'):subscriptionId?t('Request ready'):t('Continue to payment')}</Button>{history.isError&&<p className="subscription-inline-note">{t('Refresh subscription history before starting another request.')}</p>}{pending&&<p className="subscription-inline-note">{t('You already have a pending request for this plan. Continue below to pay without creating another request.')}</p>}{activeSubscription&&<p className="subscription-inline-note">{t('You already have an active subscription for this plan.')}</p>}
    </section>
    <section id="billing-current" className="panel subscription-flow-panel"><div className="subscription-step-heading"><span>2</span><div><h2>{t('Current subscription')}</h2><p>{t('Your plan becomes active after the payment is confirmed.')}</p></div></div>{currentQuery.isLoading?<Loading/>:currentQuery.isError&&!(currentQuery.error instanceof ApiError&&currentQuery.error.status===404)?<ErrorState error={currentQuery.error}/>:current?<div className="subscription-current-card"><div><strong>{String(current.planName??t('Training plan'))}</strong><span className={'subscription-status status-'+String(current.status??'').toLowerCase()}>{t(String(current.status??'Active'))}</span></div><div className="subscription-summary"><div><small>{t('Status')}</small><strong>{t(String(current.status??'Active'))}</strong></div><div><small>{t('Started')}</small><strong><DataValue value={current.startDate}/></strong></div><div><small>{t('Renews or ends')}</small><strong><DataValue value={current.endDate}/></strong></div></div></div>:<div className="empty-state subscription-empty"><strong>{t('No active subscription')}</strong><p>{t('Choose a plan above to get started. A request remains pending until your payment is confirmed.')}</p></div>}</section>
    {subscriptionId&&selected&&<section className="panel subscription-flow-panel subscription-payment-step"><div className="subscription-step-heading"><span>3</span><div><h2>{t('Choose how to pay')}</h2><p>{String(selected.name??t('Training plan'))} - {money(amount,selected.currency)}</p></div></div>
      <div className="subscription-payment-choice"><div><strong>{t('Pay online with Paymob')}</strong><p>{t('Continue to the secure checkout. Your subscription activates after the server confirms payment.')}</p></div><PaymobCheckoutAction planId={planId} disabled={!planId}/></div>
      <div className="subscription-payment-choice"><div><strong>{t('Pay by InstaPay')}</strong><p>{t('Transfer the exact plan amount, then upload the receipt for club review.')}</p></div>{instructions.isLoading?<Loading/>:instructions.isError&&instructions.error instanceof ApiError&&instructions.error.status===409?<span className="payment-unavailable">{t('InstaPay is not enabled by this club.')}</span>:instructions.isError?<ErrorState error={instructions.error}/>:<div className="instapay-instructions"><DataValue value={instructions.data}/><form onSubmit={event=>void submit(event)} className="instapay-submit-form"><label>{t('Transfer reference')}<Input value={referenceNumber} onChange={e=>setReferenceNumber(e.target.value)} required/></label><label>{t('Amount')}<Input type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required/></label><label>{t('Receipt')}<Input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>void uploadReceipt(e.target.files?.[0])} required/></label><small>{receiptFileId?t('Receipt uploaded.'):t('Upload a screenshot or PDF of your transfer.')}</small><Button disabled={submitting||!receiptFileId}>{submitting?t('Submitting...'):t('Submit transfer for review')}</Button></form></div>}</div>
    </section>}
    {message&&<p role="status" className="form-feedback subscription-page-feedback">{message}</p>}

  </>
}
function WorkoutLogsPage() {
  const cache = useQueryClient()
  const { t, language } = useLanguage()
  const logs = useQuery({ queryKey: ['my', 'workout-logs'], queryFn: () => apiFetch<unknown>('/my/workout-logs?page=1&pageSize=20') })
  const program = useMyProgram()
  const programExerciseOptions = { items: objectItems(program.data && typeof program.data === 'object' ? (program.data as Record<string, unknown>).exercises : undefined).map(item => ({ programExerciseId: item.programExerciseId ?? item.id, exerciseName: item.exerciseName ?? item.name, sets: item.sets, reps: item.reps })) }
  const [programExerciseId, setProgramExerciseId] = useState('')
  const [setNumber, setSetNumber] = useState('1')
  const [reps, setReps] = useState('10')
  const [weightKg, setWeightKg] = useState('')
  const [performedAt, setPerformedAt] = useState(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16))
  const [logId, setLogId] = useState('')
  const [message, setMessage] = useState('')
  const localDateTime = (value: unknown) => { const date = new Date(String(value ?? '')); return Number.isNaN(date.getTime()) ? '' : new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16) }
  const add = async (event: React.FormEvent) => { event.preventDefault(); const performedDate = new Date(performedAt); if (Number.isNaN(performedDate.getTime())) return; const body: Schema<'WorkoutLogRequest'> = { programExerciseId, setNumber: Number(setNumber), reps: Number(reps), weightKg: Number(weightKg), performedAt: performedDate.toISOString() }; try { await apiFetch<unknown>('/my/workout-logs', { method: 'POST', body: JSON.stringify(body) }); setProgramExerciseId(''); setSetNumber('1'); setReps('10'); setWeightKg(''); setMessage(t('Workout set saved.')); await cache.invalidateQueries({ queryKey: ['my', 'workout-logs'] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not save this workout.')) } }
  const update = async (event: React.FormEvent) => { event.preventDefault(); if (!logId) return; const body: Schema<'WorkoutLogUpdate'> = { reps: Number(reps), weightKg: Number(weightKg) }; try { await apiFetch<void>('/my/workout-logs/' + logId, { method: 'PUT', body: JSON.stringify(body) }); setMessage(t('Workout set updated.')); setLogId(''); await cache.invalidateQueries({ queryKey: ['my', 'workout-logs'] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not update this workout.')) } }
  const remove = async (id: string) => { if (!id || !window.confirm(t('Delete this workout record?'))) return; try { await apiFetch<void>('/my/workout-logs/' + id, { method: 'DELETE' }); setMessage(t('Workout record deleted.')); if (logId === id) setLogId(''); await cache.invalidateQueries({ queryKey: ['my', 'workout-logs'] }) } catch (error) { setMessage(error instanceof Error ? error.message : t('Could not delete this workout.')) } }
  const chooseForEdit = (row: Record<string, unknown>) => { setLogId(String(row.id ?? '')); setProgramExerciseId(String(row.programExerciseId ?? '')); setReps(String(row.reps ?? '10')); setWeightKg(String(row.weightKg ?? '')); setSetNumber(String(row.setNumber ?? '1')); setPerformedAt(localDateTime(row.performedAt)) }
  const rows = objectItems(logs.data)
  return <Page title={t('Workout log')} subtitle={t('Capture each set, then use your history to see how training is progressing.')}>
    <ClientTrainingNav />
    <section className="client-training-overview client-journal-overview"><div className="client-training-overview-copy"><span className="eyebrow">{t('Training journal')}</span><h2>{t('Every session, easy to track.')}</h2><p>{t('Save the sets you complete. Your recent training stays organized here so you can build on it next time.')}</p></div><div className="client-training-overview-stat"><Activity size={20}/><strong>{new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(Number((logs.data && typeof logs.data === 'object' ? (logs.data as Record<string, unknown>).totalCount : undefined) ?? rows.length))}</strong><span>{t('Recorded sets')}</span></div></section>
    <section className="panel client-workout-entry"><div className="section-heading"><div><span className="eyebrow">{t(logId ? 'Update your record' : 'After your session')}</span><h2>{t(logId ? 'Edit a set' : 'Record a completed set')}</h2><p>{t('Choose an exercise from your current program and add the details you completed.')}</p></div>{logId && <Button type="button" className="secondary-button" onClick={() => setLogId('')}>{t('Cancel edit')}</Button>}</div>
      {programExerciseOptions.items.length === 0 && <div className="client-training-inline-note"><AlertCircle size={16}/>{t('A current program is needed before you can select its exercises for your log.')} <Link to="/my/program">{t('View my program')}</Link></div>}
      <form onSubmit={event => void (logId ? update(event) : add(event))}><EntitySelect label={t('Exercise')} value={programExerciseId} onChange={setProgramExerciseId} data={programExerciseOptions} disabled={!logId && programExerciseOptions.items.length === 0} /><label>{t('Set number')}<Input type="number" min="1" max="20" value={setNumber} onChange={event => setSetNumber(event.target.value)} required /></label><label>{t('Repetitions')}<Input type="number" min="1" value={reps} onChange={event => setReps(event.target.value)} required /></label><label>{t('Weight (kg)')}<Input type="number" min="0" max="1000" step="0.1" value={weightKg} onChange={event => setWeightKg(event.target.value)} required /></label><label>{t('Date and time')}<Input type="datetime-local" value={performedAt} onChange={event => setPerformedAt(event.target.value)} required /></label><Button disabled={!logId && !programExerciseId}>{t(logId ? 'Save changes' : 'Save set')}</Button></form>{message && <p className="form-feedback" role="status">{message}</p>}</section>
    <section className="panel client-checkin-history client-workout-history"><div className="section-heading"><div><span className="eyebrow">{t('Your training')}</span><h2>{t('Recent sessions')}</h2><p>{t('Edit a record when you need to correct it, or remove it from your history.')}</p></div><span className="count-badge">{rows.length} {t('Records')}</span></div>
      {logs.isLoading ? <Loading /> : logs.isError ? <ErrorState error={logs.error} /> : rows.length ? <div className="client-workout-list">{rows.map((item,index)=>{const id=String(item.id??index);const performed=item.performedAt?new Date(String(item.performedAt)):null;const exerciseName=String(item.exerciseName??item.name??t('Training set'));return <article className="client-workout-row" key={id}><span className="client-workout-row-icon"><Dumbbell size={18}/></span><div className="client-workout-row-main"><strong>{exerciseName}</strong><small>{performed&&!Number.isNaN(performed.getTime())?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium',timeStyle:'short'}).format(performed):t('Date unavailable')}</small></div><div className="client-workout-row-stats"><span><b>{String(item.setNumber??'?')}</b>{t('set')}</span><span><b>{String(item.reps??'?')}</b>{t('reps')}</span><span><b>{String(item.weightKg??'?')}</b>{t('kg')}</span></div><div className="client-workout-row-actions"><Button type="button" className="secondary-button" onClick={()=>chooseForEdit(item)}>{t('Edit')}</Button><Button type="button" className="danger" onClick={()=>void remove(id)}>{t('Delete')}</Button></div></article>})}</div> : <div className="client-training-empty"><span className="client-training-empty-icon"><Activity size={19}/></span><div><strong>{t('Your workout history starts here')}</strong><p>{t('After your first session, the exercises and sets you save will show here.')}</p></div></div>}
    </section>
  </Page>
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
  const messages = useQuery({ queryKey: ['my', 'messages', chatPartnerId], queryFn: () => apiFetch<unknown>(selectedOwnerId ? `/my/messages/${selectedOwnerId}?limit=100` : '/my/messages?limit=100'), enabled: Boolean(chatPartnerId), refetchInterval: 5000, refetchIntervalInBackground: false })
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
    const connection = new HubConnectionBuilder().withUrl(`${HUB_BASE}/hubs/chat`, { accessTokenFactory: async () => await getValidAccessToken() || '' }).withAutomaticReconnect().configureLogging(LogLevel.Warning).build()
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
    let active = true
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    const scheduleRetry = () => {
      if (!active || retryTimer) return
      retryTimer = setTimeout(() => { retryTimer = undefined; void start() }, 5000)
    }
    const start = async () => {
      if (!active) return
      try {
        await connection.start()
        if (!active) { await connection.stop(); return }
        await connection.invoke('JoinConversation', chatPartnerId)
        if (active) { setHubConnected(true); setHubState('connected') }
      } catch {
        if (connection.state === 'Connected') await connection.stop()
        if (active) { setHubConnected(false); setHubState('offline') }
        scheduleRetry()
      }
    }
    chatConnection.current = connection
    connection.onreconnecting(() => { setHubConnected(false); setHubState('reconnecting') })
    connection.onreconnected(() => {
      void connection.invoke('JoinConversation', chatPartnerId).then(() => { setHubConnected(true); setHubState('connected') }).catch(async () => {
        setHubConnected(false); setHubState('offline'); await connection.stop()
      })
    })
    connection.onclose(() => { setHubConnected(false); setHubState('offline'); scheduleRetry() })
    void start()
    return () => { active = false; if (typingTimer) clearTimeout(typingTimer); if (retryTimer) clearTimeout(retryTimer); chatConnection.current = null; void connection.stop() }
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
      if (chatConnection.current?.state === 'Connected') {
        try { await chatConnection.current.invoke('MarkAsRead', chatPartnerId, latest.id) }
        catch { await apiFetch<void>(selectedOwnerId ? `/my/messages/${selectedOwnerId}/read` : '/my/messages/read', { method: 'PUT', body: JSON.stringify({ lastMessageId: latest.id } satisfies Schema<'ReadMessageRequest'>) }) }
      } else await apiFetch<void>(selectedOwnerId ? `/my/messages/${selectedOwnerId}/read` : '/my/messages/read', { method: 'PUT', body: JSON.stringify({ lastMessageId: latest.id } satisfies Schema<'ReadMessageRequest'>) })
      await cache.invalidateQueries({ queryKey: ['my', 'messages', chatPartnerId] }); setMessage("\u062A\u0645 \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0648\u0627\u0631\u062F\u0629 \u0643\u0645\u0642\u0631\u0648\u0621\u0629.")
    } catch (error) { setMessage(error instanceof Error ? error.message : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0642\u0631\u0627\u0621\u0629.") }
  }
  const status = !chatPartnerId ? t('No coach assigned') : coachOnline === null ? (hubConnected ? t('Presence unknown') : t('Connecting')) : coachOnline ? t('Online now') : t('Offline')
  return <Page title={t('Messages')} subtitle={t('Talk privately with your assigned coach or workspace owner.')}>
    <ClientCommunicationNav />
    <section dir={language === 'ar' ? 'rtl' : 'ltr'} className="panel chat-panel client-chat-panel">
      <div className="client-chat-layout"><aside className="client-chat-inbox"><div className="client-chat-inbox-heading"><span className="eyebrow">{t('Your conversations')}</span><h2>{t('Messages')}</h2><p>{t('Choose who you would like to message.')}</p></div><nav className="client-chat-switch" aria-label={t('Choose a conversation')}><Button type="button" className={!selectedOwnerId ? 'active' : ''} onClick={() => { setSelectedOwnerId(''); setCoachOnline(null); setMessage('') }}><span className="client-chat-contact-avatar">{String(coachRecord?.name ?? t('Coach')).slice(0,1)}</span><span><strong>{t('Assigned coach')}</strong><small>{String(coachRecord?.name ?? t('Your coach'))}</small></span><ChevronLeft size={15}/></Button>{ownerRecords.map(owner => <Button type="button" key={String(owner.id)} className={selectedOwnerId === owner.id ? 'active' : ''} onClick={() => { setSelectedOwnerId(String(owner.id)); setCoachOnline(null); setMessage('') }}><span className="client-chat-contact-avatar">{String(owner.name ?? t('Workspace owner')).slice(0,1)}</span><span><strong>{String(owner.name ?? t('Workspace owner'))}</strong><small>{t('Workspace owner')}</small></span><ChevronLeft size={15}/></Button>)}</nav></aside><div className="client-chat-thread">
      <header className="chat-partner"><div className="chat-avatar">{String(partnerRecord?.name ?? (selectedOwnerId ? t('Workspace owner') : t('Coach'))).slice(0, 1)}</div><div><strong>{String(partnerRecord?.name ?? (selectedOwnerId ? t('Workspace owner') : t('Your coach')))}</strong><small>{selectedOwnerId ? t('Private conversation with workspace owner') : typeof coachRecord?.specialty === 'string' ? coachRecord.specialty : t('Your assigned coach')}</small></div><span className={'chat-presence ' + (coachOnline ? 'online' : '')}><i />{status}</span><span className={'chat-connection-state ' + hubState} role="status"><i />{t('Realtime connection')}: {t(hubState === 'connected' ? 'Connected' : hubState === 'reconnecting' ? 'Reconnecting' : hubState === 'offline' ? 'Offline' : 'Connecting&')}</span></header>
      {coach.isError && !(coach.error instanceof ApiError && coach.error.status === 404) && <ErrorState error={coach.error} />}
      {!chatPartnerId && <div className="empty-state callout"><strong>{t('No coach assigned')}</strong><p>{t('Your club will connect you with a coach. Messaging becomes available after assignment.')}</p></div>}
      {chatPartnerId && <><div className="chat-message-heading"><h2>{t('Conversation history')}</h2>{isTyping && <span className="typing-indicator">{selectedOwnerId ? t('Workspace owner is typing') : t('Coach is typing...')}</span>}</div>
      {messages.isLoading ? <Loading /> : messages.isError ? <ErrorState error={messages.error} /> : <ChatTranscript value={messages.data} ownUserId={me.data?.id} />}
      {(sending || sendFailed) && <div className={'chat-delivery-pending' + (sendFailed ? ' failed' : '')} role={sendFailed ? 'alert' : 'status'}><span>{content.trim() || t('Attachment message')}</span><small>{t(sendFailed ? 'Message not sent' : 'Message sending')}</small>{sendFailed && <Button type="button" onClick={() => void send()}>{t('Retry send')}</Button>}</div>}
      <Button className="chat-read-button" type="button" onClick={() => void markRead()} disabled={messages.isLoading || messages.isError}>{t('Mark as read')}</Button>
      {attachments.length > 0 && <div className="chat-selected-files" aria-live="polite">{attachments.map((file,index) => <span className="chat-selected-file" key={file.name + index}><span aria-hidden="true">{String.fromCharCode(file.type.startsWith('image/') ? 9639 : file.type.startsWith('video/') ? 9654 : 8613)}</span><span title={file.name}>{file.name}</span><Button type="button" onClick={() => setAttachments(current => current.filter((_,itemIndex) => itemIndex !== index))} aria-label={t('Remove attachment')}>&times;</Button></span>)}</div>}
      <form className="chat-compose client-chat-compose" onSubmit={event => void send(event)}><label>{t('Message')}<Textarea value={content} onChange={event => { setContent(event.target.value); if (chatConnection.current?.state === 'Connected') void chatConnection.current.invoke('Typing', chatPartnerId).catch(() => undefined) }} maxLength={2000} rows={2} placeholder={t('Write to') + ' ' + String(partnerRecord?.name ?? t('your coach'))} /></label><label className="chat-file-label"><span aria-hidden="true">&#43;</span> {t('Attach photos, videos or files')}<Input name="attachments" type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,.pdf,.doc,.docx" onChange={event => setAttachments(Array.from(event.target.files ?? []).slice(0,10))} /></label><Button disabled={sending || (!content.trim() && attachments.length===0)}>{sending ? t('Sending&') : t('Send message')}</Button></form></>}
      {message && <p className="chat-feedback" role="status">{message}</p>}
      </div></div>
    </section>
  </Page>
}function TenantSettings() {
  const me = useMe(); const { t } = useLanguage(); const cache = useQueryClient(); const tenant = useQuery({ queryKey: ['tenant'], queryFn: () => apiFetch<unknown>('/tenant') }); const usage = useQuery({ queryKey: ['tenant', 'usage'], queryFn: () => apiFetch<unknown>('/tenant/usage') }); const payments = useQuery({ queryKey: ['tenant', 'payment-settings'], queryFn: () => apiFetch<unknown>('/tenant/payment-settings') })
  const [currency, setCurrency] = useState('EGP'); const [timeZone, setTimeZone] = useState('Africa/Cairo'); const [reminderDays, setReminderDays] = useState(7); const [defaultLanguage, setDefaultLanguage] = useState('ar')
  const [name, setName] = useState(''); const [logoUrl, setLogoUrl] = useState(''); const [primaryColor, setPrimaryColor] = useState('#17324d'); const [secondaryColor, setSecondaryColor] = useState('#22a6a1'); const [paymobEnabled, setPaymobEnabled] = useState(false); const [instaPayEnabled, setInstaPayEnabled] = useState(false); const [instaPayId, setInstaPayId] = useState(''); const [instaPayAccountNumber, setInstaPayAccountNumber] = useState(''); const [message, setMessage] = useState(''); const [activeSection, setActiveSection] = useState<'general'|'brand'|'payments'|'usage'>('general')
  useEffect(() => { if (tenant.data && typeof tenant.data === 'object') { const row = tenant.data as Record<string, unknown>; setCurrency(String(row.currency ?? 'EGP')); setTimeZone(String(row.timeZone ?? 'Africa/Cairo')); setReminderDays(Number(row.reminderDays ?? 7)); setDefaultLanguage(String(row.defaultLanguage ?? 'ar')); setName(String(row.name ?? '')); setLogoUrl(String(row.logoUrl ?? '')); setPrimaryColor(String(row.primaryColor ?? '#17324d')); setSecondaryColor(String(row.secondaryColor ?? '#22a6a1')) } }, [tenant.data])
  useEffect(() => { if (payments.data && typeof payments.data === 'object') { const row = payments.data as Record<string, unknown>; setPaymobEnabled(row.paymobEnabled === true); setInstaPayEnabled(row.instaPayEnabled === true); setInstaPayId(String(row.instaPayId ?? '')); setInstaPayAccountNumber(String(row.instaPayAccountNumber ?? '')) } }, [payments.data])
  const saveSettings = async (event: React.FormEvent) => { event.preventDefault(); try { const body: Schema<'UpdateTenantSettingsRequest'> = { currency, timeZone, reminderDays, defaultLanguage }; await apiFetch<void>('/tenant/settings', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['tenant'] }); setMessage('Workspace settings saved.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save workspace settings.') } }
  const savePaymentSettings = async (event: React.FormEvent) => { event.preventDefault(); setMessage(''); try { const body: Schema<'UpdatePaymentSettingsRequest'> = { paymobEnabled, instaPayEnabled, instaPayId: instaPayId.trim() || null, instaPayAccountNumber: instaPayAccountNumber.trim() || null }; await apiFetch<void>('/tenant/payment-settings', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['tenant', 'payment-settings'] }); setMessage('Payment settings saved.') } catch (error) { setMessage(financeErrorMessage(error, t, 'Could not save payment settings.')) } }
  const saveBranding = async (event: React.FormEvent) => { event.preventDefault(); try { const body: Schema<'UpdateBrandingRequest'> = { name, logoUrl: logoUrl || null, primaryColor: primaryColor || null, secondaryColor: secondaryColor || null }; await apiFetch<void>('/tenant/branding', { method: 'PUT', body: JSON.stringify(body) }); await cache.invalidateQueries({ queryKey: ['tenant'] }); setMessage('Workspace branding saved.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save workspace branding.') } }
  if (me.data?.role !== 'TenantOwner') return <Page title={t('Workspace settings')} subtitle={t('Only the workspace owner can change these settings.')}><ErrorState error={new Error(t('Only the workspace owner can change these settings.'))} /></Page>
  const usageData = usage.data && typeof usage.data === 'object' ? usage.data as Record<string, unknown> : {}
  const usageEntries = Object.entries(usageData).filter(([, value]) => value === null || ['string','number','boolean'].includes(typeof value))
  const settingsTabs = [{ id: 'general' as const, number: '01', title: t('General'), description: t('Currency, time zone, reminders and language.') }, { id: 'brand' as const, number: '02', title: t('Brand identity'), description: t('The name, logo and colors clients see.') }, { id: 'payments' as const, number: '03', title: t('Payment methods'), description: t('Choose and configure ways to pay.') }, { id: 'usage' as const, number: '04', title: t('Workspace usage'), description: t('A quick view of current workspace usage.') }]
  return <Page title={t('Workspace settings')} subtitle={t('Manage workspace details, branding and payment methods.')}>
    <section className="settings-welcome"><div><span className="eyebrow">{t('Workspace control center')}</span><h2>{t('Make the workspace fit the way your club works.')}</h2><p>{t('Set the defaults once. Your team and clients will see a consistent experience.')}</p></div><div className="settings-workspace-chip"><span className="settings-brand-mark" style={{ background: primaryColor }}>{logoUrl ? <img src={logoUrl} alt="" onError={event => { event.currentTarget.style.display = 'none' }} /> : String(name || t('Club')).slice(0,1).toUpperCase()}</span><span><small>{t('Current workspace')}</small><strong>{name || t('Club')}</strong></span></div></section>
    <div className="owner-settings-layout"><nav className="owner-settings-nav" aria-label={t('Workspace settings sections')}>{settingsTabs.map(tab => <button type="button" key={tab.id} className={activeSection===tab.id?'active':''} aria-current={activeSection===tab.id?'page':undefined} onClick={()=>setActiveSection(tab.id)}><span className="settings-tab-number">{tab.number}</span><span className="settings-tab-copy"><strong>{tab.title}</strong><small>{tab.description}</small></span><span className="settings-tab-arrow" aria-hidden="true">?</span></button>)}</nav>
      <div className="owner-settings-content">
        {activeSection==='general'&&<section className="panel owner-settings-section"><div className="owner-settings-section-heading"><span className="settings-section-icon">01</span><div><span className="eyebrow">{t('Workspace defaults')}</span><h2>{t('General settings')}</h2><p>{t('These defaults control dates, currency display and client reminders.')}</p></div></div>{tenant.isLoading?<Loading/>:tenant.isError?<ErrorState error={tenant.error}/>:<form className="form-grid" onSubmit={event=>void saveSettings(event)}><label>{t('Currency')}<Input value={currency} maxLength={3} onChange={event=>setCurrency(event.target.value.toUpperCase())} required /></label><label>{t('Time zone')}<Input value={timeZone} onChange={event=>setTimeZone(event.target.value)} placeholder="Africa/Cairo" required /></label><label>{t('Subscription reminder days')}<Input type="number" min={1} max={14} value={reminderDays} onChange={event=>setReminderDays(Number(event.target.value))} required /></label><label>{t('Default language')}<Select value={defaultLanguage} onChange={event=>setDefaultLanguage(event.target.value)}><option value="ar">{t('Arabic')}</option><option value="en">{t('English')}</option></Select></label><div className="owner-settings-save"><span>{t('Changes apply to this club workspace.')}</span><Button type="submit">{t('Save settings')}</Button></div></form>}</section>}
        {activeSection==='brand'&&<section className="panel owner-settings-section"><div className="owner-settings-section-heading"><span className="settings-section-icon">02</span><div><span className="eyebrow">{t('Client-facing identity')}</span><h2>{t('Brand identity')}</h2><p>{t('Preview how your club appears to clients, then update the details.')}</p></div></div>{tenant.isLoading?<Loading/>:tenant.isError?<ErrorState error={tenant.error}/>:<div className="settings-brand-grid"><form className="form-grid" onSubmit={event=>void saveBranding(event)}><label>{t('Workspace name')}<Input value={name} onChange={event=>setName(event.target.value)} required maxLength={120}/></label><label>{t('Logo URL')}<Input type="url" value={logoUrl} onChange={event=>setLogoUrl(event.target.value)} placeholder="https://..."/></label><div className="settings-color-fields"><label>{t('Primary color')}<span className="settings-color-control"><Input type="color" value={primaryColor} onChange={event=>setPrimaryColor(event.target.value)}/><code>{primaryColor}</code></span></label><label>{t('Secondary color')}<span className="settings-color-control"><Input type="color" value={secondaryColor} onChange={event=>setSecondaryColor(event.target.value)}/><code>{secondaryColor}</code></span></label></div><div className="owner-settings-save"><span>{t('Your identity appears across client pages.')}</span><Button type="submit">{t('Save brand identity')}</Button></div></form><aside className="settings-brand-preview"><span className="eyebrow">{t('Live preview')}</span><div className="settings-preview-card" style={{ '--preview-primary': primaryColor, '--preview-secondary': secondaryColor } as React.CSSProperties}><div className="settings-preview-top"><span className="settings-brand-mark">{logoUrl?<img src={logoUrl} alt="" onError={event=>{event.currentTarget.style.display='none'}}/>:String(name||t('Club')).slice(0,1).toUpperCase()}</span><strong>{name||t('Workspace name')}</strong></div><div className="settings-preview-banner"><small>{t('WELCOME TO')}</small><b>{name||t('Your club')}</b><span>{t('Training, progress and support in one place.')}</span><i>{t('Explore plans')}</i></div></div><p>{t('Preview updates as you edit. Save to publish them.')}</p></aside></div>}</section>}
        {activeSection === 'payments' && <section className="panel owner-settings-section">
          <div className="owner-settings-section-heading"><span className="settings-section-icon">03</span><div><span className="eyebrow">{t('Checkout setup')}</span><h2>{t('Payment methods')}</h2><p>{t('Enable the payment options your club accepts and add the receiving details.')}</p></div></div>
          {payments.isLoading ? <Loading /> : payments.isError ? <ErrorState error={payments.error} /> : <form className="settings-payment-form" onSubmit={event => void savePaymentSettings(event)}>
            <div className="settings-method-grid">
              <label className={'settings-method-card' + (paymobEnabled ? ' enabled' : '')}><span className="settings-method-logo">P</span><span className="settings-method-copy"><strong>Paymob</strong><small>{t('Online card payments through secure checkout.')}</small></span><Input type="checkbox" checked={paymobEnabled} onChange={event => setPaymobEnabled(event.target.checked)} aria-label={t('Enable Paymob')} /></label>
              <label className={'settings-method-card' + (instaPayEnabled ? ' enabled' : '')}><span className="settings-method-logo instapay">I</span><span className="settings-method-copy"><strong>InstaPay</strong><small>{t('Clients transfer the amount and submit a receipt for review.')}</small></span><Input type="checkbox" checked={instaPayEnabled} onChange={event => setInstaPayEnabled(event.target.checked)} aria-label={t('Enable InstaPay')} /></label>
            </div>
            {instaPayEnabled && <div className="settings-payment-details">
              <div className="settings-payment-details-heading"><span className="eyebrow">{t('Receiving details')}</span><h3>{t('Where should clients send their transfer?')}</h3><p>{t('Add at least one receiving detail. Clients will use it to send the exact plan amount.')}</p></div>
              <label>{t('InstaPay ID')}<Input value={instaPayId} onChange={event => setInstaPayId(event.target.value)} placeholder={t('InstaPay username or email')} required={!instaPayAccountNumber.trim()} autoComplete="off" /></label>
              <label>{t('Account number')}<Input inputMode="numeric" maxLength={34} pattern="[0-9]{10,34}" value={instaPayAccountNumber} onChange={event => setInstaPayAccountNumber(event.target.value.replace(/\D/g, ''))} required={!instaPayId.trim()} autoComplete="off" /></label>
            </div>}
            <div className="owner-settings-save"><span>{t('You can change these options any time.')}</span><Button type="submit">{t('Save payment settings')}</Button></div>
          </form>}
        </section>}
        {activeSection==='usage'&&<section className="panel owner-settings-section"><div className="owner-settings-section-heading"><span className="settings-section-icon">04</span><div><span className="eyebrow">{t('Workspace capacity')}</span><h2>{t('Workspace usage')}</h2><p>{t('Review the current limits and usage reported for your club.')}</p></div></div>{usage.isLoading?<Loading/>:usage.isError?<ErrorState error={usage.error}/>:usageEntries.length===0?<div className="empty-state">{t('Usage information is not available yet.')}</div>:<div className="settings-usage-grid">{usageEntries.map(([key,value])=><article key={key}><span>{displayLabel(key, defaultLanguage==='ar'?'ar':'en')}</span><strong>{typeof value==='boolean'?value?t('Enabled'):t('Disabled'):typeof value==='number'?new Intl.NumberFormat(defaultLanguage==='ar'?'ar-EG':'en-US').format(value):String(value??'?')}</strong></article>)}</div>}</section>}
      </div></div>
    {message&&<p role="status" className="inline-notice owner-settings-notice">{t(message)}</p>}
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
  const {t}=useLanguage()
  const [page,setPage]=useState(1);const [action,setAction]=useState('');const [entityType,setEntityType]=useState('');const [actorId,setActorId]=useState('')
  const params=new URLSearchParams({page:String(page),pageSize:'20'});if(action.trim())params.set('action',action.trim());if(entityType.trim())params.set('entityType',entityType.trim());if(actorId.trim())params.set('actorId',actorId.trim())
  const audit=useQuery({queryKey:['tenant','audit-logs',page,action,entityType,actorId],queryFn:()=>apiFetch<unknown>(`/tenant/audit-logs?${params}`)})
  const rows=objectItems(audit.data);const total=typeof audit.data==='object'&&audit.data&&'total'in audit.data&&typeof audit.data.total==='number'?audit.data.total:rows.length
  return <Page title="Audit log" subtitle="Read-only activity history. The server limits results to your workspace."><section className="panel audit-workspace"><form className="form-grid audit-filters" onSubmit={event=>{event.preventDefault();setPage(1);void audit.refetch()}}><label>Action<Input value={action} onChange={event=>setAction(event.target.value)} placeholder="Example: client.status.changed"/></label><label>Entity type<Input value={entityType} onChange={event=>setEntityType(event.target.value)} placeholder="Client or Payment"/></label><label>Actor ID<Input value={actorId} onChange={event=>setActorId(event.target.value)} placeholder="Optional"/></label><Button>Apply filters</Button><Button type="button" className="secondary-button" onClick={()=>{setAction('');setEntityType('');setActorId('');setPage(1)}}>Clear filters</Button></form>{audit.isLoading?<Loading/>:audit.isError?<ErrorState error={audit.error}/>:rows.length===0?<div className="empty-state">No events match these filters.</div>:<div className="table-wrap"><UiTable><TableHead><TableRow><TableHeaderCell>Time</TableHeaderCell><TableHeaderCell>Action</TableHeaderCell><TableHeaderCell>Actor</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell><TableHeaderCell>Entity</TableHeaderCell><TableHeaderCell>Record</TableHeaderCell><TableHeaderCell>IP address</TableHeaderCell></TableRow></TableHead><TableBody>{rows.map((row,index)=><TableRow key={String(row.id??index)}><TableCell>{formatAdminValue(row.createdAt,'createdAt')}</TableCell><TableCell><code>{String(row.action??'—')}</code></TableCell><TableCell><code>{String(row.actorUserId??'—')}</code></TableCell><TableCell>{String(row.actorRole??'—')}</TableCell><TableCell>{String(row.entityType??'—')}</TableCell><TableCell><code>{String(row.entityId??'—')}</code></TableCell><TableCell>{String(row.ipAddress??'—')}</TableCell></TableRow>)}</TableBody></UiTable></div>}<div className="actions audit-pagination"><Button type="button" onClick={()=>setPage(value=>Math.max(1,value-1))} disabled={page<=1}>{t('Previous')}</Button><span>{t('Page')} {page} {t('of')} {Math.max(1,Math.ceil(total/20))}  -  {total} {t('events')}</span><Button type="button" onClick={()=>setPage(value=>value+1)} disabled={page*20>=total}>{t('Next')}</Button></div></section></Page>
}function AiWorkspace() {
  const me = useMe()
  const { language, t } = useLanguage()
  const cache = useQueryClient()
  const clients = useClients()
  const generated = useQuery({ queryKey: ['ai', 'generated-programs'], queryFn: () => apiFetch<unknown>('/ai/generated-programs?page=1&pageSize=20') })
  const usage = useQuery({ queryKey: ['ai', 'usage'], queryFn: () => apiFetch<unknown>('/ai/usage'), enabled: me.data?.role === 'TenantOwner' })
  const [clientId, setClientId] = useState('')
  const [goal, setGoal] = useState('Strength')
  const [level, setLevel] = useState('Beginner')
  const [daysPerWeek, setDaysPerWeek] = useState(3)
  const [sessionMinutes, setSessionMinutes] = useState(45)
  const [durationWeeks, setDurationWeeks] = useState(4)
  const [availableEquipment, setAvailableEquipment] = useState('')
  const [generating, setGenerating] = useState(false)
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
    if (!clientId || generating) return
    setGenerating(true)
    const body: Schema<'AiGenerateApiRequest'> = { clientId, goal, level, daysPerWeek, sessionMinutes, durationWeeks, equipment: availableEquipment.split(',').map(value => value.trim()).filter(Boolean), injuries: [], dietaryRestrictions: [], caloriesTarget: null, language, extraNotes: '' }
    try {
      const result = await apiPost<unknown>('/ai/generate-program', body)
      const id = responseId(result) ?? ''
      setGeneratedId(id)
      setMessage(id ? t('Draft created and saved.') : t('Draft created. Refresh the draft list if it does not appear yet.'))
      await cache.invalidateQueries({ queryKey: ['ai', 'generated-programs'] })
      await cache.invalidateQueries({ queryKey: ['ai', 'usage'] })
    } catch { setMessage(t('Could not generate the training program.')) }
    finally { setGenerating(false) }
  }
  const getChurn = async () => {
    if (!churnId) return
    setChurnLoading(true)
    try {
      const result = await apiFetch<unknown>(`/ai/churn/clients/${churnId}`)
      setChurn(result)
      setMessage(result == null ? t('No score exists yet. A scheduled update or owner refresh will create one.') : t('Latest retention score loaded.'))
    } catch { setChurn(undefined); setMessage(t('Could not load the retention score.')) }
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
      setMessage(scored === null ? t('Retention scores refreshed.') : Number(scored) === 0 ? t('No eligible clients were found for a score update.') : t('Retention scores refreshed for') + ' ' + scored + ' ' + t('clients.'))
    } catch { setMessage(t('Could not refresh retention scores.')) }
    finally { setChurnLoading(false) }
  }
  return <Page title={t('AI coaching tools')} subtitle={t('Generate training drafts and review client retention risk.')}>
    <TrainingSectionNav active="ai" />
    <section className="training-page-intro"><div><span>{t('CoachPulse intelligence')}</span><h2>{t('AI tools for your coaching workflow')}</h2><p>{t('Create a client draft, review it, then make the final changes before assigning it.')}</p></div><b>{draftRows.length} {t('saved drafts')}</b></section>
    <div className="training-ai-layout">
      <section className="panel training-ai-generate"><div className="section-heading"><div><span className="eyebrow">{t('Step 1')}</span><h2>{t('Generate a training program')}</h2><p>{t('Choose the client and goal. You can adjust the schedule before creating a reviewable draft.')}</p></div></div><form className="form-grid training-ai-form" onSubmit={event=>void generate(event)}>
        <EntitySelect label={t('Client')} value={clientId} onChange={setClientId} data={clients.data} placeholder={t('Choose a client')} />
        <label>{t('Training goal')}<Select value={goal} onChange={event=>setGoal(event.target.value)}><option value="Strength">{t('Build strength')}</option><option value="FatLoss">{t('Lose weight')}</option><option value="MuscleGain">{t('Build muscle')}</option><option value="GeneralFitness">{t('General fitness')}</option><option value="Rehabilitation">{t('Rehabilitation')}</option></Select></label>
        <label>{t('Experience level')}<Select value={level} onChange={event=>setLevel(event.target.value)}><option value="Beginner">{t('Beginner')}</option><option value="Intermediate">{t('Intermediate')}</option><option value="Advanced">{t('Advanced')}</option></Select></label>
        <details className="training-ai-optional"><summary><span><strong>{t('Adjust the training schedule')}</strong><small>{t('Optional. The suggested schedule is three days per week for four weeks.')}</small></span><ChevronDown size={17} aria-hidden="true" /></summary><div className="training-ai-optional-content training-ai-schedule"><label>{t('Days per week')}<Input type="number" min="1" max="7" value={daysPerWeek} onChange={event=>setDaysPerWeek(Number(event.target.value))} /></label><label>{t('Session length in minutes')}<Input type="number" min="15" max="180" step="5" value={sessionMinutes} onChange={event=>setSessionMinutes(Number(event.target.value))} /></label><label>{t('Program length in weeks')}<Input type="number" min="1" max="52" value={durationWeeks} onChange={event=>setDurationWeeks(Number(event.target.value))} /></label><label>{t('Available equipment')}<Input value={availableEquipment} onChange={event=>setAvailableEquipment(event.target.value)} placeholder={t('Example: dumbbells, resistance bands')} /></label></div></details>
        <Button type="submit" disabled={!clientId||generating}>{generating?t('Generating draft...'):t('Generate draft')}</Button>
      </form></section>
      <section className="panel training-ai-quota"><div className="section-heading"><div><h2>{t('AI usage')}</h2><p>{t('See how many plan requests remain today.')}</p></div></div>{usage.isLoading?<Loading/>:usage.isError?<ErrorState error={usage.error}/>:usageData?<div className="training-quota-grid"><article><span>{t('Daily limit')}</span><strong>{String(usageData.dailyLimit??'—')}</strong></article><article><span>{t('Used today')}</span><strong>{String(usageData.used??'—')}</strong></article><article><span>{t('Remaining')}</span><strong>{String(usageData.remaining??'—')}</strong></article><small>{t('Quota resets')}: {usageData.resetsAt?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Cairo'}).format(new Date(String(usageData.resetsAt))):'—'}</small></div>:me.data?.role!=='TenantOwner'?null:<p>{t('Usage details are available to the club owner.')}</p>}</section>
      <section className="panel training-ai-drafts"><div className="section-heading"><div><h2>{t('Saved AI drafts')}</h2><p>{t('Open a draft to inspect it and approve or reject it.')}</p></div><Link className="secondary-button" to="/app/ai-review">{t('Review drafts')}</Link></div>{generated.isLoading?<Loading/>:generated.isError?<ErrorState error={generated.error}/>:draftRows.length===0?<div className="empty-state">{t('No drafts yet. Generate a program above to create one.')}</div>:<div className="training-draft-list">{draftRows.map((draft,index)=>{const id=String(draft.id??'');const client=objectItems(clients.data).find(row=>String(row.id)===String(draft.clientId));const isDraft=String(draft.status??'Draft').toLowerCase()==='draft';return <article className="training-draft-row" key={id||index}><span className={'training-draft-state'+(isDraft?' pending':'')}>{t(String(draft.status??'Draft'))}</span><div><strong>{String(client?.name??t('Client'))}</strong><small>{String(client?.email??t('Client details appear when selected'))}</small></div>{id&&<Link className="training-draft-action" to={'/app/ai-review?draft='+encodeURIComponent(id)}>{isDraft?t('Review draft'):t('View draft')}</Link>}</article>})}</div>}</section>
      <section className="panel training-ai-retention"><div className="section-heading"><div><h2>{t('Client retention')}</h2><p>{t('Review a client retention indicator. Owners can refresh scores for the workspace.')}</p></div></div><EntitySelect label={t('Client')} value={churnId} onChange={value=>{setChurnId(value);setChurn(undefined);setMessage('')}} data={clients.data} placeholder={t('Choose a client')} /><div className="actions"><Button onClick={()=>void getChurn()} disabled={!churnId||churnLoading}>{churnLoading?t('Loading...'):t('Load latest score')}</Button>{me.data?.role==='TenantOwner'&&<Button className="secondary-button" onClick={()=>void recompute()} disabled={churnLoading}>{churnLoading?t('Recomputing...'):t('Recompute scores')}</Button>}</div>{churn!==undefined&&(churnData?<div className="training-risk-grid"><article><span>{t('Risk level')}</span><strong>{t(String(churnData.riskLevel??'Unknown'))}</strong></article><article><span>{t('Risk score')}</span><strong>{typeof churnData.riskScore==='number'?String(Math.round(churnData.riskScore*100))+'%':'—'}</strong></article><article><span>{t('Last calculated')}</span><strong>{churnData.computedAt?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'medium',timeStyle:'short'}).format(new Date(String(churnData.computedAt))):'—'}</strong></article></div>:<div className="empty-state">{t('No retention score is available for this client yet.')}</div>)}</section>
    </div>
    {generatedId&&<p className="form-feedback">{t('Draft created and saved.')} <Link to={'/app/ai-review?draft='+encodeURIComponent(generatedId)}>{t('Open draft review')}</Link></p>}{message&&<p role="status" className="inline-notice">{t(message)}</p>}
  </Page>
}function MyDashboard() {
  const { t, language } = useLanguage()
  const query = useMyDashboard()
  if (query.isLoading) return <Loading />
  if (query.isError) return <ErrorState error={query.error} />
  const data = query.data && typeof query.data === 'object' ? query.data as Record<string, unknown> : {}
  const program = data.program && typeof data.program === 'object' ? data.program as Record<string, unknown> : null
  const workout = data.todayWorkout && typeof data.todayWorkout === 'object' ? data.todayWorkout as Record<string, unknown> : null
  const subscription = data.subscription && typeof data.subscription === 'object' ? data.subscription as Record<string, unknown> : null
  const workoutCount = objectItems(workout?.exercises).length
  const nextCheckIn = data.nextCheckIn
  const unread = Number(data.unreadMessages ?? 0)
  const restDay = workout?.restDay === true
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
  return <Page title={t('Your journey')} subtitle={t('A clear view of your training and your next step.')}>
    <section className="client-journey-hero"><div className="client-journey-heading"><span className="client-date-label">{date}</span><span className="client-journey-kicker">{program ? String(program.title ?? t('Your training plan')) : t('Your coaching journey')}</span><h2>{restDay ? t('Today is for recovery') : workoutCount ? t('Your next workout starts here') : t('Your plan is taking shape')}</h2><p>{restDay ? t('Your coach has scheduled a rest day. Recover well and come back ready.') : workoutCount ? t('Your session is ready. Open the exercise list and move through it one step at a time.') : t('Your coach will share your training plan here. You can still review progress and message your coach.')}</p></div><article className="client-journey-session"><div className="client-journey-session-top"><span className="client-journey-session-icon"><Dumbbell size={20}/></span><span className={'client-journey-status'+(restDay?' recovery':'')}>{restDay?t('Recovery day'):workoutCount?t('Ready for today'):t('Plan pending')}</span></div><small>{t("Today's session")}</small><strong>{restDay?t('Take time to recover'):workoutCount?`${workoutCount} ${t('exercises')}`:t('No session scheduled')}</strong><span className="client-journey-session-plan">{program?String(program.title??t('Active plan')):t('Your coach will add your plan here')}</span><Link to={restDay?'/my/progress':'/my/program'} className="client-journey-primary">{restDay?t('View my progress'):t("Today's training")}<ChevronLeft size={16}/></Link></article><Link to="/my/messages" className="client-journey-message"><MessageCircle size={16}/>{t('Message your coach')}</Link></section>
    <section className="client-journey-links" aria-label={t('Your coaching overview')}><Link to="/my/progress" className="client-journey-link"><span className="client-journey-link-icon"><Activity size={18}/></span><span><small>{t('Progress')}</small><strong>{Number(data.totalCheckIns??0)} {t('check-ins')}</strong></span><ChevronLeft size={16}/></Link><Link to="/my/meal-plan" className="client-journey-link"><span className="client-journey-link-icon"><Salad size={18}/></span><span><small>{t('Meal plan')}</small><strong>{data.mealPlan?t('Ready for today'):t('View your nutrition')}</strong></span><ChevronLeft size={16}/></Link><Link to="/my/messages" className="client-journey-link"><span className="client-journey-link-icon"><MessageCircle size={18}/></span><span><small>{t('Messages')}</small><strong>{unread?`${unread} ${t('unread')}`:t('Stay in touch with your coach')}</strong></span><ChevronLeft size={16}/></Link><Link to="/my/payments" className="client-journey-link"><span className="client-journey-link-icon"><CreditCard size={18}/></span><span><small>{t('Subscription')}</small><strong>{t(String(subscription?.status??'Not active'))}</strong></span><ChevronLeft size={16}/></Link></section>
    <section className="client-journey-next"><div className="client-journey-next-icon"><Activity size={20}/></div><div className="client-journey-next-copy"><span className="eyebrow">{t('Your next step')}</span><h2>{nextCheckIn?t('Your next check-in'):t('Build a clear picture of your progress')}</h2><p>{nextCheckIn?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'long'}).format(new Date(String(nextCheckIn))):t('A quick check-in helps your coach adjust your plan to how you are feeling.')}</p></div><Link to="/my/checkins" className="client-outline-action">{t('Open check-ins')}<ChevronLeft size={16}/></Link><div className="client-journey-note"><Heart size={17}/><span>{t('Progress at your pace')}</span></div></section>
  </Page>
}function ClientTrainingNav() {
  const { t } = useLanguage()
  const items = [{ to: '/my/program', label: 'Program', icon: ClipboardList }, { to: '/my/workouts', label: 'Workout log', icon: Activity }, { to: '/my/meal-plan', label: 'Meal plan', icon: Salad }]
  return <nav className="client-training-nav" aria-label={t('Training')}><strong><Dumbbell size={17} />{t('Your training')}</strong><div>{items.map(({to,label,icon:Icon}) => <NavLink key={to} to={to} className={({isActive}) => isActive ? 'active' : undefined}><Icon size={16} />{t(label)}</NavLink>)}</div></nav>
}
function MyProgram() {
  const { t, language } = useLanguage()
  const today = useMyProgram()
  const history = useQuery({ queryKey: ['my', 'programs'], queryFn: () => apiFetch<unknown>('/my/programs?page=1&pageSize=20') })
  if (today.isLoading || history.isLoading) return <Loading />
  if (today.isError && !(today.error instanceof ApiError && today.error.status === 404)) return <ErrorState error={today.error} />
  if (history.isError) return <ErrorState error={history.error} />
  const todayData = today.data && typeof today.data === 'object' ? today.data as Record<string, unknown> : {}
  const programs = objectItems(history.data)
  const activeProgram = programs.find(item => String(item.status ?? '').toLowerCase() === 'active')
  const exercises = objectItems(todayData.exercises)
  const restDay = todayData.restDay === true
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
  return <Page title={t('My program')} subtitle={t('Follow the session and keep a record of each workout.')}>
    <ClientTrainingNav />
    <section className="client-training-overview"><div className="client-training-overview-copy"><span className="eyebrow">{date}</span><h2>{activeProgram ? String(activeProgram.title ?? t('Your training plan')) : t('Waiting for a plan')}</h2><p>{restDay ? t('Today is for recovery') : exercises.length ? t('Your session is ready. Open the exercise list and move through it one step at a time.') : t('Your coach has not assigned a program yet. Once it is ready, your workouts will appear here.')}</p><div className="client-training-overview-actions">{exercises.length > 0 && <Link className="client-primary-action" to="/my/workouts">{t('Open workout log')}<ChevronLeft size={16} /></Link>}<Link className="client-training-secondary" to="/my/messages"><MessageCircle size={15}/>{t('Message your coach')}</Link></div></div><div className="client-training-overview-stat"><Dumbbell size={20}/><strong>{exercises.length}</strong><span>{t('Exercises today')}</span></div></section>
    <section className="panel client-plan-summary"><div className="section-heading"><div><span className="eyebrow">{t('Training plan')}</span><h2>{t('Current program')}</h2></div><span className={activeProgram ? 'status-pill positive' : 'status-pill'}>{activeProgram ? t('Active') : t('Not assigned')}</span></div>
      {activeProgram ? <><h3>{String(activeProgram.title ?? t('Training program'))}</h3><div className="data-grid">{Boolean(activeProgram.startDate) && <div className="data-field"><dt>{t('Start date')}</dt><dd><DataValue value={activeProgram.startDate} /></dd></div>}<div className="data-field"><dt>{t('Program status')}</dt><dd>{t(String(activeProgram.status ?? 'Active'))}</dd></div></div></> : <p className="empty-state">{t('Your coach has not assigned a program yet. Once it is ready, your workouts will appear here.')}</p>}
    </section>
    <section className="panel client-today-workout"><div className="section-heading"><div><span className="eyebrow">{todayData.dayNumber ? t('Training day') + ' ' + String(todayData.dayNumber) : date}</span><h2>{t('Exercises for today')}</h2><p>{t('Move through the list at your own pace. Open an exercise for its instructions and video.')}</p></div>{exercises.length > 0 && <Link className="client-outline-action" to="/my/workouts">{t('Log a set')}<Activity size={15}/></Link>}</div>
      {exercises.length ? <div className="client-exercise-list">{exercises.map((exercise,index)=><article className="client-exercise-card" key={String(exercise.id ?? index)}><div className="client-exercise-heading"><span className="exercise-card-icon" aria-hidden="true"><Dumbbell size={18} /></span><div><h3>{String(exercise.exerciseName ?? exercise.name ?? t('Exercise'))}</h3><p>{String(exercise.muscleGroup ?? t('Muscle group not specified'))}</p></div></div><div className="client-exercise-stats"><span><strong>{String(exercise.sets ?? '?')}</strong>{t('sets')}</span><span><strong>{String(exercise.reps ?? '?')}</strong>{t('reps')}</span>{exercise.restSeconds != null && <span><strong>{String(exercise.restSeconds)}</strong>{t('seconds rest')}</span>}</div><details className="client-exercise-details"><summary>{t('Exercise details and video')}</summary><div className="client-exercise-expanded"><dl><div><dt>{t('Muscle group')}</dt><dd>{String(exercise.muscleGroup ?? t('Not specified'))}</dd></div><div><dt>{t('Sets')}</dt><dd>{String(exercise.sets ?? '?')}</dd></div><div><dt>{t('Reps')}</dt><dd>{String(exercise.reps ?? '?')}</dd></div>{exercise.restSeconds != null && <div><dt>{t('Rest')}</dt><dd>{String(exercise.restSeconds)} {t('seconds')}</dd></div>}</dl><ExerciseVideo value={{ ...exercise, name: exercise.exerciseName ?? exercise.name ?? t('Exercise') }} /></div></details></article>)}</div> : <div className="client-training-empty"><span className="client-training-empty-icon">{restDay ? <Heart size={19}/> : <Dumbbell size={19}/>}</span><div><strong>{restDay ? t('Today is for recovery') : activeProgram ? t('No workout scheduled') : t('Your plan will appear here')}</strong><p>{restDay ? t('Your coach has scheduled a rest day. Recover well and come back ready.') : activeProgram ? t('No exercises have been added for today. Check with your coach if you expected a session.') : t('Your coach has not assigned a program yet. Once it is ready, your workouts will appear here.')}</p></div></div>}
    </section>
    <details className="panel client-program-history"><summary><span><strong>{t('Previous programs')}</strong><small>{programs.length} {t('programs')}</small></span><ChevronDown size={17}/></summary>{programs.length ? <div className="client-program-list">{programs.map((item,index)=><article className="client-program-card" key={String(item.id ?? index)}><div><h3>{String(item.title ?? t('Training program'))}</h3><small>{item.startDate ? new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US',{dateStyle:'medium'}).format(new Date(String(item.startDate))) : t('Start date unavailable')}</small></div><span className={String(item.status).toLowerCase()==='active'?'status-pill positive':'status-pill'}>{t(String(item.status ?? 'Unknown'))}</span></article>)}</div> : <p className="empty-state">{t('No training history yet.')}</p>}</details>
  </Page>
}
function ClientProgressNav() {
  const { t } = useLanguage()
  return <nav className="client-progress-nav" aria-label={t('Progress and support')}><strong><Activity size={17}/>{t('Your progress')}</strong><div><NavLink to="/my/progress"><BarChart3 size={16}/>{t('Progress overview')}</NavLink><NavLink to="/my/checkins"><Check size={16}/>{t('Check-ins')}</NavLink></div></nav>
}
function ClientProgressChart({ rows, language, t }: { rows: Record<string, unknown>[]; language: 'ar' | 'en'; t: (value: string) => string }) {
  const points = rows.map(row => ({ weight: Number(row.weight), date: row.date ?? row.createdAt })).filter(point => Number.isFinite(point.weight) && point.weight > 0)
  if (points.length === 0) return <div className="client-progress-chart-empty">{t('Weight trends will appear after your next check-in includes a weight.')}</div>
  const values = points.map(point => point.weight)
  const min = Math.min(...values); const max = Math.max(...values); const spread = Math.max(max - min, 1)
  const plotted = points.map((point,index) => ({ ...point, x: points.length === 1 ? 320 : 24 + index * (592 / (points.length - 1)), y: 145 - ((point.weight - min) / spread) * 105 }))
  const path = plotted.map((point,index) => (index === 0 ? 'M' : 'L') + point.x + ' ' + point.y).join(' ')
  const dateLabel = (value: unknown) => { const date = new Date(String(value ?? '')); return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US',{month:'short',day:'numeric'}).format(date) }
  return <div className="client-progress-chart"><div className="client-progress-chart-heading"><div><span className="eyebrow">{t('Weight trend')}</span><h2>{t('Progress over time')}</h2></div><span>{points.length} {t('measurements')}</span></div><svg viewBox="0 0 640 180" role="img" aria-label={t('Weight trend across check-ins')} preserveAspectRatio="none"><path className="client-chart-gridline" d="M24 50H616 M24 100H616 M24 150H616"/><path className="client-chart-line" d={path}/>{plotted.map((point,index)=><circle key={index} cx={point.x} cy={point.y} r="5"/> )}</svg><div className="client-progress-chart-axis"><span>{dateLabel(points[0].date)}</span><span>{dateLabel(points[points.length-1].date)}</span></div>{points.length===1&&<small className="client-progress-chart-note">{t('Add another check-in to see how your measurements change over time.')}</small>}</div>
}
function MyProgress() {
  const { t, language } = useLanguage()
  const query = useQuery({ queryKey: ['my','progress'], queryFn: () => apiFetch<unknown>('/my/progress') })
  if (query.isLoading) return <Loading />
  if (query.isError) return <ErrorState error={query.error} />
  const data = query.data && typeof query.data === 'object' ? query.data as Record<string,unknown> : {}
  const rows = objectItems(data.checkIns)
  const count = Number(data.totalCheckIns ?? rows.length)
  const number = (value: unknown) => value == null ? t('Not recorded') : new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US',{maximumFractionDigits:1}).format(Number(value))+' '+t('kg')
  return <Page title={t('My progress')} subtitle={t('See your check-ins and how your measurements change over time.')}>
    <ClientProgressNav />
    <section className="client-progress-hero"><div className="client-progress-hero-copy"><span className="eyebrow">{t('Your progress')}</span><h2>{count ? t('Every update tells part of your story.') : t('Your progress starts with one update.')}</h2><p>{count ? t('See your check-ins, follow your measurements, and keep your coach in the loop.') : t('Share your current weight, measurements, or a note. Your coach can use it to tailor your plan.')}</p><Link className="client-progress-primary" to="/my/checkins">{count ? t('Add a new check-in') : t('Create your first check-in')}<ChevronLeft size={16}/></Link></div><div className="client-progress-hero-visual"><span><Activity size={25}/></span><strong>{new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(count)}</strong><small>{t('check-ins shared')}</small></div></section>
    <section className="client-progress-metrics client-progress-metrics-v2"><article><span className="client-progress-metric-icon"><ClipboardList size={17}/></span><div><small>{t('Check-ins')}</small><strong>{new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(count)}</strong><em>{t('updates shared')}</em></div></article><article><span className="client-progress-metric-icon"><Activity size={17}/></span><div><small>{t('Starting weight')}</small><strong>{number(data.firstWeight)}</strong><em>{t('first recorded')}</em></div></article><article><span className="client-progress-metric-icon"><Heart size={17}/></span><div><small>{t('Current weight')}</small><strong>{number(data.currentWeight)}</strong><em>{t('latest update')}</em></div></article><article><span className="client-progress-metric-icon"><BarChart3 size={17}/></span><div><small>{t('Change')}</small><strong>{number(data.weightChange)}</strong><em>{t('since your first update')}</em></div></article></section>
    {rows.length ? <ClientProgressChart rows={rows} language={language} t={t}/> : <section className="client-progress-empty-chart"><span><BarChart3 size={21}/></span><div><strong>{t('Your progress chart will start here.')}</strong><p>{t('After your first check-in, your measurements and weight trend will appear in this space.')}</p></div><Link to="/my/checkins">{t('Share your first update')}<ChevronLeft size={15}/></Link></section>}
    <section className="client-progress-history"><div className="client-progress-history-heading"><div><span className="eyebrow">{t('A record of your journey')}</span><h2>{t('Check-in history')}</h2><p>{t('The updates you have shared with your coach.')}</p></div><Link className="client-progress-secondary" to="/my/checkins">{t('New check-in')}<Plus size={15}/></Link></div>{rows.length ? <div className="client-progress-history-list">{rows.map((item,index)=>{const value=item.date??item.createdAt;const date=new Date(String(value??''));return <article key={String(item.id??index)}><span className="client-progress-history-mark"><Activity size={17}/></span><span><strong>{value&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{dateStyle:'long'}).format(date):t('Check-in')}</strong><small>{item.weight!=null?number(item.weight):t('Progress update')}{item.status?' ? '+t(String(item.status)):''}</small></span><ChevronLeft size={16}/></article>})}</div> : <div className="client-progress-history-empty"><span>{t('Nothing recorded yet')}</span><p>{t('Your check-ins will be saved here so you can look back on your progress.')}</p></div>}</section>
  </Page>
}
function MyMealPlan() {
  const { t, language } = useLanguage()
  const query = useMyMealPlan()
  if (query.isLoading) return <Loading />
  if (query.isError && !(query.error instanceof ApiError && query.error.status === 404)) return <ErrorState error={query.error} />
  const plan = query.data && typeof query.data === 'object' ? query.data as Record<string,unknown> : null
  const number = (value: unknown) => value == null ? '—' : new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', { maximumFractionDigits: 1 }).format(Number(value))
  const pageTitle = t('My meal plan')
  if (!plan) return <Page title={pageTitle} subtitle={t('Your meals and nutrition')}><ClientTrainingNav/><section className="client-meal-empty"><span className="client-meal-empty-icon"><Salad size={24}/></span><span className="eyebrow">{t('Nutrition')}</span><h2>{t('No active meal plan')}</h2><p>{t('Your meal plan will show here when your coach shares one with you.')}</p><Link to="/my/messages" className="client-meal-empty-link"><MessageCircle size={16}/>{t('Message your coach')}</Link></section></Page>
  const meals = objectItems(plan.meals)
  const totals = plan.totals && typeof plan.totals === 'object' ? plan.totals as Record<string,unknown> : {}
  const macros: Array<[string,unknown,string,typeof Flame]> = [['Calories',totals.calories,'kcal',Flame],['Protein',totals.protein,'g',Beef],['Carbohydrates',totals.carbs,'g',Wheat],['Fat',totals.fat,'g',Droplets]]
  return <Page title={pageTitle} subtitle={t('Your meals and nutrition')}>
    <ClientTrainingNav />
    <section className="client-meal-hero"><div><span className="eyebrow">{t('Nutrition plan')}</span><h2>{String(plan.title ?? t('Your plan'))}</h2><p>{t('A clear guide to your meals and daily nutrition, prepared by your coach.')}</p></div><span className="client-meal-status"><Check size={15}/>{t(String(plan.status ?? 'Active'))}</span><span className="client-meal-hero-mark"><Salad size={27}/></span></section>
    <section className="client-meal-summary"><div className="client-meal-section-heading"><div><span className="eyebrow">{t('Daily targets')}</span><h2>{t('Nutrition at a glance')}</h2></div><span>{meals.length} {t('meals')}</span></div><div className="client-meal-macros">{macros.map(([label,value,unit,Icon])=><article key={label}><span className="client-meal-macro-icon"><Icon size={17}/></span><span className="client-meal-macro-copy"><small>{t(label)}</small><strong>{number(value)} <em>{unit}</em></strong></span></article>)}</div></section>
    <section className="client-meal-list-section"><div className="client-meal-section-heading"><div><span className="eyebrow">{t('Your schedule')}</span><h2>{t('Meals in your plan')}</h2></div><span>{meals.length} {t('meals')}</span></div>{meals.length ? <div className="client-meal-list">{meals.map((meal,index)=><article className="client-meal-card" key={String(meal.id ?? index)}><div className="client-meal-card-time"><span>{number(index + 1).padStart(2, '0')}</span><small>{String(meal.time ?? t('Meal'))}</small></div><div className="client-meal-card-main"><h3>{String(meal.name ?? t('Meal'))}</h3>{typeof meal.description === 'string' && meal.description && <p>{meal.description}</p>}<div className="client-meal-card-macros"><span>{number(meal.calories ?? 0)} {t('kcal')}</span><span>{t('Protein')} {number(meal.protein ?? 0)} {t('g')}</span><span>{t('Carbohydrates')} {number(meal.carbs ?? 0)} {t('g')}</span><span>{t('Fat')} {number(meal.fat ?? 0)} {t('g')}</span></div></div><span className="client-meal-card-icon"><Utensils size={18}/></span></article>)}</div> : <div className="client-meal-empty-inline"><Salad size={20}/><div><strong>{t('No meals have been added to this plan yet.')}</strong><p>{t('Your coach can add meals to make your plan easier to follow.')}</p></div></div>}</section>
  </Page>
}
function MyShell() {
  const navigate = useNavigate(); const location = useLocation(); const me = useMe(); const cache = useQueryClient(); const { t, language } = useLanguage(); const [drawerOpen, setDrawerOpen] = useState(false); const closeDrawer = () => setDrawerOpen(false)
  const logout = async () => { try { await apiFetch<void>(endpoints.logout, { method: 'POST', body: JSON.stringify({ refreshToken: sessionStorage.getItem('coachpulse.refreshToken') }) }) } finally { clearSession(); await clearAuthenticatedQueryCache(cache); navigate('/login', { replace: true }) } }
  const navGroups = [
    { label: t('Your journey'), to: '/my/dashboard', paths: ['/my/dashboard'], title: t('Overview'), icon: LayoutDashboard },
    { label: t('Setup'), to: '/my/onboarding', paths: ['/my/onboarding'], title: t('Getting started'), icon: ClipboardList },
    { label: t('Training'), to: '/my/program', paths: ['/my/program', '/my/workouts', '/my/meal-plan'], title: t('Your training'), icon: Dumbbell },
    { label: t('Progress and support'), to: '/my/progress', paths: ['/my/progress', '/my/checkins'], title: t('Your progress'), icon: BarChart3 },
    { label: t('Communication'), to: '/my/messages', paths: ['/my/messages', '/my/notifications'], title: t('Communication'), icon: MessageCircle },
    { label: t('Account'), to: '/my/payments', paths: ['/my/payments'], title: t('Subscription & payments'), icon: CreditCard },
  ]
  return <div className={`shell workspace-shell client-shell${drawerOpen ? ' drawer-open' : ''}`}><Button className="workspace-scrim" aria-label={t('Close navigation')} onClick={closeDrawer} tabIndex={drawerOpen ? 0 : -1} /><aside id="workspace-navigation" dir={language === 'ar' ? 'rtl' : 'ltr'} className="workspace-drawer"><div className="workspace-sidebar-brand"><Link className="brand" to="/my/dashboard" onClick={closeDrawer}>Coach<span>Pulse</span></Link><span className="client-sidebar-caption">{t('Client workspace')}</span></div><Link className="client-identity" to="/my/profile" onClick={closeDrawer}><AccountAvatar fileId={stringField(me.data, 'avatarFileId') || ''} name={me.data?.name || 'Client'} /><span><strong>{me.data?.name || t('Your account')}</strong><small>{t('Client')}</small></span><ChevronLeft size={16} aria-hidden="true" /></Link><nav className="client-nav-groups" aria-label={t('Workspace navigation')}>{navGroups.map(({label,to,paths,title,icon:Icon})=>{const active=paths.some(path=>location.pathname===path||location.pathname.startsWith(path+'/'));return <div className="client-nav-group" key={label}><span className="client-nav-label">{label}</span><NavLink to={to} title={title} end={to==='/my/dashboard'} onClick={closeDrawer} className={active?'active':undefined}><Icon size={18} aria-hidden="true"/><span>{title}</span><ChevronLeft size={14} className="client-nav-arrow" aria-hidden="true"/></NavLink></div>})}</nav><footer className="client-drawer-footer"><div className="client-support-copy"><span className="client-support-mark"><MessageCircle size={17}/></span><span><strong>{t('Need help?')}</strong><small>{t('Message your coach anytime.')}</small></span></div><Link to="/my/messages" aria-label={t('Messages')} title={t('Messages')} onClick={closeDrawer}><ChevronLeft size={16}/></Link></footer></aside><main dir={language === 'ar' ? 'rtl' : 'ltr'}><WorkspaceTopbar name={me.data?.name || 'Client'} role="Client" avatarFileId={stringField(me.data, 'avatarFileId') || ''} accountPath="/my/profile" onLogout={() => void logout()} onToggleDrawer={() => setDrawerOpen(value => !value)} onToggleSidebar={() => undefined} drawerOpen={drawerOpen} collapsed={false} /><Routes><Route path="dashboard" element={<MyDashboard />} /><Route path="onboarding" element={<OnboardingPage />} /><Route path="profile" element={<ClientProfile />} /><Route path="progress" element={<MyProgress />} /><Route path="program" element={<MyProgram />} /><Route path="workouts" element={<WorkoutLogsPage />} /><Route path="meal-plan" element={<><MyMealPlan /><MealLogAction /></>} /><Route path="checkins" element={<CheckInsPage />} /><Route path="payments" element={<ClientBillingPage />} /><Route path="payment/return" element={<PaymobPaymentReturn />} /><Route path="messages" element={<ClientMessages />} /><Route path="notifications" element={<NotificationCenter />} /><Route path="*" element={<Navigate to="dashboard" replace />} /></Routes></main></div>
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
    finally { clearSession(); await clearAuthenticatedQueryCache(cache); navigate('/login', { replace: true }) }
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

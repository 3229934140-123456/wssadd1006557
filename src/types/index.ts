export interface Patient {
  id: string
  name: string
  gender: '男' | '女'
  age: number
  avatar: string
  currentAligner: number
  totalAligners: number
  nextAligner: number
  nextAlignerCount: number
  expectedNextVisit: string
  phone: string
  startDate: string
  caseType: string
  doctorName: string
  adviceStatus: AdviceItem[]
  distributionHistory: DistributionRecord[]
  pendingAdvice: boolean
  alignerStatus: 'onTrack' | 'delayed' | 'suspended'
  lastVisitDate: string
}

export interface AdviceItem {
  id: string
  type: 'rephoto' | 'occlusion' | 'attachment' | 'stripping' | 'fitCheck' | 'other'
  label: string
  completed: boolean
  note?: string
  createdAt: string
}

export interface DistributionRecord {
  id: string
  patientId: string
  alignerStart: number
  alignerEnd: number
  count: number
  status: 'pending' | 'approved' | 'partial' | 'suspended'
  submittedBy: string
  submittedAt: string
  reviewedBy?: string
  reviewedAt?: string
  doctorNote?: string
  frontDeskNote?: string
  hasPendingAdvice: boolean
}

export interface DistributionOrder {
  id: string
  patientId: string
  patientName: string
  patientGender: '男' | '女'
  patientAge: number
  avatar: string
  alignerStart: number
  alignerEnd: number
  count: number
  status: 'pending' | 'approved' | 'partial' | 'suspended'
  submittedBy: string
  submittedAt: string
  reviewedBy?: string
  reviewedAt?: string
  doctorNote?: string
  frontDeskNote?: string
  pendingAdvices: AdviceItem[]
  urgency: 'normal' | 'urgent'
}

export type ReviewAction = 'approve' | 'partial' | 'suspend'

export interface DoctorProfile {
  id: string
  name: string
  title: string
  hospital: string
  department: string
  avatar: string
  totalPatients: number
  pendingReviews: number
  upcomingVisits: number
}

export interface ReminderRecord {
  id: string
  patientId: string
  patientName: string
  type: 'upcomingVisit' | 'overduePickup'
  message: string
  createdAt: string
  status: 'pending' | 'completed'
}

export const ADVICE_TYPE_LABELS: Record<AdviceItem['type'], string> = {
  rephoto: '重拍照片',
  occlusion: '检查咬合',
  attachment: '附件重粘',
  stripping: '片切处理',
  fitCheck: '牙套贴合检查',
  other: '其他'
}

export const STATUS_LABELS: Record<DistributionOrder['status'], string> = {
  pending: '待审核',
  approved: '已通过',
  partial: '仅发一副',
  suspended: '已暂停'
}

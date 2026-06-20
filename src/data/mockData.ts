import { Patient, DistributionOrder, DoctorProfile, AdviceItem, ReminderRecord } from '../types'

const patientNames = ['张明华', '李婷婷', '王浩然', '刘雨欣', '陈嘉豪', '杨子涵', '赵思远', '黄诗琪', '周俊杰', '吴梦洁', '郑凯文', '孙雅婷', '钱宇航', '许佳怡', '冯子轩']

const generateAdvices = (hasPending: boolean): AdviceItem[] => {
  const allAdvices: AdviceItem[] = [
    { id: 'a1', type: 'rephoto', label: '重拍口内照片', completed: true, createdAt: '2026-06-01' },
    { id: 'a2', type: 'occlusion', label: '检查咬合关系', completed: !hasPending, createdAt: '2026-06-05' },
    { id: 'a3', type: 'attachment', label: '附件重粘（左上4）', completed: hasPending ? false : true, createdAt: '2026-06-10' },
    { id: 'a4', type: 'fitCheck', label: '牙套贴合检查', completed: true, createdAt: '2026-06-08' }
  ]
  return allAdvices
}

export const mockPatients: Patient[] = patientNames.map((name, index) => {
  const isDelayed = index % 5 === 1
  const hasPendingAdvice = index % 3 === 1
  const current = Math.floor(Math.random() * 20) + 5
  const total = 30 + Math.floor(Math.random() * 20)
  const visitDate = new Date()
  visitDate.setDate(visitDate.getDate() + (index % 7 === 0 ? 2 : index % 7 === 1 ? 7 : 14 + Math.floor(Math.random() * 14)))
  
  return {
    id: `p${index + 1}`,
    name,
    gender: index % 2 === 0 ? '女' : '男',
    age: 18 + Math.floor(Math.random() * 25),
    avatar: `https://picsum.photos/id/${100 + index}/200/200`,
    currentAligner: current,
    totalAligners: total,
    nextAligner: current + 1,
    nextAlignerCount: index % 4 === 0 ? 2 : 4,
    expectedNextVisit: visitDate.toISOString(),
    phone: `138${String(10000000 + index).slice(-8)}`,
    startDate: `2025-${String(Math.floor(Math.random() * 6) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
    caseType: ['隐适美', '时代天使', '正雅'][index % 3],
    doctorName: '李医生',
    adviceStatus: generateAdvices(hasPendingAdvice),
    distributionHistory: [
      {
        id: `d${index}1`,
        patientId: `p${index + 1}`,
        alignerStart: 1,
        alignerEnd: 4,
        count: 4,
        status: 'approved',
        submittedBy: '护士小王',
        submittedAt: `2026-05-01`,
        reviewedBy: '李医生',
        reviewedAt: `2026-05-01`,
        hasPendingAdvice: false
      }
    ],
    pendingAdvice: hasPendingAdvice,
    alignerStatus: isDelayed ? 'delayed' : 'onTrack',
    lastVisitDate: `2026-0${(index % 5) + 1}-${(index % 28) + 1}`
  }
})

export const mockOrders: DistributionOrder[] = [
  {
    id: 'o1',
    patientId: 'p2',
    patientName: '李婷婷',
    patientGender: '女',
    patientAge: 26,
    avatar: 'https://picsum.photos/id/101/200/200',
    alignerStart: 9,
    alignerEnd: 12,
    count: 4,
    status: 'pending',
    submittedBy: '护士小王',
    submittedAt: '2026-06-20T09:30:00',
    pendingAdvices: [
      { id: 'a1', type: 'attachment', label: '附件重粘（左上4）', completed: false, createdAt: '2026-06-10' },
      { id: 'a2', type: 'occlusion', label: '检查咬合关系', completed: false, createdAt: '2026-06-15' }
    ],
    urgency: 'urgent',
    frontDeskNote: '患者下周要出差，希望尽快领取'
  },
  {
    id: 'o2',
    patientId: 'p4',
    patientName: '刘雨欣',
    patientGender: '女',
    patientAge: 22,
    avatar: 'https://picsum.photos/id/103/200/200',
    alignerStart: 15,
    alignerEnd: 18,
    count: 4,
    status: 'pending',
    submittedBy: '护士小张',
    submittedAt: '2026-06-20T10:15:00',
    pendingAdvices: [],
    urgency: 'normal'
  },
  {
    id: 'o3',
    patientId: 'p5',
    patientName: '陈嘉豪',
    patientGender: '男',
    patientAge: 31,
    avatar: 'https://picsum.photos/id/104/200/200',
    alignerStart: 7,
    alignerEnd: 8,
    count: 2,
    status: 'pending',
    submittedBy: '护士小王',
    submittedAt: '2026-06-19T16:45:00',
    pendingAdvices: [
      { id: 'a1', type: 'fitCheck', label: '牙套贴合检查', completed: false, createdAt: '2026-06-18' }
    ],
    urgency: 'normal',
    frontDeskNote: '患者反映最近一副牙套有些松动'
  },
  {
    id: 'o4',
    patientId: 'p7',
    patientName: '赵思远',
    patientGender: '男',
    patientAge: 19,
    avatar: 'https://picsum.photos/id/106/200/200',
    alignerStart: 12,
    alignerEnd: 15,
    count: 4,
    status: 'pending',
    submittedBy: '护士小李',
    submittedAt: '2026-06-20T08:20:00',
    pendingAdvices: [
      { id: 'a1', type: 'rephoto', label: '重拍口内照片', completed: false, createdAt: '2026-06-19' }
    ],
    urgency: 'normal'
  },
  {
    id: 'o5',
    patientId: 'p1',
    patientName: '张明华',
    patientGender: '男',
    patientAge: 28,
    avatar: 'https://picsum.photos/id/100/200/200',
    alignerStart: 11,
    alignerEnd: 14,
    count: 4,
    status: 'approved',
    submittedBy: '护士小王',
    submittedAt: '2026-06-18T14:30:00',
    reviewedBy: '李医生',
    reviewedAt: '2026-06-18T15:00:00',
    pendingAdvices: [],
    urgency: 'normal',
    doctorNote: '正常发放，注意佩戴时间'
  }
]

export const mockDoctor: DoctorProfile = {
  id: 'doc1',
  name: '李明远',
  title: '副主任医师',
  hospital: '市口腔医院',
  department: '正畸科',
  avatar: 'https://picsum.photos/id/1005/200/200',
  totalPatients: 42,
  pendingReviews: 4,
  upcomingVisits: 8
}

export const mockReminders: ReminderRecord[] = [
  {
    id: 'r1',
    patientId: 'p3',
    patientName: '王浩然',
    type: 'upcomingVisit',
    message: '距离复诊还有3天，牙套尚未领取',
    createdAt: '2026-06-20T09:00:00',
    status: 'pending'
  },
  {
    id: 'r2',
    patientId: 'p6',
    patientName: '杨子涵',
    type: 'overduePickup',
    message: '已超过预计领取日期2天',
    createdAt: '2026-06-19T10:00:00',
    status: 'completed'
  }
]

export const getPatientById = (id: string): Patient | undefined => {
  return mockPatients.find(p => p.id === id)
}

export const getOrderById = (id: string): DistributionOrder | undefined => {
  return mockOrders.find(o => o.id === id)
}

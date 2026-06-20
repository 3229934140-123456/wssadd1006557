import React, { useState, useEffect } from 'react'
import { View, Text, Image, Button } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import { Patient, AdviceItem, DistributionRecord, STATUS_LABELS } from '../../types'
import { getPatientById } from '../../data/mockData'
import { formatDate, getDaysDiff, getAlignerRangeText } from '../../utils/format'
import AlignProgress from '../../components/AlignProgress'
import StatusBadge from '../../components/StatusBadge'
import styles from './index.module.scss'

const PatientDetailPage: React.FC = () => {
  const router = useRouter()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [adviceList, setAdviceList] = useState<AdviceItem[]>([])

  const patientId = router.params.id as string

  useEffect(() => {
    if (patientId) {
      const data = getPatientById(patientId)
      if (data) {
        setPatient(data)
        setAdviceList(data.adviceStatus)
        console.log('[PatientDetail] 加载患者详情:', data.name)
      }
    }
  }, [patientId])

  const toggleAdvice = (adviceId: string) => {
    setAdviceList(prev => prev.map(item => {
      if (item.id === adviceId) {
        const newCompleted = !item.completed
        console.log('[PatientDetail] 切换医嘱状态:', item.label, newCompleted ? '已完成' : '未完成')
        return { ...item, completed: newCompleted }
      }
      return item
    }))
  }

  const handleRemind = () => {
    if (!patient) return
    
    const visitDays = getDaysDiff(patient.expectedNextVisit)
    console.log('[PatientDetail] 发起复诊提醒:', patient.name, visitDays)
    
    Taro.showModal({
      title: '确认发起提醒',
      content: `将通知客服跟进「${patient.name}」的牙套领取事宜，距离复诊还有${visitDays}天`,
      confirmText: '确认发送',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({
            title: '已通知客服跟进',
            icon: 'success',
            duration: 2000
          })
        }
      }
    })
  }

  if (!patient) {
    return (
      <View style={{ padding: 100, textAlign: 'center', color: '#999' }}>
        <Text>加载中...</Text>
      </View>
    )
  }

  const pendingCount = adviceList.filter(a => !a.completed).length
  const visitDays = getDaysDiff(patient.expectedNextVisit)
  const isUrgent = visitDays <= 7 && visitDays >= 0

  return (
    <View className={styles.container}>
      <View className={styles.patientCard}>
        <View className={styles.patientHeader}>
          <Image className={styles.avatar} src={patient.avatar} mode='aspectFill' />
          <View className={styles.patientInfo}>
            <Text className={styles.name}>{patient.name}</Text>
            <Text className={styles.meta}>
              {patient.gender} · {patient.age}岁 · {patient.phone}
            </Text>
            <Text className={styles.meta}>
              主治医师：{patient.doctorName}
            </Text>
            <View className={styles.caseType}>{patient.caseType}</View>
          </View>
        </View>
        
        <View className={styles.patientStats}>
          <View className={styles.stat}>
            <Text className={styles.statValue}>{patient.currentAligner}</Text>
            <Text className={styles.statLabel}>当前佩戴</Text>
          </View>
          <View className={styles.stat}>
            <Text className={styles.statValue}>{patient.totalAligners}</Text>
            <Text className={styles.statLabel}>总计副数</Text>
          </View>
          <View className={styles.stat}>
            <Text className={styles.statValue} style={{ color: isUrgent ? '#FF9800' : 'inherit' }}>
              {visitDays > 0 ? `${visitDays}天` : visitDays === 0 ? '今天' : `${Math.abs(visitDays)}天前`}
            </Text>
            <Text className={styles.statLabel}>距复诊</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>矫治进度</Text>
          <StatusBadge 
            status={patient.alignerStatus} 
            text={patient.alignerStatus === 'onTrack' ? '进度正常' : '进度滞后'} 
          />
        </View>
        <View className={styles.progressSection}>
          <AlignProgress
            current={patient.currentAligner}
            total={patient.totalAligners}
            next={patient.nextAligner}
            nextCount={patient.nextAlignerCount}
            status={patient.alignerStatus}
          />
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>医嘱状态</Text>
          <Text className={styles.sectionBadge}>
            {pendingCount > 0 ? `${pendingCount}项待完成` : '全部完成'}
          </Text>
        </View>
        
        <View className={styles.adviceList}>
          {adviceList.map(advice => (
            <View key={advice.id} className={styles.adviceItem}>
              <View
                className={classnames(
                  styles.checkbox,
                  advice.completed && styles.checkboxChecked
                )}
                onClick={() => toggleAdvice(advice.id)}
              >
                {advice.completed && <Text>✓</Text>}
              </View>
              <View className={styles.adviceContent}>
                <Text className={classnames(
                  styles.adviceLabel,
                  advice.completed && styles.adviceCompleted
                )}>
                  {advice.label}
                </Text>
                <Text className={styles.adviceMeta}>
                  创建于 {advice.createdAt}
                  {advice.completed && ' · 已完成'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>发放历史</Text>
          <Text className={styles.sectionBadge}>共 {patient.distributionHistory.length} 次</Text>
        </View>
        
        {patient.distributionHistory.length > 0 ? (
          <View className={styles.timeline}>
            {patient.distributionHistory.map((record: DistributionRecord, index: number) => (
              <View key={record.id} className={styles.timelineItem}>
                <View className={classnames(
                  styles.timelineDot,
                  record.status !== 'approved' && styles.timelineDotPending
                )} />
                <View className={styles.timelineContent}>
                  <View className={styles.timelineHeader}>
                    <Text className={styles.timelineTitle}>
                      发放 {getAlignerRangeText(record.alignerStart, record.alignerEnd)}
                    </Text>
                    <Text className={classnames(styles.timelineStatus, styles.statusApproved)}>
                      {STATUS_LABELS[record.status]}
                    </Text>
                  </View>
                  <Text className={styles.timelineMeta}>
                    {formatDate(record.submittedAt)} · {record.submittedBy}提交
                  </Text>
                  {record.doctorNote && (
                    <Text className={styles.timelineMeta} style={{ marginTop: 8, color: '#1E88E5' }}>
                      医生备注：{record.doctorNote}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className={styles.emptyHistory}>
            <Text>暂无发放记录</Text>
          </View>
        )}
      </View>

      <View className={styles.bottomBar}>
        <Button
          className={classnames(styles.remindBtn, pendingCount === 0 && styles.remindBtnDisabled)}
          onClick={handleRemind}
        >
          🔔 一键提醒客服跟进
        </Button>
      </View>
    </View>
  )
}

export default PatientDetailPage

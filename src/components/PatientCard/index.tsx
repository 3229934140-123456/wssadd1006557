import React from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import { Patient } from '../../types'
import { formatDate, getDaysDiff } from '../../utils/format'
import AlignProgress from '../AlignProgress'
import StatusBadge from '../StatusBadge'
import styles from './index.module.scss'

interface PatientCardProps {
  patient: Patient
  showAdviceAlert?: boolean
}

const PatientCard: React.FC<PatientCardProps> = ({ patient, showAdviceAlert = true }) => {
  const visitDays = getDaysDiff(patient.expectedNextVisit)
  const isVisitUrgent = visitDays <= 3
  
  const handleClick = () => {
    console.log('[PatientCard] 点击患者:', patient.id, patient.name)
    Taro.navigateTo({
      url: `/pages/patient-detail/index?id=${patient.id}`
    })
  }

  const pendingAdvices = patient.adviceStatus.filter(a => !a.completed)

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <Image className={styles.avatar} src={patient.avatar} mode='aspectFill' />
        <View className={styles.info}>
          <View className={styles.nameRow}>
            <Text className={styles.name}>{patient.name}</Text>
            <Text className={styles.genderAge}>{patient.gender} · {patient.age}岁</Text>
            {patient.alignerStatus === 'delayed' && (
              <StatusBadge status='delayed' text='进度滞后' />
            )}
          </View>
          <View className={styles.metaRow}>
            <Text className={styles.caseType}>{patient.caseType}</Text>
            <Text className={styles.visitInfo}>开始于 {formatDate(patient.startDate)}</Text>
          </View>
        </View>
      </View>

      {showAdviceAlert && pendingAdvices.length > 0 && (
        <View className={styles.adviceAlert}>
          <Text className={styles.alertIcon}>⚠</Text>
          <View className={styles.alertContent}>
            <Text className={styles.alertTitle}>有待完成的医嘱</Text>
            <Text className={styles.alertItems}>
              {pendingAdvices.map(a => a.label).join('、')}
            </Text>
          </View>
        </View>
      )}

      <View className={styles.progressSection}>
        <AlignProgress
          current={patient.currentAligner}
          total={patient.totalAligners}
          next={patient.nextAligner}
          nextCount={patient.nextAlignerCount}
          status={patient.alignerStatus}
          showDetails={false}
        />
      </View>

      <View className={styles.footer}>
        <View className={styles.visitDate}>
          <Text className={styles.visitLabel}>预计复诊：</Text>
          <Text className={classnames(styles.visitValue, isVisitUrgent && styles.visitValueUrgent)}>
            {formatDate(patient.expectedNextVisit)}
            {isVisitUrgent && `（${visitDays}天后）`}
          </Text>
        </View>
        <Text className={styles.action}>查看详情 →</Text>
      </View>
    </View>
  )
}

export default PatientCard

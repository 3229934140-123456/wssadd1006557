import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import { getProgressPercent } from '../../utils/format'
import styles from './index.module.scss'

interface AlignProgressProps {
  current: number
  total: number
  next?: number
  nextCount?: number
  status?: 'onTrack' | 'delayed' | 'suspended'
  showDetails?: boolean
}

const AlignProgress: React.FC<AlignProgressProps> = ({
  current,
  total,
  next,
  nextCount,
  status = 'onTrack',
  showDetails = true
}) => {
  const percent = getProgressPercent(current, total)

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <Text className={styles.title}>矫治进度</Text>
        <Text className={styles.progressText}>{percent}%</Text>
      </View>
      
      <View className={styles.progressBar}>
        <View
          className={classnames(
            styles.progressFill,
            status === 'delayed' && styles.progressFillDelayed
          )}
          style={{ width: `${percent}%` }}
        />
      </View>

      <View className={styles.milestones}>
        <Text className={classnames(styles.milestone, current <= 1 && styles.currentMilestone)}>第1副</Text>
        <Text className={classnames(styles.milestone, Math.abs(current - Math.floor(total / 2)) <= 2 && styles.currentMilestone)}>第{Math.floor(total / 2)}副</Text>
        <Text className={classnames(styles.milestone, current >= total && styles.currentMilestone)}>第{total}副</Text>
      </View>

      {showDetails && (
        <View className={styles.details}>
          <View className={styles.detailItem}>
            <Text className={styles.detailLabel}>当前佩戴</Text>
            <Text className={classnames(styles.detailValue, styles.detailValuePrimary)}>第{current}副</Text>
          </View>
          {next && (
            <View className={styles.detailItem}>
              <Text className={styles.detailLabel}>下次发放</Text>
              <Text className={styles.detailValue}>
                第{next}-{next + (nextCount || 4) - 1}副
              </Text>
            </View>
          )}
          <View className={styles.detailItem}>
            <Text className={styles.detailLabel}>总计</Text>
            <Text className={styles.detailValue}>{total}副</Text>
          </View>
        </View>
      )}
    </View>
  )
}

export default AlignProgress

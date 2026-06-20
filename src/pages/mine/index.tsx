import React, { useState } from 'react'
import { View, Text, Image, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import { mockDoctor, mockReminders, mockPatients } from '../../data/mockData'
import { ReminderRecord } from '../../types'
import { formatDate, getDaysDiff } from '../../utils/format'
import styles from './index.module.scss'

const MinePage: React.FC = () => {
  const [reminders, setReminders] = useState<ReminderRecord[]>(
    mockReminders.filter(r => r.status === 'pending')
  )

  const handleRemind = (reminder: ReminderRecord) => {
    console.log('[MinePage] 发起提醒:', reminder.patientId, reminder.patientName)
    
    Taro.showModal({
      title: '确认发起提醒',
      content: `将通知客服跟进「${reminder.patientName}」的${reminder.type === 'upcomingVisit' ? '复诊提醒' : '牙套领取'}事宜`,
      confirmText: '确认发送',
      success: (res) => {
        if (res.confirm) {
          setReminders(prev => prev.filter(r => r.id !== reminder.id))
          Taro.showToast({
            title: '已通知客服跟进',
            icon: 'success',
            duration: 2000
          })
          console.log('[MinePage] 提醒已发送:', reminder.id)
        }
      }
    })
  }

  const handleMenuItemClick = (item: string) => {
    console.log('[MinePage] 点击菜单项:', item)
    Taro.showToast({
      title: `${item}功能开发中`,
      icon: 'none'
    })
  }

  const menuItems = [
    { icon: '🔔', label: '通知设置' },
    { icon: '📊', label: '数据统计' },
    { icon: '⚙️', label: '系统设置' },
    { icon: 'ℹ️', label: '关于我们' }
  ]

  const upcomingPatients = mockPatients.filter(p => {
    const diff = getDaysDiff(p.expectedNextVisit)
    return diff >= 0 && diff <= 7 && !p.pendingAdvice
  }).slice(0, 5)

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.doctorInfo}>
          <Image className={styles.avatar} src={mockDoctor.avatar} mode='aspectFill' />
          <View className={styles.info}>
            <Text className={styles.name}>{mockDoctor.name}</Text>
            <Text className={styles.title}>{mockDoctor.title}</Text>
            <Text className={styles.hospital}>{mockDoctor.hospital} · {mockDoctor.department}</Text>
          </View>
        </View>
      </View>

      <View className={styles.statsSection}>
        <Text className={styles.statsTitle}>今日概览</Text>
        <View className={styles.statsGrid}>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{mockDoctor.totalPatients}</Text>
            <Text className={styles.statLabel}>在治患者</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{mockDoctor.pendingReviews}</Text>
            <Text className={styles.statLabel}>待审核发放</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{mockDoctor.upcomingVisits}</Text>
            <Text className={styles.statLabel}>近期复诊</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>待跟进提醒</Text>
          <Text className={styles.sectionAction}>共 {reminders.length} 条</Text>
        </View>

        {reminders.length > 0 ? (
          reminders.map(reminder => (
            <View key={reminder.id} className={styles.reminderCard}>
              <View className={styles.reminderInfo}>
                <Text className={styles.reminderName}>{reminder.patientName}</Text>
                <Text className={styles.reminderMessage}>{reminder.message}</Text>
              </View>
              <Button
                className={classnames(styles.reminderBtn, reminder.status === 'completed' && styles.reminderBtnDone)}
                onClick={() => handleRemind(reminder)}
              >
                提醒客服
              </Button>
            </View>
          ))
        ) : (
          <View className={styles.emptyReminder}>
            <Text>暂无需要跟进的提醒</Text>
          </View>
        )}
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>近期复诊患者</Text>
          <Text className={styles.sectionAction}>{formatDate(new Date().toISOString())}</Text>
        </View>

        {upcomingPatients.map(patient => (
          <View
            key={patient.id}
            className={styles.reminderCard}
            onClick={() => {
              Taro.navigateTo({
                url: `/pages/patient-detail/index?id=${patient.id}`
              })
            }}
          >
            <View className={styles.reminderInfo}>
              <Text className={styles.reminderName}>{patient.name}</Text>
              <Text className={styles.reminderMessage}>
                {formatDate(patient.expectedNextVisit)} 复诊（{getDaysDiff(patient.expectedNextVisit)}天后）
              </Text>
            </View>
            <Text style={{ color: '#1E88E5', fontSize: '24rpx' }}>查看 →</Text>
          </View>
        ))}
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>设置</Text>
        <View className={styles.menuList}>
          {menuItems.map(item => (
            <View
              key={item.label}
              className={styles.menuItem}
              onClick={() => handleMenuItemClick(item.label)}
            >
              <View className={styles.menuIcon}>{item.icon}</View>
              <Text className={styles.menuText}>{item.label}</Text>
              <Text className={styles.menuArrow}>›</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}

export default MinePage

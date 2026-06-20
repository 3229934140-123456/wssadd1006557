import React, { useState } from 'react'
import { View, Text, Image, Button, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import { DistributionOrder, ReviewAction, STATUS_LABELS } from '../../types'
import { formatDateTime, getAlignerRangeText, getRelativeTime } from '../../utils/format'
import StatusBadge from '../StatusBadge'
import styles from './index.module.scss'

interface OrderCardProps {
  order: DistributionOrder
  onReview?: (orderId: string, action: ReviewAction, note: string) => void
  showActions?: boolean
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onReview, showActions = true }) => {
  const [showNoteInput, setShowNoteInput] = useState(false)
  const [note, setNote] = useState('')
  const [pendingAction, setPendingAction] = useState<ReviewAction | null>(null)

  const handleAction = (action: ReviewAction) => {
    console.log('[OrderCard] 点击审核操作:', order.id, action)
    
    if (action === 'suspend' || action === 'partial') {
      setPendingAction(action)
      setShowNoteInput(true)
      return
    }
    
    if (order.pendingAdvices.length > 0) {
      Taro.showModal({
        title: '有待完成医嘱',
        content: `该患者有${order.pendingAdvices.length}项待完成医嘱，确定要发放吗？`,
        confirmText: '继续发放',
        confirmColor: '#F44336',
        success: (res) => {
          if (res.confirm) {
            onReview?.(order.id, action, note)
          }
        }
      })
    } else {
      onReview?.(order.id, action, note)
    }
  }

  const handleConfirmWithNote = () => {
    if (pendingAction) {
      console.log('[OrderCard] 确认审核:', pendingAction, '备注:', note)
      onReview?.(order.id, pendingAction, note)
      setShowNoteInput(false)
      setPendingAction(null)
      setNote('')
    }
  }

  const handleCancelNote = () => {
    setShowNoteInput(false)
    setPendingAction(null)
    setNote('')
  }

  const isPending = order.status === 'pending'

  return (
    <View className={styles.card}>
      <View className={styles.header}>
        <Image className={styles.avatar} src={order.avatar} mode='aspectFill' />
        <View className={styles.info}>
          <View className={styles.nameRow}>
            <Text className={styles.name}>{order.patientName}</Text>
            <Text className={styles.ageGender}>
              {order.patientGender} · {order.patientAge}岁
            </Text>
            <StatusBadge status={order.status} text={STATUS_LABELS[order.status]} />
            {order.urgency === 'urgent' && (
              <StatusBadge status='urgent' text='加急' />
            )}
          </View>
          <View className={styles.metaRow}>
            {order.urgency === 'urgent' && <View className={styles.urgentDot} />}
            <Text>提交人：{order.submittedBy}</Text>
            <Text>·</Text>
            <Text>{getRelativeTime(order.submittedAt)}</Text>
          </View>
        </View>
      </View>

      <View className={styles.alignerInfo}>
        <View className={styles.alignerRow}>
          <Text className={styles.alignerLabel}>申请发放</Text>
          <View>
            <Text className={styles.alignerValue}>
              {getAlignerRangeText(order.alignerStart, order.alignerEnd)}
            </Text>
            <Text className={styles.countBadge}>共{order.count}副</Text>
          </View>
        </View>
      </View>

      {order.pendingAdvices.length > 0 && (
        <View className={styles.adviceSection}>
          <Text className={styles.adviceTitle}>
            <Text style={{ fontSize: '24rpx' }}>⚠</Text>
            待完成医嘱（{order.pendingAdvices.length}项）
          </Text>
          <View className={styles.adviceList}>
            {order.pendingAdvices.map(advice => (
              <View key={advice.id} className={styles.adviceItem}>
                <Text className={styles.adviceIcon}>◦</Text>
                <Text>{advice.label}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {order.frontDeskNote && (
        <View className={styles.noteSection}>
          <Text className={styles.noteLabel}>前台备注</Text>
          <Text className={styles.noteText}>{order.frontDeskNote}</Text>
        </View>
      )}

      {order.doctorNote && (
        <View className={styles.noteSection}>
          <Text className={styles.noteLabel}>医生备注</Text>
          <Text className={styles.noteText}>{order.doctorNote}</Text>
        </View>
      )}

      {order.reviewedAt && (
        <View className={styles.submitInfo}>
          <Text>审核人：{order.reviewedBy}</Text>
          <Text>审核时间：{formatDateTime(order.reviewedAt)}</Text>
        </View>
      )}

      {showActions && isPending && !showNoteInput && (
        <View className={styles.actions}>
          <Button
            className={classnames(styles.actionBtn, styles.suspendBtn)}
            onClick={() => handleAction('suspend')}
          >
            暂停发放
          </Button>
          <Button
            className={classnames(styles.actionBtn, styles.partialBtn)}
            onClick={() => handleAction('partial')}
          >
            仅发一副
          </Button>
          <Button
            className={classnames(styles.actionBtn, styles.approveBtn)}
            onClick={() => handleAction('approve')}
          >
            允许发放
          </Button>
        </View>
      )}

      {showNoteInput && (
        <View className={styles.noteSection}>
          <Text className={styles.noteLabel}>
            请填写{pendingAction === 'suspend' ? '暂停' : '仅发一副'}原因（前台可见）
          </Text>
          <Input
            placeholder='请输入说明...'
            value={note}
            onInput={(e) => setNote(e.detail.value)}
            style={{
              height: '72rpx',
              border: '1rpx solid #E5E7EB',
              borderRadius: '12rpx',
              padding: '0 16rpx',
              marginTop: '16rpx',
              fontSize: '28rpx'
            }}
          />
          <View className={styles.actions} style={{ marginTop: '24rpx' }}>
            <Button
              className={classnames(styles.actionBtn, styles.suspendBtn)}
              onClick={handleCancelNote}
            >
              取消
            </Button>
            <Button
              className={classnames(styles.actionBtn, styles.approveBtn)}
              onClick={handleConfirmWithNote}
            >
              确认
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}

export default OrderCard

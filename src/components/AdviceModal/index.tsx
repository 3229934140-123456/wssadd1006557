import React, { useState } from 'react'
import { View, Text, Image, Button } from '@tarojs/components'
import classnames from 'classnames'
import { AdviceItem, DistributionOrder } from '../../types'
import { getAlignerRangeText } from '../../utils/format'
import styles from './index.module.scss'

interface AdviceModalProps {
  visible: boolean
  order: DistributionOrder | null
  onClose: () => void
  onConfirm: (orderId: string, action: 'proceed' | 'markDone') => void
}

const AdviceModal: React.FC<AdviceModalProps> = ({ visible, order, onClose, onConfirm }) => {
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set())

  if (!visible || !order) return null

  const handleToggleItem = (itemId: string) => {
    const newSet = new Set(completedItems)
    if (newSet.has(itemId)) {
      newSet.delete(itemId)
    } else {
      newSet.add(itemId)
    }
    setCompletedItems(newSet)
    console.log('[AdviceModal] 切换医嘱完成状态:', itemId, newSet.size)
  }

  const handleProceed = () => {
    console.log('[AdviceModal] 确认继续发放:', order.id)
    onConfirm(order.id, 'proceed')
    setCompletedItems(new Set())
  }

  const handleMarkDone = () => {
    console.log('[AdviceModal] 标记已处理并发放:', order.id)
    onConfirm(order.id, 'markDone')
    setCompletedItems(new Set())
  }

  const allCompleted = completedItems.size === order.pendingAdvices.length

  return (
    <View className={styles.mask} onClick={onClose}>
      <View className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <View className={styles.header}>
          <View className={styles.warningIcon}>⚠</View>
          <Text className={styles.title}>有待完成医嘱</Text>
          <Text className={styles.subtitle}>请确认以下事项是否已处理</Text>
        </View>

        <View className={styles.content}>
          <View className={styles.patientInfo}>
            <Image className={styles.patientAvatar} src={order.avatar} mode='aspectFill' />
            <View>
              <Text className={styles.patientName}>{order.patientName}</Text>
              <Text className={styles.alignerInfo}>
                申请发放：{getAlignerRangeText(order.alignerStart, order.alignerEnd)}（{order.count}副）
              </Text>
            </View>
          </View>

          <Text className={styles.sectionTitle}>
            待完成医嘱
            <Text className={styles.countBadge}>{order.pendingAdvices.length}项</Text>
          </Text>

          <View className={styles.adviceList}>
            {order.pendingAdvices.map((advice: AdviceItem) => (
              <View key={advice.id} className={styles.adviceItem}>
                <View
                  className={classnames(
                    styles.checkbox,
                    completedItems.has(advice.id) && styles.checkboxChecked
                  )}
                  onClick={() => handleToggleItem(advice.id)}
                >
                  {completedItems.has(advice.id) && <Text>✓</Text>}
                </View>
                <View className={styles.adviceContent}>
                  <Text className={styles.adviceLabel}>{advice.label}</Text>
                  <Text className={styles.adviceDate}>创建于 {advice.createdAt}</Text>
                </View>
              </View>
            ))}
          </View>

          {allCompleted && (
            <View className={styles.importantNote}>
              <Text className={styles.noteText}>
                ✓ 所有医嘱已确认处理完成，可以安全发放
              </Text>
            </View>
          )}

          {!allCompleted && (
            <View className={styles.importantNote}>
              <Text className={styles.noteText}>
                ⚠ 仍有{order.pendingAdvices.length - completedItems.size}项医嘱未完成，强行发放可能影响矫治效果
              </Text>
            </View>
          )}

          <View className={styles.actions}>
            <Button className={classnames(styles.actionBtn, styles.cancelBtn)} onClick={onClose}>
              返回修改
            </Button>
            {allCompleted ? (
              <Button className={classnames(styles.actionBtn, styles.confirmBtn)} onClick={handleMarkDone}>
                确认发放
              </Button>
            ) : (
              <Button className={classnames(styles.actionBtn, styles.dangerBtn)} onClick={handleProceed}>
                仍要发放
              </Button>
            )}
          </View>
        </View>
      </View>
    </View>
  )
}

export default AdviceModal

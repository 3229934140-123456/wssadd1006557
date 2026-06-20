import React, { useState, useEffect } from 'react'
import { View, Text } from '@tarojs/components'
import Taro, { usePullDownRefresh } from '@tarojs/taro'
import classnames from 'classnames'
import { DistributionOrder, ReviewAction } from '../../types'
import { mockOrders } from '../../data/mockData'
import OrderCard from '../../components/OrderCard'
import AdviceModal from '../../components/AdviceModal'
import styles from './index.module.scss'

const ReviewPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'reviewed'>('pending')
  const [orders, setOrders] = useState<DistributionOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [showAdviceModal, setShowAdviceModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<DistributionOrder | null>(null)
  const [pendingAction, setPendingAction] = useState<ReviewAction | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  usePullDownRefresh(() => {
    loadData().then(() => {
      Taro.stopPullDownRefresh()
    })
  })

  const loadData = async () => {
    console.log('[ReviewPage] 加载审核数据')
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 500))
    setOrders(mockOrders)
    setLoading(false)
  }

  const pendingOrders = orders.filter(o => o.status === 'pending')
    .sort((a, b) => {
      if (a.urgency === 'urgent' && b.urgency !== 'urgent') return -1
      if (a.urgency !== 'urgent' && b.urgency === 'urgent') return 1
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    })

  const reviewedOrders = orders.filter(o => o.status !== 'pending')
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())

  const displayOrders = activeTab === 'pending' ? pendingOrders : reviewedOrders

  const handleReview = (orderId: string, action: ReviewAction, note: string) => {
    const order = orders.find(o => o.id === orderId)
    if (!order) return

    console.log('[ReviewPage] 处理审核:', orderId, action, note)

    if (action === 'approve' && order.pendingAdvices.length > 0) {
      setSelectedOrder(order)
      setPendingAction(action)
      setShowAdviceModal(true)
      return
    }

    submitReview(orderId, action, note)
  }

  const handleAdviceConfirm = (orderId: string, actionType: 'proceed' | 'markDone') => {
    console.log('[ReviewPage] 医嘱弹窗确认:', orderId, actionType)
    setShowAdviceModal(false)
    if (pendingAction) {
      submitReview(orderId, pendingAction, actionType === 'markDone' ? '医嘱已确认处理' : '')
    }
    setSelectedOrder(null)
    setPendingAction(null)
  }

  const submitReview = (orderId: string, action: ReviewAction, note: string) => {
    const statusMap: Record<ReviewAction, DistributionOrder['status']> = {
      approve: 'approved',
      partial: 'partial',
      suspend: 'suspended'
    }

    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status: statusMap[action],
          reviewedBy: '李医生',
          reviewedAt: new Date().toISOString(),
          doctorNote: note || undefined
        }
      }
      return o
    }))

    const actionLabels = {
      approve: '允许发放',
      partial: '仅发一副',
      suspend: '暂停发放'
    }

    Taro.showToast({
      title: `已${actionLabels[action]}`,
      icon: 'success',
      duration: 2000
    })

    console.log('[ReviewPage] 审核完成:', orderId, statusMap[action])
  }

  return (
    <View className={styles.container}>
      <View className={styles.tabBar}>
        <View
          className={classnames(styles.tabItem, activeTab === 'pending' && styles.tabItemActive)}
          onClick={() => setActiveTab('pending')}
        >
          <Text>待审核</Text>
          {pendingOrders.length > 0 && (
            <View className={styles.badge}>{pendingOrders.length}</View>
          )}
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'reviewed' && styles.tabItemActive)}
          onClick={() => setActiveTab('reviewed')}
        >
          <Text>已审核</Text>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.listHeader}>
          <Text className={styles.listTitle}>
            {activeTab === 'pending' ? '待审核发放' : '已审核记录'}
          </Text>
          <Text className={styles.listCount}>共 {displayOrders.length} 条</Text>
        </View>

        {loading ? (
          <View className={styles.loading}>加载中...</View>
        ) : displayOrders.length > 0 ? (
          displayOrders.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              onReview={handleReview}
              showActions={activeTab === 'pending'}
            />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📝</Text>
            <Text className={styles.emptyTitle}>
              {activeTab === 'pending' ? '暂无待审核申请' : '暂无审核记录'}
            </Text>
            <Text className={styles.emptyDesc}>
              {activeTab === 'pending' ? '护士提交发放申请后会在这里显示' : '您审核的记录会在这里显示'}
            </Text>
          </View>
        )}
      </View>

      <AdviceModal
        visible={showAdviceModal}
        order={selectedOrder}
        onClose={() => {
          setShowAdviceModal(false)
          setSelectedOrder(null)
          setPendingAction(null)
        }}
        onConfirm={handleAdviceConfirm}
      />
    </View>
  )
}

export default ReviewPage

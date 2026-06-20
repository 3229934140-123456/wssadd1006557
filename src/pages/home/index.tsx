import React, { useState, useEffect, useMemo } from 'react'
import { View, Text, Input, ScrollView } from '@tarojs/components'
import Taro, { usePullDownRefresh } from '@tarojs/taro'
import classnames from 'classnames'
import { Patient } from '../../types'
import { mockPatients, mockOrders, mockDoctor } from '../../data/mockData'
import { formatDate } from '../../utils/format'
import PatientCard from '../../components/PatientCard'
import styles from './index.module.scss'

const HomePage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([])
  const [searchText, setSearchText] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [loading, setLoading] = useState(false)

  const filters = [
    { key: 'all', label: '全部' },
    { key: 'pendingAdvice', label: '待处理医嘱' },
    { key: 'delayed', label: '进度滞后' },
    { key: 'upcomingVisit', label: '近期复诊' }
  ]

  const pendingReviews = mockOrders.filter(o => o.status === 'pending').length
  const today = new Date()
  const upcomingVisits = mockPatients.filter(p => {
    const visitDate = new Date(p.expectedNextVisit)
    const diff = (visitDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    return diff <= 7 && diff >= 0
  }).length

  useEffect(() => {
    loadData()
  }, [])

  usePullDownRefresh(() => {
    loadData().then(() => {
      Taro.stopPullDownRefresh()
    })
  })

  const loadData = async () => {
    console.log('[HomePage] 加载患者数据')
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 500))
    setPatients(mockPatients)
    setLoading(false)
  }

  const filteredPatients = useMemo(() => {
    let result = [...patients]

    if (searchText) {
      result = result.filter(p => 
        p.name.includes(searchText) || p.phone.includes(searchText)
      )
    }

    switch (activeFilter) {
      case 'pendingAdvice':
        result = result.filter(p => p.pendingAdvice)
        break
      case 'delayed':
        result = result.filter(p => p.alignerStatus === 'delayed')
        break
      case 'upcomingVisit':
        result = result.filter(p => {
          const visitDate = new Date(p.expectedNextVisit)
          const diff = (visitDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
          return diff <= 7 && diff >= 0
        })
        break
    }

    return result.sort((a, b) => {
      const diffA = new Date(a.expectedNextVisit).getTime()
      const diffB = new Date(b.expectedNextVisit).getTime()
      return diffA - diffB
    })
  }, [patients, searchText, activeFilter])

  const handleFilterChange = (key: string) => {
    console.log('[HomePage] 切换筛选:', key)
    setActiveFilter(key)
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return '早上好'
    if (hour < 18) return '下午好'
    return '晚上好'
  }

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.greeting}>
          <Text className={styles.greetingText}>
            {getGreeting()}，{mockDoctor.name}医生
          </Text>
          <Text className={styles.dateText}>{formatDate(new Date().toISOString())}</Text>
        </View>
        
        <View className={styles.statsRow}>
          <View className={styles.statCard}>
            <Text className={styles.statValue}>{pendingReviews}</Text>
            <Text className={styles.statLabel}>待审核发放</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statValue}>{upcomingVisits}</Text>
            <Text className={styles.statLabel}>7天内复诊</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statValue}>{patients.length}</Text>
            <Text className={styles.statLabel}>在治患者</Text>
          </View>
        </View>
      </View>

      <View className={styles.contentArea}>
        <View className={styles.searchSection}>
          <View className={styles.searchBar}>
            <Text className={styles.searchIcon}>🔍</Text>
            <Input
              className={styles.searchInput}
              placeholder='搜索患者姓名或电话'
              value={searchText}
              onInput={(e) => setSearchText(e.detail.value)}
            />
          </View>

          <ScrollView className={styles.filterTabs} scrollX>
            {filters.map(filter => (
              <View
                key={filter.key}
                className={classnames(
                  styles.filterTab,
                  activeFilter === filter.key && styles.filterTabActive
                )}
                onClick={() => handleFilterChange(filter.key)}
              >
                {filter.label}
              </View>
            ))}
          </ScrollView>
        </View>

        <View className={styles.listSection}>
          <View className={styles.listHeader}>
            <Text className={styles.listTitle}>
              {activeFilter === 'all' ? '全部患者' : filters.find(f => f.key === activeFilter)?.label}
            </Text>
            <Text className={styles.listCount}>共 {filteredPatients.length} 人</Text>
          </View>

          {loading ? (
            <View className={styles.loading}>加载中...</View>
          ) : filteredPatients.length > 0 ? (
            filteredPatients.map(patient => (
              <PatientCard key={patient.id} patient={patient} />
            ))
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📋</Text>
              <Text className={styles.emptyText}>暂无符合条件的患者</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  )
}

export default HomePage

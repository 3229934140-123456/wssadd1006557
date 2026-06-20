import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import styles from './index.module.scss'

interface StatusBadgeProps {
  status: 'pending' | 'approved' | 'partial' | 'suspended' | 'urgent' | 'normal' | 'onTrack' | 'delayed'
  text: string
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text }) => {
  return (
    <View className={classnames(styles.badge, styles[status])}>
      <Text>{text}</Text>
    </View>
  )
}

export default StatusBadge

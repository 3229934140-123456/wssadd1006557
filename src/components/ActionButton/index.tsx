import React from 'react'
import { View, Text, Button } from '@tarojs/components'
import classnames from 'classnames'
import styles from './index.module.scss'

interface ActionButtonProps {
  text: string
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'default' | 'outline' | 'ghost'
  size?: 'small' | 'medium' | 'large'
  icon?: string
  block?: boolean
  disabled?: boolean
  onClick?: () => void
}

const ActionButton: React.FC<ActionButtonProps> = ({
  text,
  type = 'primary',
  size = 'medium',
  icon,
  block = false,
  disabled = false,
  onClick
}) => {
  return (
    <Button
      className={classnames(
        styles.button,
        styles[size],
        styles[type],
        block && styles.block,
        disabled && styles.disabled
      )}
      disabled={disabled}
      onClick={onClick}
    >
      {icon && <Text className={styles.icon}>{icon}</Text>}
      <Text>{text}</Text>
    </Button>
  )
}

export default ActionButton

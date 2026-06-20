export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/review/index',
    'pages/mine/index',
    'pages/patient-detail/index',
    'pages/distribution-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1E88E5',
    navigationBarTitleText: '矫治追踪',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F7FA'
  },
  tabBar: {
    color: '#666666',
    selectedColor: '#1E88E5',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '患者'
      },
      {
        pagePath: 'pages/review/index',
        text: '审核'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})

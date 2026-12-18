import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'Autoware 中文学习手册',
  description:
    'Autoware 中文学习手册：从学习整理的角度整合架构设计、安装、仿真、教程、参考设计与数据集六个方向的知识，并提供交互式知识图谱与学习路线。',
  base: process.env.BASE_PATH || '/',
  cleanUrls: true,
  appearance: true,
  lastUpdated: false,
  ignoreDeadLinks: false,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#3f2ee3' }],
    ['meta', { name: 'author', content: 'Autoware 中文学习手册' }],
    [
      'meta',
      {
        name: 'keywords',
        content:
          'Autoware, 自动驾驶, ROS 2, 学习手册, 架构设计, 安装, 仿真, 教程, 参考设计, 数据集, 知识图谱'
      }
    ]
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Autoware 中文学习手册',

    nav: [
      { text: '首页', link: '/' },
      { text: '架构设计', link: '/architecture/', activeMatch: '^/architecture/' },
      { text: '安装', link: '/installation/', activeMatch: '^/installation/' },
      { text: '仿真', link: '/simulation/', activeMatch: '^/simulation/' },
      { text: '教程', link: '/tutorials/', activeMatch: '^/tutorials/' },
      { text: '参考设计', link: '/reference-design/', activeMatch: '^/reference-design/' },
      { text: '数据集', link: '/datasets/', activeMatch: '^/datasets/' },
      { text: '知识图谱', link: '/knowledge/', activeMatch: '^/knowledge/' }
    ],

    sidebar: {
      '/architecture/': [
        {
          text: '一、架构设计',
          items: [
            { text: '架构总览', link: '/architecture/' },
            { text: '核心概念与仓库模型', link: '/architecture/concepts-repos' },
            { text: '架构 2.0：生成器—选择器', link: '/architecture/architecture-v2' },
            { text: '组件栈（上）：传感、地图、定位、感知', link: '/architecture/components-environment' },
            { text: '组件栈（下）：规划、控制、车辆接口', link: '/architecture/components-planning' },
            { text: '接口设计', link: '/architecture/interfaces' },
            { text: '启动与运行架构', link: '/architecture/launch-runtime' }
          ]
        }
      ],

      '/installation/': [
        {
          text: '二、安装',
          items: [
            { text: '安装总览与路线选择', link: '/installation/' },
            { text: 'Docker 安装（Universe）', link: '/installation/docker' },
            { text: '源码安装（Universe）', link: '/installation/source' },
            { text: 'Autoware Core 安装', link: '/installation/core' },
            { text: '地图、模型与数据准备', link: '/installation/artifacts' },
            { text: '开发者设置、工具与部署', link: '/installation/settings' }
          ]
        }
      ],

      '/simulation/': [
        {
          text: '三、仿真',
          items: [
            { text: '仿真总览与选型', link: '/simulation/' },
            {
              text: '规划仿真',
              collapsed: false,
              items: [
                { text: '车道行驶主流程', link: '/simulation/planning/lane-driving' },
                { text: '基础场景', link: '/simulation/planning/basic-scenarios' },
                { text: '进阶场景', link: '/simulation/planning/advanced-scenarios' }
              ]
            },
            { text: 'CLI 与 Autoware Launch GUI', link: '/simulation/launch-gui' },
            { text: 'Rosbag 回放仿真', link: '/simulation/rosbag-replay' },
            { text: '数字孪生仿真：AWSIM', link: '/simulation/awsim' },
            { text: '场景仿真与评测（延伸）', link: '/simulation/scenario-eval' }
          ]
        }
      ],

      '/tutorials/': [
        {
          text: '四、教程',
          items: [
            { text: '教程总览与阅读地图', link: '/tutorials/' },
            {
              text: '实车集成',
              collapsed: false,
              items: [
                { text: '总体流程与仓库', link: '/tutorials/integration/overview' },
                { text: '车辆/传感器模型与标定', link: '/tutorials/integration/vehicle-sensor' },
                { text: '车辆接口', link: '/tutorials/integration/vehicle-interface' },
                { text: '建图与地图', link: '/tutorials/integration/maps' },
                { text: '启动、调参与评测', link: '/tutorials/integration/launch-tuning' }
              ]
            },
            { text: '模型训练与部署', link: '/tutorials/ml-models' },
            { text: '开发与调试技巧', link: '/tutorials/dev-debug' }
          ]
        }
      ],

      '/reference-design/': [
        {
          text: '五、参考设计',
          items: [
            { text: '参考设计总览与选型', link: '/reference-design/' },
            { text: '指南与示例平台', link: '/reference-design/guidelines' },
            { text: '指标与参考硬件', link: '/reference-design/metrics-hardware' }
          ]
        }
      ],

      '/datasets/': [
        {
          text: '六、数据集',
          items: [
            { text: '数据集总览与使用方式', link: '/datasets/' },
            { text: '数据集详解与下载', link: '/datasets/catalog' },
            { text: '数据匿名化与共享', link: '/datasets/anonymization' }
          ]
        }
      ],

      '/knowledge/': [
        {
          text: '七、知识索引',
          items: [
            { text: '知识图谱与六方向精要', link: '/knowledge/' },
            { text: '学习路线', link: '/knowledge/roadmap' },
            { text: '官方文档全景索引', link: '/knowledge/official-index' },
            { text: '术语速查表', link: '/knowledge/glossary' },
            { text: '命令与场景速查卡', link: '/knowledge/cheatsheet' }
          ]
        }
      ]
    },

    outline: {
      level: [2, 3],
      label: '本页大纲'
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    darkModeSwitchLabel: '外观',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',
    langMenuLabel: '语言',
    externalLinkIcon: true,

    footer: {
      message:
        '学习整理站点，非官方文档；内容以 Autoware 官方文档为准（docs.autoware.org）。每页末尾附原始文档引用。',
      copyright: 'Autoware Documentation © The Autoware Foundation · 中文学习整理'
    }
  }
})

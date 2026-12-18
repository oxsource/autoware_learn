export interface DatasetDownload {
  label: string
  url: string
  note?: string
}

export interface DatasetItem {
  id: string
  name: string
  en: string
  sensors: string[]
  contents: string[]
  formats: string[]
  size: string
  downloads: DatasetDownload[]
  replayNotes: string[]
  page: string
  docsUrl: string
}

const DOCS = 'https://docs.autoware.org/main'

export const datasets: DatasetItem[] = [
  {
    id: 'istanbul',
    name: '伊斯坦布尔开放数据集',
    en: 'Istanbul Open Dataset',
    sensors: [
      'Applanix POS LVX GNSS/INS System',
      'Hesai Pandar XT32 LiDAR'
    ],
    contents: [
      '点云地图：完整点云、角点特征点云、面特征点云（0.2 m / 0.5 m 体素降采样）',
      'ROS 2 bag（与建图数据同步采集）',
      '原始数据：PCAP 点云与 GNSS/INS txt',
      '传感器标定与 /tf_static'
    ],
    formats: ['PCD', 'ROS 2 bag', 'PCAP'],
    size: '以 Google Drive 实际文件为准',
    downloads: [
      {
        label: '点云地图（Google Drive）',
        url: 'https://drive.google.com/drive/folders/1_jiQod4lO6-V2NDEr3d-M3XF_Nqmc0Xf?usp=drive_link'
      },
      {
        label: 'ROS 2 bag（Google Drive）',
        url: 'https://drive.google.com/drive/folders/17zXiBeYlM90gQ5hV6EAWaoBTnNFoVPML?usp=drive_link'
      },
      {
        label: '原始采集数据（Google Drive）',
        url: 'https://drive.google.com/drive/folders/1HmWYkxF5XvVCR27R8W7ZqO7An4HlJ6lD?usp=drive_link'
      }
    ],
    replayNotes: [
      '路线覆盖 Galata Bridge、Eurasia Tunnel、Bosphorus Bridge 等城市与高速路段',
      '关键 topic 含 /pandar_points、/applanix/lvx_client/*、/tf_static、/clock 等',
      '定位性能评测报告见官方讨论区：https://github.com/orgs/autowarefoundation/discussions/5135'
    ],
    page: '/datasets/catalog',
    docsUrl: `${DOCS}/datasets/`
  },
  {
    id: 'bus-odd',
    name: 'Bus-ODD 数据集（ISUZU 巴士）',
    en: 'Bus-ODD (ISUZU bus) Dataset',
    sensors: [
      '1 × Velodyne VLP16',
      '2 × Velodyne VLP32C',
      'Applanix POS LV 120 GNSS/INS',
      '3 × Lucid Vision Triton 5.4MP 相机（左、右、前）',
      '车辆状态报告'
    ],
    contents: [
      '多段压缩 ROS 2 bag（all-sensors-bag1..6，以及 20 km/h、30 km/h 行驶片段）',
      '传感器静态变换 /tf',
      'Applanix 原始消息：NavigationPerformanceGsof50、NavigationSolutionGsof49'
    ],
    formats: ['ROS 2 bag（压缩）', 'applanix_msgs'],
    size: '整包约 10.9 GB',
    downloads: [
      {
        label: '整包下载（AWS CLI）',
        url: 's3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/',
        note: 'aws s3 sync <url> ./2022-08-22_leo_drive_isuzu_bags --no-sign-request'
      },
      {
        label: '查看文件列表',
        url: 's3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/',
        note: 'aws s3 ls <url> --no-sign-request'
      }
    ],
    replayNotes: [
      '回放 Applanix 原始消息前，需要 clone autowarefoundation/applanix 并 colcon build --packages-select applanix_msgs',
      '还需 source Autoware Universe 工作空间，再 source ~/applanix_ws/install/setup.bash',
      '可只下载单个 bag：aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/all-sensors-bag1_compressed/ ./all-sensors-bag1_compressed --no-sign-request'
    ],
    page: '/datasets/catalog',
    docsUrl: `${DOCS}/datasets/`
  },
  {
    id: 'autocore',
    name: 'AutoCore.ai 激光雷达数据集',
    en: 'AutoCore.ai LiDAR Dataset',
    sensors: ['Ouster OS1-64 LiDAR'],
    contents: [
      'ROS 2 bag 文件',
      '同一时段采集的 PCAP 文件（两者时长略有差异）'
    ],
    formats: ['ROS 2 bag', 'PCAP'],
    size: '约 553 MB',
    downloads: [
      {
        label: '直接下载 zip（S3）',
        url: 'https://autoware-files.s3.us-west-2.amazonaws.com/recordings/bags/Lidar_Data_220414_bag_pcap.zip'
      }
    ],
    replayNotes: [
      '数据背景见 autoware_universe#562 讨论：https://github.com/autowarefoundation/autoware_universe/issues/562#issuecomment-1102662448',
      '下载后解压即可获得 bag 与 pcap，可用 Autoware rosbag 回放流程测试'
    ],
    page: '/datasets/catalog',
    docsUrl: `${DOCS}/datasets/`
  }
]

export function datasetById(id: string): DatasetItem | undefined {
  return datasets.find((dataset) => dataset.id === id)
}

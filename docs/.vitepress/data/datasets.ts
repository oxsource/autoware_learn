export interface DatasetDownload {
  label: string
  url: string
  note?: string
}

export interface DatasetTopic {
  name: string
  type: string
  note?: string
}

export interface DatasetMessage {
  title: string
  detail: string
}

export interface DatasetCommand {
  label: string
  code: string
}

export interface DatasetItem {
  id: string
  name: string
  en: string
  provider: string
  tag: string
  color: string
  sensors: string[]
  contents: string[]
  formats: string[]
  size: string
  downloads: DatasetDownload[]
  commands: DatasetCommand[]
  topics: DatasetTopic[]
  messages: DatasetMessage[]
  replayNotes: string[]
  cautions: string[]
  page: string
  catalogAnchor: string
  docsUrl: string
}

const DOCS = 'https://docs.autoware.org/main'

export const datasets: DatasetItem[] = [
  {
    id: 'istanbul',
    name: '伊斯坦布尔开放数据集',
    en: 'Istanbul Open Dataset',
    provider: 'Leo Drive · 建图套件',
    tag: '建图 + 回放完整度最高',
    color: '#3f2ee3',
    sensors: [
      '1 × Applanix POS LVX GNSS/INS System',
      '1 × Hesai Pandar XT32 LiDAR',
      '标定通过 /tf_static 提供'
    ],
    contents: [
      '点云地图：完整点云、角点特征点云、面特征点云（0.2 m / 0.5 m 体素降采样）',
      '与建图数据同步采集的 ROS 2 bag',
      '原始采集数据：PCAP 点云 + 特征匹配后的 GNSS/INS txt',
      '官方定位评测报告（2024-08-28）'
    ],
    formats: ['PCD', 'ROS 2 bag', 'PCAP + txt'],
    size: '官方未给出固定整包大小（以 Google Drive 文件为准）',
    downloads: [
      {
        label: '点云地图（Google Drive）',
        url: 'https://drive.google.com/drive/folders/1_jiQod4lO6-V2NDEr3d-M3XF_Nqmc0Xf?usp=drive_link',
        note: '完整点云 / 角点特征 / 面特征，0.2 m 与 0.5 m 体素降采样'
      },
      {
        label: 'ROS 2 bag（Google Drive）',
        url: 'https://drive.google.com/drive/folders/17zXiBeYlM90gQ5hV6EAWaoBTnNFoVPML?usp=drive_link',
        note: '与建图数据同步采集，可把点云地图与 GNSS/INS 视为真值参考'
      },
      {
        label: '原始采集数据（Google Drive）',
        url: 'https://drive.google.com/drive/folders/1HmWYkxF5XvVCR27R8W7ZqO7An4HlJ6lD?usp=drive_link',
        note: 'PCAP 点云与特征匹配后的 GNSS/INS txt'
      },
      {
        label: '定位性能评测报告（GitHub Discussion #5135）',
        url: 'https://github.com/orgs/autowarefoundation/discussions/5135',
        note: '报告日期 2024-08-28'
      }
    ],
    commands: [
      {
        label: '下载后先检查 bag 元信息（确认实际 topic 与时长）',
        code: `source /opt/ros/$ROS_DISTRO/setup.bash
ros2 bag info <YOUR_BAG_DIRECTORY>`
      }
    ],
    topics: [
      {
        name: '/applanix/lvx_client/autoware_orientation',
        type: 'autoware_sensing_msgs/msg/GnssInsOrientationStamped',
        note: 'GNSS/INS 姿态，可用于定位初始化/朝向'
      },
      {
        name: '/applanix/lvx_client/imu_raw',
        type: 'sensor_msgs/msg/Imu',
        note: '9 轴 INS 输出，ENU 坐标系，yaw 表示传感器朝向'
      },
      {
        name: '/localization/twist_estimator/twist_with_covariance',
        type: 'geometry_msgs/msg/TwistWithCovarianceStamped',
        note: '官方 topic 表所列；说明段落写作 /applanix/lvx_client/twist_with_covariance，回放前用 ros2 bag info 核对'
      },
      {
        name: '/applanix/lvx_client/odom',
        type: 'nav_msgs/msg/Odometry',
        note: '传感器相对驱动起点的位姿（GeographicLib::LocalCartesian），不是轮速里程计'
      },
      {
        name: '/applanix/lvx_client/gnss/fix',
        type: 'sensor_msgs/msg/NavSatFix',
        note: '纬度/经度/高度；高度为 WGS84 椭球高'
      },
      {
        name: '/clock',
        type: 'rosgraph_msgs/msg/Clock',
        note: '回放时提供仿真时钟'
      },
      {
        name: '/pandar_points',
        type: 'sensor_msgs/msg/PointCloud2',
        note: 'Hesai Pandar XT32 点云'
      },
      {
        name: '/tf_static',
        type: 'tf2_msgs/msg/TFMessage',
        note: '传感器标定静态变换'
      }
    ],
    messages: [
      {
        title: '传感器驱动与消息来源',
        detail:
          'GNSS/INS 使用 autowarefoundation/applanix 采集；LiDAR 使用 tier4/nebula（官方文档固定到提交 6d55141）采集；除自有消息外均为标准 ROS 2 消息类型。'
      },
      {
        title: 'odom 不是轮速里程计',
        detail:
          '/applanix/lvx_client/odom 是 Applanix 驱动从启动点起算的传感器位姿（GeographicLib::LocalCartesian），不能当作车辆轮速里程计使用。'
      },
      {
        title: '路线与真值假设',
        detail:
          '路线覆盖 Galata Bridge、Eurasia Tunnel（长隧道且高程变化大）、2nd Bosphorus Bridge、Kagithane-Bomonti Tunnel、高架、路口、高速与密集城区；因点云地图与 bag 同步采集，官方建议可将其点云地图与 GNSS/INS 数据作为该 rosbag 的真值参考。'
      }
    ],
    replayNotes: [
      '将 ROS 2 bag 下载到本地后，先 source Autoware Universe 工作空间，再用 logging_simulator 回放；具体启动参数见 S6',
      '首选用 /applanix/lvx_client/gnss/fix 与点云地图验证定位，再对照官方 #5135 报告',
      '原始 PCAP/txt 用于自定义建图/算法复现，不是直接可回放的 ROS 2 bag'
    ],
    cautions: [
      'Istanbul 数据目录与文件名以 Google Drive 为准；官方未给出统一解压目录名',
      '官方 topic 表与正文中 twist_with_covariance 话题命名不一致，务必用 ros2 bag info 核对实际话题后再重映射'
    ],
    page: '/datasets/catalog',
    catalogAnchor: 'istanbul',
    docsUrl: `${DOCS}/datasets/`
  },
  {
    id: 'bus-odd',
    name: 'Bus-ODD 数据集（ISUZU 巴士）',
    en: 'Bus-ODD (ISUZU bus) Dataset',
    provider: 'Leo Drive · Bus ODD 项目',
    tag: '多传感器整车数据',
    color: '#0891b2',
    sensors: [
      '1 × Velodyne VLP16',
      '2 × Velodyne VLP32C',
      '1 × Applanix POS LV 120 GNSS/INS',
      '3 × Lucid Vision Triton 5.4MP 相机（左、右、前）',
      '车辆状态报告（vehicle status report）'
    ],
    contents: [
      '多段压缩 ROS 2 bag：all-sensors-bag1..6_compressed，以及 driving_20_kmh、driving_30_kmh 片段',
      '传感器之间的静态变换 /tf',
      '标准 NavSatFix GNSS 数据 + Applanix 原始消息（NavigationPerformanceGsof50、NavigationSolutionGsof49）',
      '车辆状态报告'
    ],
    formats: ['压缩 ROS 2 bag', 'applanix_msgs', 'sensor_msgs/NavSatFix'],
    size: '整包约 10.9 GB',
    downloads: [
      {
        label: '整包下载（AWS S3 · 约 10.9 GB）',
        url: 's3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/',
        note: 'aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/ ./2022-08-22_leo_drive_isuzu_bags --no-sign-request'
      },
      {
        label: '查看 S3 文件列表',
        url: 's3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/',
        note: 'aws s3 ls s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/ --no-sign-request'
      },
      {
        label: '只下载单个 bag（示例：bag1）',
        url: 's3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/all-sensors-bag1_compressed/',
        note: 'aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/all-sensors-bag1_compressed/ ./all-sensors-bag1_compressed --no-sign-request'
      }
    ],
    commands: [
      {
        label: '安装并构建 applanix_msgs（回放原始 Applanix 消息前必需）',
        code: `mkdir -p ~/applanix_ws/src && cd ~/applanix_ws/src
git clone https://github.com/autowarefoundation/applanix.git
cd ~/applanix_ws
colcon build --symlink-install --packages-select applanix_msgs
source ~/applanix_ws/install/setup.bash`
      },
      {
        label: '下载整包（需先安装 AWS CLI；无需 AWS 账号）',
        code: `aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/ ./2022-08-22_leo_drive_isuzu_bags --no-sign-request`
      },
      {
        label: '列出可用 bag 片段',
        code: `aws s3 ls s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/ --no-sign-request`
      },
      {
        label: '只下载 all-sensors-bag1_compressed',
        code: `aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/all-sensors-bag1_compressed/ ./all-sensors-bag1_compressed --no-sign-request`
      }
    ],
    topics: [],
    messages: [
      {
        title: 'NavSatFix：标准 GNSS 消息',
        detail: 'GNSS 数据以 sensor_msgs/msg/NavSatFix 提供。'
      },
      {
        title: 'applanix_msgs：Applanix 原始消息',
        detail:
          '数据集还包含 applanix_msgs/msg/NavigationPerformanceGsof50 与 applanix_msgs/msg/NavigationSolutionGsof49；回放前必须构建并 source applanix_msgs 包，否则 ros2 bag play 无法识别这些消息类型。'
      },
      {
        title: '/tf：传感器静态变换',
        detail: '数据包含 /tf 话题，提供传感器之间的静态变换。'
      },
      {
        title: '官方未提供完整 topic 表',
        detail:
          '官方数据集页面只列出传感器、消息类型与 /tf；各 bag 的实际 topic 名与帧率请下载后使用 ros2 bag info 查看，不要自行猜测。'
      }
    ],
    replayNotes: [
      '先安装 AWS CLI，再按需整包或单 bag 下载；整包约 10.9 GB，注意磁盘与下载时间',
      '必须构建并 source applanix_msgs，同时 source Autoware Universe 工作空间',
      '回放顺序：terminal 1 启动 logging_simulator（加载合适地图/参数）→ terminal 2 source 两个工作空间 → ros2 bag play <bag_dir>',
      '单 bag 适合验证链路的快速尝试；all-sensors-bag1..6 与 20/30 km/h 片段可按研究目标选择'
    ],
    cautions: [
      '不构建 applanix_msgs 直接回放会因未知消息类型失败或丢失 Applanix 原始消息',
      '车辆状态报告与相机数据包含在数据集中，但官方未在数据集页给出所有 topic 的逐条映射；需自行 ros2 bag info',
      'S3 命令中的 $ 提示符只是官方终端展示；复制时不要带 $'
    ],
    page: '/datasets/catalog',
    catalogAnchor: 'bus-odd',
    docsUrl: `${DOCS}/datasets/`
  },
  {
    id: 'autocore',
    name: 'AutoCore.ai 激光雷达数据集',
    en: 'AutoCore.ai LiDAR Dataset',
    provider: 'AutoCore.ai',
    tag: '轻量 · 单一 LiDAR',
    color: '#7c3aed',
    sensors: ['Ouster OS1-64 LiDAR'],
    contents: [
      'ROS 2 bag 文件',
      '同一时段录制的 PCAP 文件（两者起止时长略有差异）'
    ],
    formats: ['ROS 2 bag', 'PCAP'],
    size: '约 553 MB（zip）',
    downloads: [
      {
        label: '直接下载 zip（S3 · 约 553 MB）',
        url: 'https://autoware-files.s3.us-west-2.amazonaws.com/recordings/bags/Lidar_Data_220414_bag_pcap.zip',
        note: 'Windows/Linux 可直接浏览器或 wget 下载'
      },
      {
        label: '数据背景讨论（autoware_universe#562）',
        url: 'https://github.com/autowarefoundation/autoware_universe/issues/562#issuecomment-1102662448'
      }
    ],
    commands: [
      {
        label: '下载并解压',
        code: `wget https://autoware-files.s3.us-west-2.amazonaws.com/recordings/bags/Lidar_Data_220414_bag_pcap.zip
unzip Lidar_Data_220414_bag_pcap.zip`
      }
    ],
    topics: [],
    messages: [
      {
        title: 'Ouster OS1-64 LiDAR',
        detail: '数据集提供 Ouster OS1-64 的 PCAP 与 ROS 2 bag 文件；两者在同一时段录制，但时长略有差异。'
      },
      {
        title: '官方未提供 topic 表',
        detail:
          '官方数据集页面没有列出该 bag 的 topic 名称/消息类型；解压后请用 ros2 bag info 查看 topic，再判断如何重映射到 Autoware sensing 输入。'
      }
    ],
    replayNotes: [
      '数据集只含单一 LiDAR，没有完整 GNSS/INS、相机与车辆接口，不适合直接断言全栈定位/规划性能',
      '解压后先用 ros2 bag info 核对 bag 的 topic、帧率与时长，再通过 logging_simulator 或 rosbag 回放验证',
      'PCAP 可用于离线解析/回放对比；与 ROS 2 bag 时长略有差异，比较时先按时间戳对齐'
    ],
    cautions: [
      '数据包约 553 MB 是官方给出的 zip 大小，解压后体积以实际为准',
      '仅单一 LiDAR 数据，使用前明确你的验证目标（驱动、点云预处理、感知输入等）'
    ],
    page: '/datasets/catalog',
    catalogAnchor: 'autocore',
    docsUrl: `${DOCS}/datasets/`
  }
]

export function datasetById(id: string): DatasetItem | undefined {
  return datasets.find((dataset) => dataset.id === id)
}

// 全部为 mock 数据:园区 / 出入口 / 账号 / 预约单 / 访客信息。
// 园区名称、出入口、地址为演示占位(待提供真实值),不代表真实业务数据。
// 日期按「今天 ± N 天」生成,保证每次打开都能演示「当日 / 非当日 / 超 2 周」等规则。

export const DAY = 24 * 60 * 60 * 1000

export function dayAt(offset) {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + offset)
  return d
}
const pad = n => String(n).padStart(2, '0')
export const fmtSlash = d => `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`
export const fmtShort = d => `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fmtCn = d => `${d.getFullYear()}年${pad(d.getMonth() + 1)}月${pad(d.getDate())}日`

// PRD 边界值:只能在泰国的两个园区内检查数据权限
export const PARKS = [
  {
    value: 'TH01', label: '泰国园区一', code: 'TH01',
    address: 'HHA Industrial Park, 123 Eastern Seaboard, Rayong, Thailand 21180',
    gates: [{ value: 'east', label: '东门' }, { value: 'north', label: '北门' }],
    departments: ['显示事业部', '营销部']
  },
  {
    value: 'TH02', label: '泰国园区二', code: 'TH02',
    address: '88 Amata City, Mueang, Chonburi, Thailand 20000',
    gates: [{ value: 'main', label: '正门' }, { value: 'south', label: '南门' }],
    departments: ['研发中心', '品质保证部']
  }
]
export const parkOf = value => PARKS.find(p => p.value === value)

// 演示账号:数据权限 = 可作业的园区
export const ACCOUNTS = [
  { id: 'multi', name: '安保 A', desc: '双园区权限(园区一、园区二)', parks: ['TH01', 'TH02'] },
  { id: 'single', name: '安保 B', desc: '单园区权限(仅园区二)', parks: ['TH02'] },
  { id: 'none', name: '安保 C', desc: '有页面权限,无任何园区数据权限', parks: [] }
]

export const STATUS = {
  approving: { label: '审批中' },
  approved: { label: '已通过' },
  rejected: { label: '已拒绝' },
  expired: { label: '已超期' }
}

// 访客测试身份(查询页三要素)
export const DEMO_VISITOR = { name: '陈明翰', phone4: '5678', id4: '0018' }

// offset:来访日期相对今天的天数;applied:申请先后(小 = 更早)
const RAW = [
  { n: '001', park: 'TH01', offset: 0, status: 'approved', visitor: '陈明翰', company: '无限进步', dept: '显示事业部', host: 'zhansna', people: 10, cars: 2, applied: 1, me: true },
  { n: '002', park: 'TH01', offset: 0, status: 'approved', visitor: '李四', company: 'VinFast', dept: '营销部', host: 'guoxr', people: 4, cars: 1, applied: 2 },
  { n: '003', park: 'TH02', offset: 0, status: 'approved', visitor: '王五', company: '海信显示', dept: '研发中心', host: 'zhangyd', people: 2, cars: 0, applied: 3 },
  { n: '004', park: 'TH02', offset: 0, status: 'approved', visitor: '赵六', company: '泰盛电子', dept: '品质保证部', host: 'chenmh', people: 3, cars: 1, applied: 4 },
  { n: '005', park: 'TH01', offset: 1, status: 'approved', visitor: '陈明翰', company: '无限进步', dept: '显示事业部', host: 'zhansna', people: 6, cars: 1, applied: 5, me: true },
  { n: '006', park: 'TH01', offset: 0, status: 'rejected', visitor: '孙七', company: 'VinFast', dept: '营销部', host: 'guoxr', people: 1, cars: 0, applied: 6 },
  { n: '007', park: 'TH01', offset: -1, status: 'expired', visitor: '周八', company: '泰盛电子', dept: '显示事业部', host: 'zhansna', people: 2, cars: 0, applied: 7 },
  { n: '008', park: 'TH01', offset: -3, status: 'expired', visitor: '陈明翰', company: '无限进步', dept: '显示事业部', host: 'zhansna', people: 3, cars: 1, applied: 8, me: true },
  { n: '009', park: 'TH01', offset: 0, status: 'approving', visitor: '吴九', company: '海信显示', dept: '营销部', host: 'guoxr', people: 5, cars: 2, applied: 9 },
  { n: '010', park: 'TH01', offset: 3, status: 'approving', visitor: '陈明翰', company: '无限进步', dept: '显示事业部', host: 'zhansna', people: 2, cars: 0, applied: 10, me: true },
  { n: '011', park: 'TH01', offset: -5, status: 'rejected', visitor: '陈明翰', company: '无限进步', dept: '营销部', host: 'guoxr', people: 1, cars: 0, applied: 11, me: true },
  // 来访日期在 14 天之前:不会出现在查询结果,直接打开详情应提示不可查看
  { n: '012', park: 'TH01', offset: -20, status: 'approved', visitor: '陈明翰', company: '无限进步', dept: '显示事业部', host: 'zhansna', people: 2, cars: 0, applied: 12, me: true }
]

export const APPOINTMENTS = RAW.map(item => {
  const date = dayAt(item.offset)
  const park = parkOf(item.park)
  const cars = item.cars ? ` - 车辆${item.cars}` : ''
  return {
    number: `VS20260301${item.n}`,
    park: item.park,
    parkLabel: park.label,
    parkAddress: park.address,
    offset: item.offset,
    date,
    dateSlash: fmtSlash(date),
    dateShort: fmtShort(date),
    dateCn: fmtCn(date),
    status: item.status,
    statusLabel: STATUS[item.status].label,
    visitor: item.visitor,
    company: item.company,
    department: item.dept,
    host: item.host,
    people: item.people,
    cars: item.cars,
    applied: item.applied,
    // 访客测试身份只挂在 me 上;其它预约单是别人的
    phone4: item.me ? DEMO_VISITOR.phone4 : '1111',
    id4: item.me ? DEMO_VISITOR.id4 : '2222',
    title: `${item.visitor}等 ${item.people}人${cars}`,
    cardTitle: `${fmtSlash(date)}日访问${park.label}`
  }
})

export const findAppointment = number => APPOINTMENTS.find(item => item.number === String(number || '').trim().toUpperCase())

// 访客端三要素查询:姓名 + 手机号后 4 位 + 证件号后 4 位同时匹配;仅 14 天前至今后不限
export function queryAppointments({ name, phone4, id4 }) {
  const n = String(name || '').trim().toLowerCase()
  const p = String(phone4 || '').trim()
  const i = String(id4 || '').trim().toLowerCase()
  return APPOINTMENTS
    .filter(a => a.visitor.toLowerCase() === n && a.phone4 === p && a.id4.toLowerCase() === i && a.offset >= -14)
    .sort((a, b) => b.offset - a.offset || a.applied - b.applied)
}

// 访客可打开详情:来访日期超过 2 周后不可打开(PRD 5.1 安全性)
export const detailOpenable = appointment => appointment.offset >= -14

// 通行凭证:访问日期 >= 今日 且 已通过;多个取日期最近,同日取申请更早;只展示 1 张
export const passEligible = appointment => appointment.offset >= 0 && appointment.status === 'approved'
export function pickPass(list) {
  return list.filter(passEligible).sort((a, b) => a.offset - b.offset || a.applied - b.applied)[0] || null
}

// 安保扫码核验:预约单是否可操作(非今日 / 已拒绝 / 已超期 / 审批中)
export function checkOperable(appointment) {
  if (appointment.status === 'rejected') return { ok: false, reason: '已被审批人拒绝,无法操作' }
  if (appointment.status === 'expired') return { ok: false, reason: '已超期,无法操作' }
  if (appointment.status === 'approving') return { ok: false, reason: '审批中,无法操作' } // proposed:PRD 未给文案
  if (appointment.offset !== 0) return { ok: false, reason: '非当日预约,无法操作' }
  return { ok: true, reason: '' }
}

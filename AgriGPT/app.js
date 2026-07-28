const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const parcelData = {
  A01: { name: '水稻试验田', crop: '水稻', area: 24.6, stage: '分蘖期', score: 94, moisture: 30.8, growth: 93.6, temp: 24.6, minMoisture: 26, maxMoisture: 34 },
  A02: { name: '番茄温室', crop: '番茄', area: 12.8, stage: '坐果期', score: 92, moisture: 27.4, growth: 91.8, temp: 25.2, minMoisture: 24, maxMoisture: 31 },
  A03: { name: '小麦示范田', crop: '小麦', area: 31.2, stage: '灌浆期', score: 90, moisture: 25.8, growth: 89.6, temp: 24.1, minMoisture: 23, maxMoisture: 30 },
  B01: { name: '阳光玫瑰', crop: '阳光玫瑰', area: 18.4, stage: '膨果期', score: 78, moisture: 21.7, growth: 82.5, temp: 25.7, minMoisture: 23, maxMoisture: 29 },
  B02: { name: '草莓高垄区', crop: '草莓', area: 8.6, stage: '转色期', score: 89, moisture: 26.9, growth: 88.4, temp: 23.8, minMoisture: 24, maxMoisture: 30 },
  C01: { name: '玉米轮作区', crop: '玉米', area: 16.2, stage: '拔节期', score: 87, moisture: 24.2, growth: 86.9, temp: 24.9, minMoisture: 22, maxMoisture: 28 },
};

const state = {
  currentFarm: '青屿示范农场',
  simulating: true,
  alertActive: true,
  tick: 0,
  clock: new Date(),
  irrigation: 87.6,
  health: 91.4,
  yieldEstimate: 2860,
  carbon: 184.3,
  dataQuality: 98.6,
  waterSaved: 14.2,
  decisionPending: 2,
  selectedParcel: { id: 'B01', ...parcelData.B01 },
  commands: 0,
  completedActions: 0,
  weather: { condition: '晴朗', icon: '☀', temp: 24.1, humidity: 63, rainChance: 8, sunHours: 10.6, wind: '东南风 3 级' },
  baseline: { health: 91.4, irrigation: 87.6, yieldEstimate: 2860, carbon: 184.3 },
  operations: [
    { title: 'B01 根区水分预警', detail: '待处理 · 建议精准补灌', tone: 'risk' },
    { title: 'A03 灌溉窗口优化', detail: '待确认 · 受明日降雨影响', tone: 'normal' },
  ],
};

const farmProfiles = {
  '青屿示范农场': {
    avatar: 'Q',
    location: '江苏 · 盐城',
    project: 'QINGYU FARM / RGB ORTHOMOSAIC',
    productionArea: '青屿示范农场 · 生产一区',
    weather: { condition: '晴朗', icon: '☀', temp: 24.1, humidity: 63, rainChance: 8, sunHours: 10.6, wind: '东南风 3 级' },
    selected: 'B01',
    parcels: {
      A01: { name: '水稻试验田', crop: '水稻', area: 24.6, stage: '分蘖期', score: 94, moisture: 30.8, growth: 93.6, temp: 24.6, minMoisture: 26, maxMoisture: 34 },
      A02: { name: '番茄温室', crop: '番茄', area: 12.8, stage: '坐果期', score: 92, moisture: 27.4, growth: 91.8, temp: 25.2, minMoisture: 24, maxMoisture: 31 },
      A03: { name: '小麦示范田', crop: '小麦', area: 31.2, stage: '灌浆期', score: 90, moisture: 25.8, growth: 89.6, temp: 24.1, minMoisture: 23, maxMoisture: 30 },
      B01: { name: '阳光玫瑰', crop: '阳光玫瑰', area: 18.4, stage: '膨果期', score: 78, moisture: 21.7, growth: 82.5, temp: 25.7, minMoisture: 23, maxMoisture: 29 },
      B02: { name: '草莓高垄区', crop: '草莓', area: 8.6, stage: '转色期', score: 89, moisture: 26.9, growth: 88.4, temp: 23.8, minMoisture: 24, maxMoisture: 30 },
      C01: { name: '玉米轮作区', crop: '玉米', area: 16.2, stage: '拔节期', score: 87, moisture: 24.2, growth: 86.9, temp: 24.9, minMoisture: 22, maxMoisture: 28 },
    },
    operations: [
      { title: 'B01 根区水分预警', detail: '待处理 · 建议精准补灌', tone: 'risk' },
      { title: 'A03 灌溉窗口优化', detail: '待确认 · 受明日降雨影响', tone: 'normal' },
    ],
    metrics: { irrigationBase: 83, moistureTarget: 24, yieldBase: 2500, growthFactor: 4.2, healthFactor: 1.6, carbonBase: 160, dataQuality: 98.6, waterSavedBase: 12.4 },
    rules: [
      { icon: '≈', title: 'B01 根区水分 < 23% 时补灌', detail: '葡萄膨果期 · 每 10 分钟评估一次', active: true },
      { icon: '☂', title: '降雨概率 > 70% 时延后 A03 灌溉', detail: '盐城沿海气象联动 · 预计明日触发', active: true },
      { icon: '◇', title: '草莓转色期活力下降时巡检', detail: '每天 06:00 与 18:00 评估', active: false },
    ],
  },
  '云岭高原农场': {
    avatar: 'Y',
    location: '云南 · 大理',
    project: 'YUNLING FARM / TERRACE MODEL',
    productionArea: '云岭高原农场 · 山地梯田区',
    weather: { condition: '多云转阵雨', icon: '☁', temp: 19.8, humidity: 72, rainChance: 64, sunHours: 7.8, wind: '西南风 2 级' },
    selected: 'A03',
    parcels: {
      A01: { name: '高原马铃薯区', crop: '马铃薯', area: 22.3, stage: '块茎膨大期', score: 88, moisture: 28.6, growth: 87.9, temp: 18.9, minMoisture: 24, maxMoisture: 32 },
      A02: { name: '蓝莓冷凉棚', crop: '蓝莓', area: 9.4, stage: '转色期', score: 91, moisture: 25.1, growth: 90.2, temp: 19.4, minMoisture: 23, maxMoisture: 30 },
      A03: { name: '咖啡试验坡', crop: '咖啡', area: 17.8, stage: '坐果期', score: 81, moisture: 22.4, growth: 83.7, temp: 20.1, minMoisture: 24, maxMoisture: 31 },
      B01: { name: '鲜食玉米梯田', crop: '鲜食玉米', area: 26.5, stage: '拔节期', score: 86, moisture: 26.7, growth: 85.9, temp: 20.3, minMoisture: 22, maxMoisture: 29 },
      B02: { name: '药用滇重楼', crop: '滇重楼', area: 6.8, stage: '营养生长期', score: 93, moisture: 31.2, growth: 92.1, temp: 18.5, minMoisture: 27, maxMoisture: 35 },
      C01: { name: '露地叶菜带', crop: '叶菜', area: 12.1, stage: '苗期', score: 90, moisture: 29.5, growth: 89.1, temp: 19.7, minMoisture: 25, maxMoisture: 33 },
    },
    operations: [
      { title: 'A03 咖啡坡水分偏低', detail: '高优先级 · 建议小流量补水', tone: 'risk' },
      { title: '阵雨前复核排水沟', detail: '待确认 · 影响梯田低洼区', tone: 'normal' },
    ],
    metrics: { irrigationBase: 71, moistureTarget: 27, yieldBase: 1320, growthFactor: 2.8, healthFactor: 1.2, carbonBase: 128, dataQuality: 96.8, waterSavedBase: 8.1 },
    rules: [
      { icon: '⛰', title: 'A03 咖啡坡水分 < 24% 时小流量补水', detail: '山地坡面 · 每 30 分钟评估一次', active: true },
      { icon: '☂', title: '阵雨概率 > 55% 时检查梯田排水', detail: '低洼地块优先 · 航测更新后评估', active: true },
      { icon: '✦', title: '蓝莓棚温差异常时生成通风建议', detail: '冷凉棚室 · 每天 06:00 与 18:00 评估', active: false },
    ],
  },
  '北原粮食农场': {
    avatar: 'B',
    location: '黑龙江 · 佳木斯',
    project: 'BEIYUAN FARM / GRAIN BASE',
    productionArea: '北原粮食农场 · 万亩粮食区',
    weather: { condition: '晴间多云', icon: '◐', temp: 21.6, humidity: 58, rainChance: 18, sunHours: 11.4, wind: '西北风 4 级' },
    selected: 'B02',
    parcels: {
      A01: { name: '寒地水稻一号田', crop: '水稻', area: 46.8, stage: '拔节孕穗期', score: 92, moisture: 32.1, growth: 91.5, temp: 21.2, minMoisture: 28, maxMoisture: 36 },
      A02: { name: '大豆轮作区', crop: '大豆', area: 38.4, stage: '开花期', score: 89, moisture: 24.8, growth: 88.6, temp: 21.7, minMoisture: 22, maxMoisture: 29 },
      A03: { name: '玉米高产示范带', crop: '玉米', area: 52.7, stage: '大喇叭口期', score: 94, moisture: 26.2, growth: 93.2, temp: 22.1, minMoisture: 23, maxMoisture: 30 },
      B01: { name: '小麦育种圃', crop: '小麦', area: 21.6, stage: '灌浆期', score: 87, moisture: 23.1, growth: 86.4, temp: 21.4, minMoisture: 22, maxMoisture: 28 },
      B02: { name: '低洼涝渍监测区', crop: '水稻', area: 34.9, stage: '分蘖期', score: 80, moisture: 37.8, growth: 82.2, temp: 20.9, minMoisture: 27, maxMoisture: 35 },
      C01: { name: '油菜试验片', crop: '油菜', area: 18.5, stage: '角果期', score: 90, moisture: 25.6, growth: 89.4, temp: 21.8, minMoisture: 22, maxMoisture: 29 },
    },
    operations: [
      { title: 'B02 涝渍风险复核', detail: '高优先级 · 建议启动排水巡检', tone: 'risk' },
      { title: 'A03 高产玉米追肥窗口', detail: '待确认 · 未来 24 小时适宜执行', tone: 'normal' },
    ],
    metrics: { irrigationBase: 90, moistureTarget: 30, yieldBase: 4860, growthFactor: 7.8, healthFactor: 2.4, carbonBase: 210, dataQuality: 97.9, waterSavedBase: 19.6 },
    rules: [
      { icon: '≋', title: 'B02 水分 > 35% 时启动排水巡检', detail: '低洼涝渍区 · 每 10 分钟评估一次', active: true },
      { icon: '◆', title: 'A03 玉米长势 > 92 时生成追肥窗口', detail: '大田粮食区 · 每天 06:00 与 18:00 评估', active: true },
      { icon: '↯', title: '西北风 > 5 级时暂停无人机作业', detail: '风场安全规则 · 实时评估', active: true },
    ],
  },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const jitter = amount => (Math.random() - .5) * amount;
const pad = value => String(value).padStart(2, '0');
const formatClock = date => `${pad(date.getHours())}:${pad(date.getMinutes())}`;
const formatDateLabel = (date = state.clock) => {
  const weeks = ['日', '一', '二', '三', '四', '五', '六'];
  return `${pad(date.getMonth() + 1)}月${pad(date.getDate())}日，星期${weeks[date.getDay()]}`;
};
const formatDelta = (current, baseline, digits = 1, suffix = '%') => {
  const delta = current - baseline;
  return `${delta >= 0 ? '↑' : '↓'} ${Math.abs(delta).toFixed(digits)}${suffix}`;
};
const setText = (selector, value) => {
  const element = $(selector);
  if (element) element.textContent = value;
};

function currentParcel() {
  const id = state.selectedParcel?.id || 'B01';
  state.selectedParcel = { id, ...parcelData[id] };
  return state.selectedParcel;
}

function parcelStatus(parcel) {
  if (parcel.moisture < parcel.minMoisture || parcel.score < 83) return { tone: 'risk', label: '需关注', dot: '#df9e38' };
  if (parcel.score >= 91 && parcel.growth >= 90) return { tone: 'good', label: '优良', dot: '#55b879' };
  return { tone: 'normal', label: '正常', dot: '#86b96f' };
}

function metricColor(value, warning = false) {
  if (warning) return '#b8a95d';
  if (value >= 91) return '#55ad72';
  if (value >= 86) return '#72b86e';
  if (value >= 80) return '#95bd69';
  return '#c59a4d';
}

function activeMapMetric(parcel) {
  const layer = $('#fieldMap')?.dataset.layer || 'health';
  if (layer === 'water') return { value: parcel.moisture, score: clamp((parcel.moisture - 18) * 7.2, 0, 100), label: '水分', unit: '%' };
  if (layer === 'growth') return { value: parcel.growth, score: parcel.growth, label: '长势', unit: '' };
  return { value: parcel.score, score: parcel.score, label: '健康度', unit: '' };
}

function recalcFarmMetrics() {
  const tuning = currentFarmProfile().metrics || {
    irrigationBase: 83,
    moistureTarget: 24,
    yieldBase: 2500,
    growthFactor: 4.2,
    healthFactor: 1.6,
    carbonBase: 160,
    dataQuality: 98.6,
    waterSavedBase: 12.4,
  };
  const parcels = Object.values(parcelData);
  const avgScore = average(parcels.map(parcel => parcel.score));
  const avgGrowth = average(parcels.map(parcel => parcel.growth));
  const avgMoisture = average(parcels.map(parcel => parcel.moisture));
  const riskCount = parcels.filter(parcel => parcelStatus(parcel).tone === 'risk').length;
  state.health = clamp(avgScore, 72, 98);
  state.irrigation = clamp(tuning.irrigationBase + (avgMoisture - tuning.moistureTarget) * 1.18 + state.completedActions * .28, 62, 98);
  state.yieldEstimate = Math.round(tuning.yieldBase + avgGrowth * tuning.growthFactor + state.health * tuning.healthFactor + state.completedActions * 7);
  state.carbon = clamp(tuning.carbonBase + avgGrowth * .22 + state.tick * .025, 118, 246);
  state.dataQuality = clamp(tuning.dataQuality + Math.sin(state.tick / 3) * .22 - riskCount * .06, 95.8, 99.4);
  state.waterSaved = clamp(tuning.waterSavedBase + (state.irrigation - 82) * .42 + state.completedActions * .56, 5.2, 31.8);
  state.decisionPending = Math.max(1, state.operations.filter(item => item.tone !== 'done').length);
  currentParcel();
}

function showToast(title, detail) {
  $('#toastTitle').textContent = title;
  $('#toastDetail').textContent = detail;
  $('#toast').classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => $('#toast').classList.remove('show'), 3600);
}

function renderMiniChart(selector, value, spread = 20) {
  const bars = $$(`${selector} i`);
  bars.forEach((bar, index) => {
    const wave = Math.sin((state.tick + index) / 1.7) * 4;
    const height = clamp(7 + (value - 75) / 2.4 + wave + index * .9, 5, 22);
    bar.style.height = `${height}px`;
    bar.style.opacity = index > 4 ? '.98' : '.58';
  });
}

function renderDashboardData() {
  setText('#healthScore', state.health.toFixed(1));
  setText('#irrigationValue', state.irrigation.toFixed(1));
  setText('#yieldValue', state.yieldEstimate.toLocaleString('zh-CN'));
  setText('#carbonValue', state.carbon.toFixed(1));
  setText('#healthTrend', formatDelta(state.health, state.baseline.health));
  setText('#yieldTrend', formatDelta(state.yieldEstimate, state.baseline.yieldEstimate, 0, ' 吨'));
  setText('#irrigationTrend', formatDelta(state.irrigation, state.baseline.irrigation));
  setText('#carbonTrend', formatDelta(state.carbon, state.baseline.carbon));
  setText('#airTemp', `${Math.round(state.weather.temp)}°`);
  setText('#weatherText', `${state.weather.condition} · ${state.weather.wind}`);
  setText('#weatherIcon', state.weather.icon);
  setText('#airHumidity', `${Math.round(state.weather.humidity)}%`);
  setText('#rainChance', `${Math.round(state.weather.rainChance)}%`);
  setText('#sunHours', `${state.weather.sunHours.toFixed(1)} h`);
  setText('#weatherAdvice', state.weather.rainChance > 58 ? '降雨窗口临近，建议复核灌溉计划' : state.weather.temp > 27 ? '蒸散增强，重点关注低水分地块' : '适宜灌溉与田间作业');
  setText('#tickRate', `${(1248 + state.tick * 9 + Math.floor(Math.random() * 12)).toLocaleString('zh-CN')} 个实时变量 · ${formatClock(state.clock)}`);
  setText('#dataQualityTitle', `数据质量 ${state.dataQuality.toFixed(1)}%`);
  setText('#dataQualityValue', state.dataQuality.toFixed(1));
  setText('#dataQualityTime', `上次更新：${formatClock(state.clock)}`);
  setText('#decisionCount', `${state.decisionPending} 项待你确认`);
  setText('#waterSavedValue', state.waterSaved.toFixed(1));
  const riskEntry = Object.entries(parcelData).find(([, parcel]) => parcelStatus(parcel).tone === 'risk');
  const decisionText = riskEntry
    ? `${state.currentFarm}：优先处理 ${riskEntry[0]} ${riskEntry[1].name}，当前水分 ${riskEntry[1].moisture.toFixed(1)}%、健康度 ${riskEntry[1].score.toFixed(1)}，建议进入作业队列复核。`
    : `${state.currentFarm}：暂无高风险地块，建议维持当前策略，并跟踪 ${state.selectedParcel.id} ${currentParcel().name} 的生长变化。`;
  setText('#decisionText', decisionText);
  const ring = $('.ring-fill');
  if (ring) ring.style.strokeDashoffset = `${(100.5 - state.dataQuality).toFixed(1)}`;
  renderMiniChart('.health-chart', state.health);
  renderMiniChart('.yield-chart', state.yieldEstimate / 31);
  renderMiniChart('.irrigation-chart', state.irrigation);
  renderMiniChart('.carbon-chart', state.carbon / 2.05);
}

function updateParcelTooltip() {
  const parcel = currentParcel();
  const metric = activeMapMetric(parcel);
  const status = parcelStatus(parcel);
  const tooltip = $('#mapTooltip');
  if (!tooltip) return;
  const statusLine = tooltip.querySelector('div small');
  const title = $('#parcelTitle');
  const value = $('#parcelValue');
  const meta = tooltip.querySelector('em');
  const metricCaption = Array.from(tooltip.children).find(child => child.tagName === 'SMALL');
  const dot = tooltip.querySelector('.status-dot');
  if (statusLine) statusLine.textContent = `当前选中 · ${status.label}`;
  if (title) title.textContent = `${state.selectedParcel.id} · ${parcel.name}`;
  if (value) value.textContent = metric.unit ? metric.value.toFixed(1) : Math.round(metric.value);
  if (meta) meta.textContent = `${parcel.area} 亩 · ${parcel.stage} · 水分 ${parcel.moisture.toFixed(1)}%`;
  if (metricCaption) metricCaption.textContent = metric.label;
  if (dot) dot.style.background = status.dot;
}

const cropVisualProfiles = {
  A01: { type: 'rice', rows: 5, plants: 7 },
  A02: { type: 'tomato', rows: 4, plants: 5 },
  A03: { type: 'wheat', rows: 5, plants: 7 },
  B01: { type: 'grape', rows: 4, plants: 5 },
  B02: { type: 'strawberry', rows: 4, plants: 5 },
  C01: { type: 'corn', rows: 4, plants: 5 },
};

const farm3DProfiles = {
  A01: { type: 'rice', x: 8, y: 13, w: 26, h: 22, r: -5, rows: 6, plants: 8 },
  A02: { type: 'tomato', x: 37, y: 12, w: 18, h: 23, r: 4, rows: 4, plants: 6 },
  A03: { type: 'wheat', x: 58, y: 12, w: 31, h: 24, r: -3, rows: 6, plants: 8 },
  B01: { type: 'grape', x: 12, y: 47, w: 29, h: 27, r: -6, rows: 4, plants: 6 },
  B02: { type: 'strawberry', x: 44, y: 51, w: 23, h: 25, r: 5, rows: 4, plants: 6 },
  C01: { type: 'corn', x: 70, y: 49, w: 23, h: 27, r: -7, rows: 5, plants: 6 },
};

function crop3DPlantClass(type) {
  return `crop3d-plant ${type === 'tomato' || type === 'strawberry' || type === 'grape' ? 'fruiting' : ''}`;
}

function ensureFarm3DScene() {
  const scene = $('#farm3dScene');
  if (!scene || scene.dataset.ready) return;
  scene.innerHTML = `
    <div class="scene3d-floor"></div>
    <div class="scene3d-boundary"></div>
    <div class="scene3d-water water-main"></div>
    <div class="scene3d-water water-branch"></div>
    <div class="scene3d-road road-main-3d"></div>
    <div class="scene3d-road road-west-3d"></div>
    <div class="building3d building-hub"><span class="building-roof"></span><span class="building-face"></span><b>中枢</b></div>
    <div class="building3d building-greenhouse"><span class="building-roof glass"></span><span class="building-face"></span><b>温室</b></div>
    <div class="building3d building-pump"><span class="building-roof blue"></span><span class="building-face"></span><b>泵站</b></div>
  `;
  Object.entries(farm3DProfiles).forEach(([id, profile]) => {
    const parcel = parcelData[id];
    const block = document.createElement('button');
    block.type = 'button';
    block.className = `parcel3d crop3d-${profile.type}`;
    block.dataset.parcel = id;
    block.style.setProperty('--x', `${profile.x}%`);
    block.style.setProperty('--y', `${profile.y}%`);
    block.style.setProperty('--w', `${profile.w}%`);
    block.style.setProperty('--h', `${profile.h}%`);
    block.style.setProperty('--r', `${profile.r}deg`);
    block.innerHTML = `
      <span class="parcel3d-side side-front"></span>
      <span class="parcel3d-side side-back"></span>
      <span class="parcel3d-side side-left"></span>
      <span class="parcel3d-side side-right"></span>
      <span class="parcel3d-top">
        <span class="parcel3d-crops"></span>
        <span class="parcel3d-label"><b>${id}</b><small>${parcel.crop}</small></span>
      </span>
    `;
    const crops = $('.parcel3d-crops', block);
    for (let rowIndex = 0; rowIndex < profile.rows; rowIndex += 1) {
      const row = document.createElement('span');
      row.className = 'crop3d-row';
      row.style.setProperty('--row-offset', `${(rowIndex % 2) * 4}%`);
      for (let plantIndex = 0; plantIndex < profile.plants; plantIndex += 1) {
        const plant = document.createElement('i');
        plant.className = crop3DPlantClass(profile.type);
        plant.style.setProperty('--plant-delay', `${(rowIndex * profile.plants + plantIndex) % 8}`);
        row.append(plant);
      }
      crops.append(row);
    }
    block.addEventListener('click', () => selectParcel(id));
    scene.append(block);
  });
  scene.dataset.ready = 'true';
}

function selectParcel(id) {
  if (!parcelData[id]) return;
  state.selectedParcel = { id, ...parcelData[id] };
  updateParcelTooltip();
  const data = parcelData[id];
  setText('#aiSuggestion', `${id} · ${data.name} 当前健康度 ${data.score.toFixed(1)}，水分 ${data.moisture.toFixed(1)}%。我可以继续计算灌溉、营养或病害应对策略。`);
  renderFieldMap();
}

function ensureCropVisual(field, id) {
  const profile = cropVisualProfiles[id] || { type: 'leaf', rows: 6, plants: 8 };
  const existing = field.querySelector('.crop-canopy');
  if (existing?.dataset.profile === `${profile.type}-${profile.rows}-${profile.plants}`) return;
  existing?.remove();
  field.className = field.className.replace(/\bcrop-\S+/g, '').trim();
  field.classList.add(`crop-${profile.type}`);
  const canopy = document.createElement('div');
  canopy.className = `crop-canopy ${profile.type}-canopy`;
  canopy.dataset.profile = `${profile.type}-${profile.rows}-${profile.plants}`;
  canopy.setAttribute('aria-hidden', 'true');
  for (let rowIndex = 0; rowIndex < profile.rows; rowIndex += 1) {
    const row = document.createElement('div');
    row.className = 'crop-row';
    row.style.setProperty('--row', rowIndex);
    row.style.setProperty('--tilt', `${(rowIndex % 2 ? -1 : 1) * (2 + rowIndex % 3)}deg`);
    for (let plantIndex = 0; plantIndex < profile.plants; plantIndex += 1) {
      const plant = document.createElement('i');
      plant.className = 'crop-plant';
      plant.style.setProperty('--delay', `${(rowIndex * profile.plants + plantIndex) % 9}`);
      row.append(plant);
    }
    canopy.append(row);
  }
  field.prepend(canopy);
}

function updateSmartFarmPanel() {
  const parcel = currentParcel();
  const metric = activeMapMetric(parcel);
  const status = parcelStatus(parcel);
  const activeTab = $('.sf-tabs button.active')?.dataset.sfTab || 'archive';
  const panel = $('.sf-info-card');
  if (panel) panel.dataset.mode = activeTab;
  setText('#sfPanelTitle', `${state.selectedParcel.id} ${parcel.name}`);
  const labels = $$('.sf-info-grid span');
  const titleSmall = $('.sf-info-title small');
  const actionButton = $('.sf-info-card [data-sf-action="generate-advice"]');
  if (activeTab === 'growth') {
    if (titleSmall) titleSmall.textContent = 'Growth analysis';
    if (labels[0]) labels[0].textContent = 'NDVI 指数';
    if (labels[1]) labels[1].textContent = '长势阶段';
    if (labels[2]) labels[2].textContent = '健康评分';
    if (labels[3]) labels[3].textContent = '冠层趋势';
    setText('#sfPanelArea', (parcel.growth / 100).toFixed(2));
    setText('#sfPanelCrop', parcel.stage);
    setText('#sfPanelGrowth', parcel.score.toFixed(1));
    setText('#sfPanelMoisture', status.tone === 'risk' ? '下降预警' : '稳定');
    setText('#sfPanelStatus', status.tone === 'risk'
      ? `${parcel.name} 的长势与水分出现压力信号，建议生成巡检与补水复核任务。`
      : `${parcel.name} 的 NDVI 与长势评分处于可控区间，可继续按当前策略管理。`);
    if (actionButton) actionButton.textContent = '生成长势复核建议';
  } else if (activeTab === 'plan') {
    if (titleSmall) titleSmall.textContent = 'Operation planning';
    if (labels[0]) labels[0].textContent = '推荐窗口';
    if (labels[1]) labels[1].textContent = '作业类型';
    if (labels[2]) labels[2].textContent = '优先级';
    if (labels[3]) labels[3].textContent = '预计收益';
    setText('#sfPanelArea', status.tone === 'risk' ? '15:10–15:40' : '明日 09:00');
    setText('#sfPanelCrop', parcel.moisture < parcel.minMoisture ? '精准补灌' : '例行巡检');
    setText('#sfPanelGrowth', status.tone === 'risk' ? '高' : '中');
    setText('#sfPanelMoisture', status.tone === 'risk' ? '+6~9 分' : '+1~2 分');
    setText('#sfPanelStatus', status.tone === 'risk'
      ? `建议优先为 ${state.selectedParcel.id} 创建补灌作业，并在完成后复核水分回升。`
      : `建议将 ${state.selectedParcel.id} 加入明日例行巡检，保持当前水肥策略。`);
    if (actionButton) actionButton.textContent = '生成作业建议';
  } else {
    if (titleSmall) titleSmall.textContent = 'Field archive';
    if (labels[0]) labels[0].textContent = '地块面积';
    if (labels[1]) labels[1].textContent = '作物类型';
    if (labels[2]) labels[2].textContent = '长势指数';
    if (labels[3]) labels[3].textContent = '根区水分';
    setText('#sfPanelArea', `${parcel.area} 亩`);
    setText('#sfPanelCrop', parcel.crop);
    setText('#sfPanelGrowth', parcel.growth.toFixed(1));
    setText('#sfPanelMoisture', `${parcel.moisture.toFixed(1)}%`);
    setText('#sfPanelStatus', status.tone === 'risk'
      ? `${metric.label}处于待关注区间，建议优先复核水分、长势与作业窗口。`
      : `${metric.label}表现稳定，边界识别、作物状态与作业档案已同步。`);
    if (actionButton) actionButton.textContent = '生成作业建议';
  }
  const bar = $('#sfPanelBar');
  if (bar) bar.style.setProperty('--sf-score', `${clamp(metric.score, 6, 100)}%`);
}

function generateSmartFarmAdvice() {
  const parcel = currentParcel();
  const status = parcelStatus(parcel);
  const activeTab = $('.sf-tabs button.active')?.dataset.sfTab || 'archive';
  const needsWater = parcel.moisture < parcel.minMoisture;
  const actionType = needsWater ? '精准补灌' : activeTab === 'growth' ? '长势复核' : '田间巡检';
  const title = `${state.selectedParcel.id} ${actionType}建议已生成`;
  const detail = needsWater
    ? `${parcel.name} 水分 ${parcel.moisture.toFixed(1)}%，建议在 30 分钟内安排补灌复核`
    : `${parcel.name} 当前${status.label}，建议纳入下一轮航测巡检与记录归档`;
  state.operations = [{ title, detail, tone: needsWater ? 'risk' : 'normal' }, ...state.operations].slice(0, 6);
  state.decisionPending = Math.max(1, state.operations.filter(item => item.tone !== 'done').length);
  setText('#aiSuggestion', `${title}：${detail}。你可以在 AI 农场管家里继续让我细化用水量、巡检路线或执行窗口。`);
  addMessage(`${title}。${detail}。`, false);
  renderOperationQueue();
  renderAlerts();
  updateSmartFarmPanel();
  showToast(title, '已同步到作业队列和 AI 建议');
}

function renderFieldMap() {
  if (!$('#sfPanelTitle')) ensureFarm3DScene();
  const layer = $('#fieldMap')?.dataset.layer || 'health';
  $$('.field').forEach(field => {
    const id = field.dataset.parcel;
    const parcel = parcelData[id];
    if (!parcel) return;
    const status = parcelStatus(parcel);
    const metric = activeMapMetric(parcel);
    const warning = status.tone === 'risk';
    field.classList.toggle('warning', warning);
    field.classList.toggle('selected', id === state.selectedParcel.id);
    field.style.setProperty('--field-fill', metricColor(metric.score, warning));
    field.style.setProperty('--field-dot', status.dot);
    field.style.setProperty('--field-glow', warning ? 'rgba(223,158,56,.26)' : 'rgba(45,139,91,.2)');
    field.style.setProperty('--elevation', `${Math.round(clamp(parcel.growth - 72, 8, 25))}px`);
    field.title = `${id} · ${parcel.name}：健康度 ${parcel.score.toFixed(1)}，水分 ${parcel.moisture.toFixed(1)}%，长势 ${parcel.growth.toFixed(1)}`;
    const small = field.querySelector('small');
    if (small) {
      const layerText = layer === 'water' ? `${parcel.moisture.toFixed(1)}%` : layer === 'growth' ? `${Math.round(parcel.growth)}` : `${Math.round(parcel.score)}`;
      small.textContent = `${parcel.crop} · ${layerText}`;
    }
    const svgParcel = $(`.svg-parcel[data-parcel="${id}"]`);
    if (svgParcel) {
      svgParcel.classList.toggle('warning', warning);
      svgParcel.classList.toggle('selected', id === state.selectedParcel.id);
      svgParcel.style.setProperty('--parcel-status', status.dot);
      svgParcel.style.setProperty('--parcel-alpha', `${clamp(metric.score / 100, .62, .96)}`);
    }
    const parcel3d = $(`.parcel3d[data-parcel="${id}"]`);
    if (parcel3d) {
      parcel3d.classList.toggle('warning', warning);
      parcel3d.classList.toggle('selected', id === state.selectedParcel.id);
      parcel3d.style.setProperty('--depth', `${Math.round(clamp(parcel.growth - 67, 14, 34))}px`);
      parcel3d.style.setProperty('--status', status.dot);
      parcel3d.style.setProperty('--field-fill', metricColor(metric.score, warning));
      const label = $('.parcel3d-label small', parcel3d);
      if (label) label.textContent = `${parcel.crop} · ${layer === 'water' ? `${parcel.moisture.toFixed(1)}%` : Math.round(metric.value)}`;
      parcel3d.title = `${id} · ${parcel.name}：健康度 ${parcel.score.toFixed(1)}，水分 ${parcel.moisture.toFixed(1)}%，长势 ${parcel.growth.toFixed(1)}`;
    }
  });
  Object.entries(parcelData).forEach(([id, parcel]) => {
    const status = parcelStatus(parcel);
    const metric = activeMapMetric(parcel);
    const warning = status.tone === 'risk';
    const smartParcel = $(`.sf-parcel[data-parcel="${id}"]`);
    if (smartParcel) {
      smartParcel.classList.toggle('warning', warning);
      smartParcel.classList.toggle('selected', id === state.selectedParcel.id);
      smartParcel.style.setProperty('--sf-fill', warning
        ? 'rgba(238,84,50,.58)'
        : `color-mix(in srgb, ${metricColor(metric.score, false)} 72%, rgba(244,226,66,.55))`);
      smartParcel.style.setProperty('--sf-alpha', `${clamp(metric.score / 100, .48, .88)}`);
    }
  });
  const riskCount = Object.values(parcelData).filter(parcel => parcelStatus(parcel).tone === 'risk').length;
  const stableCount = Math.max(0, Object.keys(parcelData).length - riskCount);
  const summary = $('.map-summary');
  if (summary) {
    const spans = $$('span', summary);
    if (spans[0]) spans[0].innerHTML = `<i class="status-dot"></i> ${stableCount} 个地块运行稳定`;
    if (spans[1]) spans[1].innerHTML = `<i class="status-dot amber"></i> ${riskCount} 个地块建议关注`;
  }
  updateParcelTooltip();
  updateSmartFarmPanel();
}

function renderAlerts() {
  const list = $('#alertList');
  if (!list) return;
  const alerts = [];
  const riskParcels = Object.entries(parcelData).filter(([, parcel]) => parcelStatus(parcel).tone === 'risk');
  riskParcels.forEach(([id, parcel]) => alerts.push({
    tone: 'high',
    icon: '!',
    title: `${id} ${parcel.name}水分低于阈值`,
    detail: `${formatClock(state.clock)} · 建议复核补灌窗口`,
  }));
  if (state.weather.rainChance > 45) alerts.push({
    tone: 'medium',
    icon: '☂',
    title: '短时阵雨概率上升',
    detail: `气象模型置信度 ${Math.round(72 + state.weather.rainChance / 5)}%`,
  });
  alerts.push({
    tone: 'soft',
    icon: '✓',
    title: `A03 水肥策略持续优化`,
    detail: `预计本周节水 ${state.waterSaved.toFixed(1)} m³`,
  });
  list.innerHTML = alerts.slice(0, 3).map(item => `<div class="alert-item ${item.tone}"><span class="alert-icon">${item.icon}</span><div><strong>${item.title}</strong><small>${item.detail}</small></div><button aria-label="关闭">×</button></div>`).join('');
}

function renderFocusPanels() {
  const selected = currentParcel();
  const focus = $('.focus-field');
  if (focus) {
    $('.focus-badge', focus).textContent = state.selectedParcel.id;
    $('strong', focus).textContent = `${selected.name} · ${selected.stage}`;
    $('small', focus).textContent = `根区水分 ${selected.moisture.toFixed(1)}% · 健康度 ${Math.round(selected.score)}`;
    $('b', focus).textContent = parcelStatus(selected).label;
  }
  setText('#workspaceAiState', `${formatClock(state.clock)} · 已同步 ${Object.keys(parcelData).length} 个地块动态`);
  setText('#aiGreeting', `${formatClock(state.clock)} 已同步全场数据。`);
  setText('#aiSuggestion', `${state.selectedParcel.id} · ${selected.name} 当前健康度 ${selected.score.toFixed(1)}，水分 ${selected.moisture.toFixed(1)}%。我可以继续计算灌溉、营养或病害应对策略。`);
}

function renderOperationQueue() {
  const queue = $('#operationQueue');
  if (queue) {
    queue.innerHTML = state.operations.map(item => `<div class="operation-log-item ${item.tone}"><span>${item.tone === 'risk' ? '!' : item.tone === 'done' ? '✓' : '⌁'}</span><div><strong>${item.title}</strong><small>${item.detail}</small></div></div>`).join('');
  }
  const count = $('#workOrderCount');
  const pending = state.operations.filter(item => item.tone !== 'done').length + 1;
  if (count) count.textContent = `${pending} 项待执行作业`;
}

function appendWorkspaceEvent(text) {
  const conversation = $('#workspaceMessages');
  if (!conversation) return;
  const event = document.createElement('div');
  event.className = 'workspace-event';
  event.textContent = text;
  conversation.append(event);
  conversation.scrollTop = conversation.scrollHeight;
}

function updateNumbers() {
  recalcFarmMetrics();
  renderDashboardData();
  renderFieldMap();
  renderAlerts();
  renderFocusPanels();
  renderOperationQueue();
  renderFeatureData();
}

function advanceFarmData() {
  state.tick += 1;
  state.clock = new Date(state.clock.getTime() + 5 * 60 * 1000);
  const hour = state.clock.getHours() + state.clock.getMinutes() / 60;
  const warmCurve = Math.sin((hour - 8) / 10 * Math.PI);
  state.weather.temp = clamp(23.2 + warmCurve * 4.4 + jitter(.35), 18, 31);
  state.weather.humidity = clamp(state.weather.humidity + jitter(1.8) + (state.weather.rainChance > 50 ? .8 : -.15), 50, 86);
  state.weather.rainChance = clamp(state.weather.rainChance + (hour > 13 ? .9 : .18) + jitter(2.2), 5, 86);
  state.weather.sunHours = clamp(10.6 - Math.max(0, state.weather.rainChance - 38) * .018 + jitter(.04), 8.4, 11.2);
  if (state.weather.rainChance > 62) {
    state.weather.condition = '多云转阵雨';
    state.weather.icon = '☂';
    state.weather.wind = '东南风 4 级';
  } else if (state.weather.temp > 27) {
    state.weather.condition = '晴热';
    state.weather.icon = '☀';
    state.weather.wind = '东南风 3 级';
  } else {
    state.weather.condition = '晴朗';
    state.weather.icon = '☀';
    state.weather.wind = '东南风 3 级';
  }
  Object.entries(parcelData).forEach(([id, parcel]) => {
    const evap = .08 + Math.max(0, state.weather.temp - 23) * .018 + (parcel.stage.includes('膨果') ? .035 : 0);
    const rainBoost = state.weather.rainChance > 68 ? .18 : state.weather.rainChance > 45 ? .06 : 0;
    parcel.moisture = clamp(parcel.moisture - evap + rainBoost + jitter(.18), 17.5, 36);
    const inRange = parcel.moisture >= parcel.minMoisture && parcel.moisture <= parcel.maxMoisture;
    const stress = inRange ? .055 : parcel.moisture < parcel.minMoisture ? -.16 : -.045;
    parcel.growth = clamp(parcel.growth + stress + jitter(.12), 74, 97.5);
    parcel.score = clamp(parcel.score + stress * .82 + (parcel.growth - 88) * .012 + jitter(.16), 72, 98);
    parcel.temp = clamp(state.weather.temp + (id === 'A02' ? .8 : jitter(.4)), 18, 32);
  });
  const b01 = parcelData.B01;
  if (b01.moisture < b01.minMoisture && !state.operations.some(item => item.title.includes('B01 根区水分'))) {
    state.operations = [{ title: 'B01 根区水分预警', detail: `${formatClock(state.clock)} · 建议精准补灌`, tone: 'risk' }, ...state.operations].slice(0, 6);
  }
  const liveEvents = [
    `A02 温室温度更新至 ${parcelData.A02.temp.toFixed(1)}°C`,
    `A03 长势指数更新为 ${parcelData.A03.growth.toFixed(1)}`,
    `全场灌溉效率刷新为 ${state.irrigation.toFixed(1)}%`,
    `B02 水分状态 ${parcelData.B02.moisture.toFixed(1)}%`,
  ];
  if (state.tick % 3 === 0) {
    const title = liveEvents[(state.tick / 3) % liveEvents.length | 0];
    state.operations = [{ title, detail: `${formatClock(state.clock)} · 自动写入运行日志`, tone: 'done' }, ...state.operations].slice(0, 6);
    appendWorkspaceEvent(`${formatClock(state.clock)} · ${title}`);
  }
  updateNumbers();
}

function executeManagementAction(action) {
  const selected = currentParcel();
  const actions = {
    irrigate: {
      title: 'B01 精准补灌已安排', detail: '作业窗口 15:10–15:34 · 预计用水 8.4 m³', tone: 'done',
      apply: () => {
        parcelData.B01.moisture = clamp(parcelData.B01.moisture + 5.2, 18, 31.5);
        parcelData.B01.score = clamp(parcelData.B01.score + 7.6, 72, 96);
        parcelData.B01.growth = clamp(parcelData.B01.growth + 1.4, 74, 96);
        state.selectedParcel = { id: 'B01', ...parcelData.B01 };
        $('.alert-item.high')?.remove();
      },
    },
    fertilize: {
      title: 'A03 水肥策略已下发', detail: '将结合降雨窗口调整养分补给节奏', tone: 'done',
      apply: () => {
        parcelData.A03.growth = clamp(parcelData.A03.growth + 2.1, 74, 98);
        parcelData.A03.score = clamp(parcelData.A03.score + 1.4, 72, 98);
      },
    },
    inspect: {
      title: `${selected.id} 田间巡检已创建`, detail: `已分派至生产团队 · 优先核查${selected.name}长势`, tone: 'done',
      apply: () => {
        parcelData[selected.id].score = clamp(parcelData[selected.id].score + .6, 72, 98);
      },
    },
    optimize: {
      title: '未来 7 天水肥计划已更新', detail: '已综合天气窗口、作物需水与运营成本', tone: 'done',
      apply: () => {
        state.waterSaved = clamp(state.waterSaved + 1.8, 10, 26);
        Object.values(parcelData).forEach(parcel => { parcel.score = clamp(parcel.score + .25, 72, 98); });
      },
    },
  };
  const operation = actions[action];
  if (!operation) return null;
  operation.apply();
  state.completedActions += 1;
  state.operations = [
    operation,
    ...state.operations.filter(item => item.title !== operation.title && !(action === 'irrigate' && item.title.includes('B01 根区水分'))),
  ].slice(0, 6);
  updateNumbers();
  appendWorkspaceEvent(`已执行：${operation.title}`);
  showToast(operation.title, operation.detail);
  return operation;
}

function addMessage(text, user = false) {
  const conversation = $('#aiConversation');
  if (!conversation) return;
  const message = document.createElement('div');
  message.className = `message ${user ? 'user-message' : 'ai-message'}`;
  message.textContent = text;
  conversation.append(message);
  conversation.scrollTop = conversation.scrollHeight;
}

function runCommand(command) {
  state.commands += 1;
  if (command === 'irrigate') executeManagementAction('irrigate');
  if (command === 'report') executeManagementAction('inspect');
  if (command === 'plan') executeManagementAction('optimize');
  const selected = currentParcel();
  const responses = {
    irrigate: {
      task: 'B01 精准补灌已进入执行队列', detail: `当前根区水分 ${parcelData.B01.moisture.toFixed(1)}%`,
      reply: `我已计算 B01 的补灌方案：建议保持 15:10–15:34 作业窗口，目标根区含水率 26.5%。执行后 B01 健康度已更新至 ${parcelData.B01.score.toFixed(1)}。`
    },
    report: {
      task: '今日巡田简报已生成', detail: '已归纳 6 个地块与 3 项运营建议',
      reply: `巡田简报已完成：全场健康度 ${state.health.toFixed(1)}，当前重点为 ${selected.id} ${selected.name}，水分 ${selected.moisture.toFixed(1)}%。`
    },
    plan: {
      task: '7 天水肥计划已优化', detail: `预计本周节水 ${state.waterSaved.toFixed(1)}m³`,
      reply: `未来 7 天计划已重新排程。当前降雨概率 ${Math.round(state.weather.rainChance)}%，我建议继续保留 A03 的延后补水策略，并在降雨窗口结束后复核。`
    }
  };
  const payload = responses[command];
  updateNumbers();
  showToast(payload.task, payload.detail);
  addMessage(payload.reply);
}

$$('.field').forEach(parcel => parcel.addEventListener('click', () => {
  selectParcel(parcel.dataset.parcel);
}));

document.addEventListener('click', event => {
  const smartParcel = event.target.closest('.sf-parcel');
  if (smartParcel) {
    selectParcel(smartParcel.dataset.parcel);
    return;
  }
  const svgParcel = event.target.closest('.svg-parcel');
  if (!svgParcel) return;
  selectParcel(svgParcel.dataset.parcel);
});

document.addEventListener('click', event => {
  const tabButton = event.target.closest('.sf-tabs button');
  if (!tabButton) return;
  $$('.sf-tabs button').forEach(item => item.classList.remove('active'));
  tabButton.classList.add('active');
  updateSmartFarmPanel();
  showToast(`${tabButton.textContent.trim()}已打开`, '右侧分析面板已切换');
});

document.addEventListener('click', event => {
  const actionButton = event.target.closest('[data-sf-action="generate-advice"]');
  if (!actionButton) return;
  generateSmartFarmAdvice();
});

document.addEventListener('click', event => {
  const timelineButton = event.target.closest('.sf-bottom-strip button');
  if (!timelineButton) return;
  $$('.sf-bottom-strip button').forEach(item => item.classList.remove('active'));
  timelineButton.classList.add('active');
  showToast('影像图层已切换', `${timelineButton.textContent.trim()} 的航测成果已载入`);
});

document.addEventListener('click', event => {
  const layerButton = event.target.closest('.sf-layer-card button');
  if (!layerButton) return;
  $$('.sf-layer-card button').forEach(item => item.classList.remove('active'));
  layerButton.classList.add('active');
  const text = layerButton.textContent.trim();
  const map = text.includes('NDVI') ? 'growth' : text.includes('高程') ? 'water' : text.includes('处方') ? 'health' : 'health';
  $('#fieldMap').dataset.layer = map;
  $$('.segment-control button').forEach(item => item.classList.toggle('active', item.dataset.map === map));
  renderFieldMap();
  showToast(`${text}图层已加载`, '航测底图与地块分析结果已同步');
});

document.addEventListener('click', event => {
  const toolButton = event.target.closest('.sf-map-tools button');
  if (!toolButton) return;
  const text = toolButton.textContent.trim();
  if (text === '+') mapZoom = Math.min(2, mapZoom + 1);
  if (text === '−') mapZoom = Math.max(0, mapZoom - 1);
  if (text === '3D') {
    const map = $('#fieldMap');
    map.dataset.viewMode = map.dataset.viewMode === '3d' ? 'top' : '3d';
    $$('[data-map-view]').forEach(item => item.classList.toggle('active', item.dataset.mapView === map.dataset.viewMode));
    showToast(map.dataset.viewMode === '3d' ? '已进入三维预览' : '已返回正射影像', '当前仍使用全新航测工作台视图');
    return;
  }
  $('#fieldMap').classList.toggle('is-zoomed', mapZoom > 0);
  showToast(text === '⌖' ? '已回到农场中心' : '地图缩放已更新', `当前缩放等级：${mapZoom + 1}×`);
});

$$('.segment-control button').forEach(button => button.addEventListener('click', () => {
  $$('.segment-control button').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const map = button.dataset.map;
  const mapText = { health:'健康度', water:'根区水分', growth:'作物长势' }[map];
  setText('#aiGreeting', `已切换至${mapText}图层，正在按最新地块状态重新计算。`);
  $('#fieldMap').dataset.layer = map;
  renderFieldMap();
  showToast(`${mapText}图层已切换`, '当前展示为实时计算结果');
}));

$$('[data-map-view]').forEach(button => button.addEventListener('click', () => {
  $$('[data-map-view]').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const mode = button.dataset.mapView;
  $('#fieldMap').dataset.viewMode = mode;
  setText('#mapViewBadge', mode === '3d' ? '3D 沙盘模型' : '俯视作业图');
  renderFieldMap();
  showToast(mode === '3d' ? '已切换至 3D 沙盘' : '已切换至俯视视角', mode === '3d' ? '地块、作物、水系与设施已按模型层展开' : '适合快速查看地块分布与作业状态');
}));

$$('.ai-action').forEach(button => button.addEventListener('click', () => runCommand(button.dataset.command)));

function farmContext() {
  const selected = currentParcel();
  const farm = currentFarmProfile();
  const parcelSummary = Object.entries(parcelData)
    .map(([id, parcel]) => `${id} ${parcel.name}：健康度 ${parcel.score.toFixed(1)}，水分 ${parcel.moisture.toFixed(1)}%，长势 ${parcel.growth.toFixed(1)}`)
    .join('；');
  return [
    `农场：${state.currentFarm}（${farm.location}）`,
    `更新时间：${formatDateLabel()} ${formatClock(state.clock)}`,
    `全场健康度：${state.health.toFixed(1)} / 100`,
    `预计产量：${state.yieldEstimate.toLocaleString('zh-CN')} 吨`,
    `灌溉效率：${state.irrigation.toFixed(1)}%`,
    `当前天气：${state.weather.condition}，${Math.round(state.weather.temp)}°，降水概率 ${Math.round(state.weather.rainChance)}%`,
    `当前选中地块：${selected.id} · ${selected.name}，健康度 ${selected.score.toFixed(1)}，水分 ${selected.moisture.toFixed(1)}%`,
    `地块摘要：${parcelSummary}`,
    `可执行管理动作：精准补灌、下发水肥策略、创建田间巡检任务、更新未来 7 天计划。`,
  ].join('\n');
}

async function refreshAiConnection() {
  const status = $('#aiStatus');
  if (window.location.protocol === 'file:') {
    status.textContent = '需启动服务';
    status.title = '请使用 npm start 启动本地 AI 代理服务';
    return;
  }
  try {
    const response = await fetch('/api/health', { cache: 'no-store' });
    const health = await response.json();
    if (health.configured) {
      status.textContent = '真实 AI 已连接';
      status.title = `模型：${health.model}`;
      $('#aiGreeting').textContent = `真实 AI 已连接，正在读取当前农场状态。`;
    } else {
      status.textContent = '需要 API 配置';
      status.title = '请在 .env 填写模型 API 配置';
    }
  } catch {
    status.textContent = '服务未启动';
    status.title = '请运行 npm start 后重新打开平台';
  }
}

function appendChatMessage(conversation, text, user = false) {
  const message = document.createElement('div');
  message.className = `message ${user ? 'user-message' : 'ai-message'}`;
  message.textContent = text;
  conversation.append(message);
  conversation.scrollTop = conversation.scrollHeight;
}

function managementActionFromText(text) {
  if (!/(执行|启动|安排|下发|创建)/.test(text)) return null;
  if (/灌|补水|浇水/.test(text)) return 'irrigate';
  if (/施肥|水肥|养分/.test(text)) return 'fertilize';
  if (/巡检|巡田|检查/.test(text)) return 'inspect';
  if (/计划|优化|排程/.test(text)) return 'optimize';
  return null;
}

async function askRealAI(text, surface = {}) {
  const conversation = surface.conversation || $('#aiConversation');
  const input = surface.input || $('#aiInput');
  const submit = surface.submit || $('#aiForm button');
  const pending = document.createElement('div');
  pending.className = 'message ai-message is-thinking';
  pending.textContent = '正在向真实 AI 请求农业决策…';
  conversation.append(pending);
  conversation.scrollTop = conversation.scrollHeight;
  input.disabled = true;
  submit.disabled = true;
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, context: farmContext() }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'AI 服务暂时不可用。');
    pending.classList.remove('is-thinking');
    pending.textContent = payload.reply;
    $('#aiStatus').textContent = '真实 AI 已连接';
    showToast('真实 AI 已回复', payload.model ? `当前模型：${payload.model}` : '已结合数字孪生状态生成建议');
  } catch (error) {
    pending.classList.remove('is-thinking');
    pending.classList.add('ai-error');
    pending.textContent = `真实 AI 暂未响应：${error.message}。请确认已配置 .env，并使用 npm start 启动平台。`;
    $('#aiStatus').textContent = 'AI 未连接';
  } finally {
    input.disabled = false;
    submit.disabled = false;
    input.focus();
  }
}

$('#aiForm').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('#aiInput');
  const text = input.value.trim();
  if (!text) return;
  addMessage(text, true);
  input.value = '';
  const action = managementActionFromText(text);
  if (action) executeManagementAction(action);
  askRealAI(text);
});

$('#simulationToggle').addEventListener('click', () => {
  state.simulating = !state.simulating;
  const label = $('#simulationToggle b');
  label.textContent = state.simulating ? '智能分析运行中' : '智能分析已暂停';
  $('.pulse-dot').style.background = state.simulating ? '#47a66d' : '#c99037';
  showToast(state.simulating ? '数据智能引擎已恢复' : '数据智能引擎已暂停', state.simulating ? '实时指标开始重新计算' : '当前态势已冻结，可安全复盘');
});

$('#focusAlert')?.addEventListener('click', () => {
  const risk = $('.sf-parcel.warning') || $('.sf-parcel[data-parcel="B01"]');
  risk?.animate([{ opacity:.72 },{ opacity:1 },{ opacity:.72 },{ opacity:1 }], { duration:620 });
  risk?.dispatchEvent(new MouseEvent('click', { bubbles:true }));
});

$('#alertList').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  button.closest('.alert-item').style.opacity = '0';
  setTimeout(() => button.closest('.alert-item')?.remove(), 180);
});

setInterval(() => { if (state.simulating) advanceFarmData(); }, 4200);
updateNumbers();

// Functional application views -------------------------------------------------
const viewConfig = {
  overview: ['运营驾驶舱', '早上好，林牧然'],
  aiworkbench: ['AI 农场管家', 'AI 农场管家 · 管理中枢'],
  twin: ['数字孪生中心', '数字孪生 · 场景推演'],
  crops: ['作物与地块', '作物与地块 · 生长管理'],
  automation: ['自动化中心', '自动化中心 · 规则编排'],
  insights: ['数据洞察', '数据洞察 · 决策报告'],
  assets: ['资产与模型', '资产与模型 · 智能资源'],
  team: ['团队协同', '团队协同 · 田间任务'],
  settings: ['平台设置', '平台设置 · 偏好配置'],
};

const featureTemplates = {
  aiworkbench: `
    <div class="feature-hero ai-workbench-hero"><div><p class="eyebrow">农业经营智能体</p><h2>AI 农场管家</h2><p>对话、分析与生产管理在同一个工作台完成。</p></div><div class="ai-hero-status"><span class="live-dot"></span><div><strong>实时经营上下文已加载</strong><small>已关联 6 个地块 · 12 项经营指标</small></div></div></div>
    <div class="ai-command-layout">
      <section class="conversation-studio"><div class="studio-head"><div><span class="ai-orb">✦</span><div><strong>栖田 AI</strong><small id="workspaceAiState">正在读取当前农场态势</small></div></div><button class="feature-link" data-feature-action="clear-workspace">清空会话</button></div><div class="workspace-messages" id="workspaceMessages"><div class="message ai-message"><b>你好，林牧然。</b><br>我已梳理今天的生产重点：B01 补灌、A03 水肥窗口，以及日终经营简报。你可以直接问我，也可以在右侧执行管理动作。</div></div><div class="prompt-chips"><button type="button" data-quick-prompt="分析今天最优先的管理动作">今日优先级</button><button type="button" data-quick-prompt="执行 B01 精准补灌，并说明预期影响">执行 B01 补灌</button><button type="button" data-quick-prompt="优化未来 7 天水肥计划">优化水肥计划</button></div><form class="workspace-composer" id="workspaceChatForm"><textarea id="workspaceInput" rows="2" placeholder="例如：执行 B01 精准补灌，并生成作业说明…"></textarea><button type="submit">发送 <span>↑</span></button></form></section>
      <aside class="management-console"><section class="console-section"><p class="eyebrow">当前管理焦点</p><div class="focus-field"><span class="focus-badge">B01</span><div><strong>阳光玫瑰 · 膨果期</strong><small>根区水分 ${parcelData.B01.moisture.toFixed(1)}% · 健康度 ${Math.round(parcelData.B01.score)}</small></div><b>${parcelStatus(parcelData.B01).label}</b></div></section><section class="console-section"><div class="console-title"><div><p class="eyebrow">可执行管理动作</p><h3>生产指令</h3></div><small>执行后同步至作业队列</small></div><div class="management-actions"><button data-management-action="irrigate"><span class="action-icon water">≈</span><div><strong>执行 B01 精准补灌</strong><small>15:10–15:34 · 预计 8.4 m³</small></div><i>→</i></button><button data-management-action="fertilize"><span class="action-icon plan">◇</span><div><strong>下发 A03 水肥策略</strong><small>根据降雨窗口自动调整</small></div><i>→</i></button><button data-management-action="inspect"><span class="action-icon report">⌁</span><div><strong>创建田间巡检任务</strong><small>分派至当前作业负责人</small></div><i>→</i></button><button data-management-action="optimize"><span class="action-icon water">↗</span><div><strong>更新未来 7 天计划</strong><small>综合天气、需水和成本目标</small></div><i>→</i></button></div></section><section class="console-section operation-section"><div class="console-title"><div><p class="eyebrow">实时执行队列</p><h3>最近动作</h3></div><button class="feature-link" data-feature-action="refresh-operations">刷新</button></div><div class="operation-queue" id="operationQueue"></div></section></aside>
    </div>`,
  twin: `
    <div class="feature-hero"><div><p class="eyebrow">全要素数字分析</p><h2>数字孪生中心</h2><p>整合气象、墒情与作物响应，提前识别生产机会与风险。</p></div><button class="feature-action" data-feature-action="advance-sim">更新未来 6 小时预测</button></div>
    <div class="feature-grid"><div class="feature-card"><h3>当前场景 · ${state.weather.condition}</h3><p>模型正在耦合 6 个地块、3 类作物与未来 48 小时的气象扰动。</p><div class="feature-stat-grid"><div class="feature-stat"><small>运行时间</small><strong id="simClock">${formatClock(state.clock)}</strong></div><div class="feature-stat"><small>计算周期</small><strong>5 min</strong></div><div class="feature-stat"><small>情景置信度</small><strong>${Math.round(state.dataQuality - 5)}%</strong></div></div><div class="feature-result" id="scenarioResult">场景稳定：B01 当前水分 ${parcelData.B01.moisture.toFixed(1)}%，系统会持续更新风险等级。</div></div><div class="feature-card"><h3>推演场景</h3><div class="scenario-list"><div class="scenario-row"><span>☀</span><div><strong>基准天气场景</strong><small>当前正在运行</small></div><button class="feature-link" data-feature-action="select-scenario">选中</button></div><div class="scenario-row"><span>☂</span><div><strong>短时阵雨场景</strong><small>明日 14:00 · 概率 ${Math.round(state.weather.rainChance)}%</small></div><button class="feature-link" data-feature-action="select-rain">试运行</button></div></div></div></div>`,
  crops: `
    <div class="feature-hero"><div><p class="eyebrow">作物生产管理</p><h2>作物与地块</h2><p>可以新增、编辑地块档案，并将作物阶段、面积、水分阈值接入分析。</p></div><button class="feature-action" data-feature-action="add-parcel">新增管理地块</button></div>
    <div class="crop-layout"><section class="feature-card crop-editor" id="cropEditor"><div class="automation-builder-head"><div><h3>定义地块与作物</h3><p>填写后保存为可管理地块，列表、地图分析和 AI 上下文会同步更新。</p></div><span>Parcel Editor</span></div><div class="automation-form crop-form"><label><small>地块编号</small><input id="cropParcelId" value="D01" maxlength="6" /></label><label><small>地块名称</small><input id="cropParcelName" value="试验叶菜区" /></label><label><small>作物类型</small><input id="cropType" value="叶菜" /></label><label><small>面积（亩）</small><input id="cropArea" type="number" step="0.1" value="9.6" /></label><label><small>生长阶段</small><select id="cropStage"><option>苗期</option><option>分蘖期</option><option>坐果期</option><option>膨果期</option><option>灌浆期</option><option>转色期</option><option>拔节期</option></select></label><label><small>健康度</small><input id="cropScore" type="number" step="0.1" value="90" /></label><label><small>当前水分（%）</small><input id="cropMoisture" type="number" step="0.1" value="26.5" /></label><label><small>长势指数</small><input id="cropGrowth" type="number" step="0.1" value="89" /></label><label><small>水分下限（%）</small><input id="cropMinMoisture" type="number" step="0.1" value="23" /></label><label><small>水分上限（%）</small><input id="cropMaxMoisture" type="number" step="0.1" value="31" /></label></div><div class="automation-preview" id="cropPreview">D01 · 试验叶菜区，叶菜，9.6 亩，苗期；水分阈值 23%–31%。</div><div class="automation-actions"><button class="feature-action" data-feature-action="save-parcel">保存地块档案</button><button class="feature-link" data-feature-action="preview-parcel">刷新预览</button></div></section><section class="feature-card"><h3>地块清单</h3><table class="plot-table"><thead><tr><th>地块</th><th>作物</th><th>生长阶段</th><th>健康度</th></tr></thead><tbody id="plotRows"></tbody></table></section><section class="feature-card crop-detail-card"><h3>地块详情</h3><div class="field-detail" id="featurePlotDetail"><strong>B01 · 阳光玫瑰</strong><p>根区水分 21.7%，距离推荐下限还有 1.3%。建议在 15:30 前执行补灌。</p></div><div class="crop-actions"><button class="feature-action" data-feature-action="load-selected-parcel">编辑当前地块</button><button class="feature-action secondary-action" data-feature-action="simulate-plot">为当前地块推演</button></div></section></div>`,
  automation: `
    <div class="feature-hero"><div><p class="eyebrow">由数字孪生驱动</p><h2>自动化中心</h2><p>你可以自己定义触发条件、阈值和动作；规则保存前会先生成预览。</p></div><button class="feature-action" data-feature-action="add-rule">新建自动化规则</button></div>
    <div class="automation-layout"><section class="feature-card automation-builder" id="automationBuilder"><div class="automation-builder-head"><div><h3>定义自动化内容</h3><p>当某个地块满足条件时，平台生成建议、任务或作业计划。</p></div><span>Rule Builder</span></div><div class="automation-form"><label><small>监测对象</small><select id="autoParcel">${Object.entries(parcelData).map(([id, parcel]) => `<option value="${id}">${id} · ${parcel.name}</option>`).join('')}<option value="ALL">全场平均</option></select></label><label><small>监测指标</small><select id="autoMetric"><option value="moisture">根区水分</option><option value="score">健康度</option><option value="growth">长势指数</option><option value="rainChance">降雨概率</option></select></label><label><small>条件</small><select id="autoOperator"><option value="<">低于</option><option value=">">高于</option><option value="<=">低于或等于</option><option value=">=">高于或等于</option></select></label><label><small>阈值</small><input id="autoThreshold" type="number" step="0.1" value="23" /></label><label><small>触发动作</small><select id="autoAction"><option value="irrigate">生成精准补灌建议</option><option value="inspect">创建巡检任务</option><option value="fertilize">生成水肥调整建议</option><option value="optimize">优化未来 7 天计划</option><option value="notify">仅发送风险提醒</option></select></label><label><small>评估频率</small><select id="autoFrequency"><option>每 10 分钟评估一次</option><option>每 30 分钟评估一次</option><option>每天 06:00 与 18:00 评估</option><option>仅在航测更新后评估</option></select></label><label><small>执行方式</small><select id="autoConfirm"><option value="confirm">需要我确认后执行</option><option value="draft">只生成待办草稿</option><option value="auto">满足安全阈值后自动加入队列</option></select></label></div><div class="automation-preview" id="automationPreview">B01 · 阳光玫瑰 的根区水分低于 23 时，生成精准补灌建议；每 10 分钟评估一次，需要你确认后执行。</div><div class="automation-actions"><button class="feature-action" data-feature-action="save-rule">保存这条规则</button><button class="feature-link" data-feature-action="preview-rule">刷新预览</button></div></section><section class="feature-card"><h3>运行中的规则</h3><div class="rule-list" id="ruleList"><div class="rule-row"><span>≈</span><div><strong>B01 根区水分 &lt; 23% 时补灌</strong><small>每 10 分钟评估一次 · 最近触发：18 分钟前</small></div><button class="toggle on" data-feature-action="toggle-rule" aria-label="切换规则"></button></div><div class="rule-row"><span>☂</span><div><strong>降雨概率 &gt; 70% 时延后灌溉</strong><small>气象模型联动 · 预计明日触发</small></div><button class="toggle on" data-feature-action="toggle-rule" aria-label="切换规则"></button></div><div class="rule-row"><span>◇</span><div><strong>作物活力下降时生成巡检任务</strong><small>每天 06:00 与 18:00 评估</small></div><button class="toggle" data-feature-action="toggle-rule" aria-label="切换规则"></button></div></div><div class="feature-result" id="ruleResult">已启用 2 条规则；今天预计节水 14.2 m³。</div></section></div>`,
  insights: `
    <div class="feature-hero"><div><p class="eyebrow">数据到行动</p><h2>数据洞察</h2><p>将作物、天气与分析结果收束成可执行的生产判断。</p></div><button class="feature-action" data-feature-action="export-report">生成经营简报</button></div>
    <div class="feature-grid"><div class="feature-card"><h3>本生长季效率变化</h3><div class="insight-bars"><div class="insight-bar"><span><b>单位产量用水</b><em>↓ 18.4%</em></span><i style="--value:78%"></i></div><div class="insight-bar"><span><b>养分利用率</b><em>↑ 11.2%</em></span><i style="--value:69%"></i></div><div class="insight-bar"><span><b>作物活力指数</b><em>↑ 6.8%</em></span><i style="--value:84%"></i></div></div><div class="feature-result" id="insightResult">洞察：调整 B01 的补灌窗口，可在不影响长势的前提下减少 31% 无效水耗。</div></div><div class="feature-card"><h3>AI 洞察队列</h3><div class="scenario-list"><div class="scenario-row"><span>1</span><div><strong>优先完成 B01 补灌</strong><small>影响范围：高 · 可在今天完成</small></div><button class="feature-link" data-feature-action="accept-insight">采纳</button></div><div class="scenario-row"><span>2</span><div><strong>A03 灌溉延后 18 小时</strong><small>受明日阵雨场景影响</small></div><button class="feature-link" data-feature-action="accept-insight">采纳</button></div></div></div></div>`,
  assets: `
    <div class="feature-hero"><div><p class="eyebrow">模型与数据资产</p><h2>资产与模型</h2><p>管理农场的地块对象、预测模型和数据版本。</p></div><button class="feature-action" data-feature-action="create-model">创建试验模型</button></div>
    <div class="feature-grid"><div class="feature-card"><h3>已启用模型</h3><div class="asset-list" id="assetList"><div class="asset-row"><span>◌</span><div><strong>作物需水预测 v3.2</strong><small>训练数据：近 3 年气象与作物记录</small></div><button class="feature-link" data-feature-action="test-model">测试</button></div><div class="asset-row"><span>⌁</span><div><strong>土壤水分平衡 v2.8</strong><small>实时计算 · 置信度 93%</small></div><button class="feature-link" data-feature-action="test-model">测试</button></div><div class="asset-row"><span>✦</span><div><strong>病害风险推演 v1.4</strong><small>每 6 小时更新一次</small></div><button class="feature-link" data-feature-action="test-model">测试</button></div></div></div><div class="feature-card"><h3>当前资源状态</h3><div class="feature-stat-grid"><div class="feature-stat"><small>数字地块</small><strong>6</strong></div><div class="feature-stat"><small>启用模型</small><strong>3</strong></div><div class="feature-stat"><small>数据版本</small><strong>v24.6</strong></div></div></div></div>`,
  team: `
    <div class="feature-hero"><div><p class="eyebrow">人机协同</p><h2>团队协同</h2><p>将 AI 发现的问题转为清晰、可追踪的田间任务。</p></div><button class="feature-action" data-feature-action="create-task">创建巡检任务</button></div>
    <div class="feature-grid"><div class="feature-card"><h3>今日任务</h3><div class="team-list" id="teamList"><div class="team-row"><span>林</span><div><strong>检查 B01 滴灌方案</strong><small>负责人：林牧然 · 截止 15:30</small></div><button class="feature-link" data-feature-action="complete-task">完成</button></div><div class="team-row"><span>陈</span><div><strong>复核 A03 养分策略</strong><small>负责人：陈语 · 截止 17:00</small></div><button class="feature-link" data-feature-action="complete-task">完成</button></div></div></div><div class="feature-card"><h3>协同建议</h3><p>栖田 AI 建议将 B01 的补灌决策交由你确认；一旦确认，系统会留存本次分析依据，便于后续复盘。</p><button class="feature-action" data-feature-action="assign-ai-task" style="margin-top:12px">派发 AI 建议</button></div></div>`,
  settings: `
    <div class="feature-hero"><div><p class="eyebrow">平台偏好</p><h2>平台设置</h2><p>调整数据刷新频率、预警等级与 AI 的默认响应方式。</p></div><button class="feature-action" data-feature-action="save-settings">保存设置</button></div>
    <div class="feature-grid"><div class="feature-card"><h3>数据与预警</h3><div class="settings-list"><div class="setting-row"><div><strong>自动刷新分析数据</strong><small>每 5 分钟更新一次状态</small></div><button class="toggle on" data-feature-action="toggle-setting" aria-label="切换自动刷新"></button></div><div class="setting-row"><div><strong>高风险预警</strong><small>将关键风险推送至通知中心</small></div><button class="toggle on" data-feature-action="toggle-setting" aria-label="切换预警"></button></div><div class="setting-row"><div><strong>默认预测跨度</strong><small>新建分析时的时间范围</small></div><select id="horizonSelect"><option>未来 48 小时</option><option>未来 7 天</option><option>未来 30 天</option></select></div></div></div><div class="feature-card"><h3>AI 工作方式</h3><p>当前为“建议优先”模式：AI 可执行计算和生成计划，但不会越过你的最终确认。</p><div class="feature-result">策略说明：平台基于数据模型提供分析与建议，不直接控制现场设备。</div></div></div>`,
};

function automationTemplate() {
  const profile = currentFarmProfile();
  const selectedId = parcelData[state.selectedParcel?.id] ? state.selectedParcel.id : Object.keys(parcelData)[0];
  const selected = parcelData[selectedId];
  const parcelOptions = Object.entries(parcelData)
    .map(([id, parcel]) => `<option value="${id}" ${id === selectedId ? 'selected' : ''}>${id} · ${parcel.name}</option>`)
    .join('');
  const rules = (profile.rules || []).map(rule => `
    <div class="rule-row">
      <span>${rule.icon}</span>
      <div><strong>${rule.title}</strong><small>${rule.detail}</small></div>
      <button class="toggle ${rule.active ? 'on' : ''}" data-feature-action="toggle-rule" aria-label="切换规则"></button>
    </div>`).join('');
  const activeCount = (profile.rules || []).filter(rule => rule.active).length;
  const threshold = selected?.minMoisture ?? 23;
  return `
    <div class="feature-hero"><div><p class="eyebrow">${state.currentFarm} · 自动化策略</p><h2>自动化中心</h2><p>当前农场已载入 ${Object.keys(parcelData).length} 个地块，规则会根据作物结构、天气风险和经营目标生成。</p></div><button class="feature-action" data-feature-action="add-rule">新建自动化规则</button></div>
    <div class="automation-layout"><section class="feature-card automation-builder" id="automationBuilder"><div class="automation-builder-head"><div><h3>定义自动化内容</h3><p>${profile.location} · ${profile.productionArea}，规则保存后会进入当前农场的运营队列。</p></div><span>Rule Builder</span></div><div class="automation-form"><label><small>监测对象</small><select id="autoParcel">${parcelOptions}<option value="ALL">全场平均</option></select></label><label><small>监测指标</small><select id="autoMetric"><option value="moisture">根区水分</option><option value="score">健康度</option><option value="growth">长势指数</option><option value="rainChance">降雨概率</option></select></label><label><small>条件</small><select id="autoOperator"><option value="<">低于</option><option value=">">高于</option><option value="<=">低于或等于</option><option value=">=">高于或等于</option></select></label><label><small>阈值</small><input id="autoThreshold" type="number" step="0.1" value="${threshold}" /></label><label><small>触发动作</small><select id="autoAction"><option value="irrigate">生成精准补灌建议</option><option value="inspect">创建巡检任务</option><option value="fertilize">生成水肥调整建议</option><option value="optimize">优化未来 7 天计划</option><option value="notify">仅发送风险提醒</option></select></label><label><small>评估频率</small><select id="autoFrequency"><option>每 10 分钟评估一次</option><option>每 30 分钟评估一次</option><option>每天 06:00 与 18:00 评估</option><option>仅在航测更新后评估</option></select></label><label><small>执行方式</small><select id="autoConfirm"><option value="confirm">需要我确认后执行</option><option value="draft">只生成待办草稿</option><option value="auto">满足安全阈值后自动加入队列</option></select></label></div><div class="automation-preview" id="automationPreview">${selectedId} · ${selected?.name || '地块'} 的根区水分低于 ${threshold}% 时，生成精准补灌建议；每 10 分钟评估一次，需要你确认后执行。</div><div class="automation-actions"><button class="feature-action" data-feature-action="save-rule">保存这条规则</button><button class="feature-link" data-feature-action="preview-rule">刷新预览</button></div></section><section class="feature-card"><h3>运行中的规则</h3><div class="rule-list" id="ruleList">${rules}</div><div class="feature-result" id="ruleResult">已启用 ${activeCount} 条规则；当前农场预计节水 ${state.waterSaved.toFixed(1)} m³。</div></section></div>`;
}

function renderFeatureData() {
  setText('#simClock', formatClock(state.clock));
  const b01 = parcelData.B01;
  if ($('#scenarioResult')) {
    $('#scenarioResult').textContent = b01.moisture < b01.minMoisture
      ? `场景提示：B01 水分 ${b01.moisture.toFixed(1)}%，低于建议阈值 ${b01.minMoisture}%，建议优先补灌。`
      : `场景稳定：B01 水分 ${b01.moisture.toFixed(1)}%，健康度 ${b01.score.toFixed(1)}，保持跟踪即可。`;
  }
  const plotRows = $('#plotRows');
  if (plotRows) {
    plotRows.innerHTML = Object.entries(parcelData).map(([id, parcel]) => {
      const risk = parcelStatus(parcel).tone === 'risk' ? ' risk' : '';
      return `<tr data-feature-action="select-plot" data-plot="${id}"><td>${id}</td><td>${parcel.crop}</td><td>${parcel.stage}</td><td><span class="health-pill${risk}">${Math.round(parcel.score)}</span></td></tr>`;
    }).join('');
  }
  const detail = $('#featurePlotDetail');
  if (detail) {
    const selected = currentParcel();
    detail.innerHTML = `<strong>${selected.id} · ${selected.name}</strong><p>根区水分 ${selected.moisture.toFixed(1)}%，健康度 ${selected.score.toFixed(1)}，长势指数 ${selected.growth.toFixed(1)}。${parcelStatus(selected).tone === 'risk' ? '建议优先安排水分恢复动作。' : '当前处于可控区间，可继续跟踪。'}</p>`;
  }
  setText('#ruleResult', `已启用 ${$$('#ruleList .toggle.on').length || 2} 条规则；今天预计节水 ${state.waterSaved.toFixed(1)} m³。`);
  if ($('#cropPreview')) updateCropPreview();
}

function renderFeatureView(view) {
  const featurePanel = $('#featurePanel');
  const overview = $('#overviewContent');
  const [crumb, title] = viewConfig[view] || viewConfig.overview;
  $('#crumb').textContent = `${crumb} / ${formatDateLabel()}`;
  $('#pageTitle').innerHTML = `${title} <span>✦</span>`;
  $$('.main-nav a').forEach(item => item.classList.toggle('active', item.dataset.view === view));
  if (view === 'overview') {
    overview.hidden = false;
    featurePanel.hidden = true;
    updateNumbers();
    return;
  }
  overview.hidden = true;
  featurePanel.hidden = false;
  featurePanel.innerHTML = view === 'automation' ? automationTemplate() : featureTemplates[view];
  updateNumbers();
  if (view === 'crops') fillCropEditor(state.selectedParcel.id);
  if (view === 'automation') updateAutomationPreview();
}

$$('.main-nav a[data-view]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  renderFeatureView(link.dataset.view);
}));

$('#brandHome').addEventListener('click', event => { event.preventDefault(); renderFeatureView('overview'); });
$('#openAiWorkspace').addEventListener('click', () => renderFeatureView('aiworkbench'));

function openSheet(kind) {
  const panels = {
    notifications: `<h2 class="sheet-title">通知中心</h2><p class="sheet-copy">来自数据引擎与 AI 的最新变化。</p><div class="sheet-item"><span>!</span><div><strong>B01 根区水分 ${parcelData.B01.moisture.toFixed(1)}%</strong><small>${formatClock(state.clock)} · ${parcelStatus(parcelData.B01).label}</small></div></div><div class="sheet-item"><span>☂</span><div><strong>${state.weather.condition}</strong><small>降水概率 ${Math.round(state.weather.rainChance)}% · ${state.weather.wind}</small></div></div><div class="sheet-item"><span>✓</span><div><strong>A03 水肥策略持续优化</strong><small>预计本周节水 ${state.waterSaved.toFixed(1)} m³</small></div></div><button class="sheet-list-button" data-sheet-action="read-notifications">全部标为已读</button>`,
    help: `<h2 class="sheet-title">使用帮助</h2><p class="sheet-copy">平台将生产数据、预测模型和智能体协同在一个运营工作台中。</p><div class="sheet-item"><span>1</span><div><strong>从地图开始</strong><small>点击地块，查看作物健康度和 AI 的下一步建议。</small></div></div><div class="sheet-item"><span>2</span><div><strong>向 AI 发起咨询</strong><small>在对话框输入“补灌”“简报”或“优化计划”。</small></div></div><div class="sheet-item"><span>3</span><div><strong>前往自动化中心</strong><small>设置规则后，系统会进行数据校验并提醒你确认。</small></div></div>`,
    farm: `<h2 class="sheet-title">切换农场</h2><p class="sheet-copy">选择要进入的农场运营空间，平台会同步切换地块、作物、天气、预警和自动化对象。</p>${renderFarmSwitcherOptions()}`,
    profile: `<h2 class="sheet-title">林牧然</h2><p class="sheet-copy">农场主 · ${state.currentFarm}</p><button class="sheet-list-button" data-sheet-action="profile-action">打开个人工作台</button><button class="sheet-list-button" data-sheet-action="profile-action">查看操作记录</button>`,
    ai: `<h2 class="sheet-title">栖田 AI 工具</h2><p class="sheet-copy">当前 AI 处于建议优先模式。</p><button class="sheet-list-button" data-sheet-action="clear-chat">清空本次对话</button><button class="sheet-list-button" data-sheet-action="ai-summary">生成当前场景摘要</button>`,
    forecast: `<h2 class="sheet-title">未来 48 小时预报</h2><p class="sheet-copy">气象预测已关联至当前生产计划与风险预警。</p><div class="sheet-item"><span>${state.weather.icon}</span><div><strong>当前 ${formatClock(state.clock)}</strong><small>${Math.round(state.weather.temp)}° · ${state.weather.condition} · 降水 ${Math.round(state.weather.rainChance)}%</small></div></div><div class="sheet-item"><span>☁</span><div><strong>明天 14:00</strong><small>${Math.round(state.weather.temp - 1)}° · 阵雨概率 ${Math.min(86, Math.round(state.weather.rainChance + 16))}% · 建议复核常规补水</small></div></div><div class="sheet-item"><span>☀</span><div><strong>后天 10:00</strong><small>${Math.round(state.weather.temp + 1)}° · 多云 · 适宜巡田</small></div></div>`,
    alerts: `<h2 class="sheet-title">全部预警</h2><p class="sheet-copy">共 ${Object.values(parcelData).filter(parcel => parcelStatus(parcel).tone === 'risk').length + 2} 条预警，按风险影响程度排序。</p><div class="sheet-item"><span>!</span><div><strong>B01 根区水分 ${parcelData.B01.moisture.toFixed(1)}%</strong><small>${parcelStatus(parcelData.B01).tone === 'risk' ? '高优先级 · 等待补灌决策' : '已回到可控区间 · 持续跟踪'}</small></div></div><div class="sheet-item"><span>☂</span><div><strong>${state.weather.condition}</strong><small>降水概率 ${Math.round(state.weather.rainChance)}% · 影响 A03 灌溉策略</small></div></div><div class="sheet-item"><span>✓</span><div><strong>A03 滴灌策略已优化</strong><small>预计本周节水 ${state.waterSaved.toFixed(1)} m³</small></div></div>`,
    quality: `<h2 class="sheet-title">数据质量中心</h2><p class="sheet-copy">平台持续监控数据的完整性、时效性与一致性。</p><div class="sheet-item"><span>${Math.round(state.dataQuality)}</span><div><strong>数据完整性</strong><small>${state.dataQuality.toFixed(1)}% · 核心经营指标已覆盖</small></div></div><div class="sheet-item"><span>${formatClock(state.clock)}</span><div><strong>数据时效性</strong><small>最近一次更新于 ${formatClock(state.clock)}</small></div></div><div class="sheet-item"><span>✓</span><div><strong>规则一致性</strong><small>生产规则与风险阈值校验通过</small></div></div><button class="sheet-list-button" data-sheet-action="run-quality-check">立即执行数据检查</button>`,
  };
  $('#sheetContent').innerHTML = panels[kind];
  $('#utilitySheet').classList.add('open');
  $('#utilitySheet').setAttribute('aria-hidden', 'false');
  $('#sheetBackdrop').hidden = false;
  requestAnimationFrame(() => $('#sheetBackdrop').classList.add('open'));
}

function closeSheet() {
  $('#utilitySheet').classList.remove('open');
  $('#utilitySheet').setAttribute('aria-hidden', 'true');
  $('#sheetBackdrop').classList.remove('open');
  setTimeout(() => { $('#sheetBackdrop').hidden = true; }, 280);
}

function currentFarmProfile() {
  return farmProfiles[state.currentFarm] || farmProfiles['青屿示范农场'];
}

function renderFarmSwitcherOptions() {
  return Object.entries(farmProfiles).map(([name, profile]) => {
    const selected = name === state.currentFarm ? '✓ ' : '';
    return `<button class="sheet-list-button" data-sheet-action="choose-farm" data-farm="${name}">${selected}${name} · ${profile.location}</button>`;
  }).join('');
}

function applyFarmChrome() {
  const profile = currentFarmProfile();
  setText('#farmSelect strong', state.currentFarm);
  setText('#farmSelect small', profile.location);
  setText('.farm-avatar', profile.avatar);
  setText('.sf-project small', profile.project);
  setText('.sf-project strong', profile.productionArea);
}

function switchFarm(name) {
  const profile = farmProfiles[name];
  if (!profile) return;
  state.currentFarm = name;
  Object.keys(parcelData).forEach(id => delete parcelData[id]);
  Object.entries(profile.parcels).forEach(([id, parcel]) => {
    parcelData[id] = { ...parcel };
  });
  state.weather = { ...profile.weather };
  state.operations = profile.operations.map(item => ({ ...item }));
  state.completedActions = 0;
  state.commands = 0;
  state.selectedParcel = { id: profile.selected, ...parcelData[profile.selected] };
  state.irrigation = profile.metrics.irrigationBase;
  state.yieldEstimate = profile.metrics.yieldBase;
  state.carbon = profile.metrics.carbonBase;
  state.dataQuality = profile.metrics.dataQuality;
  state.waterSaved = profile.metrics.waterSavedBase;
  state.baseline = {
    health: average(Object.values(parcelData).map(parcel => parcel.score)),
    irrigation: profile.metrics.irrigationBase,
    yieldEstimate: profile.metrics.yieldBase,
    carbon: profile.metrics.carbonBase,
  };
  applyFarmChrome();
  const activeView = $('.main-nav a.active')?.dataset.view || 'overview';
  renderFeatureView(activeView);
  showToast(`已切换至${name}`, `${profile.location} · 作物、天气、预警和地块数据已重新载入`);
}

$('#notificationToggle').addEventListener('click', () => openSheet('notifications'));
$('#helpToggle').addEventListener('click', () => openSheet('help'));
$('#farmSelect').addEventListener('click', () => openSheet('farm'));
$('#farmSelect').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  openSheet('farm');
});
$('#profileMenu').addEventListener('click', () => openSheet('profile'));
$('#aiMenuButton').addEventListener('click', () => openSheet('ai'));
$('#forecastButton').addEventListener('click', () => openSheet('forecast'));
$('#viewAlerts').addEventListener('click', () => openSheet('alerts'));
$('#viewDataQuality').addEventListener('click', () => openSheet('quality'));
$('#openWorkOrders').addEventListener('click', () => renderFeatureView('team'));
$('#openDecisions').addEventListener('click', () => renderFeatureView('insights'));
$('#sheetClose').addEventListener('click', closeSheet);
$('#sheetBackdrop').addEventListener('click', closeSheet);
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeSheet(); });

$('#sheetContent').addEventListener('click', event => {
  const button = event.target.closest('[data-sheet-action]');
  if (!button) return;
  const action = button.dataset.sheetAction;
  if (action === 'read-notifications') { $('.notification em').textContent = '0'; showToast('通知已标记为已读', '新的风险预警仍会在此显示'); }
  if (action === 'run-quality-check') showToast('数据检查已完成', `完整性 ${state.dataQuality.toFixed(1)}%，未发现影响决策的异常数据`);
  if (action === 'choose-farm') switchFarm(button.dataset.farm);
  if (action === 'clear-chat') { $('#aiConversation').innerHTML = '<div class="message ai-message">本次对话已清空。当前平台的分析状态仍会保留。</div>'; showToast('AI 对话已清空', '运营数据未受影响'); }
  if (action === 'ai-summary') { addMessage(`当前全场健康度 ${state.health.toFixed(1)}；B01 水分 ${parcelData.B01.moisture.toFixed(1)}%，${parcelStatus(parcelData.B01).tone === 'risk' ? '仍需优先处理。' : '已处于可控区间。'}降水概率 ${Math.round(state.weather.rainChance)}%，建议继续复核 A03 水肥窗口。`); }
  if (action === 'profile-action') showToast('个人工作台已准备好', '这是原型中的本地工作状态');
  closeSheet();
});

let mapZoom = 0;
const mapLayerOrder = ['health', 'water', 'growth'];
$('#mapLayers')?.addEventListener('click', () => {
  const current = $('#fieldMap').dataset.layer || 'health';
  const next = mapLayerOrder[(mapLayerOrder.indexOf(current) + 1) % mapLayerOrder.length];
  $(`.segment-control [data-map="${next}"]`).click();
});
$('#mapZoomIn')?.addEventListener('click', () => { mapZoom = Math.min(2, mapZoom + 1); $('#fieldMap').classList.toggle('is-zoomed', mapZoom > 0); showToast('地图已放大', `当前缩放等级：${mapZoom + 1}×`); });
$('#mapZoomOut')?.addEventListener('click', () => { mapZoom = Math.max(0, mapZoom - 1); $('#fieldMap').classList.toggle('is-zoomed', mapZoom > 0); showToast('地图已缩小', `当前缩放等级：${mapZoom + 1}×`); });

let periodIndex = 0;
const periods = ['近 30 天', '近 7 天', '近 90 天'];
$('#periodToggle').addEventListener('click', () => { periodIndex = (periodIndex + 1) % periods.length; $('#periodToggle').innerHTML = `${periods[periodIndex]} <i>⌄</i>`; $('#vigorStatus').innerHTML = periodIndex === 1 ? '短期波动趋稳 <em>↑ 2.4%</em>' : periodIndex === 2 ? '季度表现向好 <em>↑ 12.1%</em>' : '整体稳步向好 <em>↑ 6.8%</em>'; });

$$('.hint').forEach(hint => hint.addEventListener('click', () => showToast(hint.closest('.metric-card').querySelector('.metric-label').childNodes[0].textContent.trim(), '该指标由当前农场运营数据与预测模型综合计算。')));

function sendWorkspaceMessage(text) {
  const input = $('#workspaceInput');
  const submit = $('#workspaceChatForm button');
  const conversation = $('#workspaceMessages');
  if (!input || !submit || !conversation || !text.trim()) return;
  appendChatMessage(conversation, text, true);
  const action = managementActionFromText(text);
  if (action) executeManagementAction(action);
  askRealAI(text, { conversation, input, submit });
}

function automationDraft() {
  const parcelId = $('#autoParcel')?.value || 'B01';
  const parcel = parcelId === 'ALL' ? null : parcelData[parcelId];
  const metric = $('#autoMetric')?.value || 'moisture';
  const operator = $('#autoOperator')?.value || '<';
  const threshold = Number($('#autoThreshold')?.value);
  const action = $('#autoAction')?.value || 'irrigate';
  const frequency = $('#autoFrequency')?.value || '每 10 分钟评估一次';
  const confirm = $('#autoConfirm')?.value || 'confirm';
  const metricLabels = { moisture:'根区水分', score:'健康度', growth:'长势指数', rainChance:'降雨概率' };
  const actionLabels = { irrigate:'生成精准补灌建议', inspect:'创建巡检任务', fertilize:'生成水肥调整建议', optimize:'优化未来 7 天计划', notify:'发送风险提醒' };
  const confirmLabels = { confirm:'需要你确认后执行', draft:'只生成待办草稿', auto:'满足安全阈值后自动加入队列' };
  const operatorLabels = { '<':'低于', '>':'高于', '<=':'低于或等于', '>=':'高于或等于' };
  const unit = metric === 'moisture' || metric === 'rainChance' ? '%' : '';
  const targetName = parcel ? `${parcelId} · ${parcel.name}` : '全场平均';
  return {
    parcelId, parcel, metric, operator, threshold, action, frequency, confirm, unit, targetName,
    metricLabel: metricLabels[metric],
    actionLabel: actionLabels[action],
    confirmLabel: confirmLabels[confirm],
    operatorLabel: operatorLabels[operator],
  };
}

function updateAutomationPreview() {
  if (!$('#automationPreview')) return;
  const draft = automationDraft();
  const thresholdText = Number.isFinite(draft.threshold) ? `${draft.threshold}${draft.unit}` : '未设置阈值';
  $('#automationPreview').textContent = `${draft.targetName} 的${draft.metricLabel}${draft.operatorLabel} ${thresholdText} 时，${draft.actionLabel}；${draft.frequency}，${draft.confirmLabel}。`;
}

function updateAutomationRuleResult(message) {
  const active = $$('#ruleList .toggle.on').length;
  setText('#ruleResult', message || `已启用 ${active} 条规则；规则配置已通过数据校验。`);
}

function saveAutomationRule() {
  const draft = automationDraft();
  if (!Number.isFinite(draft.threshold)) {
    showToast('规则缺少阈值', '请先填写一个有效数字');
    $('#autoThreshold')?.focus();
    return;
  }
  const list = $('#ruleList');
  if (!list) return;
  const icon = draft.action === 'irrigate' ? '≈' : draft.action === 'fertilize' ? '◇' : draft.action === 'notify' ? '!' : '⌁';
  const row = document.createElement('div');
  row.className = 'rule-row';
  row.dataset.customRule = 'true';
  row.innerHTML = `<span>${icon}</span><div><strong>${draft.targetName} ${draft.metricLabel} ${draft.operator} ${draft.threshold}${draft.unit} 时${draft.actionLabel.replace(/^生成|^创建|^发送/, '')}</strong><small>${draft.frequency} · ${draft.confirmLabel} · 刚刚创建</small></div><button class="toggle on" data-feature-action="toggle-rule" aria-label="切换规则"></button>`;
  list.prepend(row);
  updateAutomationRuleResult(`规则已保存：${draft.targetName} 的${draft.metricLabel}${draft.operatorLabel} ${draft.threshold}${draft.unit} 时，${draft.actionLabel}。`);
  state.operations = [{ title: `自动化规则已创建：${draft.actionLabel}`, detail: `${draft.targetName} · ${draft.frequency}`, tone: 'normal' }, ...state.operations].slice(0, 6);
  showToast('自动化规则已保存', `${draft.targetName} · ${draft.actionLabel}`);
}

function cropDraft() {
  const id = ($('#cropParcelId')?.value || '').trim().toUpperCase();
  const name = ($('#cropParcelName')?.value || '').trim();
  const crop = ($('#cropType')?.value || '').trim();
  const stage = $('#cropStage')?.value || '苗期';
  const area = Number($('#cropArea')?.value);
  const score = Number($('#cropScore')?.value);
  const moisture = Number($('#cropMoisture')?.value);
  const growth = Number($('#cropGrowth')?.value);
  const minMoisture = Number($('#cropMinMoisture')?.value);
  const maxMoisture = Number($('#cropMaxMoisture')?.value);
  return { id, name, crop, stage, area, score, moisture, growth, minMoisture, maxMoisture };
}

function updateCropPreview() {
  if (!$('#cropPreview')) return;
  const draft = cropDraft();
  $('#cropPreview').textContent = `${draft.id || '未命名'} · ${draft.name || '未填写地块名称'}，${draft.crop || '未填写作物'}，${Number.isFinite(draft.area) ? draft.area : '--'} 亩，${draft.stage}；水分阈值 ${Number.isFinite(draft.minMoisture) ? draft.minMoisture : '--'}%–${Number.isFinite(draft.maxMoisture) ? draft.maxMoisture : '--'}%。`;
}

function fillCropEditor(id) {
  const parcel = parcelData[id] || currentParcel();
  const parcelId = id || state.selectedParcel.id;
  if (!$('#cropParcelId')) return;
  $('#cropParcelId').value = parcelId;
  $('#cropParcelName').value = parcel.name;
  $('#cropType').value = parcel.crop;
  $('#cropArea').value = parcel.area;
  $('#cropStage').value = parcel.stage;
  $('#cropScore').value = parcel.score.toFixed(1);
  $('#cropMoisture').value = parcel.moisture.toFixed(1);
  $('#cropGrowth').value = parcel.growth.toFixed(1);
  $('#cropMinMoisture').value = parcel.minMoisture;
  $('#cropMaxMoisture').value = parcel.maxMoisture;
  updateCropPreview();
}

function saveCropParcel() {
  const draft = cropDraft();
  const required = [
    [draft.id, '#cropParcelId', '请填写地块编号'],
    [draft.name, '#cropParcelName', '请填写地块名称'],
    [draft.crop, '#cropType', '请填写作物类型'],
  ];
  const missing = required.find(([value]) => !value);
  if (missing) {
    showToast('地块档案未保存', missing[2]);
    $(missing[1])?.focus();
    return;
  }
  const numericChecks = [
    [draft.area, '#cropArea', '面积必须是有效数字'],
    [draft.score, '#cropScore', '健康度必须是有效数字'],
    [draft.moisture, '#cropMoisture', '水分必须是有效数字'],
    [draft.growth, '#cropGrowth', '长势指数必须是有效数字'],
    [draft.minMoisture, '#cropMinMoisture', '水分下限必须是有效数字'],
    [draft.maxMoisture, '#cropMaxMoisture', '水分上限必须是有效数字'],
  ];
  const invalid = numericChecks.find(([value]) => !Number.isFinite(value));
  if (invalid) {
    showToast('地块档案未保存', invalid[2]);
    $(invalid[1])?.focus();
    return;
  }
  if (draft.minMoisture >= draft.maxMoisture) {
    showToast('水分阈值不合理', '下限必须小于上限');
    $('#cropMinMoisture')?.focus();
    return;
  }
  parcelData[draft.id] = {
    name: draft.name,
    crop: draft.crop,
    area: clamp(draft.area, .1, 999),
    stage: draft.stage,
    score: clamp(draft.score, 0, 100),
    moisture: clamp(draft.moisture, 0, 100),
    growth: clamp(draft.growth, 0, 100),
    temp: parcelData[draft.id]?.temp || state.weather.temp,
    minMoisture: clamp(draft.minMoisture, 0, 100),
    maxMoisture: clamp(draft.maxMoisture, 0, 100),
  };
  state.selectedParcel = { id: draft.id, ...parcelData[draft.id] };
  updateNumbers();
  renderFeatureData();
  updateCropPreview();
  showToast('地块档案已保存', `${draft.id} · ${draft.name} 已加入作物与地块清单`);
}

$('#featurePanel').addEventListener('submit', event => {
  if (event.target.id !== 'workspaceChatForm') return;
  event.preventDefault();
  const input = $('#workspaceInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  sendWorkspaceMessage(text);
});

$('#featurePanel').addEventListener('click', event => {
  const managementButton = event.target.closest('[data-management-action]');
  if (managementButton) {
    appendChatMessage($('#workspaceMessages'), `请执行：${managementButton.querySelector('strong').textContent}`, true);
    const operation = executeManagementAction(managementButton.dataset.managementAction);
    if (operation) appendChatMessage($('#workspaceMessages'), `已将“${operation.title}”同步至生产执行队列。`, false);
    return;
  }
  const quickPrompt = event.target.closest('[data-quick-prompt]');
  if (quickPrompt) {
    const prompt = quickPrompt.dataset.quickPrompt;
    $('#workspaceInput').value = '';
    sendWorkspaceMessage(prompt);
    return;
  }
  const workspaceAction = event.target.closest('[data-feature-action]');
  if (workspaceAction?.dataset.featureAction === 'clear-workspace') {
    $('#workspaceMessages').innerHTML = '<div class="message ai-message">会话已清空。我已保留当前的农场经营上下文和执行队列。</div>';
    return;
  }
  if (workspaceAction?.dataset.featureAction === 'refresh-operations') {
    renderOperationQueue();
    showToast('执行队列已刷新', '已同步最新的管理动作与待办事项');
    return;
  }
  const target = event.target.closest('[data-feature-action]');
  if (!target) return;
  const action = target.dataset.featureAction;
  if (action === 'add-parcel') {
    const nextNumber = Object.keys(parcelData).filter(id => /^D\d+/.test(id)).length + 1;
    if ($('#cropParcelId')) {
      $('#cropParcelId').value = `D${String(nextNumber).padStart(2, '0')}`;
      $('#cropParcelName').value = '新建试验地块';
      $('#cropType').value = '叶菜';
      $('#cropArea').value = '9.6';
      $('#cropStage').value = '苗期';
      $('#cropScore').value = '90';
      $('#cropMoisture').value = '26.5';
      $('#cropGrowth').value = '89';
      $('#cropMinMoisture').value = '23';
      $('#cropMaxMoisture').value = '31';
      updateCropPreview();
      $('#cropEditor')?.scrollIntoView({ behavior:'smooth', block:'start' });
      $('#cropParcelName')?.focus();
    }
    showToast('地块编辑器已打开', '填写作物与阈值后点击保存地块档案');
    return;
  }
  if (action === 'preview-parcel') {
    updateCropPreview();
    showToast('地块预览已刷新', '请确认编号、作物、面积和阈值');
    return;
  }
  if (action === 'save-parcel') {
    saveCropParcel();
    return;
  }
  if (action === 'load-selected-parcel') {
    fillCropEditor(state.selectedParcel.id);
    $('#cropEditor')?.scrollIntoView({ behavior:'smooth', block:'start' });
    showToast('已载入当前地块', `${state.selectedParcel.id} 可继续编辑`);
    return;
  }
  if (action === 'add-rule') {
    $('#automationBuilder')?.scrollIntoView({ behavior:'smooth', block:'start' });
    $('#autoParcel')?.focus();
    updateAutomationPreview();
    showToast('规则编辑器已打开', '请选择地块、指标、阈值和触发动作');
    return;
  }
  if (action === 'preview-rule') {
    updateAutomationPreview();
    showToast('规则预览已刷新', '请确认条件和动作是否符合预期');
    return;
  }
  if (action === 'save-rule') {
    saveAutomationRule();
    return;
  }
  if (action === 'advance-sim') { $('#simClock').textContent = '15:40'; $('#scenarioResult').textContent = '预测已更新：B01 将进入水分预警区，执行精准补灌可使健康度回升至 86。'; showToast('未来 6 小时预测已更新', '已计算作物与水分响应'); }
  if (action === 'select-scenario') { $('#scenarioResult').textContent = '已锁定基准天气场景；当前策略保持不变。'; showToast('已选中基准天气场景', '该场景将作为后续决策基线'); }
  if (action === 'select-rain') { $('#scenarioResult').textContent = '阵雨场景已试运行：建议将 A03 的常规补水延后 18 小时。'; showToast('短时阵雨场景已完成', '灌溉计划出现 1 项优化建议'); }
  if (action === 'select-plot') {
    const plot = target.closest('tr').dataset.plot;
    if (parcelData[plot]) {
      state.selectedParcel = { id: plot, ...parcelData[plot] };
      renderFeatureData();
      fillCropEditor(plot);
      showToast(`已选中 ${plot}`, '右侧详情与编辑器已同步');
    }
  }
  if (action === 'simulate-plot') { showToast('地块预测分析已启动', '将在未来 48 小时内评估水分、养分与天气响应'); }
  if (action === 'toggle-rule') { target.classList.toggle('on'); const active = $$('#ruleList .toggle.on').length; $('#ruleResult').textContent = `已启用 ${active} 条规则；规则变更已通过数据校验。`; }
  if (action === 'export-report') { $('#insightResult').textContent = '经营简报已在本地生成：包含产量预测、用水效率、风险清单与未来 7 天建议。'; showToast('经营简报已生成', '可以在 AI 对话中继续追问简报内容'); }
  if (action === 'accept-insight') { target.textContent = '已采纳'; target.disabled = true; showToast('AI 洞察已采纳', '对应建议已进入今日待办'); }
  if (action === 'create-model') { const item = document.createElement('div'); item.className = 'asset-row'; item.innerHTML = '<span>＋</span><div><strong>灌溉对照试验 v0.1</strong><small>刚刚创建 · 等待输入参数</small></div><button class="feature-link" data-feature-action="test-model">测试</button>'; $('#assetList').append(item); showToast('试验模型已创建', '可继续点击“测试”运行样例数据'); }
  if (action === 'test-model') showToast('模型测试完成', '结果正常，当前情景下预测置信度为 91%');
  if (action === 'create-task') { const item = document.createElement('div'); item.className = 'team-row'; item.innerHTML = '<span>AI</span><div><strong>复核数字孪生建议</strong><small>负责人：林牧然 · 今日 18:00 前</small></div><button class="feature-link" data-feature-action="complete-task">完成</button>'; $('#teamList').append(item); showToast('巡检任务已创建', '已同步至今日任务队列'); }
  if (action === 'complete-task') { target.closest('.team-row').style.opacity = '.45'; target.textContent = '已完成'; target.disabled = true; showToast('任务已完成', '任务状态已在本地协同看板更新'); }
  if (action === 'assign-ai-task') { showToast('AI 建议已派发', 'B01 补灌方案已加入林牧然的待确认任务'); }
  if (action === 'toggle-setting') { target.classList.toggle('on'); }
  if (action === 'save-settings') { showToast('平台设置已保存', `默认推演跨度：${$('#horizonSelect').value}`); }
});

$('#featurePanel').addEventListener('input', event => {
  if (event.target.closest('.automation-builder')) updateAutomationPreview();
  if (event.target.closest('.crop-editor')) updateCropPreview();
});

$('#featurePanel').addEventListener('change', event => {
  if (event.target.closest('.automation-builder')) updateAutomationPreview();
  if (event.target.closest('.crop-editor')) updateCropPreview();
});

refreshAiConnection();

// Always start from the farm overview. Feature pages are opened from the sidebar after entry.
const initialView = 'overview';
renderFeatureView(initialView);

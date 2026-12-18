// Portable studio renderer. No DOM, sample files or package dependencies.
const GameSFX = (() => {
  'use strict'
  const RATE = 48000,
    TAU = Math.PI * 2
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const names = {
    swoosh: ['바람 가르기', 'Air sweep'],
    steel: ['금속 울림', 'Steel ring'],
    edge: ['날카로운 마찰음', 'Sharp hiss'],
    bladeAir: ['빠른 바람 가르기', 'Fast air pass'],
    bladeRing: ['칼날 울림', 'Blade resonance'],
    steelHit: ['금속 충돌', 'Steel contact'],
    bladeSlide: ['칼날 마찰', 'Blade scrape'],
    latch: ['걸쇠', 'Latch'],
    panel: ['나무판 울림', 'Wood panel'],
    strain: ['나무 뒤틀림', 'Wood strain'],
    pivot: ['경첩 마찰', 'Hinge friction'],
    impact: ['타격', 'Impact'],
    crack: ['파열', 'Crack'],
    boom: ['폭발', 'Blast'],
    bass: ['저음 펀치', 'Bass punch'],
    fire: ['불꽃', 'Flame'],
    ice: ['얼음 파편', 'Ice shards'],
    chime: ['마법 종', 'Chime'],
    spark: ['반짝임', 'Sparkles'],
    heal: ['회복 화음', 'Heal chord'],
    laser: ['레이저', 'Laser'],
    zap: ['전기 스파크', 'Electric arc'],
    coin: ['동전', 'Coin'],
    up: ['상승음', 'Rise'],
    down: ['하강음', 'Fall'],
    click: ['클릭', 'Click'],
    reward: ['보상', 'Reward'],
    blip: ['전자음', 'Blip'],
    jump: ['점프', 'Jump'],
    power: ['충전', 'Charge'],
    wood: ['나무', 'Wood'],
    grass: ['풀잎', 'Grass'],
    grit: ['자갈', 'Gravel'],
    step: ['발걸음', 'Step'],
    bubble: ['물방울 효과', 'Bubble'],
    splash: ['물보라', 'Splash'],
    rain: ['빗소리', 'Rain'],
    wind: ['바람', 'Wind'],
    surf: ['파도', 'Surf'],
    embers: ['모닥불', 'Campfire'],
    hum: ['기계음', 'Machine hum'],
    twang: ['튕긴 줄', 'String twang'],
    pluck: ['현악기', 'Plucked string'],
    mallet: ['마림바', 'Marimba'],
    bowl: ['금속 그릇', 'Singing bowl'],
    bell: ['종소리', 'Bell'],
    gong: ['징', 'Gong'],
    glass: ['유리 울림', 'Glass ring'],
    stone: ['돌 울림', 'Stone knock'],
    link: ['사슬', 'Chain links'],
    coins: ['동전 무더기', 'Coin scatter'],
    drum: ['북', 'Drum'],
    snare: ['스네어', 'Snare drum'],
    hat: ['하이햇', 'Hi-hat'],
    clap: ['손뼉', 'Hand clap'],
    whistle: ['휘파람', 'Whistle'],
    flute: ['플루트', 'Flute'],
    brass: ['나팔', 'Horn'],
    choir: ['합창 패드', 'Choir pad'],
    growl: ['포효', 'Growl'],
    bird: ['새 지저귐', 'Bird trill'],
    owl: ['부엉이', 'Owl hoot'],
    cricket: ['귀뚜라미', 'Crickets'],
    frog: ['개구리', 'Frog croak'],
    buzz: ['날갯소리', 'Buzzing wings'],
    creek: ['시냇물', 'Brook'],
    steam: ['증기', 'Steam'],
    paper: ['종이', 'Paper'],
    cloth: ['천 마찰', 'Cloth'],
    scrape: ['표면 마찰', 'Scrape'],
    creak: ['삐걱임', 'Creak'],
    hinge: ['경첩', 'Hinge'],
    ratchet: ['톱니바퀴', 'Ratchet'],
    motor: ['회전 모터', 'Motor'],
    servo: ['서보 모터', 'Servo'],
    tick: ['기계 틱', 'Mechanical tick'],
    sonar: ['음파 탐지', 'Sonar ping'],
    siren: ['사이렌', 'Siren'],
    chip: ['칩튠 음표', 'Chip note'],
    glitch: ['글리치', 'Glitch'],
    vector: ['주파수 스윕', 'Frequency sweep'],
    sole: ['발바닥 접지', 'Sole contact'],
    hoof: ['말발굽', 'Hoof clop'],
    die: ['주사위 모서리', 'Dice bounce'],
    powder: ['눈 뭉개짐', 'Snow crunch'],
    pebbles: ['잔돌 부딪힘', 'Loose pebbles'],
    sand: ['모래 마찰', 'Shifting sand'],
    droplet: ['물방울 낙하', 'Water drip'],
    spray: ['물 튀김', 'Water spray'],
    bubbles: ['수중 기포', 'Underwater bubbles'],
    breaker: ['부서지는 파도', 'Breaking wave'],
    cascade: ['쏟아지는 물', 'Cascading water'],
    gust: ['돌풍', 'Gust'],
    logfire: ['불꽃 타닥임', 'Fire crackle'],
    caw: ['까마귀', 'Crow caw'],
    snarl: ['짐승의 으르렁거림', 'Beast snarl'],
    debris: ['파편 튀기', 'Scattering debris'],
    shards: ['유리 파편', 'Glass shards'],
    report: ['발사 충격파', 'Blast wave'],
    applause: ['여럿이 치는 박수', 'Crowd claps'],
    roll: ['연속 스네어', 'Snare roll'],
    cymbal: ['심벌 울림', 'Cymbal wash'],
    squelch: ['무전기 잡음', 'Radio static'],
    distress: ['구조 신호음', 'SOS signal'],
    teeth: ['톱니 마찰', 'Saw teeth'],
    rail: ['철판 긁힘', 'Iron slide'],
    haul: ['사슬 감기', 'Chain hoist'],
    micro: ['미세 조립음', 'Micro assembly'],
    rung: ['나무 발판', 'Wooden rung'],
    spike: ['가시 돌출', 'Spike thrust'],
    gravel: ['자갈 마찰', 'Shifting gravel'],
    boulder: ['암석 충돌', 'Rock impact'],
    rumble: ['지면 진동', 'Ground rumble'],
    shot: ['짧은 총성', 'Short gunshot'],
    split: ['장작 쪼개짐', 'Splintering wood'],
    canvas: ['천막 펼치기', 'Canvas snap'],
    draft: ['스치는 기류', 'Passing air'],
    tension: ['팽팽해지는 줄', 'String tension'],
    braid: ['밧줄 마찰', 'Rope friction'],
    rill: ['흐르는 물', 'Running water'],
    discharge: ['고전압 방전', 'High voltage discharge'],
    arc: ['전기 방전', 'Electric arc'],
    backspin: ['거꾸로 감기는 시계', 'Reversing clock'],
    joint: ['경첩 마찰', 'Hinge friction'],
    pin: ['금속 핀', 'Metal pin'],
    drive: ['회전 구동축', 'Drive shaft'],
    packet: ['전자 신호열', 'Digital pulses'],
    suction: ['진흙에서 발 빼기', 'Mud suction'],
    flurry: ['바람에 날리는 입자', 'Windblown grains'],
    rustle: ['가랑잎 마찰', 'Leaf rustle'],
    kindling: ['장작 불꽃', 'Popping logs'],
    insects: ['풀벌레 합창', 'Insect chorus'],
    beeCloud: ['꿀벌 무리', 'Honeybee swarm'],
    beePass: ['꿀벌 지나가기', 'Honeybee flyby'],
    wingbeat: ['곤충 날갯짓', 'Insect wings'],
    comb: ['오르골 금속 빗살', 'Music box tine'],
    chimeBell: ['주물 종 울림', 'Cast bell'],
    palm: ['가까운 손뼉', 'Nearby claps'],
    songbird: ['작은 새의 지저귐', 'Songbird phrases'],
    spring: ['스프링 떨림', 'Spring rattle'],
    sine: ['사인파', 'Sine'],
    triangle: ['삼각파', 'Triangle'],
    square: ['사각파', 'Square'],
    noise: ['필터 노이즈', 'Filtered noise'],
  }
  const groups = [
    ['전투', 'Combat'],
    ['마법', 'Magic'],
    ['인터페이스', 'UI'],
    ['움직임', 'Movement'],
    ['환경', 'Ambience'],
    ['SF', 'Sci-fi'],
    ['사물', 'Objects'],
    ['악기·아케이드', 'Music & Arcade'],
  ]
  const styles = [
    ['기본', 'Default'],
    ['묵직한', 'Heavy'],
    ['가벼운', 'Light'],
    ['몽환적인', 'Dreamy'],
    ['거친', 'Rough'],
  ]
  // id, Korean, English, category, icon, seconds, space, layer recipes.
  // Layer tuples: voice, level %, onset %, transpose (semitones), span % of
  // remaining time, pan, reverse (0/1), start Hz, end Hz. Omitted fields use layer defaults.
  // The original 40 stay in order so old designs retain their default seeds.
  // prettier-ignore
  const recipes = [
    ['slash', '검 휘두르기', 'Sword Slash', 0, 'sword', 0.8, 13, [['bladeAir', 94, 0, 0, 55], ['bladeRing', 45, 17, 1, 95, 14], ['bladeSlide', 47, 6, 2, 22, -9]]],
    ['fireball', '파이어볼', 'Fireball', 1, 'fire', 1.15, 24, [['logfire', 49, 0, 1, 53], ['bladeAir', 66, 0, -7, 65], ['draft', 61, 6, -4, 54], ['boom', 89, 54, 1], ['report', 81, 55, 1, 83], ['fire', 58, 57, -2]]],
    ['coin', '코인 획득', 'Coin Pickup', 2, 'coin', 0.48, 13, [['coin', 85], ['click', 29, 0, 3, 21], ['spark', 33, 18, 4]]],
    ['jump', '점프', 'Jump', 3, 'boot', 0.36, 7, [['jump', 78], ['step', 48, 0, 3, 50], ['swoosh', 30, 1, 5]]],
    ['heal', '체력 회복', 'Healing', 1, 'heart', 1.42, 42, [['heal', 78], ['spark', 47, 12], ['bubble', 36, 3, 1, 32]]],
    ['blast', '폭발', 'Explosion', 0, 'boom', 1.65, 35, [['boom', 98], ['report', 78, 0, -6, 49], ['crack', 69, 3, -5, 73], ['debris', 55, 11, -11], ['pebbles', 46, 22, -6, 91]]],
    ['frost', '얼음 결정', 'Ice Crystal', 1, 'ice', 1.18, 35, [['ice', 79, 0, 3], ['shards', 60, 4, 2, 74], ['glass', 65, 2, 0], ['chime', 45, 18, 6]]],
    ['laser', '레이저 발사', 'Laser Shot', 5, 'gun', 0.54, 16, [['laser', 88], ['zap', 45, 0, 3, 44], ['bass', 55, 0, 2]]],
    ['rain', '빗소리', 'Rainfall', 4, 'cloud', 6, 12, [['rain', 78], ['wind', 31], ['spray', 42, 0, 6], ['droplet', 26, 29, 8, 7, -45], ['droplet', 22, 68, 10, 14, 42]]],
    ['shield', '방패 막기', 'Shield Block', 0, 'shield', 0.71, 17, [['panel', 92, 1, 3], ['steelHit', 86, 0, -6, 59], ['bladeRing', 50, 1, -8, 73], ['link', 32, 5, -9, 61]]],
    ['potion', '포션 사용', 'Use Potion', 1, 'potion', 0.85, 21, [['bubble', 85, 0, -5, 52], ['bubble', 75, 21, 1, 53], ['bubble', 55, 43, 5]]],
    ['btn', '버튼 클릭', 'Button Click', 2, 'cursor', 0.14, 3, [['click', 91], ['blip', 36, 7, -5]]],
    ['step', '나무 바닥 발소리', 'Wood Step', 3, 'boot', 0.32, 6, [['sole', 79, 0, 0, 81], ['panel', 72, 1, 4, 71], ['strain', 49, 7, 3, 90]]],
    ['sea', '해변의 파도', 'Ocean Waves', 4, 'wave', 9, 8, [['breaker', 88, 0, 0], ['gust', 29, 0, -2], ['spray', 34, 18, -4, 27, -37], ['spray', 37, 62, 1, 53, 38]]],
    ['spark', '별빛 가루', 'Stardust', 1, 'star', 1.54, 55, [['spark', 79], ['chime', 40, 4, 9], ['edge', 27, 2, 7]]],
    ['thunder', '번개 마법', 'Lightning', 1, 'bolt', 1.3, 33, [['discharge', 73, 0, 3, 12, -13, 1], ['bladeAir', 62, 4, 1, 24], ['discharge', 95, 11, -2, 51, 9], ['boom', 61, 12, -6, 82], ['discharge', 54, 24, 6, 53, -23], ['arc', 49, 37, 6, 44, 15], ['rumble', 33, 12, -2, 68]]],
    ['rank', '레벨 업', 'Level Up', 2, 'star', 1.45, 34, [['reward', 73], ['spark', 40, 14, 2], ['power', 23, 0, 3, 51]]],
    ['portal', '포털 열기', 'Open Portal', 5, 'crystal', 1.31, 43, [['bowl', 51, 0, -5, 46, 0, 1], ['bladeAir', 76, 8, -9, 52, -38], ['choir', 47, 23, 2, 74, 31], ['bass', 65, 31, 2], ['laser', 42, 32, -6]]],
    ['punch', '주먹 타격', 'Punch', 0, 'boom', 0.35, 7, [['impact', 93, 2, 0, 93], ['cloth', 64, 0, -4, 48], ['clap', 70, 1, -7, 51], ['sole', 65, 3, -3, 79]]],
    ['arrow', '화살 발사', 'Arrow Shot', 0, 'sword', 0.63, 10, [['twang', 84, 0, 2, 53], ['wood', 41, 0, 8, 19], ['bladeAir', 71, 2, 6, 50, 37], ['edge', 48, 6, 9, 69, 52]]],
    ['snow', '눈 밟기', 'Snow Step', 3, 'ice', 0.43, 3, [['powder', 91, 1, 1], ['sole', 60, 0, -4, 66], ['scrape', 36, 28, 3, 65]]],
    ['camp', '타닥이는 모닥불', 'Campfire', 4, 'fire', 7, 5, [['kindling', 88], ['logfire', 52, 0, -2], ['embers', 22, 0, -3]]],
    ['yes', '선택 확인', 'Confirm', 2, 'cursor', 0.31, 9, [['up', 78], ['click', 56, 0, 3, 35]]],
    ['no', '선택 취소', 'Cancel', 2, 'cursor', 0.39, 6, [['triangle', 66, 0, 0, 26, 0, 0, 621, 590], ['triangle', 74, 24, 0, 49, 0, 0, 337, 284], ['click', 41, 1, -6, 28]]],
    ['warp', '순간 이동', 'Blink', 1, 'crystal', 0.62, 41, [['swoosh', 78, 0, 7], ['spark', 49, 16, -4], ['bubble', 61, 9, 3]]],
    ['splash', '물에 뛰어들기', 'Water Splash', 3, 'wave', 0.81, 16, [['spray', 96, 0, 0], ['bubbles', 53, 14, 2, 75], ['impact', 61, 0, -4, 48], ['spray', 49, 14, 5, 74, 37]]],
    ['breeze', '산골짜기 바람', 'Mountain Wind', 4, 'cloud', 8, 15, [['wind', 69, 0, -1], ['gust', 52, 0, -3], ['draft', 53, 9, -5, 56, -42], ['draft', 43, 54, 4, 77, 49]]],
    ['engine', '우주선 엔진', 'Thruster', 5, 'gun', 4, 8, [['drive', 76, 0, -6], ['hum', 54, 0, -2], ['wind', 56, 0, -5], ['rumble', 44, 0, 1], ['drive', 48, 21, 5, 72, 17]]],
    ['charge', '에너지 충전', 'Charge Up', 5, 'bolt', 1.25, 26, [['power', 65], ['spark', 44, 12, -6], ['swoosh', 53, 13, 4, 82, 0, 1], ['blip', 45, 86, 8]]],
    ['crush', '바위 부수기', 'Rock Smash', 0, 'boom', 0.89, 22, [['boulder', 93, 0, -5, 69], ['split', 69, 1, -6, 44], ['gravel', 80, 8, -2], ['gravel', 56, 21, 3, 91, -31], ['impact', 58, 1, -7, 38]]],
    ['parry', '칼날 맞부딪힘', 'Blade Parry', 0, 'sword', 1.01, 24, [['steelHit', 97, 0, 0, 46], ['bladeRing', 80, 1, 0, 99, -22], ['bladeRing', 56, 3, 3, 79, 32], ['bladeSlide', 50, 2, 1, 21, 26]]],
    ['treasure', '보물상자 열기', 'Treasure Chest', 2, 'coin', 1.57, 31, [['latch', 61, 0, -2, 21], ['strain', 53, 4, 6, 30], ['coins', 47, 17, 2, 36], ['reward', 73, 24, 5]]],
    ['dash', '빠른 대시', 'Dash', 3, 'boot', 0.44, 17, [['swoosh', 85], ['step', 59, 0, -3, 41], ['edge', 55, 4, -2]]],
    ['grass', '풀숲 발소리', 'Grass Step', 3, 'leaf', 0.39, 4, [['rustle', 72, 0, 2, 83], ['sole', 79, 1, 0, 89], ['grass', 52, 7, 2, 86], ['cloth', 37, 14, 1]]],
    ['stone', '자갈길 발소리', 'Gravel Step', 3, 'boot', 0.42, 5, [['sole', 84, 0, -2, 86], ['gravel', 87, 1, 1, 87, -8], ['gravel', 67, 24, 3, 92, 27], ['gravel', 53, 47, -2, 90, -21]]],
    ['drop', '물방울', 'Water Drop', 4, 'drop', 0.43, 23, [['droplet', 89, 0, -1], ['spray', 26, 1, 5, 27]]],
    ['data', '데이터 전송', 'Data Burst', 5, 'bolt', 0.74, 7, [['packet', 71, 0, 3, 59], ['packet', 41, 5, -9, 47], ['up', 64, 58, 4]]],
    ['alert', '경고음', 'Warning', 2, 'heart', 0.63, 4, [['blip', 60, 0, 4, 34], ['blip', 55, 28, 4, 49], ['blip', 61, 56, 9, 73]]],
    ['cannon', '대포 발사', 'Cannon', 0, 'gun', 1.78, 37, [['report', 96, 0, -10, 73], ['boom', 89, 1, -8], ['link', 43, 11, -12, 41], ['panel', 48, 5, -8, 61], ['report', 48, 27, -11, 70, -48]]],
    ['shieldspell', '보호막 생성', 'Barrier', 1, 'shield', 1.08, 35, [['bowl', 58, 0, -5, 49, 0, 1], ['glass', 62, 29, -3], ['choir', 46, 12, 2, 77], ['steel', 42, 27, 4], ['spark', 42, 33, 2]]],

    // Combat
    ['draw', '검 뽑기', 'Unsheathe Blade', 0, 'sword', 0.92, 19, [['bladeSlide', 86, 4, 0, 39, -9], ['steelHit', 52, 0, -3, 20], ['bladeRing', 83, 36, 2, 100, 22], ['cloth', 41, 2, -4, 47]]],
    ['sheath', '검집에 넣기', 'Sheathe Blade', 0, 'sword', 0.67, 10, [['bladeSlide', 75, 0, -3, 64, 10, 1], ['steelHit', 77, 61, -4, 85], ['panel', 81, 61, 7], ['bladeRing', 31, 62, -2, 44]]],
    ['daggers', '쌍단검 연격', 'Twin Daggers', 0, 'sword', 0.65, 12, [['bladeAir', 81, 0, 5, 45, -48], ['bladeSlide', 63, 4, 7, 23, -34], ['bladeRing', 44, 15, 5, 45, -37], ['bladeAir', 90, 37, 3, 74, 50], ['bladeSlide', 60, 41, 5, 40, 36], ['bladeRing', 49, 53, 4, 95, 41]]],
    ['spear', '창 찌르기', 'Spear Thrust', 0, 'sword', 0.51, 8, [['swoosh', 67, 0, 5, 46], ['wood', 51, 8, 6, 21], ['impact', 87, 23, 1], ['grit', 37, 28, 4]]],
    ['axe', '도끼로 장작 패기', 'Axe Chop', 0, 'axe', 0.74, 12, [['draft', 39, 0, -4, 24], ['panel', 75, 15, 3, 53], ['split', 98, 16, 1, 76], ['split', 61, 26, 5, 46], ['rung', 61, 52, -5, 58, -28], ['rung', 52, 68, 2, 68, 33]]],
    ['mace', '철퇴 강타', 'Mace Strike', 0, 'axe', 0.97, 24, [['haul', 59, 0, -7, 26], ['impact', 95, 17, -5, 48], ['steelHit', 78, 18, -9, 72], ['boulder', 61, 19, -2, 48], ['haul', 42, 28, -5, 49]]],
    ['bowdraw', '활시위 당기기', 'Draw Bow', 0, 'bow', 0.87, 6, [['tension', 80, 0, 3, 94], ['strain', 55, 9, 6, 90], ['braid', 39, 0, 2, 82], ['cloth', 32, 2, -5, 65]]],
    ['target', '화살이 과녁에 박힘', 'Arrow Hits Target', 0, 'bow', 0.61, 11, [['panel', 83, 0, 7, 48], ['impact', 57, 1, -2, 49], ['twang', 57, 5, -5, 81], ['grass', 49, 0, -5, 47]]],
    ['crossbow', '석궁 발사', 'Crossbow Release', 0, 'bow', 0.79, 16, [['tick', 72, 0, -7, 25], ['twang', 91, 4, -4, 75], ['ratchet', 43, 5, 6, 28], ['edge', 62, 7, 3, 74, 37]]],
    ['whip', '채찍 휘두르기', 'Whip Crack', 0, 'bolt', 0.68, 27, [['bladeAir', 65, 0, 5, 52, -51], ['edge', 46, 4, 6, 48, 58], ['report', 99, 28, 10, 33], ['crack', 65, 29, 8, 45]]],
    ['ricochet', '도탄', 'Bullet Ricochet', 0, 'gun', 0.97, 21, [['stone', 86, 0, 7, 24], ['vector', 66, 2, 0, 78, 54, 0, 3800, 652], ['steel', 56, 2, 9]]],
    ['pistol', '권총 발사', 'Pistol Shot', 0, 'gun', 0.7, 22, [['report', 98, 0, 2, 77], ['impact', 61, 0, 1, 46], ['steelHit', 44, 4, 0, 19], ['tick', 46, 16, 1, 13]]],
    ['burst', '기관단총 3점사', 'Three Round Burst', 0, 'gun', 0.72, 16, [['shot', 94, 0, 2, 47], ['shot', 92, 16, 3, 56], ['shot', 97, 32, 1, 91], ['report', 42, 33, -4]]],
    ['reload', '탄창 교체', 'Magazine Reload', 0, 'gun', 1.28, 9, [['tick', 64, 0, 2, 9], ['bladeSlide', 44, 3, -8, 17], ['link', 41, 7, -4, 16], ['steelHit', 82, 41, -7, 23], ['latch', 64, 43, 1, 29], ['scrape', 57, 58, -6, 53], ['steelHit', 76, 75, -3]]],
    ['shell', '탄피 떨어짐', 'Spent Casing', 0, 'gun', 0.96, 18, [['pin', 63, 0, 7, 31, -22], ['steel', 48, 0, 14, 31, -22], ['pin', 51, 27, 8, 41, 7], ['pin', 42, 43, 6, 53, 26], ['pin', 32, 53, 8, 55, 34], ['micro', 25, 60, -1, 83, 42]]],
    ['grenade', '수류탄 핀 뽑기', 'Grenade Pin', 0, 'boom', 0.53, 6, [['click', 78, 0, -3, 24], ['scrape', 49, 5, 3, 44], ['link', 82, 29, 7]]],
    ['armor', '갑옷 관통', 'Armor Pierce', 0, 'shield', 0.84, 18, [['steelHit', 88, 0, -4, 63], ['bladeSlide', 63, 1, -6, 31], ['crack', 68, 5, -1, 56], ['impact', 90, 9, -4], ['link', 54, 10, 0]]],
    ['shatter', '방패 파괴', 'Shield Shatter', 0, 'shield', 1.24, 25, [['gong', 63, 0, 3], ['wood', 91, 3, -2, 48], ['crack', 84, 7, -1], ['link', 70, 18, -2], ['grit', 57, 32, 1]]],
    ['stun', '기절', 'Dazed', 0, 'star', 1.31, 17, [['impact', 87, 0, 0, 28], ['whistle', 38, 6, 1, 57, -44], ['chime', 40, 17, 4, 73, 45], ['whistle', 30, 31, 5]]],
    ['roar', '보스 포효', 'Boss Roar', 0, 'fang', 2.2, 34, [['snarl', 87, 0, -3], ['growl', 42, 4, -7, 71, -31], ['boom', 39, 2, -4, 49], ['snarl', 54, 24, 3, 67, 37], ['draft', 42, 11, -4, 58], ['snarl', 45, 60, -9, 81]]],

    // Magic
    ['meteor', '운석 낙하', 'Meteor Fall', 1, 'fire', 2.18, 38, [['whistle', 48, 0, -7, 48, 24, 1], ['fire', 71, 0, -5, 65], ['boom', 96, 42, -3], ['stone', 81, 44, -4, 43], ['grit', 50, 53, 0]]],
    ['fountain', '물기둥 소환', 'Water Spout', 1, 'wave', 1.61, 29, [['spray', 68, 0, 3, 56, 0, 1], ['power', 50, 2, 3, 49], ['cascade', 85, 33, 3, 58], ['spray', 88, 36, -2], ['spark', 42, 55, 4]]],
    ['vine', '덩굴 속박', 'Vine Snare', 1, 'leaf', 1.13, 16, [['rustle', 76, 0, -2, 61, -49], ['braid', 64, 9, 1, 47, 29], ['rustle', 76, 27, 2, 64, 45], ['tension', 43, 34, 1, 58], ['strain', 55, 44, 1, 79], ['cloth', 61, 42, -2, 64], ['twang', 35, 68, -4, 61]]],
    ['thorn', '가시 솟기', 'Thorn Volley', 1, 'leaf', 0.89, 17, [['split', 55, 0, -4, 41], ['gravel', 46, 1, -1, 57], ['spike', 73, 10, 0, 35, -55], ['spike', 79, 29, 3, 46], ['spike', 86, 48, 6, 75, 52], ['grass', 39, 51, 2, 80]]],
    ['earthquake', '대지진', 'Earthquake', 1, 'axe', 2.82, 34, [['rumble', 97, 0, -2], ['boulder', 71, 0, -9, 38, -55], ['gravel', 65, 6, -7], ['boom', 69, 27, -5, 78, 25], ['boulder', 73, 47, -6, 57], ['gravel', 55, 62, -1, 94, 43]]],
    ['blizzard', '눈보라', 'Blizzard', 1, 'ice', 2.69, 26, [['gust', 84, 0, 6], ['flurry', 76, 0, 2, 93, -48], ['powder', 49, 10, 4, 72], ['flurry', 69, 24, 4, 95, 51], ['ice', 32, 37, 4, 69]]],
    ['freeze', '시간 정지', 'Time Stop', 1, 'clock', 1.52, 52, [['tick', 85, 0, 2, 12], ['tick', 80, 17, -1, 19], ['tick', 71, 41, -6, 35], ['bowl', 59, 0, 5, 68, 0, 1], ['bass', 72, 68, -3]]],
    ['rewind', '시간 되감기', 'Time Rewind', 1, 'clock', 1.46, 24, [['backspin', 81, 0, 0, 82, 0, 1], ['draft', 43, 7, 2, 78, 0, 1], ['bell', 37, 1, 5, 80, 0, 1], ['latch', 64, 81, 4, 59]]],
    ['curse', '저주의 낙인', 'Curse Mark', 1, 'fang', 1.8, 47, [['choir', 74, 0, -8, 96, 0, 1], ['growl', 45, 14, -4, 66], ['gong', 86, 43, -5]]],
    ['summon', '정령 소환', 'Spirit Summon', 1, 'crystal', 2.47, 53, [['bowl', 78, 0, 5], ['choir', 58, 14, 7], ['flute', 54, 23, 2, 70, -30], ['spark', 55, 48, 6]]],
    ['drain', '생명력 흡수', 'Life Drain', 1, 'heart', 1.67, 27, [['splash', 62, 0, -6, 77, 0, 1], ['growl', 63, 6, 4, 73, 0, 1], ['bass', 73, 62, 2], ['bubble', 48, 69, -3]]],
    ['revive', '부활', 'Resurrection', 1, 'heart', 2.54, 48, [['drum', 69, 0, -7, 23], ['drum', 49, 11, -5, 25], ['choir', 76, 17, 0], ['heal', 71, 26, 5], ['bell', 57, 52, 7]]],
    ['cleanse', '상태 이상 정화', 'Cleanse', 1, 'drop', 1.38, 39, [['glass', 73, 0, -5], ['vector', 52, 0, 0, 58, 0, 0, 494, 1976], ['spark', 56, 12, 5], ['splash', 43, 7, 6]]],
    ['alchemy', '연금술 반응', 'Alchemy', 1, 'potion', 1.37, 23, [['bubbles', 71, 0, 6], ['droplet', 61, 17, 2, 32], ['steam', 70, 31, 2], ['mallet', 67, 52, 3]]],
    ['rune', '룬 각인', 'Rune Inscription', 1, 'crystal', 1.56, 29, [['scrape', 59, 0, 6, 37], ['tick', 72, 20, -4, 28], ['scrape', 55, 26, 8, 32, 28], ['bowl', 80, 43, 3]]],
    ['gravity', '중력 붕괴', 'Gravity Collapse', 1, 'crystal', 1.87, 34, [['vector', 65, 0, 0, 72, 0, 0, 1330, 36], ['hum', 53, 9, -6, 72, 0, 1], ['boom', 88, 61, -6], ['zap', 38, 62, -7]]],
    ['chainlight', '연쇄 번개', 'Chain Lightning', 1, 'bolt', 1.24, 28, [['discharge', 92, 0, 1, 17, -57], ['discharge', 88, 16, 4, 22, 51], ['discharge', 95, 37, -2, 54, -14], ['discharge', 47, 8, 4, 11, 16, 1], ['discharge', 50, 26, 5, 14, -15, 1], ['boom', 48, 38, -3, 69, -7], ['discharge', 48, 53, 4, 53, 26]]],
    ['mist', '은신 연막', 'Smoke Veil', 1, 'cloud', 1.03, 25, [['report', 79, 0, 5, 30], ['steam', 83, 1, -7], ['cloth', 66, 2, 0, 59]]],
    ['dragon', '용의 숨결', 'Dragon Breath', 1, 'fang', 2.12, 33, [['snarl', 85, 0, -3, 57], ['steam', 74, 12, -8], ['fire', 96, 21, -6], ['logfire', 65, 27, 2]]],
    ['harpcast', '음유시인의 축복', 'Bard Blessing', 1, 'harp', 1.72, 41, [['pluck', 85, 0, 0, 57, -37], ['pluck', 80, 10, 4, 67, -15], ['pluck', 78, 22, 7, 75, 12], ['pluck', 84, 36, 12, 90, 38], ['chime', 51, 49, 7]]],

    // Interface
    ['hover', '메뉴 가리키기', 'Menu Hover', 2, 'cursor', 0.09, 2, [['tick', 53, 0, 6], ['blip', 36, 5, 5, 52]]],
    ['toggle', '스위치 켜기', 'Switch On', 2, 'cursor', 0.19, 4, [['tick', 72, 0, -2, 45], ['click', 63, 33, 5], ['blip', 44, 41, 3]]],
    ['tab', '탭 전환', 'Switch Tab', 2, 'cursor', 0.27, 8, [['paper', 53, 0, 4, 69], ['tick', 67, 47, 3]]],
    ['scroll', '목록 스크롤', 'Scroll List', 2, 'cursor', 0.31, 2, [['tick', 53, 0, 5, 29], ['tick', 52, 23, 5, 36], ['tick', 49, 51, 5, 53], ['tick', 45, 77, 5]]],
    ['pause', '게임 일시정지', 'Pause Game', 2, 'clock', 0.47, 14, [['click', 51, 0, -3, 22], ['chip', 44, 3, -5, 27], ['chip', 44, 34, -5, 46]]],
    ['resume', '게임 재개', 'Resume Game', 2, 'clock', 0.46, 12, [['chip', 50, 0, -5, 22], ['chip', 54, 16, 0, 39], ['up', 42, 34, 7]]],
    ['typing', '대화창 글자 출력', 'Dialogue Text', 2, 'book', 0.12, 3, [['mallet', 54, 0, -8, 72], ['blip', 41, 1, -6]]],
    ['mail', '새 메시지', 'Incoming Message', 2, 'book', 0.63, 21, [['mallet', 76, 0, 2, 55], ['bell', 52, 25, 9]]],
    ['notify', '퀘스트 수락', 'Quest Accepted', 2, 'book', 0.83, 17, [['paper', 56, 0, 0, 41], ['pluck', 71, 13, 7], ['chime', 55, 31, 2]]],
    ['complete', '퀘스트 완료', 'Quest Complete', 2, 'star', 1.31, 24, [['bell', 74, 0, 0, 73], ['pluck', 67, 13, 7], ['mallet', 71, 26, 12], ['reward', 43, 32, -5]]],
    ['fail', '미션 실패', 'Mission Failed', 2, 'fang', 1.18, 22, [['brass', 62, 0, -2, 41], ['brass', 68, 31, -5, 71], ['drum', 70, 42, -4]]],
    ['invalid', '사용 불가', 'Unavailable', 2, 'shield', 0.26, 5, [['glitch', 39, 0, -7, 36], ['chip', 40, 4, -15, 31], ['chip', 43, 51, -17, 73]]],
    ['countdown', '카운트다운', 'Countdown', 2, 'clock', 3.75, 8, [['chip', 51, 0, 0, 5], ['chip', 51, 100 / 3.75, 0, 7], ['chip', 51, 200 / 3.75, 0, 11], ['chip', 63, 80, 12, 63], ['whistle', 31, 81, 3]]],
    ['save', '저장 완료', 'Save Complete', 2, 'book', 0.68, 13, [['tick', 56, 0, 4, 25], ['tick', 54, 16, 6, 23], ['mallet', 70, 27, 9], ['spark', 28, 37, 2]]],
    ['openbag', '가방 열기', 'Open Inventory', 2, 'bag', 0.52, 6, [['cloth', 75, 0, -3, 93], ['ratchet', 63, 4, 11, 58], ['scrape', 61, 8, 8, 56], ['link', 39, 61, 6, 81]]],
    ['equip', '장비 착용', 'Equip Gear', 2, 'shield', 0.54, 10, [['cloth', 66, 0, -1, 57], ['link', 61, 14, 4, 57], ['tick', 77, 39, -8], ['steel', 34, 42, -3]]],
    ['buy', '상점 구매', 'Shop Purchase', 2, 'coin', 0.81, 18, [['coins', 74, 0, 1, 64], ['mallet', 68, 18, 3, 46], ['bell', 58, 32, 10]]],
    ['sell', '상점 판매', 'Shop Sale', 2, 'coin', 0.67, 11, [['wood', 67, 0, 5, 34], ['ratchet', 49, 1, 7, 39], ['coins', 72, 28, -2]]],
    ['lowhp', '체력 부족', 'Low Health', 2, 'heart', 1.29, 8, [['sole', 84, 0, -6, 39], ['drum', 62, 13, -10, 39], ['sole', 80, 49, -6, 65], ['drum', 60, 62, -10, 70], ['cloth', 38, 29, -9, 71]]],
    ['map', '지도 펼치기', 'Unfold Map', 2, 'book', 0.72, 4, [['paper', 68, 0, -5, 66], ['paper', 78, 23, 2, 84, -34], ['paper', 62, 48, 1, 77, 40], ['cloth', 51, 52, 0, 62]]],

    // Movement
    ['sand', '모래밭 발소리', 'Sand Step', 3, 'boot', 0.45, 4, [['sand', 76, 0, -4, 93], ['sole', 67, 0, -6, 81], ['sand', 49, 35, 1, 95, 23]]],
    ['mud', '진흙 발소리', 'Mud Step', 3, 'boot', 0.63, 6, [['sole', 81, 0, -4, 59], ['spray', 48, 1, -8, 49], ['suction', 84, 31, -4, 87], ['bubbles', 38, 35, -4, 58]]],
    ['puddle', '웅덩이 밟기', 'Puddle Step', 3, 'drop', 0.48, 11, [['spray', 92, 0, 2], ['sole', 79, 0, -1, 67], ['droplet', 38, 31, 4, 50, 38]]],
    ['metalstep', '철판 발소리', 'Metal Step', 3, 'boot', 0.43, 24, [['sole', 76, 0, 1, 77], ['steelHit', 72, 1, -8, 55], ['steel', 65, 1, -7], ['link', 28, 7, 1, 59]]],
    ['tile', '타일 구두 굽', 'Heel on Tile', 3, 'boot', 0.31, 18, [['stone', 66, 0, 8, 45], ['tick', 49, 1, -4, 38], ['sole', 52, 25, 3, 71], ['stone', 43, 27, 5, 58]]],
    ['leaves', '낙엽 밟기', 'Leaf Crunch', 3, 'leaf', 0.58, 5, [['grass', 61, 0, 3, 77], ['rustle', 69, 2, 1, 86], ['sole', 77, 1, 1, 81], ['paper', 53, 12, -2, 73]]],
    ['carpet', '양탄자 발소리', 'Carpet Step', 3, 'boot', 0.29, 2, [['cloth', 56, 1, -9], ['sole', 54, 0, -5, 84]]],
    ['land', '높은 곳에서 착지', 'Hard Landing', 3, 'boot', 0.78, 16, [['sole', 91, 0, -4, 47], ['sole', 80, 6, -5, 45], ['impact', 71, 3, -8, 59], ['pebbles', 49, 8, -4], ['cloth', 43, 21, 0]]],
    ['roll', '회피 구르기', 'Dodge Roll', 3, 'boot', 0.97, 9, [['cloth', 86, 0, -3, 75, -44], ['step', 65, 6, -5, 53], ['swoosh', 55, 14, -8, 78, 42], ['step', 73, 58, -2]]],
    ['slide', '바닥 슬라이딩', 'Floor Slide', 3, 'boot', 0.92, 9, [['braid', 62, 0, -5, 77], ['sole', 66, 0, 2, 29], ['sand', 55, 5, -4, 71], ['cloth', 71, 8, -7, 76], ['draft', 38, 20, -4, 72]]],
    ['ladder', '사다리 오르기', 'Ladder Climb', 3, 'woodbox', 0.89, 11, [['rung', 79, 0, -2, 28, -29], ['rung', 84, 32, 0, 42, 28], ['rung', 88, 65, 2, 94, -23], ['sole', 48, 1, -1, 21], ['sole', 55, 33, 0, 33], ['sole', 63, 66, 0, 85], ['strain', 29, 51, 3, 63]]],
    ['rope', '밧줄 타기', 'Rope Swing', 3, 'bow', 1.05, 9, [['braid', 72, 0, -1, 29], ['cloth', 62, 2, 1, 41], ['strain', 48, 11, 4, 73], ['draft', 53, 28, -2], ['braid', 72, 42, -3, 60], ['joint', 39, 48, 1, 85]]],
    ['glide', '글라이더 펴기', 'Glider Deploy', 3, 'cloud', 1.26, 12, [['cloth', 64, 0, 5, 34], ['canvas', 88, 9, 0, 47], ['braid', 47, 22, 9, 40, 27], ['draft', 72, 25, 3, 100], ['wind', 39, 39, 4]]],
    ['flap', '날개 퍼덕임', 'Wing Flap', 3, 'feather', 0.76, 21, [['cloth', 81, 0, -5, 51, -32], ['swoosh', 65, 2, -9, 66], ['cloth', 69, 42, -3, 86, 36]]],
    ['horse', '말발굽 질주', 'Gallop', 3, 'boot', 1.17, 15, [['hoof', 71, 0, -3, 16, -29], ['hoof', 52, 8, 1, 17, 28], ['hoof', 88, 18, -1, 19, -12], ['hoof', 68, 42, -2, 27, 38], ['hoof', 56, 51, 2, 31, -22], ['hoof', 91, 61, 0, 48, 16], ['gravel', 44, 1, -3, 34], ['gravel', 54, 46, -4, 78]]],
    ['swim', '수영 팔 젓기', 'Swim Stroke', 3, 'wave', 1.26, 14, [['spray', 79, 0, -3, 57, -62], ['bubbles', 43, 11, -2, 60], ['spray', 77, 49, -2, 96, 58]]],
    ['dive', '잠수', 'Dive Underwater', 3, 'wave', 1.53, 27, [['spray', 80, 0, -4, 32], ['bubbles', 76, 17, -8], ['wind', 37, 17, -12], ['bubbles', 45, 52, 1, 87, 42]]],
    ['skate', '얼음 스케이트', 'Ice Skate', 3, 'ice', 0.82, 14, [['bladeSlide', 63, 0, 3, 61], ['scrape', 76, 0, 5, 72], ['powder', 46, 11, 0], ['ice', 31, 44, 3]]],
    ['grapple', '갈고리 이동', 'Grappling Hook', 3, 'bow', 1.37, 16, [['twang', 50, 0, 3, 21], ['draft', 50, 1, 8, 25], ['steelHit', 92, 24, 0, 44], ['latch', 62, 26, -2, 21], ['haul', 63, 29, 3, 73], ['draft', 78, 40, -3]]],
    ['bounce', '트램펄린 반동', 'Trampoline', 3, 'star', 0.72, 10, [['canvas', 67, 0, -5, 33], ['sole', 68, 0, -3, 38], ['spring', 85, 11, -4, 84], ['spring', 59, 15, -5, 81, 34], ['jump', 38, 15, 2]]],

    // Environment and wildlife
    ['brook', '계곡 시냇물', 'Babbling Brook', 4, 'wave', 5.0, 9, [['rill', 78], ['rill', 44, 0, -4, 100, -48], ['rill', 37, 0, 6, 100, 55]]],
    ['waterfall', '폭포', 'Waterfall', 4, 'wave', 5.6, 19, [['cascade', 85], ['rill', 43, 0, -6], ['rill', 34, 0, 6, 100, -32], ['rumble', 28, 0, 2]]],
    ['cave', '동굴 낙수', 'Cave Drips', 4, 'drop', 6.0, 76, [['gust', 33, 0, -11], ['droplet', 75, 13, -4, 12, -24], ['droplet', 52, 47, 2, 16, 43], ['droplet', 45, 57, 3, 14, 21]]],
    ['storm', '천둥 번개', 'Storm Front', 4, 'cloud', 7.5, 35, [['rain', 55, 0, -3], ['report', 84, 19, -9, 27], ['boom', 87, 21, -9, 61], ['boom', 64, 29, -7, 71, -52], ['boom', 57, 43, -9, 84, 36], ['gust', 48]]],
    ['snowstorm', '눈 덮인 고갯길', 'Snowy Pass', 4, 'ice', 4.9, 14, [['gust', 66, 0, 7], ['wind', 44, 0, 4], ['powder', 58, 13, 4, 56], ['flurry', 54, 4, -4, 81, -52], ['flurry', 57, 38, -2, 99, 54]]],
    ['canopy', '나뭇잎 흔들림', 'Canopy Rustle', 4, 'leaf', 4.8, 8, [['wind', 52], ['rustle', 67, 0, 1, 100, -39], ['rustle', 59, 18, -1, 97, 56], ['grass', 29, 61, 3, 71, 22]]],
    ['morning', '숲속 새소리', 'Forest Birds', 4, 'feather', 6.8, 23, [['wind', 46, 0, 2], ['bird', 61, 5, 0, 16, -64], ['songbird', 38, 27, -4, 14, 55], ['songbird', 53, 43, 2, 26, 36], ['bird', 27, 63, 4, 27, -49], ['songbird', 47, 79, -2, 51, -24]]],
    ['midnight', '밤의 귀뚜라미', 'Night Crickets', 4, 'leaf', 5.3, 9, [['insects', 48, 0, -1], ['wind', 56, 0, -3], ['rustle', 20, 28, 2, 87, 46]]],
    ['owl', '부엉이 울음', 'Owl Call', 4, 'feather', 1.87, 38, [['owl', 68], ['wind', 22, 0, -3], ['draft', 31, 0, -8, 24], ['draft', 28, 35, -9, 71], ['owl', 19, 1, 1, 95, 21]]],
    ['pond', '연못의 개구리', 'Frog Pond', 4, 'drop', 6.5, 18, [['insects', 32, 0, -3], ['frog', 68, 8, -3, 9, -33], ['frog', 58, 36, 0, 13, 52], ['frog', 51, 52, 5, 17, 39], ['frog', 61, 73, -4, 38, -27], ['rill', 27, 0, 1]]],
    ['swarm', '벌떼 접근', 'Bee Swarm', 4, 'leaf', 2.25, 7, [['beeCloud', 78], ['beePass', 39, 7, 0, 63, -31], ['beePass', 50, 34, 1, 68, 25], ['beePass', 50, 59, -2, 96, -14]]],
    ['crow', '까마귀 울음', 'Crow Call', 4, 'feather', 1.29, 27, [['caw', 75, 0, 0, 35], ['caw', 68, 48, -2, 63, 11], ['wind', 16, 0, 0]]],
    ['rockfall', '낙석', 'Rockfall', 4, 'axe', 2.63, 35, [['rumble', 78, 0, -2], ['gravel', 61, 0, -6, 79], ['boulder', 78, 12, -3, 38, -36], ['boulder', 68, 24, 1, 26, 38], ['boulder', 98, 41, -8, 64, 7], ['boulder', 64, 65, 2, 62, 47], ['gravel', 52, 49, -3, 93]]],
    ['grotto', '수중 동굴', 'Underwater Grotto', 4, 'wave', 6.0, 51, [['wind', 35, 0, -12], ['bubbles', 56, 0, -5], ['bubbles', 64, 0, 6, 92, -34], ['droplet', 37, 61, -11, 24, 42]]],
    ['lava', '용암 지대', 'Lava Pool', 4, 'fire', 6.4, 18, [['logfire', 57, 0, -9], ['bubbles', 77, 0, -15], ['bubbles', 61, 0, -12, 98, 21], ['steam', 37, 37, -9]]],
    ['geyser', '간헐천 분출', 'Geyser', 4, 'cloud', 2.83, 17, [['boom', 59, 0, -6, 47], ['steam', 80, 9, -5], ['cascade', 81, 8, -3, 63], ['spray', 69, 23, 3]]],
    ['icicle', '고드름 낙하', 'Falling Icicle', 4, 'ice', 1.28, 23, [['whistle', 43, 0, 6, 44, 0, 1], ['glass', 74, 35, 3], ['ice', 75, 37, -2, 94]]],
    ['chimes', '바람에 흔들리는 풍경', 'Wind Chimes', 4, 'bell', 5.8, 43, [['wind', 30], ['glass', 65, 8, -3, 35, -36], ['bell', 57, 22, 9, 58, 17], ['glass', 52, 47, 4, 63, 52], ['bowl', 47, 65, 7]]],
    ['hollow', '폐허의 메아리', 'Ruins Echo', 4, 'cloud', 3.35, 64, [['stone', 79, 0, -3, 25], ['stone', 44, 19, -4, 31, 56], ['stone', 28, 37, -6, 41, -58], ['wind', 27, 0, -8]]],
    ['sandstorm', '모래 폭풍', 'Sandstorm', 4, 'cloud', 5.7, 13, [['gust', 68, 0, -5], ['flurry', 72, 0, 3, 100, -42], ['sand', 59, 11, 0, 93, 54], ['flurry', 61, 13, -2, 97, 39]]],

    // Sci-fi
    ['radar', '레이더 탐지', 'Radar Ping', 5, 'radar', 1.75, 19, [['sonar', 77], ['tick', 39, 0, 4, 11]]],
    ['scan', '생체 스캔', 'Biometric Scan', 5, 'radar', 1.14, 11, [['sine', 48, 0, 0, 11, 0, 0, 871, 910], ['sine', 52, 20, 0, 14, 0, 0, 913, 953], ['sine', 49, 40, 0, 19, 0, 0, 955, 994], ['vector', 31, 1, 0, 63, 0, 0, 314, 521], ['up', 65, 66, 4]]],
    ['alarm', '기지 비상 사이렌', 'Base Siren', 5, 'bolt', 2.17, 32, [['siren', 54], ['hum', 36, 0, -2]]],
    ['beacon', '구조 신호', 'Distress Beacon', 5, 'radar', 2.32, 8, [['distress', 56], ['squelch', 14]]],
    ['radio', '무전기 잡음', 'Radio Squelch', 5, 'radar', 0.74, 5, [['tick', 64, 0, 1, 14], ['squelch', 83, 4, -2, 89], ['noise', 26, 4, 0, 85, 0, 0, 3460, 2648], ['tick', 63, 87, -4]]],
    ['bootup', '로봇 기동', 'Robot Startup', 5, 'bot', 1.71, 13, [['motor', 64, 0, 0, 76], ['servo', 63, 13, -3, 51], ['up', 51, 45, -4], ['chime', 48, 62, 4]]],
    ['shutdown', '시스템 종료', 'Power Down', 5, 'bot', 1.27, 18, [['down', 42, 0, -2, 44], ['motor', 58, 8, 0, 81, 0, 1], ['tick', 48, 82, -7]]],
    ['airlock', '에어록 해제', 'Airlock Release', 5, 'door', 1.93, 22, [['latch', 61, 0, -8, 21, -37], ['drive', 48, 3, -3, 54], ['steam', 85, 18, -3], ['latch', 82, 69, -7, 79, 37], ['steelHit', 58, 78, -9]]],
    ['thruster', '제트 추진', 'Jet Boost', 5, 'fire', 1.53, 17, [['motor', 59, 0, 2], ['report', 69, 5, -4, 48], ['fire', 81, 6, -6], ['steam', 82, 14, -6]]],
    ['hovercraft', '호버 바이크', 'Hover Bike', 5, 'bot', 4.43, 9, [['drive', 74, 0, 4], ['hum', 55, 0, 1], ['wind', 65, 0, 2], ['draft', 49, 16, 1, 69]]],
    ['turret', '포탑 회전', 'Turret Rotation', 5, 'gun', 1.12, 11, [['drive', 69, 0, -3, 79], ['haul', 49, 6, -9, 70], ['rail', 46, 2, -7, 82], ['steelHit', 74, 76, -6], ['latch', 63, 78, -7]]],
    ['plasma', '플라스마 구체', 'Plasma Orb', 5, 'crystal', 0.96, 24, [['bubble', 70, 0, -8, 46], ['zap', 65, 2, 3, 70], ['laser', 81, 24, -7]]],
    ['railgun', '레일건 발사', 'Railgun', 5, 'gun', 1.45, 33, [['power', 65, 0, -6, 38], ['arc', 52, 20, 5, 23], ['shot', 96, 32, 1, 62], ['laser', 65, 32, -4], ['boom', 91, 33, -6]]],
    ['tesla', '테슬라 코일', 'Tesla Coil', 5, 'bolt', 1.31, 16, [['hum', 39, 0, 7], ['arc', 88, 2, 0, 88, -36], ['arc', 69, 26, 5, 88, 43], ['arc', 66, 77, -4, 61]]],
    ['scramble', '신호 교란', 'Signal Jam', 5, 'bot', 0.76, 9, [['glitch', 81, 0, 3], ['buzz', 49, 0, -5, 84], ['vector', 49, 13, 0, 69, 0, 0, 974, 72]]],
    ['drone', '정찰 드론 통과', 'Drone Flyby', 5, 'bot', 2.08, 17, [['drive', 57, 0, 11, 77, -48], ['buzz', 43, 3, 5, 80, -34, 1], ['bladeAir', 64, 4, -5, 96], ['drive', 54, 43, 6, 99, 53, 1], ['buzz', 34, 39, 3, 93, 42]]],
    ['mech', '로봇 관절 구동', 'Mech Joint', 5, 'bot', 0.98, 14, [['latch', 63, 0, -3, 23], ['drive', 77, 6, 6, 57], ['servo', 45, 11, -9, 42], ['rail', 50, 14, -1, 51], ['impact', 78, 61, -4, 54], ['steelHit', 64, 62, -8]]],
    ['hyperspace', '초공간 진입', 'Hyperspace', 5, 'star', 2.61, 45, [['vector', 55, 0, 0, 63, 0, 0, 57, 1968], ['wind', 45, 0, 5, 64, 0, 1], ['bass', 73, 58, -4], ['laser', 43, 61, -7]]],
    ['datacrash', '시스템 오류', 'System Crash', 5, 'bolt', 1.18, 7, [['blip', 60, 0, -4, 19], ['glitch', 70, 6, 0, 85], ['square', 46, 33, 0, 54, 0, 0, 214, 46], ['crack', 57, 74, 7]]],
    ['nanobots', '나노봇 조립', 'Nanobot Assembly', 5, 'bot', 1.44, 12, [['micro', 74, 0, 5, 85, -54], ['micro', 63, 7, 9, 79, 56], ['arc', 26, 4, 8, 71], ['latch', 77, 74, 9, 74], ['tick', 56, 84, 9, 53]]],

    // Objects and interactions
    ['wooddoor', '나무문 열기', 'Open Wooden Door', 6, 'door', 1.44, 13, [['latch', 83, 0, -2, 23, -8], ['panel', 62, 9, 1, 30], ['strain', 63, 12, -3, 93, -9], ['joint', 59, 15, -4, 91, 13], ['panel', 36, 83, -4]]],
    ['doorslam', '문 쾅 닫기', 'Door Slam', 6, 'door', 0.88, 24, [['panel', 99, 19, -3], ['swoosh', 44, 0, -9, 35], ['strain', 42, 1, -2, 24], ['impact', 75, 20, -7, 64], ['latch', 58, 21, -5, 26, 18]]],
    ['gate', '철문 들어 올리기', 'Raise Portcullis', 6, 'door', 2.37, 26, [['latch', 66, 0, -9, 13], ['haul', 69, 4, -5, 80], ['rail', 82, 6, -8, 79], ['rumble', 45, 10, -1, 78], ['steelHit', 99, 81, -11], ['impact', 82, 81, -7]]],
    ['key', '열쇠 돌리기', 'Turn Key', 6, 'key', 0.69, 9, [['link', 49, 0, 7, 46], ['tick', 60, 16, -2, 22], ['scrape', 50, 18, 4, 38], ['latch', 86, 47, 1, 89]]],
    ['lockpick', '자물쇠 따기', 'Pick Lock', 6, 'key', 1.15, 7, [['tick', 58, 0, 4, 18], ['tick', 53, 17, -1, 19], ['scrape', 41, 24, 8, 34], ['tick', 66, 50, 5, 19], ['latch', 83, 68, 3]]],
    ['lever', '레버 당기기', 'Pull Lever', 6, 'key', 0.78, 12, [['joint', 52, 0, -7, 56], ['rail', 48, 1, -6, 61], ['latch', 77, 48, -5, 69], ['rung', 71, 56, -5, 73], ['pin', 39, 63, -4, 76]]],
    ['buttonplate', '압력판 작동', 'Pressure Plate', 6, 'woodbox', 0.56, 21, [['stone', 76, 0, -1, 67], ['scrape', 49, 4, -9, 72], ['click', 69, 41, -6]]],
    ['trap', '덫 닫히기', 'Trap Snap', 6, 'fang', 0.57, 19, [['twang', 55, 0, -2, 42], ['steel', 84, 9, -3], ['impact', 83, 12, 2]]],
    ['anvil', '모루 망치질', 'Anvil Hammer', 6, 'axe', 1.12, 23, [['steelHit', 94, 0, -4, 39], ['steel', 75, 1, 4], ['bladeRing', 54, 1, -5], ['impact', 61, 0, 1, 31]]],
    ['forge', '담금질', 'Quench Blade', 6, 'fire', 1.67, 17, [['steel', 46, 0, 2, 37], ['spray', 71, 3, 4, 51], ['steam', 93, 4, 3], ['bubbles', 45, 9, 5, 77]]],
    ['mine', '곡괭이 채굴', 'Pickaxe Mining', 6, 'axe', 0.74, 24, [['boulder', 75, 1, 4, 54], ['steelHit', 86, 0, -1, 42], ['bladeRing', 52, 1, -2], ['gravel', 75, 12, 1], ['split', 46, 4, 7, 41]]],
    ['saw', '톱질', 'Saw Wood', 6, 'woodbox', 1.15, 6, [['teeth', 87, 0, -2, 47, -22], ['teeth', 78, 49, 2, 95, 24, 1], ['strain', 31, 2, -3, 94]]],
    ['breakjar', '도자기 깨짐', 'Pottery Break', 6, 'potion', 0.86, 16, [['stone', 75, 0, 5, 26], ['crack', 72, 0, -1, 55], ['debris', 87, 4, 0], ['pebbles', 41, 9, 1]]],
    ['window', '유리창 파손', 'Window Smash', 6, 'ice', 1.21, 21, [['crack', 92, 0, 4, 36], ['shards', 94, 2, 1], ['glass', 53, 0, 6, 26], ['shards', 57, 36, 5, 89, 31]]],
    ['page', '책장 넘기기', 'Page Turn', 6, 'book', 0.57, 4, [['paper', 77, 0, 3], ['cloth', 42, 12, 6, 71, -34]]],
    ['stamp', '도장 찍기', 'Stamp Paper', 6, 'book', 0.32, 7, [['wood', 87, 0, 3, 66], ['paper', 55, 3, 2, 59], ['step', 42, 14, 9]]],
    ['scissors', '가위질', 'Scissors Snip', 6, 'sword', 0.38, 6, [['bladeSlide', 71, 0, 6, 41], ['steelHit', 88, 36, 8, 49], ['tick', 48, 43, 6, 41]]],
    ['clockwork', '시계 초침', 'Clock Tick Tock', 6, 'clock', 2.0, 7, [['tick', 42, 0, 6, 8], ['pin', 73, 0, 2, 22], ['tick', 37, 50, -1, 16], ['pin', 65, 50, -3, 39]]],
    ['dice', '주사위 굴리기', 'Roll Dice', 6, 'woodbox', 0.96, 12, [['die', 78, 0, 1, 19, -41], ['panel', 37, 0, 9, 37], ['die', 74, 19, -1, 21, -26], ['die', 69, 36, 1, 27, -5], ['die', 61, 49, 0, 26, 9], ['die', 58, 59, -2, 39, 24], ['die', 47, 67, 1, 41, 36], ['die', 34, 73, 0, 57, 44]]],
    ['fishing', '낚싯대 던지기', 'Cast Fishing Line', 6, 'drop', 1.53, 13, [['bladeAir', 63, 0, 3, 48], ['ratchet', 42, 9, 8, 34], ['spray', 69, 51, 5, 54], ['droplet', 35, 55, 1, 39], ['rill', 25, 56, 3, 94]]],

    // Music and arcade
    ['kick', '킥 드럼', 'Kick Drum', 7, 'drum', 0.49, 4, [['bass', 89, 0, -2], ['drum', 56, 0, -5, 72], ['tick', 32, 0, -5, 23]]],
    ['snaredrum', '스네어 드럼', 'Snare Hit', 7, 'drum', 0.41, 17, [['snare', 83], ['hat', 47, 1, -7, 57], ['wood', 36, 1, 4, 41]]],
    ['rim', '림샷', 'Rim Shot', 7, 'drum', 0.23, 13, [['wood', 74, 0, 10], ['tick', 70, 0, 2], ['snare', 49, 0, 7, 62]]],
    ['hatopen', '오픈 하이햇', 'Open Hi-Hat', 7, 'drum', 0.62, 19, [['hat', 71], ['steel', 30, 0, 9, 58]]],
    ['cymbal', '심벌 크래시', 'Cymbal Crash', 7, 'drum', 1.96, 36, [['cymbal', 76], ['hat', 53, 0, -3, 47], ['steelHit', 38, 0, 9, 23]]],
    ['drumroll', '드럼 롤', 'Drum Roll', 7, 'drum', 1.1, 19, [['roll', 87, 0, 0, 85], ['snare', 92, 78, 0], ['cymbal', 44, 79, 4]]],
    ['audience', '관객 박수', 'Applause', 7, 'heart', 2.05, 48, [['applause', 42, 0, -1], ['palm', 75, 1, 1, 92, -48], ['palm', 78, 14, -3, 82, 38], ['palm', 56, 8, 2, 78, -19], ['palm', 59, 25, -1, 72, 63]]],
    ['gongsignal', '징 신호', 'Gong Signal', 7, 'bell', 2.86, 39, [['gong', 84], ['drum', 48, 0, -5, 44]]],
    ['church', '종탑의 종', 'Tower Bell', 7, 'bell', 3.28, 51, [['chimeBell', 79, 0, -11], ['gong', 32, 0, 1], ['chimeBell', 74, 39, -11], ['chimeBell', 43, 39, -4, 96, 26]]],
    ['musicbox', '오르골', 'Music Box', 7, 'harp', 2.16, 21, [['comb', 72, 0, 7, 49], ['pin', 19, 0, 4, 21], ['comb', 68, 14, 12, 58], ['comb', 64, 28, 11, 68], ['comb', 72, 42, 7, 67], ['comb', 67, 56, 4], ['micro', 13, 0, -7, 77]]],
    ['harp', '하프 글리산도', 'Harp Glissando', 7, 'harp', 1.75, 36, [['pluck', 75, 0, 0, 66, -45], ['pluck', 72, 5, 2, 70, -33], ['pluck', 73, 10, 4, 75, -20], ['pluck', 72, 15, 7, 77], ['pluck', 74, 20, 9, 83, 18], ['pluck', 76, 25, 12, 89, 31], ['pluck', 79, 30, 16, 97, 44]]],
    ['flutecall', '피리 신호', 'Flute Call', 7, 'harp', 1.36, 27, [['flute', 50, 0, 2, 26], ['flute', 50, 20, 5, 34], ['flute', 57, 41, 9]]],
    ['fanfare', '승리 팡파르', 'Victory Fanfare', 7, 'star', 1.95, 31, [['brass', 72, 0, 0, 23], ['brass', 71, 18, 4, 28], ['brass', 76, 36, 7], ['drum', 57, 36, 0, 53], ['cymbal', 39, 36, -4], ['brass', 47, 36, 0, 88, -38], ['brass', 46, 37, 4, 84, 36], ['draft', 31, 31, 3, 63]]],
    ['march', '행진 신호', 'March Cadence', 7, 'drum', 1.36, 22, [['drum', 72, 0, 0, 45], ['snare', 70, 22, 2, 28], ['snare', 61, 32, 3, 36], ['drum', 83, 45, -2, 52], ['snare', 75, 67, 0]]],
    ['ready', '라운드 시작', 'Round Start', 7, 'bell', 0.94, 22, [['chimeBell', 76, 0, 5, 69], ['chimeBell', 82, 28, 5], ['pin', 46, 28, -1, 29]]],
    ['extra', '목숨 추가', 'Extra Life', 7, 'heart', 0.83, 8, [['chip', 47, 0, 0, 23], ['chip', 45, 16, 7, 26], ['chip', 50, 33, 12, 38], ['chip', 45, 51, 7, 48], ['chip', 49, 68, 12]]],
    ['score', '점수 누적', 'Score Tally', 7, 'coin', 0.73, 7, [['blip', 71, 0, -7, 25], ['blip', 70, 16, -3, 30], ['blip', 66, 32, 0, 34], ['blip', 69, 48, 4, 40], ['mallet', 72, 64, 7]]],
    ['miss', '아케이드 실수', 'Arcade Miss', 7, 'cursor', 0.58, 4, [['square', 47, 0, 0, 46, 0, 0, 712, 348], ['triangle', 50, 41, 0, 83, 0, 0, 349, 88]]],
    ['over', '게임 오버', 'Game Over', 7, 'fang', 1.64, 17, [['chip', 45, 0, 0, 17], ['chip', 46, 13, -3, 22], ['chip', 48, 28, -7, 26], ['chip', 44, 44, -9, 26], ['triangle', 52, 62, 0, 93, 0, 0, 196, 98]]],
    ['jackpot', '잭팟', 'Jackpot', 7, 'coin', 1.98, 25, [['ratchet', 50, 0, 7, 28], ['bell', 67, 16, 0, 43], ['bell', 65, 28, 4, 47], ['bell', 69, 40, 7, 62], ['coins', 78, 46, 3], ['reward', 58, 48, 5]]],
  ]
  // The picker lists one row per base cue. Existing files encode style in a
  // numeric suffix (slash-1 through slash-4), kept only at the format boundary.
  const library = recipes.map(([id, ko, eng, group, icon, d, room, layers], i) => ({
    id,
    label: [ko, eng],
    group,
    icon,
    d,
    room,
    layers,
    i,
  }))
  const index = new Map(library.map((item) => [item.id, item]))
  const byID = (id) => (typeof id === 'string' ? index.get(id.replace(/-[1-4]$/, '')) : undefined)
  const styleOf = (id) => Number(/-([1-4])$/.exec(id)?.[1] || 0)

  function layer(
    type,
    gain = 75,
    start = 0,
    pitch = 0,
    span = 100,
    pan = 0,
    reverse = 0,
    hz = 440,
    endHz = 220,
  ) {
    return { type, gain, start, pitch, span, pan, muted: false, reverse: !!reverse, hz, endHz }
  }
  function preset(id, style) {
    const item = byID(id)
    if (!item) throw Error('Unknown sound')
    const p =
      style === undefined
        ? styleOf(id)
        : typeof style === 'string'
          ? styles.findIndex((x) => x[1].toLowerCase() === style.toLowerCase())
          : style
    if (!Number.isInteger(p) || !styles[p]) throw Error('Unknown style')
    const { d, i, room, layers } = item
    // Preserve the actual one-second intervals when changing clock or countdown style.
    const timed = item.id === 'clockwork' || item.id === 'countdown'
    id = item.id + (p ? '-' + p : '')
    return {
      format: 'game-sfx/1',
      id,
      name: '',
      seed: 1207 + i * 37 + p * 317,
      duration: timed ? d : Math.round(d * [1, 1.2, 0.78, 1.36, 0.92][p] * 100) / 100,
      pitch: [0, -6, 5, 3, -3][p],
      brightness: [72, 55, 88, 66, 94][p],
      reverb: clamp(room + [0, 5, -5, 36, -10][p], 0, 88),
      attack: timed ? 0 : [1, 0, 2, 14, 0][p],
      release: [25, 37, 30, 55, 13][p],
      loop: d >= 4,
      channels: 2,
      layers: layers.map((args, i) => {
        const l = layer(...args)
        if (i > 0 && p) l.gain = clamp(l.gain + [0, 10, -12, -6, 21][p], 10, 100)
        return l
      }),
    }
  }
  // Keep the user's arrangement, mix edits and channels. Use the preset
  // difference for the controls each style actually changes.
  function restyle(input, style) {
    validate(input)
    const original = preset(input.id)
    const target = preset(input.id, style)
    if (input.id === target.id) return { ...input, layers: input.layers.map((l) => ({ ...l })) }
    const next = { ...input, id: target.id }
    if (input.seed === original.seed) next.seed = target.seed
    next.duration = clamp(
      Math.round(((input.duration * target.duration) / original.duration) * 100) / 100,
      0.05,
      15,
    )
    for (const key of ['pitch', 'brightness', 'reverb', 'attack', 'release']) {
      next[key] = clamp(
        input[key] + target[key] - original[key],
        key === 'pitch' ? -12 : 0,
        key === 'pitch' ? 12 : 100,
      )
    }
    next.layers = input.layers.map((l, i) => {
      if (!l.gain || original.layers[i]?.type !== l.type) return { ...l }
      return { ...l, gain: clamp(l.gain + target.layers[i].gain - original.layers[i].gain, 1, 100) }
    })
    return validate(next)
  }

  // Parse untrusted recipes by whitelist, never merge them into runtime configuration.
  function validate(obj) {
    function exact(x, shape) {
      if (
        !x ||
        typeof x !== 'object' ||
        Array.isArray(x) ||
        Object.keys(x).length !== Object.keys(shape).length ||
        Object.keys(shape).some((k) => !Object.hasOwn(x, k) || typeof x[k] !== typeof shape[k])
      )
        throw Error('Invalid fields')
    }
    function range(x, min, max, int = false) {
      if (!Number.isFinite(x) || x < min || x > max || (int && !Number.isInteger(x)))
        throw Error('Value out of range')
    }
    exact(obj, preset('slash'))
    if (
      obj.format !== 'game-sfx/1' ||
      !byID(obj.id) ||
      obj.name.length > 60 ||
      /[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(obj.name)
    )
      throw Error('Invalid design')
    range(obj.seed, 0, 4294967295, true)
    range(obj.duration, 0.05, 15)
    range(obj.pitch, -12, 12)
    range(obj.channels, 1, 2, true)
    for (const k of ['brightness', 'reverb', 'attack', 'release']) range(obj[k], 0, 100)
    if (!Array.isArray(obj.layers) || !obj.layers.length || obj.layers.length > 8)
      throw Error('Invalid layers')
    for (const l of obj.layers) {
      exact(l, layer('sine'))
      if (!Object.hasOwn(names, l.type)) throw Error('Unknown voice')
      range(l.gain, 0, 100)
      range(l.start, 0, 95)
      range(l.pitch, -24, 24)
      range(l.span, 5, 100)
      range(l.pan, -100, 100)
      range(l.hz, 30, 12000)
      range(l.endHz, 30, 12000)
    }
    return obj
  }
  function random(seed) {
    let a = seed | 0
    return () => {
      a = (a + 0x6d2b79f5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  // Add partials, filtered noise and short stochastic events to a layer bus.
  // Event times and decays are fractions of the layer's duration.
  function voice(l, n, transpose, seed) {
    const out = [new Float32Array(n), new Float32Array(n)]
    const rnd = random(seed),
      drift = 0.982 + rnd() * 0.036
    const pitch = 2 ** ((transpose + l.pitch) / 12)
    const k = l.type
    const coeff = (f) => 1 - Math.exp((-TAU * clamp(f * pitch, 20, 19000)) / RATE)
    function add(at, len, amp, decay, attack, pan, source) {
      const a = Math.round(at * n),
        b = Math.min(n, Math.round((at + len) * n)),
        size = b - a
      if (size < 3) return
      const L = out[0],
        R = out[1],
        dl = amp * Math.sqrt(1 - pan),
        dr = amp * Math.sqrt(1 + pan)
      const rise = Math.max(1, attack * n),
        tail = Math.max(2, Math.min(0.19 * size, 0.025 * RATE))
      const fall = Math.exp(-1 / (decay * n))
      let e = 1
      for (let i = 0; i < size; i++) {
        const w = source(i / size) * Math.min(1, i / rise, (size - 1 - i) / tail) * e
        L[i + a] += w * dl
        R[i + a] += w * dr
        e *= fall
      }
    }
    function tone(
      at,
      f,
      amp,
      decay,
      bend = 0,
      glide = 0.06,
      pan = 0,
      attack = 0.001,
      len = 1 - at,
    ) {
      let phase = 0,
        offset = bend * pitch,
        mult = Math.exp(-1 / (glide * n))
      const base = f * pitch
      if (base > 19800) return
      add(at, len, amp, decay, attack, pan, () => {
        phase += (TAU * Math.min(base + offset, 19900)) / RATE
        offset *= mult
        return Math.sin(phase)
      })
    }
    function noise(at, lo, hi, amp, decay, attack = 0.001, pan = 0, len = 1 - at) {
      const a = coeff(lo),
        b = coeff(hi)
      const norm = Math.min(18, Math.sqrt(17000 / Math.max(60, (hi - lo) * pitch)))
      let low = 0,
        high = 0,
        high2 = 0
      add(at, len, amp * norm, decay, attack, pan, () => {
        const x = 2 * rnd() - 1
        high += b * (x - high)
        high2 += b * (high - high2)
        low += a * (high2 - low)
        return high2 - low
      })
    }
    function ring(at, base, amp, d, modes) {
      modes.forEach(([ratio, level, s], i) =>
        tone(
          at,
          base * ratio * (1 + (rnd() - 0.5) * 0.005),
          amp * level,
          d * s,
          0,
          0.05,
          i % 2 ? 0.21 : -0.19,
          0.002,
        ),
      )
    }
    const wood = [
      [1, 1, 1],
      [1.53, 0.51, 0.54],
      [2.38, 0.36, 0.41],
      [3.91, 0.25, 0.22],
    ]
    const metal = [
      [1, 0.65, 1],
      [1.47, 0.72, 1],
      [1.481, 0.36, 0.81],
      [2.61, 0.5, 0.7],
      [3.82, 0.35, 0.55],
      [5.14, 0.31, 0.22],
      [7.78, 0.21, 0.18],
    ]
    const bell = [
      [1, 1, 1],
      [2.008, 0.27, 0.64],
      [3, 0.08, 0.45],
      [4.03, 0.06, 0.23],
    ]
    const many = (count, fn) => {
      for (let i = 0; i < count; i++) fn(rnd(), rnd(), rnd() * 1.7 - 0.85, i)
    }
    // An impact or a stream of slip pulses drives the object's resonances.
    // Keep damping in milliseconds so a longer gesture doesn't turn wood into a bell.
    function resonate(force, dry, modes) {
      const [left, right] = out
      for (let i = 0; i < n; i++) left[i] = right[i] = dry * force[i]
      for (const [hz, gain, ms] of modes) {
        const freq = hz * pitch * drift * (0.997 + 0.006 * rnd())
        if (freq >= 19500) continue
        const w = (TAU * freq) / RATE
        const r = Math.exp(-1000 / (RATE * ms))
        const a = 2 * r * Math.cos(w),
          b = r * r,
          scale = gain * Math.sin(w)
        const side = 0.18 * (rnd() * 2 - 1)
        let y1 = 0,
          y2 = 0
        for (let i = 0; i < n; i++) {
          const y = force[i] * scale + a * y1 - b * y2
          left[i] += y * (1 - side)
          right[i] += y * (1 + side)
          y2 = y1
          y1 = y
        }
      }
      const fade = Math.min(Math.floor(n / 4), Math.round(0.016 * RATE))
      for (let j = 0; j < fade; j++) {
        left[n - 1 - j] *= j / fade
        right[n - 1 - j] *= j / fade
      }
    }
    // A hard contact, followed by the grains that bounce against the surface.
    function tap(force, at, amount, ms) {
      const start = Math.floor(n * at)
      const size = Math.min(n - start, Math.round((ms * RATE) / 1000))
      if (size <= 0) return
      force[start] += amount
      for (let j = 1; j < size; j++) {
        force[start + j] +=
          ((amount * 2.5) / Math.sqrt(size)) * (rnd() * 2 - 1) * (1 - j / size) ** 2
      }
    }
    const panelModes = [
      [92, 0.85, 72],
      [146, 0.78, 48],
      [219, 0.54, 39],
      [311, 0.37, 27],
      [461, 0.39, 16],
      [744, 0.25, 11],
      [1073, 0.17, 10],
      [1513, 0.14, 8],
      [2187, 0.13, 5],
      [3241, 0.08, 4],
    ]

    switch (k) {
      case 'teeth':
      case 'rail':
      case 'braid':
      case 'tension': {
        // Use the travel speed to space individual catches. A saw bites
        // hardest mid-stroke. A string tightens until it stops moving.
        const saw = k === 'teeth',
          iron = k === 'rail',
          bow = k === 'tension'
        const force = new Float32Array(n)
        let cycle = 1,
          step = 1,
          load = 0
        const hz = saw ? 226 : iron ? 62 : bow ? 87 : 117
        for (let i = 0; i < n; i++) {
          const u = i / n
          const speed = bow ? 0.35 + 0.75 * u : 0.22 + 0.78 * Math.sin(Math.PI * u)
          const env = Math.min(1, 18 * u, (1 - u) * 12)
          const stress = bow ? 0.14 + 0.86 * u : saw ? 0.41 + 0.59 * speed : 0.12 + 0.88 * speed
          const body = stress * env * (0.83 + 0.17 * Math.sin(26 * u) + load)
          cycle += (speed * hz * pitch) / RATE
          if (cycle >= step) {
            cycle -= step
            step = saw ? 0.82 + 0.36 * rnd() : 0.42 + 1.17 * rnd()
            load = rnd() * 0.38 - 0.19
            force[i] = body * (0.62 + rnd())
          } else force[i] = (rnd() - 0.5) * body * (saw ? 0.53 : iron ? 0.31 : bow ? 0.14 : 0.46)
        }
        if (saw) {
          resonate(force, 0.85, [
            [224, 0.11, 6],
            [436, 0.13, 5],
            [888, 0.14, 4],
            [1630, 0.21, 2],
            [2530, 0.21, 1.7],
            [4167, 0.13, 1.2],
          ])
          noise(0.04, 840, 9300, 0.73, 0.58, 0.29, 0, 0.86)
        } else if (iron) {
          resonate(force, 0.25, [
            [82, 0.31, 32],
            [147, 0.23, 23],
            [257, 0.19, 15],
            [411, 0.21, 26],
            [691, 0.13, 12],
            [1263, 0.09, 17],
            [2120, 0.08, 12],
            [3311, 0.04, 8],
          ])
          noise(0.03, 230, 4600, 0.72, 1.4, 0.17, 0, 0.93)
        } else {
          resonate(force, 0.47, [
            [243, 0.18, 5],
            [486, 0.15, 6],
            [821, 0.17, 4],
            [1125, 0.16, 3],
            [2086, 0.16, 2],
            [3448, 0.09, 2],
          ])
          if (bow) {
            // The vibrating length shrinks as the string is drawn.
            let phase = 0
            add(0, 1, 0.42, 3, 0.21, 0, (u) => {
              phase += (TAU * (147 + 193 * u ** 1.5) * pitch) / RATE
              return (
                u *
                (0.69 + 0.26 * Math.sin(26 * u)) *
                Math.sin(phase) *
                (1 + 0.34 * Math.sin(phase * 2))
              )
            })
            noise(0.51, 370, 1800, 0.29, 0.36, 0.32)
          } else {
            for (let i = 0; i < 9; i++)
              noise(i * 0.098, 550, 4000, 1.12, 0.037, 0.014, rnd() - 0.5, 0.13)
          }
        }
        break
      }
      case 'haul':
      case 'micro': {
        const fine = k === 'micro',
          seconds = n / RATE
        const force = new Float32Array(n)
        // Interleaved impacts as each link clears the previous one.
        for (let at = 0; at < 0.92; ) {
          const dt = ((fine ? 0.021 : 0.072) * (0.8 + 0.41 * rnd())) / seconds
          const strength = fine
            ? 0.42 + 0.58 * Math.sin(17 * at) ** 2
            : 0.84 + 0.16 * Math.cos(at * 27)
          tap(force, at, strength, 1)
          tap(force, at + dt * 0.32, strength * 0.54, 0.67)
          if (fine && rnd() < 0.22) at += dt * 2.4
          at += dt
        }
        resonate(
          force,
          0.85,
          fine
            ? [
                [1130, 0.36, 3],
                [2781, 0.44, 4],
                [4268, 0.4, 2],
                [6810, 0.23, 2],
              ]
            : [
                [253, 0.28, 16],
                [594, 0.23, 9],
                [1062, 0.28, 13],
                [1594, 0.39, 28],
                [2387, 0.28, 21],
                [2981, 0.2, 13],
                [4683, 0.24, 12],
              ],
        )
        if (fine)
          for (let j = 0; j < 5; j++) {
            const at = j * 0.167 + rnd() * 0.05
            tone(at, 2520 + rnd() * 1100, 0.42, 0.019, 370, 0.021, rnd() - 0.5, 0.003, 0.064)
            noise(at, 1650, 8000, 0.79, 0.025, 0.017, rnd() - 0.5, 0.08)
          }
        break
      }
      case 'rung': {
        const force = new Float32Array(n)
        tap(force, 0.018, 0.81, 3.2)
        tap(force, 0.103, 0.57, 4.2)
        resonate(force, 0.34, [
          [131, 0.56, 21],
          [233, 0.64, 13],
          [375, 0.36, 11],
          [659, 0.48, 12],
          [1186, 0.29, 9],
          [2157, 0.23, 4],
        ])
        noise(0, 150, 1860, 1.54, 0.061, 0.009)
        noise(0.081, 57, 350, 1.96, 0.119, 0.012)
        noise(0.24, 610, 3120, 0.49, 0.15, 0.044)
        break
      }
      case 'spike': {
        noise(0, 145, 1640, 0.72, 0.063)
        noise(0.04, 800, 7800, 0.9, 0.163, 0.071)
        tone(0.02, 2230, 0.71, 0.113, -1910, 0.105, 0, 0.045, 0.42)
        tone(0.06, 3940, 0.22, 0.21, -2960, 0.106, 0.21, 0.041, 0.5)
        noise(0.32, 1900, 8400, 0.7, 0.057)
        break
      }
      case 'gravel': {
        // Keep each scrape and dry click short, even in a long rockslide.
        const seconds = n / RATE
        many(32 + 87 * seconds, (u, v, p, j) => {
          const at = j ? u ** 1.43 * 0.94 : 0
          const grit = 0.46 + 0.54 * Math.sin(at * 12 + 0.7) ** 2
          const gain = (1 - 0.68 * at) * (0.23 + rnd() ** 2) * grit
          const d = Math.min(0.08, (0.002 + v * 0.005) / seconds)
          noise(at, 350, 2150 + v * 5200, gain * 1.5, d, 0.09 * d, p, 5 * d)
          noise(at, 143, 810, gain * 0.94, d * 1.6, 0.2 * d, p * 0.6, 6 * d)
          tone(at, 710 + v * 1980, gain * 0.29, d * 0.6, 0, d, p, 0.05 * d, 3 * d)
          if (v > 0.55) noise(at + d * 2.7, 570, 4770, gain * 0.66, d * 0.68, 0.12 * d, p, 4 * d)
        })
        noise(0, 170, 1740, 0.52, 0.33, 0.046)
        break
      }
      case 'boulder': {
        // A compressed low impact, a cluster of fractures, then a short skid.
        noise(0, 38, 360, 2.7, 0.133, 0.004)
        noise(0.006, 156, 1570, 1.84, 0.063)
        noise(0, 1220, 8700, 1.6, 0.017)
        tone(0.004, 69, 0.83, 0.06, 46, 0.019)
        many(27, (u, v, p) => {
          const t = 0.007 + u ** 2 * 0.74
          const a = (1 - t) * (0.24 + v)
          noise(t, 68, 527, a, 0.041, 0.003, p, 0.16)
          noise(t, 439, 4865, 1.24 * a, 0.011, 0.0004, p, 0.047)
        })
        noise(0.1, 87, 820, 0.81, 0.265, 0.067)
        break
      }
      case 'rumble': {
        for (const side of [-0.46, 0.46]) {
          noise(0, 26, 135, 0.9, 2.4, 0.041, side)
          noise(0.02, 81, 368, 0.42, 1.3, 0.082, side)
        }
        many(19, (t, v, p) => noise(t * 0.87, 38, 180 + 174 * v, 0.74 * v, 0.066, 0.014, p, 0.23))
        break
      }
      case 'shot': {
        // Separate pressure fronts with fixed-length early reflections.
        // Longer layers expose more of the tail without stretching the blast.
        const dt = RATE / n
        for (const [t, level, pan] of [
          [0, 1, 0],
          [0.016, 0.31, -0.4],
          [0.031, 0.21, 0.56],
          [0.064, 0.105, -0.23],
          [0.13, 0.067, 0.55],
        ]) {
          noise(t * dt, 60, 492, level * 2.8, 0.026 * dt, 0.0012 * dt, pan, 0.123 * dt)
          noise(t * dt, 387, 4900, level * 2.1, 0.013 * dt, 0.0006 * dt, pan, 0.07 * dt)
          noise(t * dt, 2200, 14000, level * 1.61, 0.006 * dt, 0.0003 * dt, pan, 0.032 * dt)
        }
        tone(0.003 * dt, 104, 1.31, 0.022 * dt, 74, 0.006 * dt)
        noise(0.041 * dt, 94, 1840, 0.34, 0.082 * dt, 0.012 * dt)
        break
      }
      case 'split': {
        const force = new Float32Array(n)
        tap(force, 0, 1.2, 1.1)
        // A wedge opens the log, then individual fibres tear away.
        for (let j = 0; j < 48; j++) {
          const u = rnd() ** 1.8
          tap(force, 0.019 + u * 0.62, (0.28 + rnd() * 0.7) * (1 - u * 0.72), 0.45 + 1.7 * rnd())
        }
        resonate(force, 0.84, [
          [173, 0.38, 15],
          [327, 0.57, 8],
          [713, 0.48, 5],
          [1156, 0.39, 5],
          [1891, 0.35, 4],
          [3286, 0.28, 3],
        ])
        noise(0, 250, 3400, 2.42, 0.037)
        noise(0.04, 1620, 11600, 1.6, 0.057)
        noise(0.21, 320, 3920, 0.83, 0.104, 0.037)
        break
      }
      case 'canvas': {
        // Fluttering cloth becomes taut in a single broad snap.
        for (let j = 0; j < 6; j++) {
          const t = j * 0.072,
            g = 0.36 + 0.1 * j
          noise(t, 96, 660, g, 0.057, 0.018, rnd() - 0.5, 0.16)
          noise(t, 980, 5330, 0.66 * g, 0.034, 0.009, rnd() - 0.5, 0.14)
        }
        noise(0.43, 60, 477, 1.63, 0.116, 0.005)
        noise(0.43, 542, 6900, 1.29, 0.058, 0.003)
        noise(0.52, 157, 2490, 0.79, 0.14, 0.025)
        break
      }
      case 'draft':
        for (const pan of [-0.62, 0.62]) {
          noise(0, 80, 840, 0.78, 0.58, 0.35, pan, 0.97)
          noise(0.11, 740, 4290, 0.58, 0.36, 0.32, pan, 0.75)
          noise(0.22, 3500, 9300, 0.21, 0.29, 0.15, pan, 0.51)
        }
        break
      case 'rill': {
        // Many overlapping, short resonances over continuous flow. Avoid
        // large pitch bends that make isolated air pockets stand out.
        const seconds = n / RATE
        for (const p of [-0.79, 0.79]) {
          noise(0, 150, 920, 0.19, 28, 0.001, p)
          noise(0, 490, 5480, 0.19, 21, 0.001, p)
          noise(0, 1900, 12700, 0.084, 25, 0.001, p)
        }
        many(115 * seconds, (t, v, p) => {
          const f = 407 + v * v * 2650
          const d = (0.003 + 0.009 * rnd()) / seconds
          const a = (0.14 + 0.29 * rnd()) * (0.83 + 0.17 * Math.sin(t * 21 + p * 5))
          tone(t, f, a * 1.31, d, -f * 0.093, d * 1.2, p, 0.33 * d, 5 * d)
          noise(t, f * 0.31, f * 2.3, a * 0.74, d * 1.96, d * 0.5, p, d * 7)
        })
        break
      }
      case 'discharge': {
        const dt = RATE / n // Convert seconds to a fraction of the layer duration.
        // The air breaks down in several short branches. Each restrike
        // excites a fine moving resonance through the ionised channel.
        const strikes = [
          [0, 1],
          [0.032, 0.89],
          [0.117, 0.67],
          [0.26, 0.59],
          [0.46, 0.49],
          [0.64, 0.43],
          [0.84, 0.21],
        ]
        for (const [start, gain] of strikes) {
          const at = start ? start * (0.83 + 0.33 * rnd()) : 0
          const p = rnd() - 0.5
          noise(at, 860, 14600, 1.29 * gain, 0.007 * dt, 0.00014 * dt, p, 0.034 * dt)
          noise(at, 410, 4100, 0.66 * gain, 0.013 * dt, 0.0001 * dt, p, 0.052 * dt)
          many(10, (u, v, side) => {
            const t = at + 0.13 * u ** 1.7
            const d = (0.0007 + 0.0026 * v) * dt
            const g = gain * (1 - u * 0.65)
            noise(t, 2400, 16900, g * 0.87, d, d * 0.04, side, d * 4)
            tone(t, 1990 + v * 2800, 0.64 * g, d, 3600, 0.67 * d, side, d * 0.09, d * 4)
          })
        }
        noise(0, 1540, 13500, 0.82, 0.21, 0.045)
        noise(0.11, 610, 5800, 0.52, 0.19, 0.07)
        // A low-pass feedback comb sweeps the noise between strikes.
        for (const channel of out) {
          let last = 0
          const offset = rnd()
          for (let i = 0; i < n; i++) {
            const u = i / n
            const hz =
              1480 +
              804 * (1 - u) ** 4 +
              298 * Math.sin(27 * u + offset) +
              322 * Math.cos(49 * u + offset)
            const pos = i - clamp(RATE / (hz * pitch), 2, 800)
            if (pos < 0) continue
            const j = Math.floor(pos)
            const delayed = channel[j] + (pos - j) * (channel[j + 1] - channel[j])
            last += 0.74 * (delayed - last)
            channel[i] += 0.72 * last
          }
        }
        for (const f of [967, 1440, 2380, 3760]) {
          const side = rnd() - 0.5
          tone(0.004, f, 0.108, 0.037, 1.25 * f, 0.021, side, 0.01, 0.25)
          tone(0.055, f * 1.13, 0.066, 0.092, -f * 0.62, 0.069, -side, 0.013, 0.39)
        }
        // Discontinuous current with a noisy high-frequency edge.
        let phase = 0,
          step = 1,
          level = 1
        const base = 184 * drift * pitch
        add(0, 1, 0.62, 0.4, 0.012, 0, (u) => {
          phase += (TAU * base * step) / RATE
          if (phase >= TAU) {
            phase -= TAU
            step = 0.92 + 0.2 * rnd() + 0.16 * Math.sin(16 * u)
            level = 0.43 + 0.62 * rnd()
          }
          return (
            level *
            Math.exp(-0.58 * phase) *
            (Math.sin(5 * phase + 1.72 * Math.sin(3 * phase)) + 2 * rnd() - 1)
          )
        })
        for (let i = 0; i < 6; i++) {
          const at = 0.067 + i * 0.127 + rnd() * 0.041
          const d = Math.min(0.037, (0.004 + rnd() * 0.008) * dt)
          const gain = 0.51 * (1 - 0.79 * at)
          const side = rnd() - 0.5
          tone(at, 2210 + 1960 * rnd(), gain, d, -1550, 0.52 * d, side, d * 0.09, 4 * d)
          noise(at, 1100, 13700, gain * 1.6, d * 0.49, d * 0.11, side, d * 2)
        }
        break
      }
      case 'arc': {
        // Intermittent discharge on successive high-voltage half cycles.
        const dt = RATE / n
        for (let t = 0; t < 1; t += 0.00833 * dt) {
          if (t && (rnd() < 0.13 || Math.sin(t * 26) < -0.64)) continue
          const g = 0.32 + rnd() * 0.84
          const side = rnd() - 0.5
          noise(t, 1670, 15300, g * 1.6, 0.0021 * dt, 0.0001 * dt, side, 0.007 * dt)
          noise(t, 185, 2240, g, 0.0036 * dt, 0.00013 * dt, side, 0.009 * dt)
          tone(
            t,
            3410 + rnd() * 1160,
            g * 0.54,
            0.0013 * dt,
            0,
            0.002,
            side,
            0.00016 * dt,
            0.005 * dt,
          )
        }
        tone(0, 120, 0.19, 1.6)
        break
      }
      case 'backspin': {
        // Accelerate backwards through alternately high and low escapement
        // clicks. The preset reverses the layer to turn decays into pickups.
        for (let j = 0; j < 13; j++) {
          const at = 0.025 + 0.029 * j + 0.0037 * j * j
          const d = 0.009 + 0.0011 * j
          const f = (j % 2 ? 1274 : 2090) * (1.34 - 0.042 * j)
          const p = j % 2 ? 0.29 : -0.29
          tone(at, f, 0.9, d, 0, 0.02, p, 0.0003, 0.091)
          tone(at, f * 1.86, 0.51, d * 0.53, 0, 0.02, p, 0.0004, 0.063)
          noise(at, 840, 9900, 1.4, d, 0.0002, p, 0.097)
          noise(at, 138, 860, 0.8, d * 1.7, 0.0008, -p, 0.13)
        }
        break
      }
      case 'joint': {
        // Friction changes at a few distinct angles of the hinge.
        const force = new Float32Array(n)
        for (const [at, len, hz] of [
          [0, 0.18, 148],
          [0.2, 0.39, 273],
          [0.56, 0.38, 148],
        ]) {
          let phase = 1,
            slip = 1
          const size = Math.round(n * len)
          for (let i = 0; i < size; i++) {
            const t = i / size
            phase += (hz * pitch * (0.95 + 0.16 * Math.sin(t * 5) - 0.35 * t * t) * slip) / RATE
            if (phase >= 1) {
              phase -= 1
              slip = 0.86 + 0.25 * rnd()
              force[Math.round(at * n) + i] =
                Math.min(1, t * 19, 7 * (1 - t)) * (0.29 + rnd()) * (rnd() < 0.17 ? 0 : 1)
            }
          }
        }
        resonate(force, 0.33, [
          [234, 0.14, 5],
          [491, 0.16, 5],
          [767, 0.16, 5],
          [1233, 0.27, 5],
          [1982, 0.23, 4],
          [3925, 0.11, 2],
        ])
        noise(0, 244, 2500, 0.21, 0.75, 0.14)
        break
      }
      case 'pin': {
        const force = new Float32Array(n)
        tap(force, 0.002, 1, 0.61)
        tap(force, 0.054, 0.4, 0.39)
        resonate(force, 0.81, [
          [942, 0.2, 5],
          [1861, 0.36, 7],
          [2912, 0.59, 9],
          [4241, 0.49, 8],
          [6173, 0.51, 4],
        ])
        noise(0, 915, 10400, 0.69, 0.034)
        break
      }
      case 'drive': {
        // A slow load variation is shared between the rotating shaft and gears.
        const seconds = n / RATE
        let phase = 0
        add(0, 1, 1, 7, 0.047, 0, (u) => {
          const time = u * seconds
          const load = 0.53 + 0.25 * Math.sin(3.1 * time) + 0.21 * Math.sin(4.7 * time + 0.28)
          phase += (TAU * pitch * (82 + 19 * load)) / RATE
          return (
            (0.48 + 0.45 * load) *
            (Math.sin(phase) +
              0.5 * Math.sin(phase * 2) +
              (0.14 + 0.13 * Math.sin(phase * 0.22)) * Math.sin(phase * 6) +
              0.097 * Math.sin(phase * 11))
          )
        })
        noise(0, 76, 950, 0.58, 3.2, 0.031)
        noise(0, 1281, 5900, 0.21, 2.4, 0.09)
        break
      }
      case 'packet': {
        for (let i = 0; i < 9; i++) {
          const at = i * 0.098,
            f = 1050 * 2 ** ([0, 7, 3, 12][i % 4] / 12)
          const p = i % 2 ? 0.39 : -0.39
          tone(at, f, 0.8, 0.034, 0, 0.012, p, 0.004, 0.059)
          tone(at, 2 * f, 0.19, 0.026, 0, 0.02, p, 0.003, 0.037)
          noise(at, 980, 9000, 0.39, 0.007, 0.001, p, 0.021)
        }
        break
      }
      case 'suction': {
        noise(0, 64, 742, 0.71, 0.5, 0.27)
        noise(0.13, 850, 6700, 0.54, 0.29, 0.16)
        many(23, (u, v, p) => {
          const f = 153 + 764 * v,
            t = 0.08 + u * 0.54
          tone(t, f, 0.57, 0.024, -f * 0.46, 0.021, p, 0.006, 0.09)
          noise(t, 520, 3400, 0.44, 0.026, 0.005, p, 0.09)
        })
        noise(0.59, 140, 1980, 1.24, 0.062)
        tone(0.59, 246, 0.92, 0.048, -161, 0.028)
        break
      }
      case 'flurry':
      case 'rustle': {
        const leaves = k === 'rustle',
          seconds = n / RATE
        // Bursts of wind disturb nearby clusters of leaves or grains.
        many(3 + seconds * (leaves ? 8 : 13), (t, v, p, i) => {
          const at = i ? t * 0.98 : 0
          const d = Math.min(0.17, ((leaves ? 0.071 : 0.039) * (0.48 + v)) / seconds)
          const wave = 0.47 + 0.27 * Math.sin(7 * at + 0.85) + 0.21 * Math.sin(21 * at + 0.3)
          const g = (0.38 + rnd()) * wave
          noise(at, leaves ? 580 : 1480, leaves ? 4900 : 8900, g * 0.47, d, d * 0.41, p, 4 * d)
          for (let j = 0; j < 9; j++) {
            const when = at + d * 2 * rnd()
            noise(
              when,
              1300,
              5900 + 4900 * rnd(),
              g * (0.37 + rnd()),
              d * 0.059,
              d * 0.008,
              p,
              0.25 * d,
            )
          }
        })
        break
      }
      case 'kindling': {
        const seconds = n / RATE
        for (const p of [-0.6, 0.6]) noise(0, 56, 345, 0.24, 12, 0.009, p)
        many(1 + seconds * 4, (t, v, p, i) => {
          const at = i ? t : 0,
            a = 0.52 + rnd(),
            d = (0.002 + 0.005 * v) / seconds
          noise(at, 128, 1360, a * 1.23, 2.6 * d, 0.14 * d, p, 14 * d)
          noise(at, 1890, 10300, a * 1.84, d, 0.034 * d, p, 6 * d)
          for (let j = 0; j < 3; j++)
            noise(at + rnd() * 16 * d, 840, 7300, a * 0.75, d * 0.57, d * 0.04, p, 3 * d)
        })
        break
      }
      case 'insects': {
        const seconds = n / RATE
        for (let j = 0; j < 4; j++) {
          const pan = rnd() * 1.46 - 0.73,
            hz = Math.min(3040 + 1360 * rnd(), 17400 / pitch),
            period = 0.43 + 0.49 * rnd()
          const dt = 0.013 + 0.011 * rnd()
          for (let t = j ? rnd() * 0.78 : 0; t < seconds; t += period * (0.74 + 0.56 * rnd())) {
            const count = 3 + Math.floor(rnd() * 5),
              level = 0.33 + 0.47 * rnd()
            for (let m = 0; m < count; m++) {
              const at = (t + m * dt) / seconds
              tone(
                at,
                hz * (1 + 0.044 * rnd()),
                level / (1 + j * 0.51),
                (dt * 0.53) / seconds,
                -146,
                0.004 / seconds,
                pan,
                0.003 / seconds,
                (0.84 * dt) / seconds,
              )
            }
          }
        }
        break
      }
      case 'beeCloud':
      case 'beePass': {
        // Many independent flight paths form a distant, continuous buzz.
        // A nearby bee swings past the listener and changes bearing faster.
        const near = k === 'beePass'
        const count = near ? 1 : 16
        const low = coeff(780),
          high = coeff(8400)
        for (let j = 0; j < count; j++) {
          // Stagger the flight rates around 235 Hz, with independent drift.
          const root = (near ? 233 : 206 + (57 * (j + rnd())) / count) * pitch
          const center = near ? 0.42 + 0.26 * rnd() : 0.18 + 0.8 * rnd()
          const width = near ? 0.093 + 0.069 * rnd() : 0.19 + 0.45 * rnd()
          const pan = rnd() * 1.44 - 0.72
          const direction = rnd() < 0.5 ? -1 : 1
          let phase = TAU * rnd()
          let rate = 1,
            gain = 0.68
          let targetRate = 1,
            targetGain = 0.8,
            next = 0
          let air = 0,
            body = 0
          for (let i = 0; i < n; i++) {
            if (i >= next) {
              targetRate = 1 + (rnd() - 0.5) * (near ? 0.154 : 0.11)
              targetGain = 0.34 + 0.66 * rnd()
              next = i + Math.round((0.026 + 0.1 * rnd()) * RATE)
            }
            rate += 0.0013 * (targetRate - rate)
            gain += 0.00084 * (targetGain - gain)
            const u = i / n
            const x = (u - center) / width
            const proximity = 1 / Math.sqrt(1 + x * x)
            const bearing = x * proximity
            const motion = near ? 1 - 0.056 * bearing : 1
            phase += (TAU * root * motion * (rate + 0.084 * (rnd() - 0.5))) / RATE
            const a = Math.sin(phase),
              b = Math.cos(phase)
            const h2 = 2 * a * b,
              h3 = 2 * b * h2 - a
            const h4 = 2 * b * h3 - h2,
              h5 = 2 * b * h4 - h3,
              h6 = 2 * b * h5 - h4
            const h7 = 2 * b * h6 - h5
            const h9 = root < 2000 ? h3 * (3 - 4 * h3 * h3) : 0
            const white = rnd() * 2 - 1
            air += high * (white - air)
            body += low * (air - body)
            // The two wing strokes produce a strong second harmonic.
            // Irregular air pulses add texture around the upper partials.
            const sound =
              0.77 * a +
              h2 +
              0.414 * h3 +
              0.29 * h4 +
              0.41 * h5 +
              0.31 * h6 +
              0.185 * h7 +
              0.152 * h9 +
              (air - body) *
                (near ? 1.99 : 2.29) *
                (0.81 + 0.21 * proximity) *
                (1 + 0.73 * h2 + 0.23 * h4)
            const envelope = near ? proximity * proximity : 0.32 + 0.68 * proximity
            const volume = envelope * gain * (near ? 1 : 0.21 + 0.79 * u * u)
            const side = near ? 0.51 * bearing * direction : pan
            const sample = sound * volume
            out[0][i] += sample * (1 - side * 0.7)
            out[1][i] += sample * (1 + side * 0.7)
          }
        }
        for (let i = 0; i < n; i++) {
          const w = Math.min(1, (21 * i) / n, (15 * (n - 1 - i)) / n)
          out[0][i] *= w
          out[1][i] *= w
        }
        break
      }
      case 'wingbeat': {
        const seconds = n / RATE
        for (let j = 0; j < 4; j++) {
          let phase = 0
          const f = (174 + 71 * rnd()) * pitch,
            rate = 4 + 4 * rnd()
          add(0, 1, 0.68, 3, 0.059, rnd() * 1.56 - 0.78, (u) => {
            const t = seconds * u
            const wobble = 0.072 * Math.sin(t * rate) + 0.032 * Math.sin(t * 27)
            phase += (TAU * f * (1 + wobble)) / RATE
            const gain = (0.21 + 0.79 * u ** 1.5) * (0.73 + 0.26 * Math.sin(rate * t + 0.73 * j))
            return (
              gain *
              (0.34 * Math.sin(phase) +
                0.45 * Math.sin(phase * 2) +
                0.61 * Math.sin(phase * 3) +
                0.45 * Math.sin(phase * 5) +
                0.4 * Math.sin(phase * 7) +
                0.25 * Math.sin(phase * 9))
            )
          })
        }
        break
      }
      case 'comb':
        ring(0, 523.25, 0.95, 0.285, [
          [1, 1, 1],
          [1.009, 0.21, 0.74],
          [2.02, 0.16, 0.43],
          [6.24, 0.36, 0.11],
          [8.95, 0.13, 0.056],
        ])
        noise(0, 1120, 8200, 0.45, 0.009)
        noise(0.01, 341, 1670, 0.26, 0.042)
        break
      case 'chimeBell':
        // Hum, prime, minor third, fifth, nominal and upper partials.
        ring(0, 585, 0.87, 0.29, [
          [0.5, 0.54, 1.36],
          [1, 0.93, 1],
          [1.003, 0.49, 0.94],
          [1.194, 0.63, 0.91],
          [1.51, 0.42, 0.81],
          [2, 0.71, 0.74],
          [2.687, 0.24, 0.46],
          [3.04, 0.33, 0.37],
          [4.18, 0.19, 0.27],
          [5.48, 0.24, 0.15],
        ])
        noise(0, 694, 6180, 0.67, 0.012)
        break
      case 'palm': {
        const dt = RATE / n
        const f = 690 + 530 * rnd()
        // The sealed palm cavity resonates very briefly before air escapes.
        for (let t = 0; t < 0.89; t += (0.248 + 0.105 * rnd()) * dt) {
          const a = 0.75 + 0.46 * rnd()
          const p = rnd() * 0.3 - 0.15
          noise(t, 410, 1980, 1.29 * a, 0.014 * dt, 0.0006 * dt, p, 0.063 * dt)
          tone(
            t,
            f * (0.9 + 0.2 * rnd()),
            1.33 * a,
            0.007 * dt,
            137,
            0.004 * dt,
            p,
            0.0008 * dt,
            0.036 * dt,
          )
          noise(t + 0.002 * dt, 1380, 6900, 1.17 * a, 0.008 * dt, 0.0002 * dt, p, 0.04 * dt)
          noise(t + 0.009 * dt, 710, 3180, 0.61 * a, 0.054 * dt, 0.004 * dt, p, 0.189 * dt)
          noise(t + 0.03 * dt, 270, 1410, 0.35 * a, 0.092 * dt, 0.02 * dt, -p, 0.31 * dt)
        }
        break
      }
      case 'songbird': {
        let f = Math.min(2050 + rnd() * 1190, 17300 / pitch)
        const count = 2 + Math.floor(rnd() * 3)
        for (let j = 0; j < count; j++) {
          const at = j / count,
            len = (0.61 + 0.28 * rnd()) / count
          const end = Math.min(1810 + rnd() * 2080, 18400 / pitch)
          const p = rnd() * 0.38 - 0.19
          tone(at, end, 0.84, 0.79 * len, f - end, 0.32 * len, p, 0.14 * len, len)
          tone(at, end * 2, 0.105, 0.63 * len, 2 * (f - end), 0.32 * len, p, 0.11 * len, len)
          f = end
        }
        break
      }
      case 'spring': {
        // Closely spaced inharmonic modes beat as the coils relax.
        for (let j = 1; j <= 11; j++) {
          const f = 138 * j * (1 + 0.0038 * j * j)
          tone(0.002 * j, f, 0.6 / Math.sqrt(j), 0.235, 98 * j, 0.083, j % 2 ? 0.32 : -0.32)
          tone(0.002 * j, f * 1.032, 0.55 / Math.sqrt(j), 0.2, 69 * j, 0.073)
        }
        noise(0, 160, 3100, 0.58, 0.057)
        break
      }

      case 'die': {
        const force = new Float32Array(n)
        tap(force, 0, 1, 1.3)
        tap(force, 0.083 + 0.03 * rnd(), 0.36, 1)
        resonate(force, 0.43, [
          [398, 0.31, 18],
          [832, 0.47, 13],
          [1431, 0.82, 9],
          [2368, 0.62, 7],
          [4138, 0.41, 5],
          [6451, 0.27, 4],
        ])
        break
      }
      case 'sole':
      case 'hoof': {
        const hoof = k === 'hoof'
        const force = new Float32Array(n)
        // Weight transfers to the front of a shoe. A hoof instead has a
        // hard rim, a hollow middle and a much faster pair of contacts.
        tap(force, 0, 0.78, 4)
        tap(force, 0.037, 0.57, 3)
        tap(force, hoof ? 0.084 : 0.27 + 0.04 * rnd(), hoof ? 0.48 : 0.65, 5)
        resonate(
          force,
          hoof ? 0.53 : 0.07,
          hoof
            ? [
                [105, 0.53, 30],
                [242, 0.73, 26],
                [486, 0.89, 15],
                [739, 0.58, 11],
                [1283, 0.49, 8],
                [2430, 0.22, 7],
              ]
            : [
                [74, 0.94, 34],
                [119, 0.8, 27],
                [171, 0.5, 22],
                [279, 0.53, 15],
                [451, 0.32, 9],
              ],
        )
        noise(0.009, 56, hoof ? 860 : 330, 1.68, 0.16)
        noise(0.06, 270, hoof ? 4800 : 1450, 0.67, 0.16, 0.05)
        break
      }
      case 'powder':
      case 'pebbles':
      case 'sand': {
        const snow = k === 'powder',
          rock = k === 'pebbles'
        const force = rock ? null : new Float32Array(n)
        // Two compressed patches followed by a few loose grains on lift-off.
        const grains = rock ? 29 : snow ? 205 : 630
        for (let j = 0; j < grains; j++) {
          const at = j === 0 ? 0 : rnd() ** 1.45 * 0.42 + (j % 3 ? 0 : 0.36)
          const pressure = (0.55 + 0.45 * Math.cos(16 * at - 1.6)) * (1 - 0.69 * at)
          const volume = (0.3 + 0.7 * rnd()) * pressure
          if (!rock) tap(force, at, volume * (rnd() - 0.5), snow ? 1.7 : 0.55)
          if (rock) {
            const f = 540 + 2200 * rnd(),
              p = rnd() - 0.5
            noise(at, f * 0.5, 7300, volume, 0.021, 0.0008, p, 0.093)
            tone(at, f, volume * 0.68, 0.019, 0, 0.1, p, 0.001, 0.11)
            tone(at, f * 1.7, volume * 0.35, 0.016, 0, 0.1, p, 0.001, 0.09)
          }
        }
        if (rock) {
          for (const at of [0, 0.22, 0.43, 0.69]) noise(at, 190, 2010, 0.31, 0.073, 0.005, 0, 0.25)
        } else {
          resonate(
            force,
            0.47,
            snow
              ? [
                  [317, 0.4, 7],
                  [706, 0.42, 4],
                  [1190, 0.46, 3],
                  [2057, 0.29, 4],
                  [4974, 0.17, 2],
                ]
              : [
                  [602, 0.19, 2],
                  [1740, 0.32, 2],
                  [2357, 0.27, 1.4],
                  [3930, 0.3, 1.1],
                  [7253, 0.18, 1],
                ],
          )
          noise(0, snow ? 190 : 610, snow ? 1220 : 5900, 0.36, 0.32, 0.08)
          noise(0.26, 390, 3700, snow ? 0.28 : 0.49, 0.22, 0.12)
          if (snow) noise(0.11, 770, 1031, 0.14, 0.27, 0.16)
        }
        break
      }
      case 'droplet': {
        // A droplet traps a tiny resonant air pocket. Its pitch rises quickly
        // as it detaches, then dies away well before the reflected splash.
        const f = 997 * drift
        noise(0, 370, 5200, 0.41, 0.012)
        tone(0.018, f, 0.92, 0.057, -f * 0.28, 0.019, 0, 0.003)
        tone(0.021, 2.04 * f, 0.26, 0.028, -f * 0.45, 0.015, 0.11, 0.002)
        tone(0.073, f * 1.84, 0.29, 0.024, -f * 0.41, 0.016, -0.19, 0.007)
        noise(0.064, 1160, 6500, 0.15, 0.038, 0.004)
        break
      }
      case 'spray':
      case 'bubbles': {
        const deep = k === 'bubbles'
        if (!deep) {
          noise(0, 100, 1470, 0.78, 0.163, 0.027)
          noise(0.034, 520, 8100, 0.46, 0.168, 0.071)
        }
        const seconds = n / RATE
        many((deep ? 25 : 135) * seconds + 9, (u, v, p, i) => {
          const at = i === 0 ? 0 : u ** (deep ? 1 : 1.69) * 0.93
          const f = deep ? 175 + 752 * v * v : 606 + 3850 * v * v
          const weight = (0.39 + 0.61 * rnd()) * (1 - (deep ? 0.48 : 0.86) * at)
          const dt = Math.min(0.16, (0.006 + 0.016 * rnd()) / seconds)
          tone(
            at,
            f,
            weight * (deep ? 0.74 : 0.31),
            dt,
            -f * (0.15 + 0.26 * rnd()),
            dt * 0.56,
            p,
            dt * 0.13,
            dt * 6,
          )
          noise(at, f * 0.52, f * 2.2, weight * 0.46, dt * 0.65, dt * 0.16, p, dt * 4)
        })
        if (deep) noise(0, 48, 414, 0.43, 1.6, 0.065)
        break
      }
      case 'breaker':
      case 'cascade':
      case 'gust': {
        // Low swell, short turbulent crest, then a longer wash of foam.
        // A waterfall keeps a continuous floor of roar behind the spray.
        const surf = k === 'breaker',
          falls = k === 'cascade'
        const seconds = n / RATE
        for (let c = 0; c < 2; c++) {
          let low = 0,
            mid = 0,
            high = 0,
            drift = 0
          const a = coeff(falls ? 174 : 115),
            b = coeff(falls ? 1800 : 940),
            d = coeff(7800)
          const dest = out[c]
          for (let i = 0; i < n; i++) {
            const t = i / RATE,
              x = rnd() * 2 - 1
            drift += 0.00043 * (rnd() * 2 - 1 - drift)
            low += a * (x - low)
            mid += b * (x - mid)
            high += d * (x - high)
            const swell =
              0.5 +
              0.5 *
                Math.sin(
                  TAU * (t / (surf ? 4.1 : 3.45) + 0.038 * c) + 0.45 * Math.sin(t * 2.11) - 1.41,
                )
            const wash =
              0.5 + 0.5 * Math.sin(TAU * (t / 4.1 - 0.067) + 0.4 * Math.sin(t * 2.11) - 1.41)
            const rumble = falls ? 0.76 + 0.12 * swell : 0.25 + 0.75 * swell
            const foam = falls ? 0.68 + 3.4 * drift : surf ? 0.045 + wash ** 3 : 0.08 + 0.26 * swell
            const v =
              low * (falls ? 7.14 : 5.36) * rumble +
              (mid - low) * (falls ? 1.28 : 1.86) * rumble +
              (high - mid) * foam * 0.85
            dest[i] = v * (1 + 3.8 * drift)
          }
        }
        if (!surf && !falls) {
          for (let i = 0; i < Math.ceil(seconds / 2); i++) {
            const at = i ? rnd() * 0.69 : 0
            const f = 274 + 190 * rnd()
            tone(at, f, 0.16, 0.18, -f * 0.26, 0.1, rnd() - 0.5, 0.11, 0.43)
          }
        }
        break
      }
      case 'logfire': {
        const seconds = n / RATE
        for (const p of [-0.52, 0.52]) {
          noise(0, 73, 481, 0.19, 19, 0.003, p)
          noise(0, 521, 3700, 0.165, 17, 0.003, p)
        }
        many(13 * seconds + 1, (u, v, p, i) => {
          const t = i ? u : 0
          const weight = 0.18 + 1.28 * v ** 4
          const d = Math.min(0.08, (0.002 + 0.006 * rnd()) / seconds)
          noise(t, 960, 12100, weight * 1.34, d, 0.0002, p, 6 * d)
          noise(t, 144, 1160, weight, d * 1.91, 0.0003, p, 9 * d)
          if (v > 0.72) noise(t + 2 * d, 1830, 9300, weight * 0.74, d * 0.66, 0.0002, p, 4 * d)
        })
        break
      }
      case 'caw':
      case 'snarl': {
        const bird = k === 'caw'
        const force = new Float32Array(n)
        let cycle = 1,
          flutter = 0
        for (let i = 0; i < n; i++) {
          const u = i / n
          flutter += 0.009 * (rnd() * 2 - 1 - flutter)
          const f = bird
            ? 365 + 171 * Math.sin(3.65 * u + 0.31) - 123 * u
            : 54 + 44 * Math.sin(u * 3.78)
          cycle += clamp(f * (1 + flutter * 1.65) * pitch, 24, 8100) / RATE
          const level =
            Math.min(1, 12 * u, 4 * (1 - u)) * (0.84 + 0.16 * Math.sin(82 * u) + flutter)
          force[i] =
            level * ((rnd() - 0.5) * (bird ? 0.19 : 0.28) + (cycle >= 1 ? 0.79 + 0.46 * rnd() : 0))
          if (cycle >= 1) cycle--
        }
        resonate(
          force,
          0.09,
          bird
            ? [
                [526, 0.15, 6],
                [981, 0.48, 4],
                [1430, 0.68, 4],
                [2046, 0.55, 3],
                [2918, 0.36, 2],
                [3695, 0.17, 2],
              ]
            : [
                [106, 0.76, 14],
                [238, 0.7, 9],
                [461, 0.61, 7],
                [734, 0.41, 6],
                [1173, 0.29, 5],
                [1928, 0.21, 3],
              ],
        )
        break
      }
      case 'debris':
      case 'shards': {
        const glass = k === 'shards'
        const count = glass ? 40 : 19
        for (let i = 0; i < count; i++) {
          const t = i === 0 ? 0 : 0.82 * rnd() ** 1.7
          const f = (glass ? 1620 : 510) * (1 + 1.87 * rnd())
          const pan = 1.55 * rnd() - 0.77
          const gain = (0.27 + 0.73 * rnd()) * (1 - 0.71 * t)
          const dt = (glass ? 0.037 : 0.018) * (0.63 + 0.59 * rnd())
          for (let j = 0; j < 2; j++) {
            const at = j ? t + 0.037 + 0.13 * rnd() : t
            const vol = j ? gain * 0.41 : gain
            noise(
              at,
              glass ? 2100 : 410,
              glass ? 13100 : 5900,
              vol * 0.95,
              0.008,
              0.0003,
              pan,
              0.05,
            )
            for (const r of glass ? [1, 1.42, 2.36] : [1, 1.77, 2.83])
              tone(at, f * r, (vol * 0.76) / r, dt / r, 0, 0.05, pan, 0.0004, 5 * dt)
          }
        }
        break
      }
      case 'report':
        // Pressure front followed by spreading reflections, no pitch sweep.
        noise(0, 90, 1340, 1.8, 0.056, 0.002)
        noise(0, 840, 11600, 1.65, 0.026, 0.0004)
        noise(0.008, 45, 340, 1.63, 0.083, 0.004)
        for (const [at, gain, pan] of [
          [0.042, 0.58, -0.52],
          [0.093, 0.45, 0.68],
          [0.19, 0.32, -0.4],
          [0.32, 0.2, 0.49],
        ]) {
          noise(at, 102, 2010, gain, 0.086, 0.002, pan)
          noise(at, 47, 516, gain * 1.1, 0.123, 0.01, -pan)
        }
        break
      case 'applause': {
        // Several independent clapping rhythms with individual stereo positions.
        const seconds = n / RATE
        for (let j = 0; j < 19; j++) {
          const dt = 0.21 + rnd() * 0.24
          const pan = rnd() * 1.72 - 0.86
          const center = 630 + 1430 * rnd()
          for (
            let t = j === 0 ? 0 : rnd() * dt;
            t < seconds * 0.94;
            t += dt * (0.86 + 0.28 * rnd())
          ) {
            const u = t / seconds
            const gain = (0.39 + rnd() * 0.61) * Math.min(1, 0.25 + 5 * u, 3.8 * (1 - u))
            noise(
              u,
              center * 0.4,
              center * 2,
              gain,
              0.012 / seconds,
              0.0005 / seconds,
              pan,
              0.074 / seconds,
            )
            noise(
              u + 0.004 / seconds,
              996,
              7500,
              gain * 0.68,
              0.009 / seconds,
              0.0004 / seconds,
              pan,
              0.043 / seconds,
            )
            noise(
              u,
              477,
              3300,
              gain * 0.22,
              0.058 / seconds,
              0.007 / seconds,
              -pan,
              0.198 / seconds,
            )
          }
        }
        break
      }
      case 'roll': {
        const count = Math.round(clamp((20 * n) / RATE, 3, 100))
        for (let i = 0; i < count; i++) {
          const u = i / count,
            at = 0.925 * u
          const level = 0.29 + u * 0.69
          const pan = i % 2 ? 0.27 : -0.27
          const dt = 0.46 / count
          tone(at, 175 + 31 * rnd(), level, dt, 52, dt * 0.26, pan, dt * 0.04, 6 * dt)
          noise(at, 460, 9300, level * 1.26, 1.39 * dt, dt * 0.05, pan, 7 * dt)
          noise(at + 0.36 * dt, 1180, 8100, level * 0.71, dt, dt * 0.07, pan, 5 * dt)
        }
        break
      }
      case 'cymbal':
        // A spread of dense, uneven partials with a short attack and a long noisy wash.
        for (let i = 0; i < 39; i++) {
          const f = 941 + 10300 * rnd() ** 1.3
          tone(0.003, f, 0.071 + 0.08 * rnd(), 0.15 + 0.23 * rnd(), 0, 0.05, rnd() - 0.5, 0.002)
        }
        for (const pan of [-0.56, 0.56]) {
          noise(0, 5300, 15300, 0.99, 0.13, 0.001, pan)
          noise(0.003, 2300, 12180, 0.74, 0.32, 0.026, pan)
        }
        break
      case 'squelch':
        for (let i = 0; i < 13; i++) {
          const t = i / 14
          const level = [4, 5, 10].includes(i) ? 0.08 : 0.61 + rnd() * 0.4
          noise(t, 689, 3450, level, 0.104, 0.004, 0, 0.135)
          noise(t, 1730, 5160, level * 0.41, 0.047, 0.002, 0, 0.082)
        }
        noise(0.85, 310, 2210, 0.92, 0.046, 0.018)
        break
      case 'distress': {
        // Three short, three long and three short pulses with gaps between letters.
        for (const unit of [0, 2, 4, 8, 12, 16, 22, 24, 26]) {
          const len = (unit >= 8 && unit <= 16 ? 3 : 1) / 29
          tone(unit / 29, 817, 0.94, 2, 0, 0.05, 0, 0.004, len)
          tone(unit / 29, 1634, 0.14, 0.27, 0, 0.05, 0, 0.003, len)
        }
        break
      }
      case 'bladeAir': {
        // The blade crosses closest to the listener at ~1/3 of the arc.
        // Broad moving noise bands give a pass-by without a pitched laser sweep.
        let low = 0,
          mid = 0,
          high = 0,
          rumble = 0
        for (let i = 0; i < n; i++) {
          const u = i / n
          const x = (u - 0.34) * (u < 0.34 ? 6.7 : 5.6)
          const near = 1 / (1 + x * x)
          const speed = near * (1 - 0.34 * x)
          const a = rnd() * 2 - 1
          rumble += coeff(91) * (a - rumble)
          low += coeff(165 + 460 * speed) * (a - low)
          mid += coeff(490 + 2010 * speed) * (a - mid)
          high += coeff(1200 + 8500 * speed) * (a - high)
          const w = (low - rumble) * 4.5 + (mid - low) * 1.7 + (high - mid) * (0.23 + 0.56 * near)
          const v = w * near * Math.min(1, 5 * u, 3 * (1 - u))
          const side = clamp(x * 0.55, -0.61, 0.61)
          out[0][i] = v * (1 - side)
          out[1][i] = v * (1 + side)
        }
        break
      }
      case 'bladeRing': {
        const force = new Float32Array(n)
        tap(force, 0, 0.92, 1.5)
        tap(force, 0.009, 0.24, 2)
        // Inharmonic bending modes with two close pairs that beat as the tip flexes.
        resonate(force, 0.16, [
          [389, 0.23, 54],
          [862, 0.4, 74],
          [1437, 0.49, 139],
          [2153, 0.55, 153],
          [2165, 0.33, 142],
          [2978, 0.43, 153],
          [3001, 0.32, 138],
          [3480, 0.29, 111],
          [3922, 0.44, 116],
          [5013, 0.47, 89],
          [6235, 0.36, 60],
          [7561, 0.25, 34],
          [9124, 0.18, 23],
        ])
        break
      }
      case 'steelHit': {
        const force = new Float32Array(n)
        tap(force, 0, 0.8, 2)
        tap(force, 0.014, 0.95, 1.5)
        tap(force, 0.048, 0.42, 3)
        tap(force, 0.097, 0.29, 2)
        resonate(force, 0.88, [
          [229, 0.4, 29],
          [497, 0.54, 19],
          [926, 0.42, 17],
          [1353, 0.47, 19],
          [1989, 0.74, 17],
          [2668, 0.62, 26],
          [3238, 0.68, 22],
          [4291, 0.63, 12],
          [5603, 0.66, 15],
          [7129, 0.59, 12],
          [9156, 0.51, 10],
          [11760, 0.32, 7],
        ])
        noise(0.009, 420, 10700, 3.6, 0.047, 0.003)
        noise(0.012, 140, 1450, 1.9, 0.069)
        break
      }
      case 'bladeSlide': {
        const force = new Float32Array(n)
        // Increasing pressure and a shorter contact patch brighten the scrape.
        let grit = 0,
          smooth = 0
        for (let i = 0; i < n; i++) {
          const u = i / n,
            v = u * u
          grit += 0.004 * (rnd() * 2 - 1 - grit)
          const x = rnd() * 2 - 1
          smooth += 0.28 * (x - smooth)
          const speed = 0.03 + v * 0.15
          const grain = rnd() < speed ? x - smooth : 0
          const pressure = Math.min(u * 7, 1, (1 - u) * 8) * (0.33 + 0.75 * u)
          force[i] = pressure * (1 + 3.4 * grit) * (grain + 0.14 * (x - smooth))
        }
        resonate(force, 2.4, [
          [690, 0.15, 5],
          [1293, 0.16, 8],
          [2035, 0.23, 7],
          [2731, 0.19, 14],
          [3597, 0.25, 12],
          [4775, 0.28, 9],
          [6023, 0.25, 7],
          [8377, 0.2, 4],
        ])
        for (let j = 0; j < 9; j++) {
          const t = 0.06 + 0.079 * j
          noise(t, 920 + 360 * j, 3900 + 750 * j, 0.63, 0.079, 0.047, (t - 0.45) * 0.8, 0.23)
        }
        break
      }
      case 'latch': {
        const force = new Float32Array(n)
        // The handle moves, the bolt leaves the strike plate, the spring returns.
        tap(force, 0.012, 0.53, 2.2)
        tap(force, 0.067, 0.29, 3)
        tap(force, 0.331, 1, 3.4)
        tap(force, 0.366, 0.43, 1.6)
        tap(force, 0.74, 0.37, 1.1)
        resonate(force, 0.8, [
          [222, 0.39, 24],
          [396, 0.38, 17],
          [783, 0.34, 12],
          [1127, 0.51, 11],
          [1461, 0.39, 8],
          [2407, 0.38, 14],
          [3694, 0.38, 7],
          [5198, 0.29, 6],
        ])
        noise(0.07, 570, 4500, 0.64, 0.23, 0.18, 0, 0.29)
        noise(0.33, 160, 2800, 1.6, 0.055)
        break
      }
      case 'panel': {
        const force = new Float32Array(n)
        tap(force, 0, 0.98, 7)
        tap(force, 0.011, 0.49, 4)
        tap(force, 0.052, 0.22, 3.6)
        tap(force, 0.118, 0.12, 3)
        resonate(force, 0.41, panelModes)
        noise(0, 80, 1920, 1.87, 0.063)
        break
      }
      case 'strain': {
        const force = new Float32Array(n)
        // Slow clusters of splinter-sized slips as the load shifts on the frame.
        for (const [start, span, weight] of [
          [0, 0.19, 0.83],
          [0.25, 0.28, 0.47],
          [0.59, 0.35, 0.72],
        ]) {
          for (let u = 0; u < 1; u += 0.028 + rnd() * 0.052 + 0.064 * u) {
            const level = weight * (0.41 + 0.59 * Math.sin(u * Math.PI))
            tap(force, start + u * span, level * (rnd() - 0.48), 1.7)
          }
        }
        resonate(
          force,
          0.48,
          panelModes.map(([hz, g, ms]) => [hz, g * Math.min(1, hz / 580), ms * 0.54]),
        )
        break
      }
      case 'pivot': {
        const force = new Float32Array(n)
        let cycle = 1,
          wander = 0,
          pressure = 0
        // Stick-slip friction. Pulses bunch up at speed and break apart as
        // the hinge comes to rest. Uneven loading interrupts the squeak.
        for (let i = 0; i < n; i++) {
          const u = i / n
          wander += 0.002 * (2 * rnd() - 1 - wander)
          pressure += 0.005 * (2 * rnd() - 1 - pressure)
          const speed = Math.min(1, 0.33 + 4.7 * u, 1.38 - 1.32 * u) * (1 - 0.41 * u ** 4)
          const weight =
            Math.min(1, 17 * u, 7 * (1 - u)) * (0.65 + 0.33 * Math.cos(17 * u - 2) + 2.1 * pressure)
          const hz = (79 + 342 * speed + 64 * Math.sin(u * 9 + 0.3)) * (1 + 1.95 * wander)
          cycle += clamp(hz * pitch, 30, 7300) / RATE
          if (cycle >= 1) {
            cycle -= 1
            force[i] = weight * (0.57 + 0.8 * rnd())
          } else force[i] = weight * 0.048 * (rnd() - 0.5)
        }
        resonate(force, 0.24, [
          [245, 0.33, 9],
          [467, 0.32, 7],
          [735, 0.31, 7],
          [1086, 0.37, 5],
          [1684, 0.24, 4],
          [2457, 0.19, 3],
          [3962, 0.13, 2],
        ])
        break
      }

      // Tuned objects. The first partial defines the note, the remaining
      // ratios and individual decay times determine the material.
      case 'twang': {
        for (let i = 1; i <= 8; i++)
          tone(0, 174 * i, 1 / i ** 0.85, 0.16 / Math.sqrt(i), 107 * i, 0.029, 0, 0.003)
        noise(0, 820, 5300, 0.24, 0.027)
        break
      }
      case 'pluck':
        for (let i = 1; i <= 9; i++)
          tone(
            0,
            261.63 * i * (1 + 0.00014 * i * i),
            Math.sin(i * 0.87) / i,
            0.25 / Math.sqrt(i),
            4 * i,
            0.016,
            i % 2 ? 0.14 : -0.14,
            0.002,
          )
        noise(0, 1800, 4600, 0.07, 0.012)
        break
      case 'mallet':
        ring(0, 523.25, 0.94, 0.21, [
          [1, 1, 1],
          [3.99, 0.42, 0.36],
          [9.65, 0.19, 0.18],
        ])
        noise(0, 680, 2780, 0.13, 0.017)
        break
      case 'bowl':
        for (const [ratio, level] of [
          [1, 0.82],
          [1.008, 0.41],
          [2.67, 0.37],
          [4.85, 0.17],
          [7.21, 0.08],
        ]) {
          tone(0, 329.63 * ratio, level, 0.32, 0, 0.1, ratio === 1 ? -0.16 : 0.2, 0.067)
        }
        break
      case 'bell':
        ring(0, 523.25, 0.86, 0.28, [
          [0.5, 0.36, 1.14],
          [1, 1, 1],
          [1.004, 0.3, 0.86],
          [1.2, 0.28, 0.63],
          [1.5, 0.22, 0.73],
          [2, 0.56, 0.55],
          [2.52, 0.32, 0.35],
          [3.96, 0.18, 0.28],
        ])
        noise(0, 860, 3300, 0.1, 0.011)
        break
      case 'gong':
        for (const r of [1, 1.13, 1.56, 1.71, 2.63, 3.48, 4.08, 5.72, 8.94, 10.23, 14.32]) {
          tone(
            0.003,
            119 * r,
            0.6 / Math.sqrt(r),
            0.23,
            -11 * r,
            0.08,
            (rnd() - 0.5) * 0.93,
            0.011 + 0.005 * r,
          )
        }
        noise(0, 90, 880, 0.33, 0.048)
        break
      case 'glass':
        ring(0, 1318.51, 0.62, 0.23, [
          [1, 1, 1],
          [1.003, 0.36, 0.8],
          [2.72, 0.4, 0.4],
          [5.15, 0.18, 0.22],
        ])
        noise(0, 1900, 8300, 0.19, 0.014)
        break
      case 'stone':
        ring(0, 289 * drift, 1, 0.066, [
          [1, 0.81, 1],
          [1.83, 0.67, 0.92],
          [2.47, 0.73, 0.58],
          [3.8, 0.51, 0.36],
          [5.08, 0.45, 0.26],
        ])
        noise(0, 230, 6500, 0.65, 0.035)
        noise(0.018, 170, 1050, 0.41, 0.096)
        break
      case 'link':
      case 'coins': {
        const chain = k === 'link'
        many(chain ? 13 : 21, (u, v, pan, i) => {
          const t = i === 0 ? 0 : chain ? u * 0.72 : 0.76 * u * u
          const hz = chain ? 540 + v * 448 : 1240 + v * 804
          const vol = (1 - t) * (0.44 + rnd() * 0.4)
          noise(t, 1490, 7320, vol * 0.44, 0.008, 0.001, pan, 0.06)
          for (const ratio of chain ? [1, 1.84, 2.69, 4.15] : [1, 1.37, 2.22]) {
            tone(
              t,
              hz * ratio,
              vol / ratio,
              chain ? 0.018 : 0.039,
              0,
              0.1,
              pan,
              0.001,
              chain ? 0.088 : 0.21,
            )
          }
        })
        break
      }
      case 'drum':
        tone(0, 96, 0.92, 0.208, 84, 0.034)
        tone(0, 152, 0.34, 0.132, 36, 0.058)
        tone(0.004, 206, 0.21, 0.107, 47, 0.042)
        noise(0, 94, 1350, 0.29, 0.05)
        break
      case 'snare':
        tone(0, 178, 0.84, 0.097, 92, 0.036)
        tone(0.009, 317, 0.34, 0.07, 63, 0.04)
        for (const pan of [-0.44, 0.44]) noise(0.004, 818, 9700, 0.66, 0.15, 0.012, pan)
        break
      case 'hat':
        noise(0, 6900, 15700, 0.84, 0.133)
        noise(0.008, 4800, 9400, 0.22, 0.24, 0.008, -0.2)
        for (const f of [4017, 5321, 7645, 8864, 10291]) tone(0.002, f, 0.084, 0.096)
        break
      case 'clap':
        for (const t of [0, 0.017, 0.043, 0.078]) {
          noise(t, 543, 3470, 0.87, 0.015, 0.002, rnd() - 0.5)
        }
        noise(0.062, 1100, 6790, 0.39, 0.109, 0.007, 0.45)
        break

      // Air columns, sustained harmonics and formant-filtered pulses.
      case 'flute':
      case 'brass':
      case 'choir':
      case 'growl':
      case 'frog':
      case 'buzz': {
        const [root, formants, speed, count] = {
          flute: [523.25, [523, 1046], 5.2, 4],
          brass: [196, [810, 1620], 4.4, 12],
          choir: [261.63, [711, 1220], 5.6, 9],
          growl: [67, [435, 940], 24, 20],
          frog: [146, [586, 1210], 17, 12],
          buzz: [214, [785, 1490], 7, 8],
        }[k]
        const harsh = k === 'growl' || k === 'frog',
          padded = k === 'choir'
        const seconds = n / RATE
        for (let h = 1; h <= count; h++) {
          let phase = rnd() * TAU
          const f = root * h * pitch
          if (f > 16000) break
          const formant = formants.reduce(
            (v, center) => v + Math.exp(-(((h * root - center) / (center * 0.29)) ** 2)),
            0,
          )
          const gain = (1 / h + formant * 0.54) * (k === 'flute' ? 1 / h : 1)
          const shift = padded ? (h % 2 ? 1.004 : 0.996) : 1
          add(
            0,
            1,
            gain,
            harsh ? 0.61 : 2,
            harsh ? 0.045 : padded ? 0.24 : 0.064,
            (h % 2 ? 1 : -1) * 0.23,
            (u) => {
              const wave = Math.sin(TAU * speed * u * seconds)
              const bend = harsh
                ? 0.88 + 0.36 * Math.sin(u * 3.7) + 0.088 * wave
                : 1 + 0.009 * wave - 0.06 * Math.exp(-u * 41)
              const env = harsh ? 0.51 + 0.45 * wave : k === 'buzz' ? 0.7 + 0.22 * wave : 1
              phase += (TAU * f * shift * bend) / RATE
              return Math.sin(phase) * env * (1 - u ** 5)
            },
          )
        }
        noise(0, harsh ? 220 : 1130, harsh ? 1630 : 5900, harsh ? 0.36 : 0.093, 0.7, 0.14)
        break
      }
      case 'whistle':
        tone(0, 1580, 0.85, 0.58, -1040, 0.146, 0, 0.083, 0.93)
        tone(0.09, 3160, 0.11, 0.56, -1120, 0.1, 0.2, 0.03, 0.8)
        noise(0, 1150, 4660, 0.081, 0.46, 0.112)
        break
      case 'bird':
        for (const [at, f, bend, len] of [
          [0, 2980, -1460, 0.17],
          [0.17, 1652, 1200, 0.12],
          [0.36, 3510, -1210, 0.22],
          [0.59, 2010, 1220, 0.19],
          [0.81, 2590, -710, 0.13],
        ]) {
          const pos = rnd() * 0.52 - 0.26
          tone(at, f * drift, 0.79, 0.68 * len, bend, len * 0.36, pos, 0.018, len)
          tone(at, f * 2, 0.086, 0.47 * len, bend * 2, len * 0.36, pos, 0.011, len)
        }
        break
      case 'owl':
        for (const [at, len] of [
          [0, 0.24],
          [0.37, 0.53],
        ]) {
          tone(at, 384 * drift, 0.84, len * 0.59, 105, len * 0.24, 0, 0.065, len)
          tone(at, 769 * drift, 0.21, len * 0.48, 201, len * 0.24, 0, 0.065, len)
          noise(at, 305, 750, 0.084, len * 0.53, 0.067, 0, len)
        }
        break
      case 'cricket': {
        const seconds = n / RATE
        for (let t = 0; t < seconds; t += 0.32 + rnd() * 0.64) {
          const pos = rnd() * 1.64 - 0.82,
            f = 3170 + 680 * rnd()
          for (let i = 0; i < 5; i++)
            tone(
              (t + i * 0.048) / seconds,
              f,
              0.43,
              0.024 / seconds,
              -123,
              0.016 / seconds,
              pos,
              0.005 / seconds,
              0.038 / seconds,
            )
        }
        break
      }
      case 'creek':
        for (const p of [-0.77, 0.77]) noise(0, 430, 4700, 0.14, 24, 0.006, p)
        many((28 * n) / RATE, (t, v, p) => {
          const hz = 380 + v * 1790,
            sec = RATE / n
          tone(
            t,
            hz,
            0.05 + rnd() * 0.31,
            0.024 * sec,
            -hz * 0.32,
            0.018 * sec,
            p,
            0.002 * sec,
            0.122 * sec,
          )
          noise(t, 340, 4500, 0.12, 0.044 * sec, 0.012 * sec, p, 0.19 * sec)
        })
        break
      case 'steam':
        noise(0, 2700, 11400, 0.66, 0.44, 0.084, -0.32)
        noise(0.02, 670, 4300, 0.38, 0.53, 0.022, 0.33)
        tone(0.012, 1690, 0.096, 0.33, -425, 0.26, 0, 0.1)
        break
      case 'paper':
      case 'cloth':
      case 'scrape': {
        const paper = k === 'paper',
          hard = k === 'scrape'
        const lo = hard ? 260 : paper ? 1280 : 394
        noise(0, lo, hard ? 3320 : paper ? 9060 : 2590, 0.31, 0.41, 0.19, -0.28, 0.86)
        noise(0.18, lo * 0.81, lo * 4, 0.33, 0.31, 0.21, 0.27)
        many(hard ? 72 : paper ? 38 : 21, (u, v, p) => {
          const t = 0.017 + u * 0.79,
            a = Math.sin(Math.PI * t)
          noise(
            t,
            lo * 0.7,
            lo * (1.7 + v * 5),
            a * (paper ? 0.52 : 0.3),
            0.007 + 0.014 * v,
            0.002,
            p,
            0.075,
          )
          if (hard) tone(t, 410 + v * 740, a * 0.25, 0.025, 97, 0.021, p, 0.003, 0.07)
        })
        break
      }
      case 'creak':
      case 'hinge': {
        const high = k === 'hinge'
        for (let t = 0; t < 0.88; t += 0.008 + 0.017 * rnd() + 0.024 * t) {
          const f = (high ? 711 : 148) * (1 + 0.44 * Math.sin(t * 5.1) + 0.1 * rnd())
          const weight = 0.3 + 0.68 * Math.sin(Math.PI * t)
          for (const h of [1, 2.05, 3.11]) {
            tone(t, f * h, weight / h, high ? 0.061 : 0.033, f * 0.12, 0.036, 0, 0.005, 0.116)
          }
          noise(t, 239, 1995, 0.18, 0.014, 0.001, 0.19, 0.07)
        }
        break
      }
      case 'ratchet':
      case 'tick': {
        const single = k === 'tick'
        for (let i = 0; i < (single ? 1 : 12); i++) {
          const t = i * 0.052 + i * i * 0.002
          tone(
            t,
            1100 * drift,
            0.76,
            single ? 0.092 : 0.013,
            261,
            0.009,
            0,
            0.0004,
            single ? 0.8 : 0.069,
          )
          tone(t, 1825 * drift, 0.5, single ? 0.052 : 0.01, 0, 0.009, 0.24, 0.0003, 0.064)
          noise(t, 574, 7610, 0.49, single ? 0.035 : 0.009, 0.0002, -0.14, 0.074)
        }
        break
      }
      case 'motor':
      case 'servo':
      case 'siren': {
        const siren = k === 'siren',
          motor = k === 'motor'
        const seconds = n / RATE
        for (const h of [1, 2, 3, 5]) {
          let phase = 0
          add(0, 1, 1 / h, 4, 0.03, 0, (u) => {
            const mod = Math.sin(TAU * u * seconds * (siren ? 1.47 : motor ? 24 : 39))
            const f = siren
              ? 714 + 203 * mod
              : motor
                ? 56 + 184 * Math.sqrt(u) + mod * 4
                : 459 + 294 * Math.sin(Math.PI * u) + mod * 19
            phase += (TAU * f * h * pitch) / RATE
            return Math.sin(phase) * (siren ? 1 : 0.78 + 0.21 * mod)
          })
        }
        noise(0, motor ? 84 : 880, motor ? 800 : 3200, siren ? 0.02 : 0.25, 0.88, 0.091)
        break
      }
      case 'sonar':
        for (const [t, gain, p] of [
          [0, 0.8, 0],
          [0.23, 0.27, -0.56],
          [0.48, 0.139, 0.55],
          [0.72, 0.063, -0.41],
        ]) {
          tone(t, 987.77, gain, 0.13, 56, 0.004, p, 0.002)
          tone(t, 1981, gain * 0.18, 0.052, 0, 0.001, p, 0.002)
        }
        break
      case 'chip':
        for (let h = 1; h < 16; h += 2) tone(0, 523.25 * h, 0.81 / h, 1.6, 0, 0.2, 0, 0.002, 0.885)
        break
      case 'glitch':
        for (let i = 0; i < 14; i++) {
          const at = i / 15,
            f = 98 * 2 ** (Math.floor(rnd() * 29) / 7),
            p = rnd() - 0.5
          tone(at, f, 0.5, 0.087, 122, 0.01, p, 0.002, 0.03 + 0.031 * rnd())
          noise(at, 510, 2700 + rnd() * 5700, 0.24, 0.027, 0.001, p, 0.032)
        }
        break
      case 'vector': {
        let phase = 0
        add(0, 1, 0.76, 0.84, 0.025, 0, (u) => {
          phase += (TAU * clamp(l.hz * (l.endHz / l.hz) ** u * pitch, 20, 18400)) / RATE
          return Math.sin(phase) * (1 - u * u)
        })
        break
      }
      case 'swoosh':
        noise(0, 88, 440, 0.68, 0.42, 0.29, -0.36, 0.77)
        noise(0.05, 350, 1900, 0.68, 0.29, 0.29, -0.16, 0.62)
        noise(0.19, 1200, 6600, 0.56, 0.19, 0.14, 0.12, 0.45)
        noise(0.29, 98, 1050, 0.58, 0.2, 0.09, 0.44)
        tone(0.07, 88 * drift, 0.47, 0.34, 507, 0.19, 0.1, 0.23)
        break
      case 'edge':
        noise(0, 1750, 11000, 0.45, 0.33, 0.28, -0.31, 0.74)
        noise(0.14, 1080, 3200, 0.31, 0.22, 0.17, 0.3)
        tone(0.12, 490 * drift, 0.18, 0.24, 1840, 0.17, 0.36, 0.16)
        break
      case 'steel':
        noise(0, 900, 11700, 0.54, 0.026)
        noise(0.004, 170, 1400, 0.69, 0.063)
        ring(0.002, 520 * drift, 0.74, 0.215, metal)
        ring(0.019, 735 * drift, 0.4, 0.14, metal)
        break
      case 'impact':
      case 'boom':
      case 'bass':
      case 'step': {
        const big = k === 'boom',
          sub = k === 'bass',
          step = k === 'step'
        const root = big ? 45 : step ? 85 : 62
        tone(0, root * drift, 1, big ? 0.18 : 0.14, step ? 72 : 206, big ? 0.027 : 0.064)
        tone(0.003, root * 2, 0.38, 0.1, 315, 0.04)
        noise(0, 38, 240, 0.7, big ? 0.22 : 0.15, 0.008)
        if (!sub) {
          noise(0, 250, 2400, step ? 0.18 : 0.59, 0.069)
          noise(0, 930, 12400, step ? 0.04 : 0.41, 0.015)
          ring(0.004, 163 + rnd() * 50, 0.46, 0.1, wood)
        }
        if (big) {
          noise(0.004, 95, 690, 0.53, 0.21, 0.034, 0.4)
          many(44, (u, v, p) =>
            noise(0.01 + 0.8 * u * u, 280, 3400, 0.26 * (1 - u), 0.003 + 0.021 * v, 0.0003, p),
          )
        }
        if (step) noise(0.15 + 0.12 * rnd(), 88, 770, 0.62, 0.089, 0.009, 0.06)
        break
      }
      case 'fire':
      case 'crack':
      case 'zap': {
        const z = k === 'zap',
          fire = k === 'fire'
        noise(0, fire ? 61 : 250, fire ? 830 : 6300, 0.42, 0.22, fire ? 0.165 : 0.002)
        noise(0.002, 1600, 10800, 0.22, 0.096)
        many(39, (u, v, p) => {
          const at = 0.87 * (z ? u : u * u)
          noise(at, 600, 9500, 0.5 * (1 - at), 0.002 + 0.014 * v, 0.0004, p)
          if (z) tone(at, 310 + 1300 * v, 0.6 * (1 - at), 0.018, 1700 * v, 0.012, p)
        })
        if (z) tone(0.001, 99, 0.67, 0.21, 906, 0.033)
        break
      }
      case 'ice':
      case 'spark': {
        if (k === 'ice') {
          noise(0, 620, 5600, 0.83, 0.037)
          ring(0.003, 812, 0.42, 0.17, metal)
        }
        many(k === 'ice' ? 38 : 21, (u, v, p) => {
          const ice = k === 'ice',
            at = 0.79 * (ice ? u * u : u)
          const f = ice
            ? 741 + 3800 * v
            : 523.25 * 2 ** ([0, 4, 7, 12, 14, 19, 24][Math.floor(v * 7)] / 12)
          ring(at, f, (0.21 + 0.31 * rnd()) * (1 - at), 0.036 + 0.061 * rnd(), bell)
          if (ice) noise(at, 1200, 10700, 0.28 * (1 - at), 0.008, 0.0003, p)
          else tone(at + 0.106, f * 1.004, 0.071, 0.073, 0, 0.02, p, 0.009)
        })
        break
      }
      case 'chime':
      case 'coin':
      case 'up':
      case 'down':
      case 'reward':
      case 'heal': {
        const notes = {
          chime: [0, 7, 12],
          coin: [0, 12],
          up: [0, 7],
          down: [0, -5],
          reward: [0, 4, 7, 14, 19],
          heal: [0, 7, 12, 16, 19],
        }[k]
        const f = k === 'heal' ? 261.63 : k === 'coin' ? 987.77 : k === 'reward' ? 523.25 : 659.25
        notes.forEach((q, i) => {
          const at = i * (k === 'heal' ? 0.043 : notes.length === 2 ? 0.19 : 0.105),
            freq = f * 2 ** (q / 12)
          if (k === 'heal') {
            tone(at, freq, 0.58, 0.32, -freq * 0.12, 0.038, 0.4 * (-1) ** i, 0.136)
            tone(at, freq * 1.007, 0.27, 0.27, 0, 0.08, -0.35 * (-1) ** i, 0.09)
          } else {
            ring(at, freq, 0.81, i === notes.length - 1 ? 0.16 : 0.105, bell)
            tone(at, freq * 1.004, 0.18, 0.086, freq * 0.22, 0.007, 0.3 * (-1) ** i)
          }
        })
        if (k === 'coin') ring(0.03, 1220, 0.22, 0.086, metal)
        break
      }
      case 'laser':
      case 'jump':
      case 'power':
      case 'blip':
      case 'bubble': {
        const [f, b, d, g] = {
          laser: [99, 1850, 0.18, 0.101],
          jump: [880, -689, 0.28, 0.32],
          power: [869, -796, 0.7, 0.5],
          blip: [689, 135, 0.21, 0.08],
          bubble: [1060, -828, 0.13, 0.169],
        }[k]
        const a = k === 'power' ? 0.44 : 0.004
        for (const [m, v] of [
          [1, 0.8],
          [2, 0.22],
          [1.008, 0.29],
          [0.5, 0.22],
        ])
          tone(0, f * m * drift, v, d, b * m, g, (rnd() - 0.5) * 0.68, a)
        noise(0, 740, 6100, 0.133, 0.087)
        if (k === 'laser') tone(0.19, 123, 0.19, 0.154, 987, 0.099, -0.45)
        if (k === 'bubble')
          many(6, (u, v, p) => tone(u * 0.61, 800 + v * 1800, 0.16, 0.024, -560, 0.034, p))
        break
      }
      case 'wood':
      case 'click':
        noise(0, 1100, 8200, 0.43, 0.026)
        ring(0, (k === 'click' ? 603 : 159) * drift, 0.92, 0.129, wood)
        ring(0.16 + rnd() * 0.09, (k === 'click' ? 930 : 375) * drift, 0.39, 0.065, wood)
        tone(0.001, 172, 0.52, 0.144, 329, 0.054)
        break
      case 'grass':
      case 'grit':
      case 'splash': {
        const water = k === 'splash',
          grass = k === 'grass'
        noise(0, grass ? 1100 : 180, 4900, 0.29, 0.206, 0.042)
        if (water) {
          noise(0.016, 110, 750, 0.49, 0.136, 0.024)
          tone(0, 214, 0.62, 0.087, -136, 0.091)
        }
        many(water ? 85 : 41, (u, v, p) => {
          const at = 0.012 + 0.84 * u ** 1.63,
            f = 340 + v * (grass ? 3100 : 1650)
          noise(at, f, f * 2.6, 0.42 * (1 - at), 0.009 + 0.027 * rnd(), 0.001, p)
          if (water) tone(at, f, 0.27 * (1 - at), 0.02, -f * 0.36, 0.021, p)
          else if (!grass) ring(at, f, 0.33 * (1 - at), 0.026, wood)
        })
        break
      }
      case 'wind':
      case 'surf':
      case 'rain':
      case 'embers':
      case 'hum': {
        const seconds = n / RATE,
          rain = k === 'rain',
          surf = k === 'surf',
          wind = k === 'wind'
        for (const p of [-0.71, 0.71]) {
          noise(0, 57, rain ? 890 : 356, rain ? 0.12 : 0.4, 15, 0.004, p)
          noise(0, 440, 3700, rain ? 0.24 : 0.145, 17, 0.004, p)
          noise(0, 3800, 11400, rain ? 0.138 : 0.045, 19, 0.004, p)
        }
        if (rain || k === 'embers')
          many(seconds * (rain ? 83 : 19), (u, v, p) => {
            const f = 480 + v * 4170
            noise(
              u,
              f * 0.53,
              f * 2.49,
              0.12 + 0.59 * rnd() ** 4,
              (0.002 + rnd() * 0.013) / seconds,
              0.00011 / seconds,
              p,
              0.085 / seconds,
            )
            if (rain)
              tone(
                u,
                f,
                0.096,
                0.006 / seconds,
                -f * 0.34,
                0.009 / seconds,
                p,
                0.0008 / seconds,
                0.05 / seconds,
              )
          })
        if (wind)
          many(seconds * 1.8, (u, v, p) =>
            noise(
              u * 0.91,
              340 + 490 * v,
              374 + 490 * v,
              0.36,
              1.19 / seconds,
              0.7 / seconds,
              p,
              2 / seconds,
            ),
          )
        if (k === 'hum')
          for (const f of [68, 69, 134, 263]) tone(0, f, 0.49, 29, 0, 0.09, rnd() - 0.5)
        for (let i = 0; i < n; i++) {
          const t = i / RATE,
            swell =
              0.73 +
              (surf ? 0.52 : 0.145) * Math.sin((TAU * t) / (surf ? 4.2 : 3.2)) +
              0.066 * Math.sin(t * 4.7)
          out[0][i] *= swell
          out[1][i] *= swell
        }
        break
      }
      default: {
        let phase = 0,
          state = 0
        add(0, 1, 1, 5, 0.01, 0, (u) => {
          const hz = clamp(pitch * (l.hz + (l.endHz - l.hz) * u), 18, 19000)
          phase += (TAU * hz) / RATE
          if (k === 'noise') {
            state += (1 - Math.exp((-TAU * hz) / RATE)) * (2 * rnd() - 1 - state)
            return state
          }
          const s = Math.sin(phase)
          if (k === 'sine') return s
          // Limit the odd harmonics below Nyquist for pitched game-console tones.
          let x = s
          for (let h = 3; h <= 17 && hz * h < 21000; h += 2)
            x += Math.sin(h * phase) * (k === 'square' ? 1 / h : (h % 4 === 1 ? 1 : -1) / (h * h))
          return x
        })
      }
    }
    return out
  }

  function peak(data) {
    let pk = 0
    for (const ch of data) for (let j = 0; j < ch.length; j++) pk = Math.max(pk, Math.abs(ch[j]))
    return pk
  }
  function render(input) {
    const spec = validate(input)
    const n = Math.round(spec.duration * RATE),
      extra = spec.loop ? Math.min(16800, Math.floor(n * 0.21)) : 0
    const size = n + extra
    const bus = [new Float32Array(size), new Float32Array(size)]
    spec.layers.forEach((l, i) => {
      if (!l.gain || l.muted) return
      const at = Math.round((n * l.start) / 100)
      const count = Math.round(((n - at) * l.span) / 100) + (l.span === 100 ? extra : 0)
      const data = voice(l, count, spec.pitch, spec.seed + i * 997)
      const pk = peak(data)
      if (!pk) return
      for (let c = 0; c < 2; c++) {
        const gain = ((l.gain / 100) ** 1.4 * Math.sqrt(1 + ((c ? 1 : -1) * l.pan) / 100)) / pk
        const source = data[c],
          dest = bus[c]
        for (let j = 0; j < count; j++) dest[j + at] += gain * source[l.reverse ? count - j - 1 : j]
      }
    })
    // Early reflections and four damped comb tails per channel.
    const room = spec.reverb / 100
    const cutoff = 1 - Math.exp((-TAU * 460 * 38 ** (spec.brightness / 100)) / RATE)
    for (let c = 0; c < 2; c++) {
      const x = bus[c]
      if (room) {
        const dry = x.slice()
        for (const delay of c ? [811, 1493, 1933, 2543] : [661, 1301, 1783, 2281]) {
          const line = new Float32Array(delay)
          let lp = 0
          for (let j = 0; j < size; j++) {
            const d = j % delay
            lp += 0.44 * (line[d] - lp)
            line[d] = dry[j] + lp * (0.23 + 0.56 * room)
            x[j] += lp * room * 0.265
          }
        }
      }
      let low = 0,
        hp = 0
      for (let j = 0; j < size; j++) {
        low += cutoff * (x[j] - low)
        hp += 0.0033 * (low - hp)
        x[j] = low - hp
      }
      for (let i = 0; i < extra; i++) {
        const a = (Math.PI * 0.5 * i) / (extra - 1)
        x[i] = x[i] * Math.sin(a) + x[n + i] * Math.cos(a)
      }
    }
    const audio = bus.slice(0, spec.channels).map((c) => c.slice(0, n))
    const max = peak(audio)
    if (!max) return audio
    let top = 0
    const a = Math.max(16, n * 0.005 * spec.attack),
      b = Math.max(70, n * 0.005 * spec.release)
    for (let j = 0; j < n; j++) {
      const env = spec.loop ? 1 : Math.sin(Math.PI * 0.5 * Math.min(1, j / a, (n - j - 1) / b))
      for (let c = 0; c < audio.length; c++) {
        const val = spec.channels === 1 ? (bus[0][j] + bus[1][j]) * 0.5 : bus[c][j]
        const y = Math.tanh((val * 1.35) / max) * env
        audio[c][j] = y
        top = Math.max(top, Math.abs(y))
      }
    }
    // Respect faders even for solo layers. Leave room when mixing multiple takes.
    const level = Math.max(...spec.layers.map((l) => (l.muted ? 0 : l.gain))) / 100
    const factor = ((spec.loop ? 0.42 : 0.774) * level) / Math.max(0.0001, top)
    for (const ch of audio) for (let j = 0; j < n; j++) ch[j] *= factor
    return audio
  }
  function wav(audio, bits = 24) {
    const count = audio[0].length,
      channels = audio.length,
      stride = (channels * bits) / 8
    const size = count * stride
    const data = new Uint8Array(44 + size + (size % 2)),
      view = new DataView(data.buffer)
    function str(i, s) {
      for (let j = 0; j < s.length; j++) data[i + j] = s.charCodeAt(j)
    }
    function u16(i, n) {
      view.setUint16(i, n, true)
    }
    function u32(i, n) {
      view.setUint32(i, n, true)
    }
    str(0, 'RIFF')
    u32(4, data.length - 8)
    str(8, 'WAVEfmt ')
    u32(16, 16)
    u16(20, 1)
    u16(22, channels)
    u32(24, RATE)
    u32(28, RATE * stride)
    u16(32, stride)
    u16(34, bits)
    str(36, 'data')
    u32(40, size)
    let offset = 44
    for (let i = 0; i < count; i++)
      for (const c of audio) {
        const x = Math.round(clamp(c[i], -1, 1) * (2 ** (bits - 1) - 1))
        data[offset++] = x
        data[offset++] = x >> 8
        if (bits === 24) data[offset++] = x >> 16
      }
    return data
  }
  return {
    names,
    groups,
    styles,
    library,
    byID,
    styleOf,
    restyle,
    layer,
    preset,
    validate,
    random,
    render,
    peak,
    wav,
    RATE,
  }
})()
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameSFX
  if (require.main === module) {
    const fs = require('node:fs')
    const [cmd, key, out, style] = process.argv.slice(2)
    try {
      if (cmd === 'list') for (const e of GameSFX.library) console.log(e.id, ...e.label)
      else if (cmd === 'styles')
        for (const [ko, en] of GameSFX.styles) console.log(en.toLowerCase(), ko)
      else if (cmd === 'preset' && out?.endsWith('.json'))
        fs.writeFileSync(out, JSON.stringify(GameSFX.preset(key, style), null, 2), { flag: 'wx' })
      else if (cmd === 'render' && out?.endsWith('.wav')) {
        if (!key.endsWith('.json') || fs.statSync(key).size > 65536 || !fs.statSync(key).isFile())
          throw Error('Expected a studio JSON file up to 64 KiB')
        const audio = GameSFX.render(JSON.parse(fs.readFileSync(key, 'utf8')))
        if (!GameSFX.peak(audio)) throw Error('Silent design')
        fs.writeFileSync(out, GameSFX.wav(audio), { flag: 'wx' })
      } else
        throw Error(
          'Usage: node studio.js list | styles | preset ID out.json [default|heavy|light|dreamy|rough] | render design.json out.wav',
        )
    } catch (err) {
      console.error(err.message)
      process.exitCode = 1
    }
  }
}

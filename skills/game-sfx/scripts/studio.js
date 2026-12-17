// Portable studio renderer. No DOM, sample files or package dependencies.
const GameSFX = (() => {
  'use strict'
  const RATE = 48000,
    TAU = Math.PI * 2
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const names = {
    swoosh: ['바람 가르기', 'Air sweep'],
    steel: ['금속 울림', 'Steel ring'],
    edge: ['칼날 마찰', 'Blade hiss'],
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
    bubble: ['물방울', 'Bubble'],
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
    ['slash', '검 휘두르기', 'Sword Slash', 0, 'sword', 0.8, 18, [['swoosh', 90, 0, 1, 74], ['steel', 45, 19, 3], ['edge', 60, 6, 2, 65]]],
    ['fireball', '파이어볼', 'Fireball', 1, 'fire', 1.15, 22, [['fire', 84], ['swoosh', 66, 0, -5], ['boom', 58, 32, 3]]],
    ['coin', '코인 획득', 'Coin Pickup', 2, 'coin', 0.48, 13, [['coin', 85], ['click', 29, 0, 3, 21], ['spark', 33, 18, 4]]],
    ['jump', '점프', 'Jump', 3, 'boot', 0.36, 7, [['jump', 78], ['step', 48, 0, 3, 50], ['swoosh', 30, 1, 5]]],
    ['heal', '체력 회복', 'Healing', 1, 'heart', 1.42, 42, [['heal', 78], ['spark', 47, 12], ['bubble', 36, 3, 1, 32]]],
    ['blast', '폭발', 'Explosion', 0, 'boom', 1.65, 35, [['boom', 93], ['crack', 60, 0, -5, 40], ['bass', 72, 1, -3, 49]]],
    ['frost', '얼음 결정', 'Ice Crystal', 1, 'ice', 1.18, 35, [['ice', 89], ['impact', 49, 2, 2, 48], ['chime', 43, 16, 6]]],
    ['laser', '레이저 발사', 'Laser Shot', 5, 'gun', 0.54, 16, [['laser', 88], ['zap', 45, 0, 3, 44], ['bass', 55, 0, 2]]],
    ['rain', '빗소리', 'Rainfall', 4, 'cloud', 6, 12, [['rain', 80], ['wind', 40, 0, -3]]],
    ['shield', '방패 막기', 'Shield Block', 0, 'shield', 0.71, 16, [['impact', 91], ['steel', 80, 1, -5], ['wood', 56, 2, 4, 65]]],
    ['potion', '포션 사용', 'Use Potion', 1, 'potion', 0.85, 21, [['bubble', 85, 0, -5, 52], ['bubble', 75, 21, 1, 53], ['bubble', 55, 43, 5]]],
    ['btn', '버튼 클릭', 'Button Click', 2, 'cursor', 0.14, 3, [['click', 91], ['blip', 36, 7, -5]]],
    ['step', '나무 바닥 발소리', 'Wood Step', 3, 'boot', 0.32, 6, [['step', 83], ['wood', 69, 0, -3], ['grit', 17, 12, 3]]],
    ['sea', '해변의 파도', 'Ocean Waves', 4, 'wave', 9, 8, [['surf', 87], ['wind', 28, 0, -4]]],
    ['spark', '별빛 가루', 'Stardust', 1, 'star', 1.54, 55, [['spark', 79], ['chime', 40, 4, 9], ['edge', 27, 2, 7]]],
    ['thunder', '번개 마법', 'Lightning', 1, 'bolt', 1.3, 37, [['zap', 93, 0, -3, 57], ['crack', 72, 7], ['boom', 80, 12, -5]]],
    ['rank', '레벨 업', 'Level Up', 2, 'star', 1.45, 34, [['reward', 84], ['spark', 46, 14, 2], ['power', 26, 0, 3, 51]]],
    ['portal', '포털 열기', 'Open Portal', 5, 'crystal', 1.31, 43, [['power', 76], ['laser', 38, 39, -9], ['swoosh', 75, 17, -6]]],
    ['punch', '주먹 타격', 'Punch', 0, 'boom', 0.35, 5, [['impact', 93], ['bass', 71, 1], ['crack', 45, 1, -8]]],
    ['arrow', '화살 발사', 'Arrow Shot', 0, 'sword', 0.63, 15, [['wood', 64, 0, 7, 25], ['edge', 83, 3, 7], ['swoosh', 63, 0, 9]]],
    ['snow', '눈 밟기', 'Snow Step', 3, 'ice', 0.43, 3, [['grit', 74, 2, 3], ['step', 68], ['grass', 60, 1, 3]]],
    ['camp', '타닥이는 모닥불', 'Campfire', 4, 'fire', 7, 4, [['embers', 97], ['wind', 20, 0, -7]]],
    ['yes', '선택 확인', 'Confirm', 2, 'cursor', 0.31, 9, [['up', 78], ['click', 56, 0, 3, 35]]],
    ['no', '선택 취소', 'Cancel', 2, 'cursor', 0.39, 8, [['down', 77], ['click', 46, 1, -6, 34]]],
    ['warp', '순간 이동', 'Blink', 1, 'crystal', 0.62, 41, [['swoosh', 90, 0, 7], ['spark', 56, 16, -4], ['bubble', 70, 9, 3]]],
    ['splash', '물에 뛰어들기', 'Water Splash', 3, 'wave', 0.81, 16, [['splash', 96], ['bubble', 41, 16, -9, 70], ['impact', 45, 0, -6, 37]]],
    ['breeze', '산골짜기 바람', 'Mountain Wind', 4, 'cloud', 8, 15, [['wind', 95], ['wind', 36, 0, 7]]],
    ['engine', '우주선 엔진', 'Thruster', 5, 'gun', 4, 8, [['hum', 78], ['wind', 65, 0, -5], ['embers', 11]]],
    ['charge', '에너지 충전', 'Charge Up', 5, 'bolt', 1.25, 26, [['power', 80], ['spark', 45, 12, -6], ['swoosh', 57, 5, 4]]],
    ['crush', '바위 부수기', 'Rock Smash', 0, 'boom', 0.89, 24, [['impact', 79, 0, -4], ['grit', 85, 4, -6], ['crack', 75, 0, -6]]],
    ['parry', '칼날 맞부딪힘', 'Blade Parry', 0, 'sword', 1.01, 29, [['steel', 83], ['steel', 63, 1, 6], ['impact', 79, 0, 4, 42]]],
    ['treasure', '보물상자 열기', 'Treasure Chest', 2, 'coin', 1.57, 31, [['wood', 66, 0, -4, 21], ['coin', 55, 15, 2, 34], ['reward', 90, 19, 5]]],
    ['dash', '빠른 대시', 'Dash', 3, 'boot', 0.44, 17, [['swoosh', 85], ['step', 59, 0, -3, 41], ['edge', 55, 4, -2]]],
    ['grass', '풀숲 발소리', 'Grass Step', 3, 'leaf', 0.39, 4, [['grass', 93], ['step', 65], ['grit', 26, 9, 6]]],
    ['stone', '자갈길 발소리', 'Gravel Step', 3, 'boot', 0.42, 6, [['grit', 90], ['step', 72], ['wood', 36, 4, 3]]],
    ['drop', '물방울', 'Water Drop', 4, 'drop', 0.43, 34, [['bubble', 92], ['splash', 21, 2, 9, 32]]],
    ['data', '데이터 전송', 'Data Burst', 5, 'bolt', 0.74, 13, [['zap', 42, 0, 8], ['blip', 65, 0, 3, 27], ['up', 82, 29, 4]]],
    ['alert', '경고음', 'Warning', 2, 'heart', 0.63, 4, [['down', 77, 0, -7, 48], ['down', 76, 51, -7]]],
    ['cannon', '대포 발사', 'Cannon', 0, 'gun', 1.78, 47, [['boom', 95, 0, -5], ['wood', 55, 2, -6, 32], ['impact', 80, 0, 3, 20]]],
    ['shieldspell', '보호막 생성', 'Barrier', 1, 'shield', 1.08, 35, [['heal', 66, 0, -6], ['power', 60, 1, -4, 69], ['steel', 52, 23, 4]]],

    // Combat
    ['draw', '검 뽑기', 'Unsheathe Blade', 0, 'sword', 0.92, 24, [['click', 64, 0, -5, 19], ['scrape', 68, 4, 10, 42], ['steel', 82, 28, 5], ['edge', 49, 5, 7, 35, -40]]],
    ['sheath', '검집에 넣기', 'Sheathe Blade', 0, 'sword', 0.67, 13, [['scrape', 68, 0, 4, 77], ['edge', 45, 3, -2, 69, 0, 1], ['wood', 78, 58, -5], ['steel', 42, 60, 2]]],
    ['daggers', '쌍단검 연격', 'Twin Daggers', 0, 'sword', 0.65, 15, [['edge', 78, 0, 1, 49, -48], ['impact', 66, 17, 6, 43], ['swoosh', 82, 32, 6, 68, 52], ['steel', 70, 51, 8]]],
    ['spear', '창 찌르기', 'Spear Thrust', 0, 'sword', 0.51, 8, [['swoosh', 67, 0, 5, 46], ['wood', 51, 8, 6, 21], ['impact', 87, 23, 1], ['grit', 37, 28, 4]]],
    ['axe', '도끼로 장작 패기', 'Axe Chop', 0, 'axe', 0.74, 14, [['swoosh', 53, 0, -6, 43], ['wood', 96, 20, -5, 68], ['crack', 78, 22, -6], ['grit', 54, 27, 1]]],
    ['mace', '철퇴 강타', 'Mace Strike', 0, 'axe', 0.97, 31, [['link', 62, 0, -8, 38], ['impact', 95, 18, -5], ['steel', 55, 20, -11], ['drum', 68, 21, -4]]],
    ['bowdraw', '활시위 당기기', 'Draw Bow', 0, 'bow', 0.87, 6, [['creak', 67, 0, 3, 85], ['twang', 58, 0, -7, 93, 0, 1], ['cloth', 39, 6, 7]]],
    ['target', '화살이 과녁에 박힘', 'Arrow Hits Target', 0, 'bow', 0.61, 11, [['wood', 94, 0, 2, 60], ['twang', 71, 2, 4], ['step', 65, 0, -2], ['grit', 32, 7, 7, 43]]],
    ['crossbow', '석궁 발사', 'Crossbow Release', 0, 'bow', 0.79, 16, [['tick', 72, 0, -7, 25], ['twang', 91, 4, -4, 75], ['ratchet', 43, 5, 6, 28], ['edge', 62, 7, 3, 74, 37]]],
    ['whip', '채찍 휘두르기', 'Whip Crack', 0, 'bolt', 0.68, 27, [['edge', 61, 0, 0, 57, 33], ['swoosh', 64, 1, 6, 53, -42], ['clap', 95, 32, 8], ['crack', 72, 32, 6, 55]]],
    ['ricochet', '도탄', 'Bullet Ricochet', 0, 'gun', 0.97, 21, [['stone', 86, 0, 7, 24], ['vector', 66, 2, 0, 78, 54, 0, 3800, 652], ['steel', 56, 2, 9]]],
    ['pistol', '권총 발사', 'Pistol Shot', 0, 'gun', 0.7, 22, [['crack', 98, 0, 4, 37], ['impact', 92, 0, -3, 61], ['boom', 56, 4, 6], ['tick', 49, 18, 1, 14]]],
    ['burst', '기관단총 3점사', 'Three Round Burst', 0, 'gun', 0.72, 18, [['crack', 88, 0, 1, 29], ['impact', 80, 0, 3, 53], ['crack', 85, 14, -2, 36], ['impact', 82, 14, 2, 61], ['crack', 91, 28, 3, 42], ['boom', 78, 28, 6]]],
    ['reload', '탄창 교체', 'Magazine Reload', 0, 'gun', 1.28, 9, [['tick', 75, 0, 0, 10], ['servo', 49, 5, 4, 21], ['link', 40, 6, 2, 22], ['click', 84, 45, -3, 37], ['ratchet', 64, 58, -6, 52], ['steel', 46, 75, 2]]],
    ['shell', '탄피 떨어짐', 'Spent Casing', 0, 'gun', 0.96, 24, [['steel', 77, 0, 11, 41, -22], ['glass', 43, 2, 1, 35], ['steel', 57, 29, 12, 43, 7], ['steel', 42, 49, 11, 51, 35], ['tick', 38, 65, 4]]],
    ['grenade', '수류탄 핀 뽑기', 'Grenade Pin', 0, 'boom', 0.53, 6, [['click', 78, 0, -3, 24], ['scrape', 49, 5, 3, 44], ['link', 82, 29, 7]]],
    ['armor', '갑옷 관통', 'Armor Pierce', 0, 'shield', 0.84, 18, [['steel', 82, 0, -5, 62], ['crack', 79, 4, 3], ['bass', 92, 8, -1], ['link', 65, 11, 1]]],
    ['shatter', '방패 파괴', 'Shield Shatter', 0, 'shield', 1.24, 25, [['gong', 63, 0, 3], ['wood', 91, 3, -2, 48], ['crack', 84, 7, -1], ['link', 70, 18, -2], ['grit', 57, 32, 1]]],
    ['stun', '기절', 'Dazed', 0, 'star', 1.31, 17, [['impact', 87, 0, 0, 28], ['whistle', 38, 6, 1, 57, -44], ['chime', 40, 17, 4, 73, 45], ['whistle', 30, 31, 5]]],
    ['roar', '보스 포효', 'Boss Roar', 0, 'fang', 2.2, 49, [['growl', 92, 0, -3], ['growl', 57, 4, -9, 77, -28], ['boom', 46, 2, -4, 73], ['brass', 41, 18, -11, 70, 36]]],

    // Magic
    ['meteor', '운석 낙하', 'Meteor Fall', 1, 'fire', 2.18, 38, [['whistle', 48, 0, -7, 48, 24, 1], ['fire', 71, 0, -5, 65], ['boom', 96, 42, -3], ['stone', 81, 44, -4, 43], ['grit', 50, 53, 0]]],
    ['fountain', '물기둥 소환', 'Water Spout', 1, 'wave', 1.61, 29, [['creek', 65, 0, 4, 85, 0, 1], ['power', 54, 2, 3, 50], ['splash', 94, 34, -3], ['spark', 43, 53, 3]]],
    ['vine', '덩굴 속박', 'Vine Snare', 1, 'leaf', 1.13, 18, [['grass', 83, 0, -4, 78, -32], ['creak', 63, 5, 3, 72], ['wood', 65, 37, 4, 39, 36], ['twang', 66, 46, -3]]],
    ['thorn', '가시 솟기', 'Thorn Volley', 1, 'leaf', 0.89, 19, [['grit', 62, 0, 5, 47], ['twang', 76, 4, 8, 39, -48], ['twang', 72, 17, 5, 42], ['twang', 82, 34, 11, 55, 48], ['grass', 65, 38, 7]]],
    ['earthquake', '대지진', 'Earthquake', 1, 'axe', 2.82, 37, [['boom', 91, 0, -8], ['stone', 72, 0, -9, 38, -55], ['grit', 70, 6, -7], ['boom', 74, 27, -3, 78, 25], ['crack', 66, 47, -8, 57]]],
    ['blizzard', '눈보라', 'Blizzard', 1, 'ice', 2.69, 36, [['wind', 81, 0, 6], ['ice', 68, 5, 2, 52, -56], ['steam', 59, 11, -3], ['ice', 63, 39, 4, 89, 48]]],
    ['freeze', '시간 정지', 'Time Stop', 1, 'clock', 1.52, 52, [['tick', 85, 0, 2, 12], ['tick', 80, 17, -1, 19], ['tick', 71, 41, -6, 35], ['bowl', 59, 0, 5, 68, 0, 1], ['bass', 72, 68, -3]]],
    ['rewind', '시간 되감기', 'Time Rewind', 1, 'clock', 1.46, 31, [['ratchet', 64, 0, -4, 85, 0, 1], ['spark', 56, 4, -9, 76, 0, 1], ['vector', 70, 0, 0, 84, 0, 0, 152, 1832], ['tick', 81, 83, 5]]],
    ['curse', '저주의 낙인', 'Curse Mark', 1, 'fang', 1.8, 47, [['choir', 74, 0, -8, 96, 0, 1], ['growl', 45, 14, -4, 66], ['gong', 86, 43, -5]]],
    ['summon', '정령 소환', 'Spirit Summon', 1, 'crystal', 2.47, 53, [['bowl', 78, 0, 5], ['choir', 58, 14, 7], ['flute', 54, 23, 2, 70, -30], ['spark', 55, 48, 6]]],
    ['drain', '생명력 흡수', 'Life Drain', 1, 'heart', 1.67, 27, [['splash', 62, 0, -6, 77, 0, 1], ['growl', 63, 6, 4, 73, 0, 1], ['bass', 73, 62, 2], ['bubble', 48, 69, -3]]],
    ['revive', '부활', 'Resurrection', 1, 'heart', 2.54, 48, [['drum', 69, 0, -7, 23], ['drum', 49, 11, -5, 25], ['choir', 76, 17, 0], ['heal', 71, 26, 5], ['bell', 57, 52, 7]]],
    ['cleanse', '상태 이상 정화', 'Cleanse', 1, 'drop', 1.38, 39, [['glass', 73, 0, -5], ['vector', 52, 0, 0, 58, 0, 0, 494, 1976], ['spark', 56, 12, 5], ['splash', 43, 7, 6]]],
    ['alchemy', '연금술 반응', 'Alchemy', 1, 'potion', 1.37, 23, [['creek', 77, 0, 6, 68], ['bubble', 71, 19, -1, 33], ['steam', 68, 31, 2, 66], ['mallet', 74, 52, 6]]],
    ['rune', '룬 각인', 'Rune Inscription', 1, 'crystal', 1.56, 29, [['scrape', 59, 0, 6, 37], ['tick', 72, 20, -4, 28], ['scrape', 55, 26, 8, 32, 28], ['bowl', 80, 43, 3]]],
    ['gravity', '중력 붕괴', 'Gravity Collapse', 1, 'crystal', 1.87, 34, [['vector', 65, 0, 0, 72, 0, 0, 1330, 36], ['hum', 53, 9, -6, 72, 0, 1], ['boom', 88, 61, -6], ['zap', 38, 62, -7]]],
    ['chainlight', '연쇄 번개', 'Chain Lightning', 1, 'bolt', 1.24, 26, [['zap', 90, 0, -2, 43, -70], ['zap', 79, 16, 3, 57, 53], ['crack', 67, 31, 3, 47], ['zap', 86, 37, 7, 84, -21]]],
    ['mist', '은신 연막', 'Smoke Veil', 1, 'cloud', 1.03, 25, [['clap', 60, 0, -8, 24], ['steam', 82, 3, -3], ['cloth', 71, 2, 0, 65]]],
    ['dragon', '용의 숨결', 'Dragon Breath', 1, 'fang', 2.12, 33, [['growl', 89, 0, -4, 62], ['steam', 68, 12, -8], ['fire', 94, 22, -6], ['embers', 64, 28, 2]]],
    ['harpcast', '음유시인의 축복', 'Bard Blessing', 1, 'harp', 1.72, 41, [['pluck', 85, 0, 0, 57, -37], ['pluck', 80, 10, 4, 67, -15], ['pluck', 78, 22, 7, 75, 12], ['pluck', 84, 36, 12, 90, 38], ['chime', 51, 49, 7]]],

    // Interface
    ['hover', '메뉴 가리키기', 'Menu Hover', 2, 'cursor', 0.09, 2, [['tick', 53, 0, 6], ['blip', 36, 5, 5, 52]]],
    ['toggle', '스위치 켜기', 'Switch On', 2, 'cursor', 0.19, 4, [['tick', 72, 0, -2, 45], ['click', 63, 33, 5], ['blip', 44, 41, 3]]],
    ['tab', '탭 전환', 'Switch Tab', 2, 'cursor', 0.27, 8, [['paper', 53, 0, 4, 69], ['tick', 67, 47, 3]]],
    ['scroll', '목록 스크롤', 'Scroll List', 2, 'cursor', 0.31, 2, [['tick', 53, 0, 5, 29], ['tick', 52, 23, 5, 36], ['tick', 49, 51, 5, 53], ['tick', 45, 77, 5]]],
    ['pause', '게임 일시정지', 'Pause Game', 2, 'clock', 0.47, 14, [['click', 59, 0, -3, 22], ['chip', 51, 3, -5, 27], ['chip', 51, 34, -5, 46]]],
    ['resume', '게임 재개', 'Resume Game', 2, 'clock', 0.46, 12, [['chip', 57, 0, -5, 22], ['chip', 62, 16, 0, 39], ['up', 48, 34, 7]]],
    ['typing', '대화창 글자 출력', 'Dialogue Text', 2, 'book', 0.12, 3, [['mallet', 54, 0, -8, 72], ['blip', 41, 1, -6]]],
    ['mail', '새 메시지', 'Incoming Message', 2, 'book', 0.63, 21, [['mallet', 76, 0, 2, 55], ['bell', 52, 25, 9]]],
    ['notify', '퀘스트 수락', 'Quest Accepted', 2, 'book', 0.83, 17, [['paper', 56, 0, 0, 41], ['pluck', 71, 13, 7], ['chime', 55, 31, 2]]],
    ['complete', '퀘스트 완료', 'Quest Complete', 2, 'star', 1.31, 24, [['bell', 74, 0, 0, 73], ['pluck', 67, 13, 7], ['mallet', 71, 26, 12], ['reward', 43, 32, -5]]],
    ['fail', '미션 실패', 'Mission Failed', 2, 'fang', 1.18, 22, [['brass', 62, 0, -2, 41], ['brass', 68, 31, -5, 71], ['drum', 70, 42, -4]]],
    ['invalid', '사용 불가', 'Unavailable', 2, 'shield', 0.26, 5, [['glitch', 45, 0, -7, 37], ['chip', 62, 4, -15, 42], ['chip', 66, 54, -17]]],
    ['countdown', '카운트다운', 'Countdown', 2, 'clock', 3.63, 11, [['chip', 63, 0, 0, 6], ['chip', 63, 27, 0, 8], ['chip', 63, 54, 0, 13], ['chip', 74, 81, 12, 64], ['whistle', 36, 82, 3]]],
    ['save', '저장 완료', 'Save Complete', 2, 'book', 0.68, 13, [['tick', 56, 0, 4, 25], ['tick', 54, 16, 6, 23], ['mallet', 70, 27, 9], ['spark', 28, 37, 2]]],
    ['openbag', '가방 열기', 'Open Inventory', 2, 'bag', 0.52, 6, [['cloth', 71, 0, 3, 76], ['ratchet', 64, 4, 9, 72], ['click', 62, 61, -3]]],
    ['equip', '장비 착용', 'Equip Gear', 2, 'shield', 0.54, 10, [['cloth', 66, 0, -1, 57], ['link', 61, 14, 4, 57], ['tick', 77, 39, -8], ['steel', 34, 42, -3]]],
    ['buy', '상점 구매', 'Shop Purchase', 2, 'coin', 0.81, 18, [['coins', 74, 0, 1, 64], ['mallet', 68, 18, 3, 46], ['bell', 58, 32, 10]]],
    ['sell', '상점 판매', 'Shop Sale', 2, 'coin', 0.67, 11, [['wood', 67, 0, 5, 34], ['ratchet', 49, 1, 7, 39], ['coins', 72, 28, -2]]],
    ['lowhp', '체력 부족', 'Low Health', 2, 'heart', 1.29, 8, [['drum', 82, 0, -9, 42], ['bass', 61, 17, 0, 41], ['drum', 70, 55, -9, 59], ['bass', 59, 72, -2]]],
    ['map', '지도 펼치기', 'Unfold Map', 2, 'book', 0.72, 4, [['paper', 77, 0, -4, 56, -40], ['paper', 80, 31, 0, 66, 42], ['cloth', 50, 48, -2]]],

    // Movement
    ['sand', '모래밭 발소리', 'Sand Step', 3, 'boot', 0.45, 3, [['step', 64, 2, 1], ['grit', 46, 3, 7, 48], ['scrape', 40, 5, 5, 85]]],
    ['mud', '진흙 발소리', 'Mud Step', 3, 'boot', 0.63, 7, [['step', 77, 0, -3, 68], ['splash', 50, 1, -7, 75], ['bubble', 66, 36, -12, 61]]],
    ['puddle', '웅덩이 밟기', 'Puddle Step', 3, 'drop', 0.48, 11, [['splash', 78, 0, 2], ['step', 83, 0, -1, 67], ['creek', 38, 8, 5]]],
    ['metalstep', '철판 발소리', 'Metal Step', 3, 'boot', 0.43, 24, [['step', 86], ['steel', 55, 2, -8], ['link', 23, 9, 4, 72]]],
    ['tile', '타일 구두 굽', 'Heel on Tile', 3, 'boot', 0.31, 18, [['stone', 71, 0, 7, 49], ['tick', 58, 3, -2, 46], ['step', 52, 22, 2]]],
    ['leaves', '낙엽 밟기', 'Leaf Crunch', 3, 'leaf', 0.58, 6, [['grass', 86, 0, 3, 76], ['paper', 66, 7, -1], ['step', 64, 1, 3, 69], ['crack', 35, 11, 7, 57]]],
    ['carpet', '양탄자 발소리', 'Carpet Step', 3, 'boot', 0.29, 2, [['cloth', 71, 0, -6], ['step', 49, 3, -5, 77]]],
    ['land', '높은 곳에서 착지', 'Hard Landing', 3, 'boot', 0.78, 16, [['step', 80, 0, -5, 51], ['drum', 83, 1, -7, 73], ['grit', 57, 9, -4], ['cloth', 48, 24, 1]]],
    ['roll', '회피 구르기', 'Dodge Roll', 3, 'boot', 0.97, 9, [['cloth', 86, 0, -3, 75, -44], ['step', 65, 6, -5, 53], ['swoosh', 55, 14, -8, 78, 42], ['step', 73, 58, -2]]],
    ['slide', '바닥 슬라이딩', 'Floor Slide', 3, 'boot', 0.92, 11, [['scrape', 81, 0, -4], ['step', 67, 0, 3, 26], ['grit', 48, 5, 2, 75]]],
    ['ladder', '사다리 오르기', 'Ladder Climb', 3, 'woodbox', 0.89, 14, [['wood', 74, 0, 2, 48, -34], ['creak', 48, 5, -3, 44], ['wood', 73, 43, 4, 67, 32], ['cloth', 42, 39, 2]]],
    ['rope', '밧줄 타기', 'Rope Swing', 3, 'bow', 1.05, 8, [['creak', 69, 0, 6, 78], ['swoosh', 82, 8, -2], ['twang', 42, 57, -3]]],
    ['glide', '글라이더 펴기', 'Glider Deploy', 3, 'cloud', 1.26, 18, [['cloth', 86, 0, 0, 42], ['twang', 66, 12, 2, 42], ['wind', 72, 17, 4]]],
    ['flap', '날개 퍼덕임', 'Wing Flap', 3, 'feather', 0.76, 21, [['cloth', 81, 0, -5, 51, -32], ['swoosh', 65, 2, -9, 66], ['cloth', 69, 42, -3, 86, 36]]],
    ['horse', '말발굽 질주', 'Gallop', 3, 'boot', 1.17, 19, [['wood', 81, 0, 0, 19, -28], ['step', 72, 1, -5, 29], ['wood', 71, 13, 4, 23, 20], ['wood', 86, 38, 2, 42, -34], ['wood', 75, 51, 5, 46, 39], ['grit', 47, 48, 1]]],
    ['swim', '수영 팔 젓기', 'Swim Stroke', 3, 'wave', 1.26, 14, [['splash', 78, 0, -6, 68, -54], ['creek', 59, 9, 3, 83], ['bubble', 42, 12, -4, 57], ['splash', 70, 49, -4, 94, 51]]],
    ['dive', '잠수', 'Dive Underwater', 3, 'wave', 1.53, 27, [['splash', 79, 0, -5, 39], ['vector', 40, 0, 0, 64, 0, 0, 453, 62], ['bubble', 65, 24, -8, 48], ['bubble', 49, 47, -9]]],
    ['skate', '얼음 스케이트', 'Ice Skate', 3, 'ice', 0.82, 14, [['scrape', 66, 0, 7, 73], ['edge', 72, 0, 8], ['ice', 32, 48, 4]]],
    ['grapple', '갈고리 이동', 'Grappling Hook', 3, 'bow', 1.37, 18, [['twang', 79, 0, -1, 38], ['ratchet', 60, 6, 5, 36], ['steel', 82, 34, 0, 47], ['link', 62, 38, 3, 48], ['swoosh', 65, 46, 0]]],
    ['bounce', '트램펄린 반동', 'Trampoline', 3, 'star', 0.72, 11, [['drum', 68, 0, 3, 42], ['twang', 74, 3, -4, 66], ['jump', 67, 7, -1]]],

    // Environment and wildlife
    ['brook', '계곡 시냇물', 'Babbling Brook', 4, 'wave', 5.0, 8, [['creek', 80], ['wind', 26, 0, 5]]],
    ['waterfall', '폭포', 'Waterfall', 4, 'wave', 5.6, 21, [['rain', 61, 0, -6], ['creek', 61, 0, -7], ['wind', 54, 0, -2]]],
    ['cave', '동굴 낙수', 'Cave Drips', 4, 'drop', 6.0, 62, [['wind', 19, 0, -11], ['bubble', 61, 14, -6, 12, -46], ['bubble', 48, 48, -2, 14, 37], ['bubble', 41, 58, 4, 16, 24]]],
    ['storm', '천둥 번개', 'Storm Front', 4, 'cloud', 7.5, 35, [['rain', 63, 0, -3], ['crack', 80, 19, -7, 17], ['boom', 84, 21, -9, 64], ['wind', 53]]],
    ['snowstorm', '눈 덮인 고갯길', 'Snowy Pass', 4, 'ice', 4.9, 14, [['wind', 83, 0, 4], ['grass', 25, 16, 6, 38, -28], ['steam', 26, 43, 8]]],
    ['canopy', '나뭇잎 흔들림', 'Canopy Rustle', 4, 'leaf', 4.8, 7, [['wind', 51, 0, 1], ['grass', 56, 1, 2, 72, -46], ['grass', 57, 38, 0, 98, 43]]],
    ['morning', '숲속 새소리', 'Forest Birds', 4, 'feather', 6.8, 25, [['wind', 43, 0, 2], ['bird', 60, 7, 0, 19, -64], ['bird', 47, 36, -4, 25, 46], ['bird', 53, 71, 2, 45, -36]]],
    ['midnight', '밤의 귀뚜라미', 'Night Crickets', 4, 'leaf', 5.3, 9, [['cricket', 60, 0, -1], ['wind', 49, 0, -3]]],
    ['owl', '부엉이 울음', 'Owl Call', 4, 'feather', 1.87, 38, [['owl', 84], ['wind', 19, 0, -3]]],
    ['pond', '연못의 개구리', 'Frog Pond', 4, 'drop', 6.5, 17, [['cricket', 31, 0, -4], ['frog', 69, 9, -3, 10, -33], ['frog', 58, 39, 2, 17, 52], ['frog', 49, 61, 4, 19, 39], ['creek', 32, 0, 3]]],
    ['swarm', '벌떼 접근', 'Bee Swarm', 4, 'leaf', 2.25, 11, [['buzz', 62, 0, 3, 87, -65], ['buzz', 68, 10, 0, 89, 23], ['buzz', 48, 22, -4, 72, 65]]],
    ['crow', '까마귀 울음', 'Crow Call', 4, 'feather', 1.29, 27, [['growl', 74, 0, 14, 36], ['buzz', 55, 2, 7, 29], ['growl', 66, 47, 13, 62]]],
    ['rockfall', '낙석', 'Rockfall', 4, 'axe', 2.63, 38, [['grit', 74, 0, -8], ['stone', 75, 12, -3, 31, -43], ['stone', 69, 28, 3, 39, 30], ['boom', 71, 36, -4, 58], ['stone', 52, 68, 0]]],
    ['grotto', '수중 동굴', 'Underwater Grotto', 4, 'wave', 6.0, 49, [['hum', 48, 0, -3], ['creek', 39, 0, -11], ['bubble', 47, 17, -10, 15, -32], ['bubble', 41, 65, -7, 28, 43]]],
    ['lava', '용암 지대', 'Lava Pool', 4, 'fire', 6.4, 18, [['embers', 63, 0, -5], ['bubble', 75, 12, -14, 14], ['bubble', 64, 43, -17, 27], ['steam', 35, 57, -6]]],
    ['geyser', '간헐천 분출', 'Geyser', 4, 'cloud', 2.83, 17, [['boom', 69, 0, -4, 50], ['steam', 87, 6, -4], ['splash', 74, 7, -2, 84], ['creek', 44, 22, 0]]],
    ['icicle', '고드름 낙하', 'Falling Icicle', 4, 'ice', 1.28, 23, [['whistle', 43, 0, 6, 44, 0, 1], ['glass', 74, 35, 3], ['ice', 75, 37, -2, 94]]],
    ['chimes', '바람에 흔들리는 풍경', 'Wind Chimes', 4, 'bell', 5.8, 43, [['wind', 30], ['glass', 65, 8, -3, 35, -36], ['bell', 57, 22, 9, 58, 17], ['glass', 52, 47, 4, 63, 52], ['bowl', 47, 65, 7]]],
    ['hollow', '폐허의 메아리', 'Ruins Echo', 4, 'cloud', 3.35, 64, [['stone', 79, 0, -3, 25], ['stone', 44, 19, -4, 31, 56], ['stone', 28, 37, -6, 41, -58], ['wind', 27, 0, -8]]],
    ['sandstorm', '모래 폭풍', 'Sandstorm', 4, 'cloud', 5.7, 13, [['wind', 92, 0, -2], ['grit', 47, 0, 2, 92, -39], ['scrape', 44, 13, 4, 98, 58]]],

    // Sci-fi
    ['radar', '레이더 탐지', 'Radar Ping', 5, 'radar', 1.75, 19, [['sonar', 77], ['tick', 39, 0, 4, 11]]],
    ['scan', '생체 스캔', 'Biometric Scan', 5, 'radar', 1.14, 15, [['servo', 48, 0, 2, 79], ['vector', 65, 0, 0, 76, 0, 0, 437, 1692], ['up', 47, 67, 5]]],
    ['alarm', '기지 비상 사이렌', 'Base Siren', 5, 'bolt', 2.17, 32, [['siren', 80], ['hum', 38, 0, -2]]],
    ['beacon', '구조 신호', 'Distress Beacon', 5, 'radar', 1.65, 17, [['chip', 63, 0, 5, 9], ['chip', 63, 14, 5, 10], ['chip', 63, 28, 5, 12], ['sonar', 66, 48, 4]]],
    ['radio', '무전기 잡음', 'Radio Squelch', 5, 'radar', 0.74, 5, [['tick', 62, 0, 2, 18], ['glitch', 66, 5, -4, 83], ['noise', 45, 4, 0, 85, 0, 0, 3500, 1746], ['tick', 63, 86, -1]]],
    ['bootup', '로봇 기동', 'Robot Startup', 5, 'bot', 1.71, 13, [['motor', 64, 0, 0, 76], ['servo', 63, 13, -3, 51], ['up', 51, 45, -4], ['chime', 48, 62, 4]]],
    ['shutdown', '시스템 종료', 'Power Down', 5, 'bot', 1.27, 18, [['down', 53, 0, -2, 44], ['motor', 74, 8, 0, 81, 0, 1], ['tick', 61, 82, -7]]],
    ['airlock', '에어록 해제', 'Airlock Release', 5, 'door', 1.93, 26, [['steel', 56, 0, -10, 25], ['servo', 76, 4, -7, 55], ['steam', 79, 19, -3], ['tick', 69, 76, -6]]],
    ['thruster', '제트 추진', 'Jet Boost', 5, 'fire', 1.53, 17, [['motor', 69, 0, 2], ['fire', 82, 5, -3, 76], ['steam', 76, 15, -7]]],
    ['hovercraft', '호버 바이크', 'Hover Bike', 5, 'bot', 4.43, 8, [['hum', 72, 0, 4], ['buzz', 59, 0, -7], ['wind', 64, 0, 2]]],
    ['turret', '포탑 회전', 'Turret Rotation', 5, 'gun', 1.12, 12, [['servo', 79, 0, -5, 83], ['ratchet', 48, 9, -6, 83], ['steel', 55, 74, -5]]],
    ['plasma', '플라스마 구체', 'Plasma Orb', 5, 'crystal', 0.96, 24, [['bubble', 70, 0, -8, 46], ['zap', 65, 2, 3, 70], ['laser', 81, 24, -7]]],
    ['railgun', '레일건 발사', 'Railgun', 5, 'gun', 1.45, 35, [['power', 65, 0, -6, 39], ['zap', 69, 22, 7, 39], ['laser', 87, 32, -5], ['boom', 79, 33, -6]]],
    ['tesla', '테슬라 코일', 'Tesla Coil', 5, 'bolt', 1.31, 20, [['hum', 50, 0, 7], ['zap', 83, 3, -1, 54, -41], ['glitch', 68, 37, 3, 76, 43]]],
    ['scramble', '신호 교란', 'Signal Jam', 5, 'bot', 0.76, 9, [['glitch', 81, 0, 3], ['buzz', 49, 0, -5, 84], ['vector', 49, 13, 0, 69, 0, 0, 974, 72]]],
    ['drone', '정찰 드론 통과', 'Drone Flyby', 5, 'bot', 2.08, 22, [['buzz', 78, 0, 3, 81, -61], ['motor', 63, 4, 6, 72], ['swoosh', 63, 17, 3], ['servo', 55, 33, 1, 82, 65]]],
    ['mech', '로봇 관절 구동', 'Mech Joint', 5, 'bot', 0.98, 14, [['link', 51, 0, -6, 41], ['servo', 78, 3, -5, 61], ['impact', 83, 54, -3], ['steel', 54, 56, -8]]],
    ['hyperspace', '초공간 진입', 'Hyperspace', 5, 'star', 2.61, 45, [['vector', 69, 0, 0, 63, 0, 0, 57, 1968], ['wind', 57, 0, 5, 64, 0, 1], ['bass', 93, 58, -4], ['laser', 54, 61, -7]]],
    ['datacrash', '시스템 오류', 'System Crash', 5, 'bolt', 1.18, 7, [['blip', 60, 0, -4, 19], ['glitch', 70, 6, 0, 85], ['square', 46, 33, 0, 54, 0, 0, 214, 46], ['crack', 57, 74, 7]]],
    ['nanobots', '나노봇 조립', 'Nanobot Assembly', 5, 'bot', 1.44, 20, [['ratchet', 70, 0, 7, 58, -43], ['glitch', 55, 2, 8, 69, 39], ['servo', 58, 21, 5, 74], ['tick', 79, 71, 6]]],

    // Objects and interactions
    ['wooddoor', '나무문 열기', 'Open Wooden Door', 6, 'door', 1.44, 16, [['click', 68, 0, -5, 19], ['creak', 79, 9, -1], ['wood', 47, 76, -5]]],
    ['doorslam', '문 쾅 닫기', 'Door Slam', 6, 'door', 0.88, 28, [['swoosh', 53, 0, -6, 42], ['wood', 85, 14, -7], ['impact', 92, 17, -6], ['tick', 58, 23, -4]]],
    ['gate', '철문 들어 올리기', 'Raise Portcullis', 6, 'door', 2.37, 39, [['link', 84, 0, -7, 88], ['ratchet', 69, 2, -11, 93], ['scrape', 58, 8, -6], ['steel', 73, 72, -9]]],
    ['key', '열쇠 돌리기', 'Turn Key', 6, 'key', 0.69, 9, [['link', 61, 0, 6, 45], ['tick', 72, 21, 0, 29], ['click', 78, 54, -6]]],
    ['lockpick', '자물쇠 따기', 'Pick Lock', 6, 'key', 1.15, 6, [['tick', 56, 0, 4, 18], ['tick', 59, 18, -2, 19], ['scrape', 42, 24, 8, 34], ['tick', 72, 49, 6, 21], ['click', 81, 66, -3]]],
    ['lever', '레버 당기기', 'Pull Lever', 6, 'key', 0.78, 16, [['hinge', 49, 0, -8, 65], ['ratchet', 62, 1, -9, 68], ['wood', 87, 57, -4], ['tick', 67, 62, -4]]],
    ['buttonplate', '압력판 작동', 'Pressure Plate', 6, 'woodbox', 0.56, 21, [['stone', 76, 0, -1, 67], ['scrape', 49, 4, -9, 72], ['click', 69, 41, -6]]],
    ['trap', '덫 닫히기', 'Trap Snap', 6, 'fang', 0.57, 19, [['twang', 55, 0, -2, 42], ['steel', 84, 9, -3], ['impact', 83, 12, 2]]],
    ['anvil', '모루 망치질', 'Anvil Hammer', 6, 'axe', 1.12, 23, [['impact', 78, 0, 2, 31], ['steel', 86, 1, 4], ['bell', 46, 1, -7]]],
    ['forge', '담금질', 'Quench Blade', 6, 'fire', 1.67, 17, [['steel', 51, 0, 4, 42], ['splash', 72, 6, 5, 57], ['steam', 88, 9, 2]]],
    ['mine', '곡괭이 채굴', 'Pickaxe Mining', 6, 'axe', 0.74, 27, [['stone', 91, 0, 1, 48], ['steel', 61, 0, 3], ['grit', 79, 9, -1]]],
    ['saw', '톱질', 'Saw Wood', 6, 'woodbox', 1.15, 7, [['scrape', 76, 0, 1, 48, -26], ['ratchet', 58, 1, 3, 47], ['scrape', 81, 43, -1, 95, 28], ['wood', 41, 72, 0]]],
    ['breakjar', '도자기 깨짐', 'Pottery Break', 6, 'potion', 0.86, 16, [['bowl', 61, 0, 1, 34], ['crack', 77, 2, 5], ['stone', 64, 8, 8, 52], ['grit', 76, 16, 6]]],
    ['window', '유리창 파손', 'Window Smash', 6, 'ice', 1.21, 21, [['glass', 86, 0, 1, 49], ['crack', 80, 2, 7, 61], ['ice', 77, 8, 2], ['glass', 45, 58, 5]]],
    ['page', '책장 넘기기', 'Page Turn', 6, 'book', 0.57, 4, [['paper', 77, 0, 3], ['cloth', 42, 12, 6, 71, -34]]],
    ['stamp', '도장 찍기', 'Stamp Paper', 6, 'book', 0.32, 7, [['wood', 87, 0, 3, 66], ['paper', 55, 3, 2, 59], ['step', 42, 14, 9]]],
    ['scissors', '가위질', 'Scissors Snip', 6, 'sword', 0.38, 8, [['scrape', 64, 0, 10, 58], ['tick', 86, 27, 4], ['steel', 39, 32, 10]]],
    ['clockwork', '시계 초침', 'Clock Tick Tock', 6, 'clock', 2.0, 11, [['tick', 75, 0, 0, 29], ['wood', 37, 0, 7, 25], ['tick', 67, 50, -4, 48], ['wood', 42, 50, 2, 52]]],
    ['dice', '주사위 굴리기', 'Roll Dice', 6, 'woodbox', 0.96, 12, [['wood', 79, 0, 9, 21], ['wood', 72, 18, 5, 25, -21], ['stone', 69, 33, 7, 27, 26], ['wood', 60, 45, 10, 32], ['stone', 46, 56, 8, 36], ['tick', 42, 67, -3]]],
    ['fishing', '낚싯대 던지기', 'Cast Fishing Line', 6, 'drop', 1.53, 18, [['swoosh', 66, 0, 4, 47], ['ratchet', 47, 9, 8, 32], ['splash', 73, 51, 7, 80], ['bubble', 53, 56, -4, 49]]],

    // Music and arcade
    ['kick', '킥 드럼', 'Kick Drum', 7, 'drum', 0.49, 4, [['bass', 89, 0, -2], ['drum', 56, 0, -5, 72], ['tick', 32, 0, -5, 23]]],
    ['snaredrum', '스네어 드럼', 'Snare Hit', 7, 'drum', 0.41, 17, [['snare', 83], ['wood', 49, 0, 5, 55]]],
    ['rim', '림샷', 'Rim Shot', 7, 'drum', 0.23, 13, [['wood', 74, 0, 10], ['tick', 70, 0, 2], ['snare', 49, 0, 7, 62]]],
    ['hatopen', '오픈 하이햇', 'Open Hi-Hat', 7, 'drum', 0.62, 19, [['hat', 71], ['steel', 30, 0, 9, 58]]],
    ['cymbal', '심벌 크래시', 'Cymbal Crash', 7, 'drum', 1.96, 36, [['hat', 81, 0, -5], ['gong', 49, 0, 12], ['steam', 45, 0, 4, 69]]],
    ['drumroll', '드럼 롤', 'Drum Roll', 7, 'drum', 1.1, 19, [['snare', 52, 0, -2, 22, -28], ['snare', 56, 10, 1, 24, 29], ['snare', 62, 21, -1, 31, -27], ['snare', 65, 31, 2, 35, 28], ['snare', 72, 41, 0, 41, -27], ['snare', 78, 50, 1, 48, 29], ['drum', 83, 60, 1]]],
    ['audience', '관객 박수', 'Applause', 7, 'heart', 2.05, 34, [['clap', 77, 0, 1, 36, -40], ['clap', 64, 5, -3, 38, 39], ['clap', 76, 17, 4, 39, -19], ['clap', 71, 22, -2, 38, 50], ['clap', 73, 37, 0, 43, -46], ['clap', 72, 46, 3, 57, 35], ['clap', 65, 60, -3, 81]]],
    ['gongsignal', '징 신호', 'Gong Signal', 7, 'bell', 2.86, 39, [['gong', 84], ['drum', 48, 0, -5, 44]]],
    ['church', '종탑의 종', 'Tower Bell', 7, 'bell', 3.28, 52, [['bell', 79, 0, -12], ['gong', 45, 0, 1], ['bell', 67, 39, -5]]],
    ['musicbox', '오르골', 'Music Box', 7, 'harp', 2.16, 29, [['mallet', 72, 0, 7, 49], ['tick', 29, 0, 4, 64], ['mallet', 68, 14, 12, 58], ['mallet', 64, 28, 11, 68], ['mallet', 72, 42, 7, 67], ['mallet', 67, 56, 4]]],
    ['harp', '하프 글리산도', 'Harp Glissando', 7, 'harp', 1.75, 36, [['pluck', 75, 0, 0, 66, -45], ['pluck', 72, 5, 2, 70, -33], ['pluck', 73, 10, 4, 75, -20], ['pluck', 72, 15, 7, 77], ['pluck', 74, 20, 9, 83, 18], ['pluck', 76, 25, 12, 89, 31], ['pluck', 79, 30, 16, 97, 44]]],
    ['flutecall', '피리 신호', 'Flute Call', 7, 'harp', 1.36, 27, [['flute', 70, 0, 2, 26], ['flute', 71, 20, 5, 34], ['flute', 80, 41, 9]]],
    ['fanfare', '승리 팡파르', 'Victory Fanfare', 7, 'star', 1.95, 34, [['brass', 71, 0, 0, 27], ['brass', 70, 18, 4, 29], ['brass', 78, 36, 7], ['drum', 63, 36, 0, 68], ['hat', 47, 36, -6]]],
    ['march', '행진 신호', 'March Cadence', 7, 'drum', 1.36, 22, [['drum', 72, 0, 0, 45], ['snare', 70, 22, 2, 28], ['snare', 61, 32, 3, 36], ['drum', 83, 45, -2, 52], ['snare', 75, 67, 0]]],
    ['ready', '라운드 시작', 'Round Start', 7, 'bell', 0.94, 21, [['bell', 78, 0, -3, 71], ['bell', 76, 18, -3], ['steel', 44, 19, 3]]],
    ['extra', '목숨 추가', 'Extra Life', 7, 'heart', 0.83, 8, [['chip', 66, 0, 0, 23], ['chip', 64, 16, 7, 26], ['chip', 70, 33, 12, 38], ['chip', 63, 51, 7, 48], ['chip', 69, 68, 12]]],
    ['score', '점수 누적', 'Score Tally', 7, 'coin', 0.73, 7, [['blip', 71, 0, -7, 25], ['blip', 70, 16, -3, 30], ['blip', 66, 32, 0, 34], ['blip', 69, 48, 4, 40], ['mallet', 72, 64, 7]]],
    ['miss', '아케이드 실수', 'Arcade Miss', 7, 'cursor', 0.58, 4, [['square', 66, 0, 0, 46, 0, 0, 712, 348], ['triangle', 70, 41, 0, 83, 0, 0, 349, 88]]],
    ['over', '게임 오버', 'Game Over', 7, 'fang', 1.64, 17, [['chip', 64, 0, 0, 17], ['chip', 65, 13, -3, 22], ['chip', 67, 28, -7, 26], ['chip', 62, 44, -9, 26], ['triangle', 73, 62, 0, 93, 0, 0, 196, 98]]],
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
    id = item.id + (p ? '-' + p : '')
    return {
      format: 'game-sfx/1',
      id,
      name: '',
      seed: 1207 + i * 37 + p * 317,
      duration: Math.round(d * [1, 1.2, 0.78, 1.36, 0.92][p] * 100) / 100,
      pitch: [0, -6, 5, 3, -3][p],
      brightness: [72, 55, 88, 66, 94][p],
      reverb: clamp(room + [0, 5, -5, 36, -10][p], 0, 88),
      attack: [1, 0, 2, 14, 0][p],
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
    switch (k) {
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

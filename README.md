# Game SFX Studio

**[브라우저에서 효과음 만들기 →](https://sar1241.github.io/game-sfx-skill/)** · [Codex 스킬 설치](#설치) · [보안 안내](SECURITY.md)

로그인 없이 효과음을 만들고 게임에 가져가세요. 한국어와 영어를 지원하며 모바일에서는 상단의 **프리셋 및 보관함**을 눌러 시작합니다.

**[효과음 CC0 1.0](docs/audio-license.txt)** · 누구나 무료로 상업적 이용, 수정, 재배포가 가능합니다. 출처 표기는 필요 없습니다. [프로젝트 코드 MIT](LICENSE)

**[Audio under CC0 1.0](docs/audio-license.txt)** · Free for commercial use, editing and redistribution. No credit required. [Code under MIT](LICENSE)

[![검 휘두르기 프리셋의 파형과 세 가지 레이어가 표시된 스튜디오](examples/studio.png)](https://sar1241.github.io/game-sfx-skill/)

**바로 들어보기** · [칼날 맞부딪힘](https://sar1241.github.io/game-sfx-skill/?sound=parry) · [검 뽑기](https://sar1241.github.io/game-sfx-skill/?sound=draw) · [나무문 열기](https://sar1241.github.io/game-sfx-skill/?sound=wooddoor) · [눈 밟기](https://sar1241.github.io/game-sfx-skill/?sound=snow) · [까마귀 울음](https://sar1241.github.io/game-sfx-skill/?sound=crow)

**동작별로 들어보기** · [톱질](https://sar1241.github.io/game-sfx-skill/?sound=saw) · [사다리 오르기](https://sar1241.github.io/game-sfx-skill/?sound=ladder) · [기관단총 3점사](https://sar1241.github.io/game-sfx-skill/?sound=burst) · [계곡 시냇물](https://sar1241.github.io/game-sfx-skill/?sound=brook) · [시간 되감기](https://sar1241.github.io/game-sfx-skill/?sound=rewind) · [벌떼 접근](https://sar1241.github.io/game-sfx-skill/?sound=swarm)

## 브라우저에서 사용하기

1. **기본 효과음 200개 중 하나를 고르세요.** 전투, 마법, 인터페이스, 움직임, 환경, SF, 사물, 악기·아케이드에서 찾거나 한글과 영어로 검색하세요. 활시위 당기기, 화살 발사, 화살이 과녁에 박히는 소리처럼 동작별로 고를 수 있습니다.
2. **파형 위에서 스타일을 눌러 비교하세요.** 기본, 묵직한, 가벼운, 몽환적인, 거친 중 하나를 누르면 바로 재생됩니다. 음높이, 밝기, 잔향, 소리가 시작되고 사라지는 속도, 레이어 음량과 길이가 함께 바뀝니다. 카운트다운과 시계 초침은 스타일을 바꿔도 1초 간격을 유지합니다. 스페이스바로 재생과 일시정지를 전환합니다.
3. **소리를 바꿔 보세요.** 슬라이더 옆 숫자를 누르면 정확한 값을 입력할 수 있습니다. 레이어 옆 설정 버튼을 누르면 재질, 위치, 음높이, 시작 시점과 길이를 정할 수 있습니다. 사인파, 삼각파, 사각파, 노이즈도 합쳐 총 8개 레이어까지 쓸 수 있습니다.
4. **마음에 드는 설정을 보관하세요.** 즐겨찾기는 기본 효과음별로 한 번씩 표시됩니다. **저장**을 누르면 선택한 스타일과 편집한 설정이 현재 브라우저의 보관함에 남습니다. 다른 기기나 Codex로 옮길 때는 **설계도 저장**으로 JSON을 받아 두세요. 이전 버전의 설계도도 스타일과 함께 열립니다. 새로 조정한 소리를 들으려면 프리셋 목록에서 효과음을 다시 선택하세요.
5. **다운로드를 누르세요.** WAV 16·24비트, OGG Vorbis, MP3 또는 WAV 5개와 설계도가 든 ZIP을 내보낼 수 있습니다. 모노와 스테레오를 지원합니다. 반복 버튼은 미리듣기용입니다. 배경음을 이어 붙이려면 다운로드 창에서 루프 파일을 선택하고 엔진에서도 전체 구간 반복을 켜세요.

한 번에 0.05~15초를 합성합니다. 미리듣기 음량은 내보내는 파일에 영향을 주지 않습니다. 웹용 파일 변환기와 글꼴의 [출처와 라이선스](docs/vendor/NOTICE.txt)를 확인할 수 있습니다.

## Codex에서 사용하기

한국어로 게임 속 동작을 설명하면 Codex가 소리를 설계하고 Python으로 직접 합성하는 스킬입니다. 짧은 버튼 소리부터 전투 타격음, 반복 재생되는 환경음까지 만들 수 있습니다. 필요한 패키지를 설치한 뒤에는 **인터넷 연결, 오디오 API 키, 녹음 샘플, GPU 없이** 렌더링합니다.

[15초 데모 듣기](https://raw.githubusercontent.com/sar1241/game-sfx-skill/main/examples/harbor-preview.mp3) · [샘플 설계도](examples/harbor.json) · [스킬 사용 지침](skills/game-sfx/SKILL.md)

> $game-sfx 비 오는 항구에서 나무 부두를 뛰어가는 소리 4개를 만들어 줘. 발뒤꿈치가 먼저 닿고 판자가 낮게 울리게 해줘. 각각 0.32초 모노로 만들고, 비교해서 들을 수 있게 해줘.

## 다운로드

| 파일 | 내용 |
| --- | --- |
| [Codex 스킬 ZIP](https://github.com/sar1241/game-sfx-skill/raw/refs/heads/main/downloads/game-sfx.zip) | 게임 프로젝트의 `.agents/skills/` 안에 압축을 풀면 됩니다. |
| [항구 효과음 WAV 27개](https://github.com/sar1241/game-sfx-skill/raw/refs/heads/main/downloads/harbor-wav.zip) | 48 kHz 24비트 원본과 설계도, 생성 기록이 포함되어 있습니다. |
| [오프라인 플레이어 ZIP](https://github.com/sar1241/game-sfx-skill/raw/refs/heads/main/downloads/harbor-player.zip) | 압축을 풀고 `listen.html`을 열어 재생하세요. 원하는 버전만 WAV로 저장할 수 있습니다. |

## 설치

Codex에서 아래 문장을 입력합니다.

```text
$skill-installer https://github.com/sar1241/game-sfx-skill/tree/main/skills/game-sfx 에 있는 스킬을 설치해 줘.
```

직접 설치할 때는 [skills/game-sfx](skills/game-sfx) 폴더 전체를 게임 프로젝트의 `.agents/skills/game-sfx/` 또는 개인용 `~/.agents/skills/game-sfx/`에 복사합니다. 복사 후 `game-sfx/SKILL.md`가 바로 보여야 합니다. 스킬 목록에 보이지 않으면 Codex를 다시 시작합니다.

**웹 설계도**는 설치한 스킬에 파일을 첨부하고 다음처럼 요청하세요.

> $game-sfx 첨부한 Studio 설계도를 그대로 WAV로 만들고, 금속 소리만 20% 줄인 버전도 별도로 만들어 줘. 두 버전의 설계도를 함께 저장해 줘.

스튜디오와 같은 렌더러에는 Node.js 18 이상이 필요하며 npm 의존성은 없습니다. 기존 Python 모드는 그대로 사용할 수 있습니다. 웹용 `game-sfx/1`과 일괄 제작용 Python `cues`는 서로 다른 형식입니다.

```sh
node skills/game-sfx/scripts/studio.js list
node skills/game-sfx/scripts/studio.js styles
node skills/game-sfx/scripts/studio.js preset slash sword.json heavy
node skills/game-sfx/scripts/studio.js render sword.json sword.wav
```

위 예시는 검 휘두르기에 묵직한 스타일을 적용합니다. 마지막 인수로 `default`, `heavy`, `light`, `dreamy`, `rough`를 쓸 수 있습니다. 기본 효과음 ID만 지정하고 스타일을 생략하면 기본 스타일을 사용합니다.

**기존 일괄 제작 모드**에는 Python 3.10 이상, NumPy와 SciPy가 필요합니다. 첫 실행 때 Codex에 프로젝트 가상환경을 사용해 의존성도 설치해 달라고 요청할 수 있습니다. Codex 자체를 사용하는 데 필요한 계정과 네트워크는 로컬 오디오 합성과 별개입니다.

## 원하는 소리를 설명하는 법

동작, 재질, 접촉 시점, 반복 빈도를 알려주면 게임에 맞게 설계하기 좋습니다.

| 원하는 소리 | Codex에 입력할 요청 |
| --- | --- |
| 칼날 반격 | `$game-sfx 60fps 애니메이션에서 9프레임에 칼이 부딪혀. 직전에 왼쪽에서 휘두르는 바람 소리, 충돌 때 낮은 타격과 쇳소리를 겹쳐서 3개 만들어 줘.` |
| 상점 UI | `$game-sfx 진주 획득음을 물방울과 맑은 두 음으로 만들어 줘. 0.5초 안에 끝나고 연속 클릭해도 귀가 피곤하지 않게 해줘.` |
| 환경 루프 | `$game-sfx 밤바다 파도와 작은 빗방울이 들리는 스테레오 루프를 12초로 만들어 줘. 배경음악이 들어갈 자리를 남겨줘.` |
| 수정 | `$game-sfx 두 번째 버전의 접촉 시점과 음높이는 유지하고, 금속 잔향만 더 작게 줄여서 새 폴더에 저장해 줘.` |

웹과 스킬에서 함께 쓰는 Studio 엔진은 144가지 합성 소리를 조합합니다. Python 일괄 제작 모드는 21가지 합성 소리와 직접 그린 음높이·음량 곡선을 조합합니다. 같은 시드와 설계도, 같은 실행 환경을 보관하면 변주를 다시 만들 수 있습니다. 재질별 공명, 입자음, 공기의 움직임을 조합하는 방식이라 정밀한 자연 현장음이나 사람 목소리에는 한계가 있습니다.

## 샘플을 직접 만들기

저장소 루트에서 다음 명령을 실행합니다. macOS와 Linux 기준이며 Windows에서는 `.venv/bin/python`을 `.venv\Scripts\python.exe`로 바꿉니다.

```sh
python -m venv .venv
.venv/bin/python -m pip install -r skills/game-sfx/requirements.txt
.venv/bin/python skills/game-sfx/scripts/sfx.py render examples/harbor.json --out out/harbor --player
.venv/bin/python skills/game-sfx/scripts/sfx.py check out/harbor
```

`out/harbor/listen.html`을 브라우저로 열면 12개 효과음의 총 27개 WAV를 재생하고 저장할 수 있습니다. 파일에 소리가 들어 있어 HTML만 따로 복사해도 작동합니다. 재생 버튼은 선택한 버전을 재생하며 숫자 버튼은 버전을 전환합니다. 루프 재생은 정지 버튼이나 Esc 키로 멈춥니다.

<details>
<summary>오프라인 플레이어 화면 보기</summary>

![항구 샘플 12종의 파형과 버전별 재생 버튼](examples/player.png)

</details>

| 출력물 | 용도 |
| --- | --- |
| `*_01.wav`, `*_02.wav` 등 | 48 kHz, 24비트 PCM 원본. 위치가 있는 발소리는 모노, 환경음은 스테레오로 제작했습니다. |
| `design.json` | 수정 가능한 설계도. 바꾼 뒤 새 출력 폴더를 지정해 다시 생성합니다. |
| `manifest.json` | 파일별 피크 추정값, RMS, 길이, 채널, 루프 여부, SHA-256, 생성 코드 해시와 패키지 버전입니다. |
| `audio-license.txt` | 한국어와 영어로 된 음원 이용 안내와 CC0 1.0 전문입니다. |
| `listen.html` | `--player`를 붙였을 때 만드는 오프라인 플레이어입니다. |

엔진에는 필요한 WAV만 가져오세요. 반복 환경음은 엔진에서 파일 전체 구간 루프를 켜고, 발소리는 직전과 다른 버전을 골라 재생하세요. 기본 피크 상한은 −3 dB입니다. 여러 효과음이 겹칠 때는 게임 내에서 버스 레벨을 조정하세요.

## 음원 출처와 상업용 프로젝트

**효과음** · 기본 효과음 200개와 모든 스타일·변주, 웹 스튜디오와 Codex 스킬로 생성한 음원, 항구 샘플과 데모 음원에 대해 sar1241이 보유한 권리에 [CC0 1.0](docs/audio-license.txt)을 적용합니다. 누구나 허락을 받거나 사용료·로열티를 내거나 출처를 표기할 필요 없이 유료 게임, 수익화 영상, 광고에 사용할 수 있습니다. 음원 자체를 수정하거나 재배포하고 판매해도 됩니다.

**사용자 창작물** · 직접 추가한 부분의 권리는 그대로 유지됩니다. 게임, 영상, 편집본을 공개하거나 CC0로 배포할 의무가 없습니다. 외부에서 가져온 음원과 다른 저작물의 권리는 따로 확인하세요.

**코드** · 프로젝트 코드와 문서에는 [MIT 라이선스](LICENSE)가 적용됩니다. 코드 사본이나 상당 부분을 배포할 때는 저작권 및 허가 고지를 포함하세요. 효과음만 사용할 때는 이 고지가 필요 없습니다. 글꼴, 아이콘, 인코더 등은 [각 구성 요소의 라이선스](docs/vendor/NOTICE.txt)를 따릅니다.

번들 렌더러는 수식으로 계산한 파형과 시드 기반 노이즈에서 시작합니다. 외부 음원, 유료 합성 서비스, 학습 모델을 사용하지 않으므로 그 서비스의 음원 이용 약관이나 요금제에 의존하지 않습니다. 생성 이력은 설계도와 매니페스트에 남습니다. 이 설명은 개별 결과물에 대한 법률적 보증을 제공하지 않습니다.

**벌떼 접근의 참고 자료** · [YleArkisto의 꿀벌 현장 녹음](https://freesound.org/people/YleArkisto/sounds/263673/) ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/))을 듣고 날갯짓의 주파수 분포와 가까이 지나가는 소리의 변화를 살폈습니다. 합성 엔진은 벌마다 속도와 위치를 따로 계산합니다. 녹음 샘플은 코드와 출력 파일에 들어 있지 않습니다.

## Commercial use and licensing

**Audio** · sar1241 dedicates all rights they hold in the sounds of the 200 presets, styles and variations, web and Codex skill audio outputs, and sample and demo audio to the public domain under [CC0 1.0](docs/audio-license.txt). Anyone may use the sounds in paid games, monetized videos and ads, or edit, redistribute and sell them, without permission, fees, royalties or attribution.

**Your work** · You keep your rights in your contributions. You do not have to publish your game, video or edits or release them under CC0. Check the rights to any third-party material you add.

**Code** · The project code and documentation use the [MIT License](LICENSE). Include the copyright and permission notices with copies or substantial portions of the software. Audio alone requires no such notice. Fonts, icons and encoders retain [their own licenses](docs/vendor/NOTICE.txt).

## 개발 및 검사

웹 앱은 빌드 과정 없이 GitHub Pages가 `main`의 `/docs`에서 배포합니다. 로컬 확인에는 `python -m http.server 3000 --directory docs --bind 127.0.0.1`을 사용하세요. 브라우저에서 `http://127.0.0.1:3000/`을 엽니다. 브라우저 엔진을 수정하면 `docs/studio.js`와 `skills/game-sfx/scripts/studio.js`를 동기화하고 스킬 ZIP을 갱신하세요.

[합성 파라미터와 설계 예제](skills/game-sfx/references/score.md)에서 사용자 정의 파형과 필터 설정을 확인할 수 있습니다. 테스트는 합성, 재현성, 파일 손상, 루프 경계 및 네트워크 없는 렌더링을 점검합니다. 수치 검사는 실제 게임에서의 청취 평가와 함께 사용하세요.

```sh
node --test tests/studio.test.js
ALL_STYLES=1 node --test tests/studio.test.js
.venv/bin/python -m unittest discover -s tests -v
.venv/bin/python examples/reel.py out/harbor out/preview.wav
```

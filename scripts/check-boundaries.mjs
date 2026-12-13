// FSD 레이어 경계 위반 래칫(ratchet) 체크.
//   1) upward(하위 레이어 -> 상위 레이어 역방향): 무조건 실패
//   2) lateral(같은 레이어 슬라이스 간 수평 결합): baseline 래칫
//
// 사용: node scripts/check-boundaries.mjs
// lateral 위반을 줄였다면 LATERAL_BASELINE 을 실제 수치로 낮춰 커밋한다.

import { ESLint } from "eslint"

const LATERAL_BASELINE = 0
const RULE = "boundaries/dependencies"

const LAYER_RANK = {
  app: 0,
  widgets: 1,
  features: 2,
  entities: 3,
  shared: 4,
  types: 4,
}

function classifyDirection(message) {
  const match = message.match(
    /from elements of type "([^"]+)".*to elements of type "([^"]+)"/,
  )
  if (!match) return "unknown"

  const fromRank = LAYER_RANK[match[1]]
  const toRank = LAYER_RANK[match[2]]
  if (fromRank === undefined || toRank === undefined) return "unknown"

  if (toRank < fromRank) return "upward"
  if (toRank === fromRank) return "lateral"
  return "downward"
}

const eslint = new ESLint()
const results = await eslint.lintFiles(["src"])

const buckets = { upward: [], lateral: [], downward: [], unknown: [] }
for (const file of results) {
  for (const msg of file.messages) {
    if (msg.ruleId !== RULE) continue
    const label = `${file.filePath}:${msg.line} ${msg.message}`
    buckets[classifyDirection(msg.message)].push(label)
  }
}

const upward = buckets.upward.length
const lateral = buckets.lateral.length
const unknown = buckets.unknown.length + buckets.downward.length
console.log(
  `FSD 경계 위반: upward ${upward}건 / lateral ${lateral}건 ` +
    `(lateral baseline ${LATERAL_BASELINE})`,
)

let failed = false

if (upward > 0) {
  console.error(`\n역방향(하위->상위) 위반 ${upward}건. 무조건 차단됩니다.\n`)
  for (const item of buckets.upward) console.error(`  - ${item}`)
  failed = true
}

if (unknown > 0) {
  console.error(
    `\n방향 분류 불가 위반 ${unknown}건. LAYER_RANK/메시지 파싱을 점검하세요.\n`,
  )
  for (const item of [...buckets.unknown, ...buckets.downward]) {
    console.error(`  - ${item}`)
  }
  failed = true
}

if (lateral > LATERAL_BASELINE) {
  console.error(
    `\nlateral 위반이 baseline(${LATERAL_BASELINE})보다 ` +
      `${lateral - LATERAL_BASELINE}건 늘었습니다. 신규 수평 결합을 제거하세요.\n`,
  )
  for (const item of buckets.lateral) console.error(`  - ${item}`)
  failed = true
} else if (lateral < LATERAL_BASELINE) {
  console.error(
    `\nlateral 위반이 baseline보다 ${LATERAL_BASELINE - lateral}건 줄었습니다. ` +
      `scripts/check-boundaries.mjs의 LATERAL_BASELINE을 ${lateral}로 낮춰 커밋하세요.\n`,
  )
  failed = true
}

if (failed) process.exit(1)
console.log("신규 위반 없음.")

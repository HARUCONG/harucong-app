import { describe, expect, it } from "@jest/globals"

import { APP_NAME, APP_SCHEME } from "@/shared/config/app"

describe("app config", () => {
  it("앱 이름과 스킴을 제공한다", () => {
    expect(APP_NAME).toBe("하루콩")
    expect(APP_SCHEME).toBe("harucong")
  })
})

import { expect, test, type Locator, type Page } from "@playwright/test";

const demoMemberIds = [
  "member-demo-anaya",
  "member-demo-kiran",
  "member-demo-meera",
  "member-demo-dev",
];

async function establishCanonicalDemo(page: Page) {
  const signIn = await page.request.post("/api/demo/session", {
    data: { mobile: "90000 00001", otp: "123456" },
  });
  expect(signIn.ok()).toBe(true);
  const setup = await page.request.post("/api/demo/setup", { data: { memberIds: demoMemberIds } });
  expect(setup.ok()).toBe(true);
}

async function contrastRatio(locator: Locator) {
  return locator.evaluate((element) => {
    const rgb = (value: string) => {
      const channels = value.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [];
      return channels.map((channel) => {
        const normalized = channel / 255;
        return normalized <= 0.03928
          ? normalized / 12.92
          : ((normalized + 0.055) / 1.055) ** 2.4;
      });
    };
    const luminance = (value: string) => {
      const [red = 0, green = 0, blue = 0] = rgb(value);
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const styles = getComputedStyle(element);
    const foreground = luminance(styles.color);
    const background = luminance(styles.backgroundColor);
    return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
  });
}

test.describe.configure({ mode: "serial" });

test("complete first-half journey resets, checks, and opens the household plan", async ({ page }) => {
  const clarification = await page.request.post("/api/hearing/clarify", {
    data: { memberId: "member-demo-anaya" },
  });
  expect(clarification.ok()).toBe(true);

  await page.goto("/");
  await page.getByRole("link", { name: "Start household SIR check" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Sign in to your demo account" })).toBeVisible();
  await expect(page.getByText("90000 00001", { exact: true })).toBeVisible();
  await expect(page.getByText("123456", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/setup$/);
  await page.getByRole("button", { name: "Use demo household" }).click();
  const selectedHousehold = page.getByRole("list", { name: "Selected demo household members" });
  for (const [name, voterReference] of [
    ["Anaya Rao", "VR-DEMO-A-0001"],
    ["Kiran Rao", "VR-DEMO-B-0002"],
    ["Meera Rao", "VR-DEMO-C-0003"],
    ["Dev Rao", "VR-DEMO-D-0004"],
  ]) {
    await expect(selectedHousehold.getByText(name, { exact: true })).toBeVisible();
    await expect(selectedHousehold.getByText(voterReference, { exact: false })).toBeVisible();
  }
  await page.getByRole("button", { name: "Continue with this household" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await expect(page.getByText("SIR, in simple terms")).toBeVisible();
  await expect(
    page.getByText("SIR is an electoral-roll revision process.", { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Before you start" })).toBeVisible();
  await expect(page.getByText("Their voter-record or EPIC reference")).toBeVisible();
  await expect(page.getByText("everything is already provided as synthetic demo data", { exact: false })).toBeVisible();

  await page.getByRole("button", { name: "Review selected household" }).click();
  await expect(page.getByRole("heading", { name: "Confirm the Riverstone household" })).toBeVisible();
  for (const name of ["Anaya Rao", "Kiran Rao", "Meera Rao", "Dev Rao"]) {
    await expect(page.getByRole("heading", { name })).toBeVisible();
  }

  let releaseCheck = () => {};
  const checkGate = new Promise<void>((resolve) => {
    releaseCheck = resolve;
  });
  await page.route("**/api/demo/check", async (route) => {
    const response = await route.fetch();
    await checkGate;
    await route.fulfill({ response });
  });
  await page.getByRole("button", { name: "Check this demo household" }).click();
  await expect(page.getByRole("heading", { name: "Checking each household member" })).toBeVisible();
  for (const operation of [
    "Checking current voter records",
    "Checking historical mapping status",
    "Checking notice status",
    "Checking polling-part and official assignments",
  ]) {
    await expect(page.getByText(operation)).toBeVisible();
  }
  releaseCheck();

  await expect(
    page.getByRole("heading", { name: "Your household needs attention in 4 different ways" }),
  ).toBeVisible();
  await expect(page.getByLabel("4 voters checked")).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "This household has 3 different election-official assignments.",
    }),
  ).toBeVisible();
  for (const situation of [
    "Hearing scheduled",
    "Old voter record needs to be linked",
    "Status could not be confirmed",
    "Earlier hearing scheduled",
  ]) {
    await expect(page.getByText(situation, { exact: true })).toBeVisible();
  }
  await expect(page.getByText("This does not prove deletion.")).toBeVisible();
  await expect(page.getByText("This does not prove that no notice exists.")).toBeVisible();

  await page.getByRole("link", { name: "See my family's action plan" }).click();
  await expect(page).toHaveURL(/\/household$/);
  await expect(
    page.getByRole("link", { name: "Next: Anaya Rao. Confirm hearing details, then prepare" }),
  ).toBeVisible();
  await expect(page.getByText("Old voter record needs to be linked")).toBeVisible();

  await page.getByRole("link", { name: "Open Anaya Rao's voter-readiness details" }).click();
  await expect(page.getByText("The source did not provide a reason for this notice.").first()).toBeVisible();
});

test("demo login validates credentials, establishes a protected session, and gates setup", async ({ page }) => {
  await page.goto("/setup");
  await expect(page).toHaveURL(/\/login$/);

  const externalRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") externalRequests.push(request.url());
  });

  await page.getByLabel("Demo mobile").fill("not-the-demo-mobile");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Use the demo mobile number shown above.", { exact: true })).toBeVisible();

  await page.getByLabel("Demo mobile").fill("90000 00001");
  await page.getByLabel("Demo OTP").fill("000000");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Demo OTP is 123456.", { exact: true })).toBeVisible();

  await page.getByLabel("Demo OTP").fill("123456");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/setup$/);
  const sessionCookie = (await page.context().cookies()).find(
    ({ name }) => name === "voteready_demo_session",
  );
  expect(sessionCookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  expect(externalRequests).toEqual([]);

  await page.request.delete("/api/demo/session");
  await page.goto("/setup");
  await expect(page).toHaveURL(/\/login$/);
});

test("household setup accepts only supported unique synthetic members", async ({ page }) => {
  const signIn = await page.request.post("/api/demo/session", {
    data: { mobile: "9000000001", otp: "123456" },
  });
  expect(signIn.ok()).toBe(true);
  await page.goto("/setup");

  await expect(page.getByRole("heading", { name: "Who should VoteReady check?" })).toBeVisible();
  await expect(page.locator("#demo-member option")).toHaveCount(5);
  await page.getByRole("button", { name: "Continue with this household" }).click();
  await expect(
    page.getByText("Add at least one demo household member before continuing.", { exact: true }),
  ).toBeVisible();

  const unsupported = await page.request.post("/api/demo/setup", {
    data: { memberIds: ["member-created-by-reviewer"] },
  });
  expect(unsupported.status()).toBe(400);
  const duplicate = await page.request.post("/api/demo/setup", {
    data: { memberIds: [demoMemberIds[0], demoMemberIds[0]] },
  });
  expect(duplicate.status()).toBe(400);

  await page.getByLabel("Name and demo EPIC / voter ID").selectOption("member-demo-kiran");
  await page.getByRole("button", { name: "Add member" }).click();
  const selectedHousehold = page.getByRole("list", { name: "Selected demo household members" });
  await expect(selectedHousehold.getByText("Kiran Rao", { exact: true })).toBeVisible();
  await expect(selectedHousehold.getByText("VR-DEMO-B-0002", { exact: false })).toBeVisible();
  await expect(page.locator('#demo-member option[value="member-demo-kiran"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Continue with this household" }).click();
  await expect(page).toHaveURL(/\/start$/);
  const selectedCheck = await page.request.post("/api/demo/check");
  expect(selectedCheck.ok()).toBe(true);
  expect((await selectedCheck.json()).result.votersChecked).toBe(1);
  await page.getByRole("button", { name: "Review selected household" }).click();
  await expect(page.getByRole("heading", { name: "Kiran Rao" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Anaya Rao" })).toHaveCount(0);
});

test("start over clears account and household session state", async ({ page }) => {
  await establishCanonicalDemo(page);
  await page.goto("/start");
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(
    (await page.context().cookies()).filter(({ name }) => name.startsWith("voteready_demo_")),
  ).toEqual([]);
  await page.goto("/setup");
  await expect(page).toHaveURL(/\/login$/);
});

test("primary reviewer routes fit 375px, 430px, and desktop widths", async ({ page }) => {
  await establishCanonicalDemo(page);
  const routes = [
    "/",
    "/login",
    "/setup",
    "/start",
    "/household",
    "/household/member-demo-kiran",
    "/household/member-demo-kiran/action",
    "/household/member-demo-anaya/action",
  ];

  for (const width of [375, 430, 1440]) {
    await page.setViewportSize({ width, height: width < 600 ? 900 : 1000 });
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(() =>
        Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      );
      expect(overflow, `${route} should not overflow at ${width}px`).toBe(0);
    }
  }
});

test("hearing journey shows source gaps and returns to the household", async ({ page }) => {
  const reset = await page.request.post("/api/hearing/reset", {
    data: { memberId: "member-demo-anaya" },
  });
  expect(reset.ok()).toBe(true);
  const health = await page.request.get("/api/health");
  expect(health.ok()).toBe(true);
  expect(await health.json()).toEqual({ status: "ok", service: "voteready" });

  await page.goto("/household");
  await expect(page.getByRole("heading", { name: "Riverstone household" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Anaya Rao's voter-readiness details" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Meera Rao's voter-readiness details" })).toBeVisible();
  await expect(page.getByText("SIR hearing scheduled")).toHaveCount(2);
  await expect(page.getByText("Old voter record needs to be linked")).toBeVisible();
  await expect(
    page
      .getByRole("link", { name: "Open Meera Rao's voter-readiness details" })
      .getByText("Status could not be confirmed"),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Household actions" })).toBeVisible();

  await page.getByRole("link", { name: "Open Anaya Rao's voter-readiness details" }).click();
  await expect(page).toHaveURL(/\/household\/member-demo-anaya$/);
  await expect(page.getByRole("heading", { name: "Anaya Rao", level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "SIR hearing" }).getByText("18 January 2027")).toBeVisible();
  await expect(page.getByText("The source did not provide a reason for this notice.").first()).toBeVisible();
  await page.getByRole("link", { name: "Back to household" }).click();
  await expect(page.getByRole("heading", { name: "Riverstone household" })).toBeVisible();
});

test("unresolved member never implies deletion", async ({ page }) => {
  await page.goto("/household");
  await page.getByRole("link", { name: "Open Meera Rao's voter-readiness details" }).click();

  await expect(page.getByText("VoteReady status: Status could not be confirmed")).toBeVisible();
  await expect(page.getByText("This does NOT prove that the voter has been deleted.")).toBeVisible();
  await expect(page.getByText("This does NOT prove that no notice exists.")).toBeVisible();
});

test("legacy-mapping member reaches the prepared next action", async ({ page }) => {
  await page.goto("/household");
  await page.getByRole("link", { name: "Open Kiran Rao's voter-readiness details" }).click();

  await expect(page.getByRole("heading", { name: "What should I do now?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Find the old family voter record" })).toBeVisible();
  await page.getByRole("link", { name: "Find old record" }).click();
  await expect(
    page.getByText("AI reads the image; VoteReady's deterministic rules rank possible records."),
  ).toBeVisible();
});

test("synthetic legacy record is ranked, reviewed, confirmed, and reset", async ({ page }) => {
  const reset = await page.request.post("/api/legacy-match/reset", {
    data: { memberId: "member-demo-kiran" },
  });
  expect(reset.ok()).toBe(true);
  await page.setExtraHTTPHeaders({ "x-voteready-test-fixture": "legacy-demo" });

  await page.goto("/household");
  await page.getByRole("link", { name: "Open Kiran Rao's voter-readiness details" }).click();
  await page.getByRole("link", { name: "Find old record" }).click();
  await expect(page.getByText("Demo files only")).toBeVisible();
  await page.getByRole("button", { name: "Use demo Telugu record" }).click();

  await expect(page.getByRole("heading", { name: "Possible historical records" })).toBeVisible();
  await expect(page.getByText("Telugu name")).toBeVisible();
  await expect(page.getByText("Possible English spellings")).toBeVisible();
  await expect(page.getByText("Highest similarity")).toBeVisible();
  await expect(page.getByText("Top 3 candidates")).toBeVisible();
  await expect(page.getByText("Demo fallback used.")).toBeVisible();
  expect(await contrastRatio(page.getByRole("link", { name: "Review match for Taarin Veluma" }).first())).toBeGreaterThanOrEqual(4.5);
  await page.getByRole("link", { name: "Review match for Taarin Veluma" }).first().click();

  await expect(page.getByRole("heading", { name: "Evidence side by side" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Strong signals" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Confirm the match" })).toBeVisible();
  await page.getByRole("button", { name: "Yes, this is the record" }).click();

  await expect(page).toHaveURL(/\/household\/member-demo-kiran$/);
  await expect(page.getByText("Legacy record found — ready for official verification")).toBeVisible();
  await expect(page.getByText("Government mapping has not been completed.")).toBeVisible();
  await page.getByRole("link", { name: "Review confirmed candidate" }).click();
  await expect(page.getByText("VR-LEGACY-DEMO-2002-001")).toBeVisible();
  await page.getByRole("button", { name: "Reset old-record demo" }).click();
  await expect(page.getByRole("button", { name: "Use demo Telugu record" })).toBeVisible();
});

test("incomplete synthetic notice is clarified, prepared, and reset", async ({ page }) => {
  const reset = await page.request.post("/api/hearing/reset", {
    data: { memberId: "member-demo-anaya" },
  });
  expect(reset.ok()).toBe(true);
  await page.setExtraHTTPHeaders({ "x-voteready-test-fixture": "notice-demo" });

  await page.goto("/household");
  await page.getByRole("link", { name: "Open Anaya Rao's voter-readiness details" }).click();
  await page.getByRole("link", { name: "Prepare for hearing" }).click();
  await expect(page.getByRole("heading", { name: "Your SIR hearing" })).toBeVisible();
  await page.getByRole("button", { name: "Use demo notice" }).click();

  await expect(page.getByRole("heading", { name: "What the notice contains" })).toBeVisible();
  await expect(page.getByText("The source did not provide a reason for this notice.")).toBeVisible();
  await expect(page.getByText("Hearing time unavailable")).toBeVisible();
  await expect(page.getByText("Hearing venue unavailable")).toBeVisible();
  await page.getByRole("button", { name: "Get demo clarification" }).click();

  await expect(page.getByRole("heading", { name: "Why did I receive this notice?" })).toBeVisible();
  await expect(page.getByText("10:40 AM")).toBeVisible();
  await expect(page.getByText("Navira Civic Demo Hall — Desk 3")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Prepare for your hearing" })).toBeVisible();
  for (let index = 0; index < 3; index += 1) {
    await page.getByRole("button", { name: "Mark ready" }).first().click();
    await expect(page.getByText(`${index + 1} of 3 ready`)).toBeVisible();
  }

  await expect(page.getByRole("heading", { name: "Ready for hearing" }).last()).toBeVisible();
  await page.getByRole("link", { name: "Return to household" }).click();
  await expect(page.getByRole("link", { name: "Next: Anaya Rao. Ready for hearing" })).toBeVisible();

  await page.getByRole("link", { name: "Open Anaya Rao's voter-readiness details" }).click();
  await page.getByRole("link", { name: "Review hearing readiness" }).click();
  await page.getByRole("button", { name: "Reset hearing demo" }).click();
  await expect(page.getByRole("button", { name: "Use demo notice" })).toBeVisible();
  await expect(page.getByText("Clarification required")).toBeVisible();
});

test("primary actions keep readable text contrast", async ({ page }) => {
  await page.goto("/");
  expect(await contrastRatio(page.getByRole("link", { name: "Start household SIR check" }))).toBeGreaterThanOrEqual(4.5);

  await page.goto("/household/member-demo-kiran");
  expect(await contrastRatio(page.getByRole("link", { name: "Find old record" }))).toBeGreaterThanOrEqual(4.5);

  await page.goto("/household/member-demo-kiran/action");
  expect(await contrastRatio(page.getByRole("button", { name: "Use demo Telugu record" }))).toBeGreaterThanOrEqual(4.5);
});

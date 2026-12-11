import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";
import { getEnglishEpisode } from "../lib/english/catalog.ts";
import { postLoginPath } from "../lib/auth-navigation.ts";
import * as courses from "../lib/english/courses.ts";
import * as practiceUi from "../lib/english/practice-ui.ts";
import * as progressApi from "../lib/english/progress.ts";
import * as sessionUi from "../lib/english/session-ui.ts";
import * as types from "../lib/english/types.ts";

// Run the actual players' event handlers with in-memory hooks, URL and progress API.
// No Next server, DOM, login, database, browser storage or real network is involved.
const version = {
  passage: "Test passage",
  prompt: "Write a reply",
  model: "Test reply",
  accepted: ["Test reply"],
};
const tasks = [1, 2, 3].map((n) => ({
  id: `fixture-${n}`,
  title: `Task ${n}`,
  skill: "writing",
  expressionIds: [],
  feedback: "OK",
  consequence: "Next",
  versions: { starter: version, standard: version, challenge: version },
}));
const jsx = (type, props) => ({ type, props });
function* nodes(root) {
  if (Array.isArray(root)) {
    for (const item of root) yield* nodes(item);
  } else if (root && typeof root === "object" && root.props) {
    yield root;
    yield* nodes(root.props.children);
  }
}
function text(root) {
  return Array.isArray(root)
    ? root.map(text).join("")
    : typeof root === "string"
      ? root
      : root?.props
        ? text(root.props.children)
        : "";
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
const now = new Date("2026-10-15T03:00:00Z");
const key = "fixture-member";
function credit(progress, content, index, level = "challenge") {
  return progressApi.advanceEnglishProgress(
    progress,
    {
      episodeId: content.id,
      taskId: tasks[index].id,
      answer: version.model,
      courseId: "first-steps",
      level,
    },
    content,
    now,
  ).progress;
}

for (const [name, exported, prop, id] of [
  ["player", "EnglishPlayer", "episode", "closed-bookshop"],
  ["practice-player", "PracticePlayer", "pack", "sentence-requests"],
]) {
  const content = { ...getEnglishEpisode(id), chapters: [], tasks };
  const route = prop === "episode" ? "play" : "practice";
  const src = new URL(`../components/english/${name}.tsx`, import.meta.url);
  const compiled = ts.transpileModule(readFileSync(src, "utf8"), {
    fileName: src.pathname,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  function mount({
    initialProgress = null,
    accountKey = key,
    url = new URL(`https://fixture.invalid/english/${route}/${id}`),
    loadError = false,
    fetcher = () => assert.fail("Unexpected progress request"),
  } = {}) {
    const slots = [];
    let cursor;
    const hooks = {
      useState(initial) {
        const i = cursor++;
        if (!(i in slots)) slots[i] = typeof initial === "function" ? initial() : initial;
        return [
          slots[i],
          (v) => {
            slots[i] = typeof v === "function" ? v(slots[i]) : v;
          },
        ];
      },
      useRef(initial) {
        const i = cursor++;
        return (slots[i] ??= { current: initial });
      },
      useCallback: (fn) => fn,
      useEffect() {},
    };
    const mocks = {
      react: hooks,
      "react/jsx-runtime": { jsx, jsxs: jsx },
      "next-intl": { useLocale: () => "ko" },
      "@/lib/i18n/english-tree": { localizeEnglishTree: (tree) => tree },
      "lucide-react": {},
      "next/image": { default: "img" },
      "@/components/i18n/link": { default: "a" },
      [`./${name}.module.css`]: { default: {} },
      "@/lib/english/courses": courses,
      "@/lib/english/progress": progressApi,
      "@/lib/english/practice-ui": practiceUi,
      "@/lib/english/types": types,
      "@/lib/english/session-ui": sessionUi,
    };
    const exports = {};
    vm.runInNewContext(compiled, {
      exports,
      URL,
      URLSearchParams,
      window: {
        location: url,
        history: {
          replaceState: (_state, _title, href) => {
            url.href = new URL(href, url).href;
          },
        },
        requestAnimationFrame() {},
      },
      require: (name) => {
        assert.ok(Object.hasOwn(mocks, name), name);
        return mocks[name];
      },
      fetch: (path, options) => {
        assert.equal(path, "/api/english/progress");
        return fetcher(options);
      },
    });
    const props = {
      [prop]: content,
      initialProgress,
      accountKey,
      loadError,
      startingLevel: url.searchParams.get("level") || undefined,
      courseId: url.searchParams.get("course") || undefined,
    };
    function find(type, label) {
      cursor = 0;
      const tree = exports[exported](props);
      const node = [...nodes(tree)].find(
        (node) =>
          node.type === type && (label === undefined || text(node.props.children).includes(label)),
      );
      assert.ok(node, `${name}: missing ${type} ${label ?? ""}`);
      return node.props;
    }
    return {
      find,
      type: (value) => find("textarea").onChange({ target: { value } }),
      click: async (label) => {
        const button = find("button", label);
        assert.ok(!button.disabled, label);
        await button.onClick();
        await settle();
      },
    };
  }

  test(`${name}: changing level, saving a task and refreshing resumes its next task at that level`, async () => {
    const url = new URL(
      `https://fixture.invalid/en/english/${route}/${id}?level=starter&course=first-steps#activity`,
    );
    let saved = progressApi.emptyEnglishProgress();
    const player = mount({
      url,
      initialProgress: saved,
      fetcher: (options) => {
        const attempt = JSON.parse(options.body);
        assert.equal(attempt.accountKey, key);
        const result = progressApi.advanceEnglishProgress(saved, attempt, content, now);
        saved = result.progress;
        return Response.json(result);
      },
    });
    await player.click("도전");
    player.type(version.model);
    await player.click("확인하기");
    assert.equal(saved.episodes[id].level, "challenge");
    const refreshed = mount({ url, initialProgress: saved });
    refreshed.find("h2", tasks[1].title);
    assert.equal(refreshed.find("button", "도전")["aria-pressed"], true);
    assert.equal(url.pathname, `/en/english/${route}/${id}`);
    assert.equal(url.searchParams.get("course"), "first-steps");
    assert.equal(url.hash, "#activity");
  });

  test(`${name}: recovering the first cloud read restores the saved task, difficulty and course`, async () => {
    const saved = credit(progressApi.emptyEnglishProgress(), content, 0);
    const player = mount({
      loadError: true,
      fetcher: () => Response.json({ accountKey: key, progress: saved }),
    });
    await player.click("다시 불러오기");
    player.find("h2", tasks[1].title);
    assert.equal(player.find("button", "도전")["aria-pressed"], true);
    assert.match(player.find("a", "코스 목차").href, /course=first-steps/);
  });

  test(`${name}: an unconfirmed write keeps the draft on a same-task retry; a committed write advances instead`, async () => {
    for (const committed of [false, true]) {
      let saved = credit(progressApi.emptyEnglishProgress(), content, 0);
      const player = mount({
        initialProgress: saved,
        fetcher: (options) => {
          if (options.method !== "POST") return Response.json({ accountKey: key, progress: saved });
          if (committed) saved = credit(saved, content, 1);
          throw new Error("fixture connection lost");
        },
      });
      player.type(version.model);
      await player.click("확인하기");
      await player.click("다시 불러오기");
      player.find("h2", tasks[committed ? 2 : 1].title);
      assert.equal(player.find("textarea").value, committed ? "" : version.model);
      assert.equal(saved.xp, committed ? 40 : 20);
    }
  });

  test(`${name}: a retry for a different account never adopts its progress or enables writing`, async () => {
    const saved = credit(progressApi.emptyEnglishProgress(), content, 0);
    const player = mount({
      loadError: true,
      fetcher: (options) => {
        assert.notEqual(options.method, "POST");
        return Response.json({ accountKey: "other-fixture", progress: saved });
      },
    });
    player.type("Local only");
    await player.click("다시 불러오기");
    player.find("h2", tasks[0].title);
    assert.equal(player.find("textarea").value, "Local only");
    assert.equal(player.find("button", "확인하기").disabled, true);
  });

  test(`${name}: login returns to the course and chosen level, using member records rather than guest credit`, async () => {
    const url = new URL(`https://fixture.invalid/english/${route}/${id}?course=first-steps`);
    const guest = mount({ url, accountKey: null });
    await guest.click("도전");
    for (let n = 0; n < 2; n++) {
      guest.type(version.model);
      await guest.click("확인하기");
      await guest.click("다음 활동으로");
    }
    guest.find("h2", tasks[2].title);
    const next = new URL(guest.find("a", "로그인하고 기록 남기기").href, url).searchParams.get(
      "next",
    );
    const member = mount({
      url: new URL(postLoginPath("student", next), url),
      initialProgress: credit(progressApi.emptyEnglishProgress(), content, 0),
    });
    member.find("h2", tasks[1].title);
    assert.equal(member.find("button", "도전")["aria-pressed"], true);
    assert.match(member.find("a", "코스 목차").href, /course=first-steps/);
  });

  test(`${name}: tapping the current difficulty preserves a guest answer without sending progress`, async () => {
    const player = mount({ accountKey: null });
    player.type("My unfinished reply");
    await player.click("기본");
    assert.equal(player.find("textarea").value, "My unfinished reply");
    await player.click("입문");
    assert.equal(
      player.find("textarea").value,
      "",
      "a different exercise version must not inherit the answer",
    );
  });
}

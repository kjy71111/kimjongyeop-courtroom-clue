"""
「이의 있음!」 법정 추리 보드 — 로컬/라이브 화면 점검 + 1판 완주 스크립트.

사용:
  python3 scripts/check.py                            # 로컬 dist
  BASE=https://... TAG=live python3 scripts/check.py  # 라이브

결과: work/courtroom-clue-shots/<TAG>/*.png
"""

import os
import re
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
OUT_ROOT = os.path.abspath(os.path.join(ROOT, "..", "courtroom-clue-shots"))
PORT = 4174
BASE = os.environ.get("BASE", f"http://127.0.0.1:{PORT}/")
USE_LOCAL = "127.0.0.1" in BASE or "localhost" in BASE
TAG = os.environ.get("TAG", "local")
VIEWPORTS = [(360, 780, "m360"), (390, 844, "m390"), (1280, 800, "pc1280")]
ONLY = os.environ.get("ONLY", "")
if ONLY:
    VIEWPORTS = [v for v in VIEWPORTS if v[2] == ONLY]

os.makedirs(OUT_ROOT, exist_ok=True)
OUT = os.path.join(OUT_ROOT, TAG)
os.makedirs(OUT, exist_ok=True)

errors = []
overflow = []
notes = []


def log(msg):
    print(msg, flush=True)


def shot(page, name):
    path = os.path.join(OUT, f"{name}.png")
    page.screenshot(path=path)
    log("saved " + path)


def check_width(page, tag, where):
    m = page.evaluate(
        "() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,"
        " bw: document.body.scrollWidth})"
    )
    if m["sw"] > m["cw"] + 1 or m["bw"] > m["cw"] + 1:
        overflow.append((tag, where, m))
    log(f"[{tag}] {where}: scrollWidth={m['sw']} body={m['bw']} clientWidth={m['cw']}")


def check_buttons(page, tag):
    """하단 고정 버튼이 화면 안에 있고 서로 겹치지 않는지."""
    vp = page.viewport_size
    boxes = []
    for sel in ["footer button", "button[data-ask]"]:
        loc = page.locator(sel)
        for i in range(loc.count()):
            el = loc.nth(i)
            if not el.is_visible():
                continue
            b = el.bounding_box()
            if not b:
                continue
            inside = (
                b["x"] >= -1
                and b["y"] >= -1
                and b["x"] + b["width"] <= vp["width"] + 1
                and b["y"] + b["height"] <= vp["height"] + 1
            )
            label = el.inner_text().strip().replace("\n", " ")[:22]
            if not inside:
                notes.append((tag, f"'{label}' 화면 밖", round(b["y"]), vp["height"]))
            boxes.append((label, b))
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            a = boxes[i][1]
            b = boxes[j][1]
            ox = min(a["x"] + a["width"], b["x"] + b["width"]) - max(a["x"], b["x"])
            oy = min(a["y"] + a["height"], b["y"] + b["height"]) - max(a["y"], b["y"])
            if ox > 2 and oy > 2:
                notes.append((tag, f"겹침 '{boxes[i][0]}' ↔ '{boxes[j][0]}'", (round(ox), round(oy)), None))


def new_page(browser, w, h, tag):
    ctx = browser.new_context(
        viewport={"width": w, "height": h},
        device_scale_factor=2,
        locale="ko-KR",
        timezone_id="Asia/Seoul",
        is_mobile=w < 800,
        has_touch=w < 800,
    )
    page = ctx.new_page()
    page.on("console", lambda m: errors.append((tag, m.type, m.text)) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append((tag, "pageerror", str(e))))
    return ctx, page


def wait_enabled(page, loc, timeout_ms=6000):
    end = time.time() + timeout_ms / 1000
    while time.time() < end:
        try:
            if loc.count() > 0 and not loc.first.is_disabled() and loc.first.is_visible():
                return True
        except Exception:  # noqa: BLE001
            pass
        page.wait_for_timeout(120)
    return False


def pick(page, kind, offset=0):
    """제외되지 않은 칩 중 offset 번째를 고른다 (조합을 골고루 훑기 위해)."""
    loc = page.locator(f'button[data-pick="{kind}"]')
    alive = [i for i in range(loc.count()) if not loc.nth(i).is_disabled()]
    if not alive:
        return False
    idx = alive[offset % len(alive)]
    el = loc.nth(idx)
    if el.get_attribute("aria-pressed") == "true":
        return True
    el.click()
    page.wait_for_timeout(140)
    return True


def accuse_if_solved(page, tag):
    """지목 모달에서 그룹별 활성 항목이 1개씩이면 확신 지목 → 승리."""
    obj = page.get_by_role("button", name=re.compile("이의 있음!"))
    if obj.count() == 0 or not obj.first.is_enabled():
        notes.append((tag, "이의 있음! 버튼을 찾지 못함(게임 종료 상태일 수 있음)", None, None))
        return False
    obj.first.click()
    page.wait_for_timeout(450)
    if page.locator("[role=dialog]").count() == 0:
        notes.append((tag, "지목 모달이 열리지 않음", None, None))
        return False
    modal = page.locator("[role=dialog]").first
    opts = modal.locator("button[aria-pressed]")
    n = opts.count()
    groups = [(0, 5), (5, 10), (10, 16)]
    enabled = []
    for a, b in groups:
        enabled.append([i for i in range(a, min(b, n)) if not opts.nth(i).is_disabled()])
    if not all(len(x) == 1 for x in enabled):
        modal.get_by_role("button", name="닫기").first.click()
        page.wait_for_timeout(250)
        return False
    for idx in enabled:
        el = opts.nth(idx[0])
        if el.get_attribute("aria-pressed") != "true":
            el.click()
            page.wait_for_timeout(150)
    confirm = modal.locator("button[data-confirm]")
    confirm.click()
    page.wait_for_timeout(350)
    confirm.click()
    page.wait_for_timeout(1400)
    if page.get_by_text("사건 해결").count() > 0:
        return True
    if page.get_by_text("역전패").count() > 0:
        notes.append((tag, "확신 지목이 틀림(로직 오류 가능)", None, None))
        return True
    return False


def play(page, tag, w, h):
    page.goto(BASE, wait_until="networkidle")
    page.wait_for_timeout(400)
    check_width(page, tag, "시작 화면")
    shot(page, f"{tag}-1-start")

    page.get_by_role("button", name=re.compile("사건 개시")).click()
    page.wait_for_timeout(800)
    check_width(page, tag, "게임 화면")
    check_buttons(page, tag)
    shot(page, f"{tag}-2-board")

    won = False
    ask_i = 0
    for turn in range(1, 15):
        roll = page.get_by_role("button", name=re.compile("주사위 굴리기"))
        if roll.count() > 0 and roll.first.is_enabled():
            roll.first.click()
            page.wait_for_timeout(200)
            try:
                page.wait_for_selector('[data-phase="act"]', timeout=7000)
            except Exception:  # noqa: BLE001
                notes.append((tag, f"{turn}턴 이동이 끝나지 않음", None, None))
            page.wait_for_timeout(150)
            if turn == 1:
                check_width(page, tag, "이동 후")
                shot(page, f"{tag}-3-after-roll")

        for k in range(2):
            ask = page.locator("button[data-ask]")
            if ask.count() == 0:
                break
            if not pick(page, "suspect", ask_i):
                notes.append((tag, f"{turn}턴 용의자 선택 실패", None, None))
                break
            if not pick(page, "technique", ask_i + 1):
                notes.append((tag, f"{turn}턴 수법 선택 실패", None, None))
                break
            ask_i += 1
            if not wait_enabled(page, ask, 1500):
                notes.append((tag, f"{turn}턴 심문 버튼 비활성", None, None))
                break
            ask.first.click()
            page.wait_for_timeout(700)
            dialog = page.locator("[role=dialog]")
            if dialog.count() == 0:
                notes.append((tag, f"{turn}턴 심문 후 카드가 뜨지 않음", None, None))
                break
            if turn == 1 and k == 0:
                check_width(page, tag, "증언 카드")
                shot(page, f"{tag}-4-reveal")
            close = page.get_by_role("button", name=re.compile("추리 노트에 기록"))
            if close.count() > 0:
                close.first.click()
                page.wait_for_timeout(450)

        if turn == 2:
            page.get_by_role("tab", name=re.compile("추리 노트")).click()
            page.wait_for_timeout(400)
            check_width(page, tag, "추리 노트")
            shot(page, f"{tag}-5-note")
            page.get_by_role("tab", name=re.compile("기록")).click()
            page.wait_for_timeout(350)
            shot(page, f"{tag}-6-log")
            page.get_by_role("tab", name=re.compile("심문")).click()
            page.wait_for_timeout(300)

        if turn >= 4 and accuse_if_solved(page, tag):
            won = True
            break

        end = page.get_by_role("button", name=re.compile("턴 넘기기"))
        if end.count() > 0 and end.first.is_enabled():
            end.first.click()
            page.wait_for_timeout(3400)
            if turn == 1:
                shot(page, f"{tag}-4b-rival-turn")

    if won:
        check_width(page, tag, "결과 화면")
        shot(page, f"{tag}-8-result-top")
        page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(500)
        shot(page, f"{tag}-9-result-bottom")
    else:
        notes.append((tag, "14턴 안에 확신 지목 상태에 도달하지 못함", None, None))


def play_lose(page, tag):
    """새 사건에서 바로 잘못 지목 → 역전패 화면 확인."""
    if page.get_by_text("새 사건 파일 열기").count() == 0:
        return
    page.get_by_role("button", name=re.compile("새 사건 파일 열기")).click()
    page.wait_for_timeout(800)
    page.get_by_role("button", name=re.compile("이의 있음!")).first.click()
    page.wait_for_timeout(400)
    modal = page.locator("[role=dialog]").first
    opts = modal.locator("button[aria-pressed]")
    n = opts.count()
    for i in [0, 5, 10]:
        if i < n and not opts.nth(i).is_disabled():
            if opts.nth(i).get_attribute("aria-pressed") != "true":
                opts.nth(i).click()
                page.wait_for_timeout(120)
    confirm = modal.locator("button[data-confirm]")
    confirm.click()
    page.wait_for_timeout(300)
    confirm.click()
    page.wait_for_timeout(1200)
    if page.get_by_text("역전패").count() > 0:
        shot(page, f"{tag}-10-lose")
        page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(400)
        shot(page, f"{tag}-11-lose-bottom")
    else:
        notes.append((tag, "오답 지목 결과 화면이 나오지 않음", None, None))


def main():
    srv = None
    if USE_LOCAL:
        srv = subprocess.Popen(
            [sys.executable, "-m", "http.server", str(PORT), "--directory", DIST, "--bind", "127.0.0.1"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(1.0)
    try:
        with sync_playwright() as p:
            # CHROME_PATH를 주면 그 브라우저 실행 파일로 띄운다(컨테이너 기본 chromium에
            # 시스템 라이브러리가 없을 때 자체 완결 빌드를 지정하는 용도).
            launch_args = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
            browser = p.chromium.launch(**launch_args)
            for w, h, tag in VIEWPORTS:
                ctx, page = new_page(browser, w, h, tag)
                try:
                    play(page, tag, w, h)
                    if tag in ("m390", "pc1280"):
                        play_lose(page, tag)
                except Exception as e:  # noqa: BLE001
                    notes.append((tag, f"예외: {e}", None, None))
                    log(f"[{tag}] 예외: {e}")
                finally:
                    ctx.close()
            browser.close()
    finally:
        if srv:
            srv.terminate()

    log("\n=== 콘솔 에러 ===")
    log("없음 (0건)" if not errors else "\n".join(str(e) for e in errors[:40]))
    log("\n=== 가로 넘침 ===")
    log("없음 (0건)" if not overflow else "\n".join(str(o) for o in overflow))
    log("\n=== 배치 점검 ===")
    log("이상 없음" if not notes else "\n".join(str(n) for n in notes))


if __name__ == "__main__":
    main()

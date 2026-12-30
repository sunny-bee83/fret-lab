"""Exercise production startup with all external requests intercepted."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

html = (Path(__file__).resolve().parents[2] / "index.html").read_text()
origin = "https://www.triadloop.com/"
token = "20d39c8a0545447ca76ccd1d4458b33f"
with sync_playwright() as runtime:
    browser = runtime.chromium.launch()
    page = browser.new_page(service_workers="block")
    scripts = []

    def intercept(route):
        req = route.request
        if req.resource_type == "document" and req.url == origin:
            route.fulfill(content_type="text/html", body=html)
        elif req.resource_type == "script":
            scripts.append(req.url)
            route.fulfill(content_type="application/javascript", body="// intercepted")
        else:
            route.abort()

    page.route("**/*", intercept)
    page.goto(origin + "#circle")
    expect(page.locator("#analyticsBanner")).to_be_visible()
    assert scripts == ["https://static.cloudflareinsights.com/beacon.min.js"], scripts
    beacon = page.locator("script[data-cf-beacon]")
    expect(beacon).to_have_count(1)
    expect(beacon).to_have_attribute("type", "module")
    assert json.loads(beacon.get_attribute("data-cf-beacon"))["token"] == token
    page.locator("#analyticsDecline").click()
    expect(page.locator("#analyticsBanner")).to_be_hidden()
    assert len(scripts) == 1
    page.locator("#analyticsSettings").click()
    expect(page.locator("#trafficNotice")).to_be_visible()
    with page.expect_request("https://www.googletagmanager.com/gtag/js?id=G-5RTH9BEZ3C"):
        page.locator("#analyticsDialogAllow").click()
    events = "() => window.dataLayer.filter(x=>x[0]==='event').map(x=>x[1])"
    assert page.evaluate(events) == ["page_view"]
    page.locator("#play").click()
    assert "practice_start" in page.evaluate(events)
    page.locator("#play").click()
    page.locator("#analyticsSettings").click()
    page.locator("#analyticsDialogDecline").click()
    assert page.evaluate("window['ga-disable-G-5RTH9BEZ3C']") is True
    page.reload()
    expect(page.locator("#analyticsBanner")).to_be_hidden()
    assert sum("googletagmanager" in url for url in scripts) == 1
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#mobileMenu").click()
    page.locator("#setupItems #analyticsSettings").click()
    expect(page.locator("#analyticsDialog")).to_be_visible()
    browser.close()

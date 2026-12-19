import sys, json, pathlib, threading,http.server,functools
from playwright.sync_api import sync_playwright
folder=pathlib.Path(sys.argv[1])
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(folder)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 a=b.new_page(locale='en-US')
 a.goto('http://127.0.0.1:%d/'%server.server_port)
 u=a.input_value('#url')
 mock=dict(html_url=u,number=24420,state='closed',merged=True,merged_at='2026-12-17T15:02:34Z')
 def reply(route):
  route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps(row))
 a.route('https://api.github.com/**',reply)
 bad=[]
 for name,extra,expected in [('valid',{},'Verified'),('openMerged',dict(state='open'),'Unverified'),('badDate',dict(merged_at='2026-02-30T00:00:00Z'),'Unverified'),('numericDate',dict(merged_at=1),'Unverified'),('mismatchedNumber',dict(number=3),'Unverified'),('stringNumber',dict(number='24420'),'Unverified'),('noState',dict(state=None),'Unverified'),('invalidTime',dict(merged_at='wrong'),'Unverified'),('closedUnmerged',dict(merged=False,merged_at=None),'Contradicted'),('null',dict(merged=None),'Unverified'),('wrongRecord',dict(html_url=u+'a'),'Unverified')]:
  row=dict(mock,**extra);a.click('#go');a.wait_for_selector('#result:visible');actual=a.inner_text('#status')
  if actual!=expected:bad.append([name,actual])
 print('11 synthetic checks. failures',bad,flush=True)
 b.close()
 sys.exit(int(bool(bad)))
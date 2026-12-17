import http.server,threading,sys,functools,json
from playwright.sync_api import sync_playwright
if len(sys.argv)>1: url=sys.argv[1]
else:
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory='site'))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url='http://127.0.0.1:%d/'%server.server_port
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 c=b.new_context(locale='en-US',viewport={'width':390,'height':844})
 a=c.new_page()
 a.on('pageerror',lambda m:print('JS error',m))
 a.on('console',lambda m:print(m.text[:150]) if m.type=='error' else None)
 print(url,a.goto(url,wait_until='domcontentloaded').status,flush=True)
 a.set_default_timeout(22000)
 def check(i,out,u=None,n=None):
  a.select_option('#mode',index=i)
  if u:a.fill('#url',u)
  if n:a.fill('#num',n)
  a.click('#go')
  a.wait_for_selector('#result:visible')
  actual=a.inner_text('#status')
  print('want',ascii(out),'got',ascii(actual),ascii(a.inner_text('#detail')[:69]),flush=True)
  assert actual==out
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
 check(0,'Verified')
 with a.expect_download() as dl:a.click('#report')
 assert json.loads(dl.value.path().read_text())['actual']==True
 print('report OK')
 check(1,'Contradicted')
 check(1,'Verified','https://github.com/PrefectHQ/prefect/pull/24438')
 check(0,'Contradicted')
 check(0,'Unverified','https://example.com/a/b/pull/1')
 a.select_option('#mode',index=2);a.click('#example')
 check(2,'Verified')
 check(2,'Contradicted',n='244')
 check(2,'Verified','https://github.com/karpathy/autoresearch/blob/b0d047425faf747e130b4758fd744e18a5f136f9/train.py','629')
 check(2,'Unverified','https://github.com/karpathy/autoresearch/blob/main/train.py')
 a.select_option('#mode',index=0);a.click('#example');c.set_offline(True)
 check(0,'Unverified');c.set_offline(False)
 a.click('#lang');check(0,'مؤكد')
 a.set_viewport_size({'width':1366,'height':768})
 check(1,'متناقض')
 print('PASS 12 cases + report',flush=True)
 b.close()
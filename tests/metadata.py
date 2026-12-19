import os, sys, json, pathlib, threading,http.server,functools
from playwright.sync_api import sync_playwright
folder=pathlib.Path(sys.argv[1])
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(folder)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel':'msedge'}),headless=True)
 a=b.new_page(locale='en-US')
 a.goto('http://127.0.0.1:%d/'%server.server_port)
 u=a.input_value('#url')
 api='https://api.github.com/repos/PrefectHQ/prefect/pulls/24420'
 mock=dict(url=api,created_at='2026-12-16T15:02:34Z',closed_at='2026-12-17T15:02:34Z',html_url=u,number=24420,state='closed',merged=True,merged_at='2026-12-17T15:02:34Z')
 def reply(route):
  headers={'Access-Control-Allow-Origin':'*'}
  if route.request.url==api:
   return route.fulfill(status=200,content_type='application/json',headers=headers,body=json.dumps(row))
  if route.request.url!=api+'/merge':
   return route.abort()
  code={'unavailable':403,'conflict':404}.get(name,204 if row['merged'] else 404)
  err={'message':'Not Found','status':'404','documentation_url':'https://docs.github.com/rest/pulls/pulls#check-if-a-pull-request-has-been-merged'}
  if name=='generic404': err={}
  route.fulfill(status=code,content_type='application/json',headers=headers,body='' if code==204 else json.dumps(err))
 a.route('https://api.github.com/**',reply)
 bad=[]
 cases=[('valid',{},'Verified'),('openMerged',dict(state='open'),'Unverified'),('badDate',dict(merged_at='2026-02-30T00:00:00Z'),'Unverified'),('numericDate',dict(merged_at=1),'Unverified'),('mismatchedNumber',dict(number=3),'Unverified'),('stringNumber',dict(number='24420'),'Unverified'),('noState',dict(state=None),'Unverified'),('invalidTime',dict(merged_at='wrong'),'Unverified'),('closedUnmerged',dict(merged=False,merged_at=None),'Contradicted'),('null',dict(merged=None),'Unverified'),('wrongRecord',dict(html_url=u+'a'),'Unverified')]
 cases.extend([
  ('generic404',dict(merged=False,merged_at=None),'Unverified'),
  ('conflict',{},'Unverified'),('unavailable',{},'Unverified'),
  ('wrongAPI',dict(url=api+'1'),'Unverified'),
  ('beforeCreation',dict(created_at='2026-12-18T00:00:00Z'),'Unverified'),
  ('afterClose',dict(closed_at='2026-12-17T12:00:00Z'),'Unverified'),
  ('open',dict(state='open',closed_at=None,merged=False,merged_at=None),'Contradicted')])
 for name,extra,expected in cases:
  row=dict(mock,**extra);a.click('#go');a.wait_for_selector('#result:visible');actual=a.inner_text('#status')
  if actual!=expected:bad.append([name,actual])
 print(len(cases),'synthetic checks. failures',bad,flush=True)
 b.close()
 sys.exit(int(bool(bad)))
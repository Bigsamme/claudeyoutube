# Read-only detailed StrataCurious pull. Run from the project root: python scripts/pull_details.py OUT.json
import sys,json,subprocess,datetime
sys.path.insert(0,'scripts'); sys.dont_write_bytecode=True
import youtube_analytics as y
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
c=Credentials.from_authorized_user_file('secrets/analytics_token_strata.json',y.SCOPES)
if not c.valid:
    try: c.refresh(Request())
    except Exception as e: sys.exit('SIGN-IN NEEDED: '+type(e).__name__)
print(subprocess.run([sys.executable,'scripts/youtube_analytics.py','--label','strata'],capture_output=True,text=True,timeout=90,encoding='utf8',errors='replace').stdout)
from googleapiclient.discovery import build
yt=build('youtube','v3',credentials=c,cache_discovery=False); ya=build('youtubeAnalytics','v2',credentials=c,cache_discovery=False)
ch=yt.channels().list(part='snippet,statistics,contentDetails',mine=True).execute()['items'][0]
assert 'strata' in ch['snippet']['title'].lower(), 'wrong channel: '+ch['snippet']['title']
ids=[];tok=None
while True:
    r=yt.playlistItems().list(part='contentDetails',playlistId=ch['contentDetails']['relatedPlaylists']['uploads'],maxResults=50,pageToken=tok).execute()
    ids+=[i['contentDetails']['videoId'] for i in r['items']]; tok=r.get('nextPageToken')
    if not tok: break
v=[]
for i in range(0,len(ids),50): v+=yt.videos().list(part='snippet,statistics,contentDetails,status',id=','.join(ids[i:i+50])).execute()['items']
rows=[dict(id=x['id'],title=x['snippet']['title'],published=x['snippet']['publishedAt'],publishAt=x['status'].get('publishAt'),privacy=x['status']['privacyStatus'],dur=x['contentDetails'].get('duration'),**{k:x['statistics'].get(k) for k in('viewCount','likeCount','commentCount')}) for x in v]
S,E_='2026-12-04',datetime.date.today().isoformat()
q=lambda l,**k: y.safe(l,lambda: y.query(ya,S,E_,**k))
o=dict(channel=ch['statistics'],created=ch['snippet']['publishedAt'],videos=rows,
 daily=q('daily',metrics='views,engagedViews,estimatedMinutesWatched,subscribersGained',dimensions='day',sort='day'),
 per=q('per',metrics=y.CORE+',engagedViews',dimensions='video',sort='-views',maxResults=50),
 traffic=q('traffic',metrics='views,estimatedMinutesWatched',dimensions='insightTrafficSourceType',sort='-views'),
 country=q('country',metrics='views,averageViewPercentage',dimensions='country',sort='-views',maxResults=8),
 device=q('device',metrics='views',dimensions='deviceType',sort='-views'),
 subs=q('subs',metrics='views,estimatedMinutesWatched',dimensions='subscribedStatus'))
o['ret']={r['video']:q('ret '+r['video'],metrics='audienceWatchRatio,relativeRetentionPerformance',dimensions='elapsedVideoTimeRatio',filters='video=='+r['video']) for r in (o["per"] or [])[:20] if r["views"] >= 50}
json.dump(o,open(sys.argv[1],'w',encoding='utf8'),indent=1)
print(ch['statistics'],'created',ch['snippet']['publishedAt'])
for r in sorted(rows,key=lambda r:r['published']): print(json.dumps(r,ensure_ascii=False))
for k in('daily','per','traffic','country','device','subs'): print(k,json.dumps(o[k]))
for i,r in o['ret'].items(): print('ret',i,[(p['elapsedVideoTimeRatio'],round(p['audienceWatchRatio'],2),round(p.get('relativeRetentionPerformance') or 0,2)) for p in (r or [])][::5] or None)

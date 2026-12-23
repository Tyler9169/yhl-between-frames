from pathlib import Path
from base64 import b64encode
import mimetypes,json
def data(m,b):return 'data:'+m+';base64,'+b64encode(b).decode()
core=data('text/javascript',Path('v3/vendor/three.core.min.js').read_bytes())
three=Path('v3/vendor/three.module.min.js').read_text().replace('./three.core.min.js',core)
field=Path('field.js').read_text().split('\n',1)[1]
files=['assets/travel-03.webp','assets/intuition/breaker-clean.png','research/gaohan/portrait/gaohan-user-selected.png','assets/creator-portraits/bin-upperbody-ai.png','assets/travel-01.webp','assets/travel-02.webp']
files+=['reels/'+name+'.mp4' for name in ('aipo','noodles','bin')]
files+=['portrait-surface.bin']
assets={f:data(mimetypes.guess_type(f)[0],Path(f).read_bytes()) for f in files}
Path('offline-field.js').write_text('window.localMedia='+json.dumps(assets)+';\n(async()=>{const T=await import("'+data('text/javascript',three.encode())+'");\n'+field+'\n})();')

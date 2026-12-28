import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const html=readFileSync('index.html','utf8');
let count=0;
for(const match of html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script\\s*>/gi)){
  const attrs=match[1],body=match[2];
  if(/\\bsrc\\s*=/.test(attrs)||/\\btype\\s*=\\s*["']application\\/(?:ld\\+json|json)/i.test(attrs))continue;
  new Script(body,{filename:'index-inline-'+(++count)+'.js'});
}
console.log('Inline scripts checked:',count);

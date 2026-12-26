// Kanala uygulamayı tanıtan mesajı gönderir ve izin varsa sabitler. Elle çalıştırılır.
import {readFileSync} from 'node:fs';
const ayar=k=>readFileSync('ayar.js','utf8').match(new RegExp(k+":'([^']*)'"))?.[1]||'',DENE=process.argv.includes('--dene');
const text=`🚀 <b>MATCHXRAY YAYINDA</b> 🚀

🔎 Maçların röntgenini çekiyoruz!
⚽ Futbol  🏀 Basketbol  🏈 Amerikan futbolu  🏒 Hokey
🏆 20'den çok lig ve kupa, tek uygulama

📊 Kim kazanır, kaç gol olur, alt mı üst mü: hepsi yüzdeyle
🧩 Lig lig tahminler ve kendi karışımın
⭐ Takımını takip et, tahminini modelle yarıştır

📣 Burada günde iki kez, sabah ve akşam, en çok 3 tahmin listesi paylaşılır.
✅❌ Tuttu da tutmadı da yazılır.

🔞 <i>18 yaş üstü içindir. Model tahminidir, kesin değildir. Bahis tavsiyesi değildir.</i>`;
if(DENE){console.log(text);process.exit()}
// bağlantı hiç kurulamazsa yeniden dener; istek gönderildikten sonra denemez, aynı mesaj iki kez gitmesin
const dene=async(u,o)=>{for(let i=0;;i++)try{return await fetch(u,o)}catch(e){const c=[e.cause?.code,...(e.cause?.errors||[]).map(x=>x.code)];if(i>4||!c.some(x=>['ETIMEDOUT','ECONNREFUSED','ENETUNREACH','EHOSTUNREACH','ENOTFOUND','EAI_AGAIN','UND_ERR_CONNECT_TIMEOUT'].includes(x)))throw e;console.log('Telegram bağlantısı kurulamadı, yeniden deneniyor');await new Promise(z=>setTimeout(z,5000*(i+1)))}};
const api=async(m,b)=>{const r=await(await dene(`https://api.telegram.org/bot${process.env.BOT_TOKEN.trim()}/${m}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)})).json();if(!r.ok)throw Error(`Telegram reddetti, ${m}: ${r.description}`);return r.result};
const chat_id='@'+ayar('kanal'),eski=+process.env.MESAJ||0,m=await api(eski?'editMessageText':'sendMessage',{chat_id,...(eski?{message_id:eski}:{}),text,parse_mode:'HTML',link_preview_options:{is_disabled:true},reply_markup:{inline_keyboard:[[{text:'📲 Uygulamayı aç',url:`https://t.me/${ayar('bot')}?startapp`}],...(ayar('x')?[[{text:"𝕏 X'te takip et",url:`https://x.com/${ayar('x')}`}]]:[])]}});
console.log(eski?'Duyuru düzeltildi, mesaj':'Duyuru gönderildi, mesaj',m.message_id);if(eski)process.exit();
try{await api('pinChatMessage',{chat_id,message_id:m.message_id,disable_notification:true});console.log('Sabitlendi')}catch(e){console.log('Sabitlenemedi:',e.message)}

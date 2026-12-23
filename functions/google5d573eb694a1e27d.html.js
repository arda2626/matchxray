// Cloudflare ".html" uzantısını kaldırıp yönlendirir; Google dosyayı tam bu adreste görmek ister
export const onRequest=()=>new Response('google-site-verification: google5d573eb694a1e27d.html',{headers:{'content-type':'text/html; charset=utf-8'}});

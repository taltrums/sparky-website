export async function onRequestGet({request,env}) {
  const path=new URL(request.url).pathname;
  const match=/^\/free\/(yt|tt|ig|fb|x|th|li|sc|pin|rd|wa|em|qr)\/([a-z0-9_-]{1,60})\/?$/.exec(path);
  if (!match) {
    return new Response('Guide link not found.',{status:404});
  }
  const source={yt:'youtube',tt:'tiktok',ig:'instagram',fb:'facebook',x:'x',th:'threads',li:'linkedin',sc:'snapchat',pin:'pinterest',rd:'reddit',wa:'whatsapp',em:'email',qr:'qr'}[match[1]];
  const target=new URL('/Volume-1/',request.url);
  target.searchParams.set('utm_source',source);
  target.searchParams.set('utm_campaign',match[2]);
  return Response.redirect(target,302);
}

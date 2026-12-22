// Server-only adapter. Never use a client-supplied token or log request URLs.
export const phrase = "من در حال امضای قرارداد با پلتفرم پناه هستم";
export function verification(fetcher = fetch) {
  async function send(path, token, body) {
    if (!token) throw Error('missing credentials');
    const response = await fetcher('https://napi.jibit.ir' + path, {
      method: body ? 'POST' : 'GET', body, redirect: 'error',
      headers: { Authorization: 'Bearer ' + token },
      cache: 'no-store', signal: AbortSignal.timeout(45000)
    });
    if (!response.ok) throw Error('provider status ' + response.status);
    return response.json();
  }
  function checkDate(date) {
    if (!/^1[34]\d{2}\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/.test(date)) throw Error('invalid date');
  }
  async function match(token, params) {
    if (!/^\d{10}$/.test(params.nationalCode)) throw Error('invalid id');
    const result = await send('/ide/v1/services/matching?' + new URLSearchParams(params), token);
    if (typeof result.matched !== 'boolean') throw Error('unknown matching result');
    return result.matched;
  }
  return {
    mobile(token, nationalCode, mobileNumber) {
      if (!/^09\d{9}$/.test(mobileNumber)) throw Error('invalid phone');
      return match(token,{nationalCode,mobileNumber});
    },
    iban(token,nationalCode,iban,date) {
      checkDate(date);
      if (!/^IR\d{24}$/.test(iban)) throw Error('invalid iban');
      return match(token,{nationalCode,iban,birthDate:date.replaceAll('/','')});
    },
    // Direct API only. Never invoke as fallback for the user-paid gateway.
    async directVideo(token, uid, nationalId, date, video) {
      checkDate(date);
      if (!uid || !/^\d{10}$/.test(nationalId) || !video?.size || video.size>40240*1024 ||
        !['video/mp4','video/webm','video/quicktime'].includes(video.type.split(';')[0])) throw Error('invalid video request');
      const body = new FormData();
      for (const [k,v] of Object.entries({uid,national_id:nationalId,birth_date:date,line:phrase,video_file:video})) body.set(k,v);
      const result = await send('/alpha/api/v2/kyc',token,body);
      const d = result.data;
      if (result.errorCode !== '' || d?.uid !== uid || typeof d.status !== 'boolean') throw Error('unverified response');
      return d.status && d.verification?.result === true && d.asr?.state === true && d.liveness?.result === true;
    }
  };
}

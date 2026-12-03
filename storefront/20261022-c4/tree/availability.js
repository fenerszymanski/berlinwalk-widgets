const VISITOR_KEY = 'bwBerlinTreeVisitor';
const LINKS_KEY = 'bwBerlinTreeCartLinks';
const PROOF = /^[A-Za-z0-9_-]{32}$/;
let visitor;

export function treeVisitor() {
  if (visitor) return visitor;
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(saved || '')) return visitor = saved;
    visitor = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, visitor);
  } catch {
    visitor ||= crypto.randomUUID();
  }
  return visitor;
}

function savedLinks() {
  try {
    return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(LINKS_KEY) || '{}'))
      .filter(([, entry]) => entry.expiresAt > Date.now() && PROOF.test(entry.proof)));
  } catch {
    return {};
  }
}

export function rememberTreeLink(gisid, proof, expiresAt) {
  if (!PROOF.test(proof || '') || !(expiresAt > Date.now())) return;
  const links = savedLinks();
  links[gisid.toLowerCase()] = {proof, expiresAt};
  try { localStorage.setItem(LINKS_KEY, JSON.stringify(links)); } catch {}
}

async function request(mailUrl, action, body) {
  const url = new URL(mailUrl, location.href);
  url.searchParams.set('action', action);
  let response;
  try {
    response = await fetch(url, {
      method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: {'content-type': 'application/json'}, signal: AbortSignal.timeout(4500),
      body: JSON.stringify({...body, visitor: treeVisitor()}),
    });
  } catch {
    return null;
  }
  if (response.status === 404 || response.status === 405 || response.status >= 500) return null;
  if (!response.ok) throw Error('TREE_AVAILABILITY_REQUEST');
  return response.json();
}

export async function treeAvailability(mailUrl, gisids, linkedTree) {
  const saved = savedLinks();
  const keys = [...new Set(gisids.map(id => id.toLowerCase()))];
  const proofs = Object.fromEntries(keys.flatMap(id => {
    const proof = id === linkedTree?.gisid.toLowerCase() ? linkedTree.proof : saved[id]?.proof;
    return proof ? [[id, proof]] : [];
  }));
  return (await request(mailUrl, 'treeAvailability', {gisids: keys, proofs}))?.trees;
}

export async function beginTreeCart(mailUrl, identity, linkProof) {
  const proof=linkProof||savedLinks()[identity.gisid.toLowerCase()]?.proof;
  const attempt=crypto.randomUUID();
  const result=await request(mailUrl,'treeReserveCart',{...identity,proof,attempt});
  if(result?.status!=='pending')return result;
  return {status:'pending',async finish(){
    const saved=await request(mailUrl,'treeReserveCart',{...identity,proof,attempt,finish:true});
    if(saved?.status==='mine')rememberTreeLink(identity.gisid,proof,saved.expiresAt);
    return saved;
  }};
}

export function treeReservationDate(expiresAt, locale) {
  if (!(expiresAt > Date.now())) return '';
  return new Intl.DateTimeFormat(locale, {
    day:'numeric', month:'long', year:'numeric', hour:'numeric', minute:'2-digit',
    timeZone:'Europe/Berlin', timeZoneName:'short',
  }).format(expiresAt);
}

// Only for public, static storefront JSON. Successful reads can be shared by Wix mounts.
// Failed reads must leave the next mount free to try again.
export function shareSuccessful(load) {
  let pending;
  return () => pending ??= load().catch(error => {
    pending = undefined;
    throw error;
  });
}

// 30 Nov 2026 (all-pages2 start): the three attempts get growing time limits (4.5 s, 9 s, 18 s; since 24 Dec 2026 30 s each: at 1.6 Mbit/s even 15 s cut off a file that was nearly there and the bytes were thrown away) instead of three times 4.5 s. A 100 KB file behind a jammed or slow line
// (measured: presentation.json aborted three times at 4 Mbit/s) is a slow answer, not a failure, and the aborted bytes were thrown away each time. The limit counts the whole
// read, body included. A final failure that is only slowness or a lost connection carries `transient = true`; a 4xx (not 408/429) or text that is not JSON never does.
const ATTEMPT_LIMITS = [30000, 30000, 30000];
export async function readStoreJson(url, options = {}, prefetched) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let status;
    try {
      const response = await (attempt === 0 && prefetched ? prefetched : fetch(url, {
        ...options, cache: attempt ? 'reload' : options.cache, signal: AbortSignal.timeout(ATTEMPT_LIMITS[attempt])
      }));
      status = response.status;
      if (!response.ok) throw Error('HTTP ' + status);
      return await response.json();
    } catch (cause) {
      const clientError = status >= 400 && status < 500 && ![408, 429].includes(status);
      if (attempt === 2 || clientError) {
        const failure = Error('STORE_DATA_' + new URL(url).pathname.split('/').pop() + ': ' + cause.message, {cause});
        failure.transient = !clientError && !(cause instanceof SyntaxError);
        throw failure;
      }
      await new Promise(resolve => setTimeout(resolve, attempt ? 550 : 150));
    }
  }
}

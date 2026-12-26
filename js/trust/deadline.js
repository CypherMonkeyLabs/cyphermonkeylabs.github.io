// Race even when a provider ignores cancellation. Never restart the operation.
export async function withDeadline(ms, run) {
  const controller = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('timeout'));
      controller.abort();
    }, ms);
  });
  try {
    return await Promise.race([timeout, run(controller.signal)]);
  } finally {
    clearTimeout(timer);
  }
}

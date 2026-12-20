(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  const inFlight = new Map();
  let activeController = null;

  function singleFlight(key, task) {
    if (inFlight.has(key)) return inFlight.get(key);
    const promise = Promise.resolve().then(task).finally(() => inFlight.delete(key));
    inFlight.set(key, promise);
    return promise;
  }

  function replaceable(task) {
    activeController?.abort();
    activeController = new AbortController();
    return task(activeController.signal);
  }

  function cancel() {
    activeController?.abort();
    activeController = null;
  }

  DNT.taskScheduler = { singleFlight, replaceable, cancel };
})();

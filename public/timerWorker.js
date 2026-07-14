let interval = null

self.onmessage = function (e) {
  if (e.data === 'start') {
    if (interval) clearInterval(interval)
    interval = setInterval(() => self.postMessage('tick'), 250)
  } else if (e.data === 'stop') {
    if (interval) clearInterval(interval)
    interval = null
  }
}

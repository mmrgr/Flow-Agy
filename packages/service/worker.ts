import { parentPort, workerData } from 'node:worker_threads'
import { Runtime } from './runtime'
const runtime = new Runtime(workerData.file, workerData.remote, Date.now, (job) =>
  parentPort!.postMessage({ job }),
)
const timer = setInterval(() => runtime.sweep(), 86400000)
timer.unref()
parentPort!.on('message', ({ id, host, action, project, stop, reply, restored }) => {
  try {
    if (stop) {
      clearInterval(timer)
      runtime.close()
      parentPort!.close()
      return
    }
    if (reply) {
      runtime.reply(reply)
      return
    }
    if (host) {
      runtime.host(host)
      return
    }
    parentPort!.postMessage({ id, result: runtime.api(action, project, restored) })
  } catch (e) {
    if (id) {
      const reason = (e as Error).message
      parentPort!.postMessage({
        id,
        result: { failure: /^[\u4e00-\u9fff]/.test(reason) ? reason : '本地操作失败，请检查学习库。' },
      })
    }
  }
})

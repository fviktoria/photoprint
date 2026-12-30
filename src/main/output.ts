import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { app, BrowserWindow, dialog } from 'electron'
import type { OutputJob, OutputResult } from '@shared/types'
import { handleMessage, onMessage } from './ipc'
import { createOutputWindow } from './windows'

type PendingJob = { job: OutputJob; finish: (error?: string) => void }

const LOAD_TIMEOUT = 120_000
const pendingJobs = new Map<number, PendingJob>()

export const registerOutputHandlers = () => {
  handleMessage('output:get-job', (event) => pendingJobs.get(event.sender.id)?.job ?? null)
  onMessage('output:ready', (event, error?: string) => pendingJobs.get(event.sender.id)?.finish(error))
}

const withOutputWindow = async <T>(job: OutputJob, use: (window: BrowserWindow) => Promise<T>) => {
  const { window, load } = createOutputWindow()
  const { id } = window.webContents
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('The pages took too long to load.')), LOAD_TIMEOUT)
      const finish = (error?: string) => {
        clearTimeout(timer)
        if (error) reject(new Error(error))
        else resolve()
      }
      pendingJobs.set(id, { job, finish })
      load().catch((error: Error) => finish(error.message))
    })
    return await use(window)
  } finally {
    pendingJobs.delete(id)
    window.destroy()
  }
}

const toFailure = (error: unknown): OutputResult => ({
  status: 'failed',
  message: error instanceof Error ? error.message : String(error)
})

export const savePdf = async (parent: BrowserWindow, job: OutputJob): Promise<OutputResult> => {
  const date = new Date().toLocaleDateString('sv-SE')
  const { canceled, filePath } = await dialog.showSaveDialog(parent, {
    defaultPath: join(app.getPath('documents'), `Photos ${date}.pdf`),
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  })
  if (canceled || !filePath) return { status: 'canceled' }

  try {
    const pdf = await withOutputWindow(job, (window) =>
      window.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true })
    )
    await writeFile(filePath, pdf)
    return { status: 'done', path: filePath }
  } catch (error) {
    return toFailure(error)
  }
}

export const printPages = async (job: OutputJob): Promise<OutputResult> => {
  const { pageSize, orientation } = job.settings
  try {
    return await withOutputWindow(
      job,
      (window) =>
        new Promise<OutputResult>((resolve) => {
          window.webContents.print(
            {
              pageSize,
              landscape: orientation === 'landscape',
              margins: { marginType: 'none' },
              scaleFactor: 100,
              printBackground: true
            },
            (success, reason) => {
              if (success) resolve({ status: 'done' })
              else if (/cancel/i.test(reason)) resolve({ status: 'canceled' })
              else resolve({ status: 'failed', message: reason })
            }
          )
        })
    )
  } catch (error) {
    return toFailure(error)
  }
}

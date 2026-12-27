import { BASE, errorMessage } from './client'

export function exportZipUrl(): string {
  return `${BASE}/api/export/zip`
}

function fileNameFrom(disposition: string | null): string {
  const match = disposition?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i)
  return match?.[1] ?? `claudewallet-export-${new Date().toISOString().slice(0, 10)}.zip`
}

export async function downloadExportZip(): Promise<string> {
  let res: Response
  try {
    res = await fetch(exportZipUrl())
  } catch {
    throw new Error('No se pudo conectar con la API. Revisa que el backend esté en ejecución.')
  }
  if (!res.ok) throw new Error(await errorMessage(res))

  const blob = await res.blob()
  const fileName = fileNameFrom(res.headers.get('Content-Disposition'))
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return fileName
}

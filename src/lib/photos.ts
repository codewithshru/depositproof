// Shrinks a photo before upload. Redrawing it also removes location and other hidden data.
export async function compressPhoto(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' })
  let side = 1600
  let quality = 0.78
  let blob: Blob | null = null

  // Step down until the file is close to 200 KB
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, side / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
    blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality))
    if (blob && blob.size <= 220_000) break
    side = Math.round(side * 0.85)
    quality -= 0.05
  }

  image.close()
  if (!blob) throw new Error('This photo could not be read. Try another one.')
  return blob
}

// Opens the print window (which can save a PDF) once every photo has loaded
export async function printPage() {
  const images = Array.from(document.querySelectorAll('img'))
  images.forEach((img) => (img.loading = 'eager'))
  await Promise.all(images.map((img) => img.decode().catch(() => undefined)))
  window.print()
}

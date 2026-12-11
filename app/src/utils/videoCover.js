// Makes a cover image (poster) from a video, in the browser: loads the video, jumps a moment in
// (the very first frame is often black or a fade-in), draws that frame on a canvas and returns it
// as a JPEG file ready for uploadProductImage (which optimises it). Pass the uploaded File, or a
// Blob fetched from an already uploaded video. Throws if this browser can't decode the video
// (e.g. some iPhone .mov files in Chrome).
export async function coverFromVideo(source, { maxWidth = 720 } = {}) {
  const url = URL.createObjectURL(source)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = url
  try {
    await waitFor(video, 'loadeddata')
    video.currentTime = Math.min(1, (video.duration || 0) / 3)
    await waitFor(video, 'seeked')

    const scale = Math.min(1, maxWidth / video.videoWidth)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob) throw new Error('Could not make a cover from this video.')
    return new File([blob], 'cover.jpg', { type: 'image/jpeg' })
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(url)
  }
}

function waitFor(video, eventName) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Could not read this video to make a cover.')), 15000)
    video.addEventListener(eventName, () => { clearTimeout(timer); resolve() }, { once: true })
    video.addEventListener('error', () => { clearTimeout(timer); reject(new Error('Could not read this video to make a cover.')) }, { once: true })
  })
}

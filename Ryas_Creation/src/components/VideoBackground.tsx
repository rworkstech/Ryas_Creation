import React from 'react'

function VideoBackground({ src }: { src: string }): React.JSX.Element {
  return (
    <div className="video-bg" aria-hidden="true">
      <video src={src} autoPlay muted loop playsInline />
    </div>
  )
}

export default VideoBackground

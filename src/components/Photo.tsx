import { imageRatio, imageSrc, imageSrcSet, type ImageKey } from '../config/images'

type Props = {
  image: ImageKey
  alt: string
  sizes?: string
  priority?: boolean
  className?: string
  /** CSS object-position, e.g. "50% 30%". */
  focus?: string
}

export function Photo({ image, alt, sizes = '100vw', priority = false, className, focus }: Props) {
  const ratio = imageRatio(image)
  const width = 1280
  return (
    <img
      className={className}
      src={imageSrc(image)}
      srcSet={imageSrcSet(image)}
      sizes={sizes}
      alt={alt}
      width={width}
      height={Math.round(width / ratio)}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding={priority ? 'sync' : 'async'}
      style={focus ? { objectPosition: focus } : undefined}
    />
  )
}

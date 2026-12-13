import Image from "next/image";
import styles from "./story.module.css";

type TalkFigureProps = {
  name: string;
  alt: string;
  caption: string;
  priority?: boolean;
  paired?: boolean;
  lightBackground?: boolean;
  scrollable?: boolean;
  extension?: "png" | "webp";
  width?: number;
  height?: number;
};

export default function TalkFigure({
  name,
  alt,
  caption,
  priority = false,
  paired = false,
  lightBackground = false,
  scrollable = false,
  extension = "webp",
  width = 1440,
  height = 960,
}: TalkFigureProps) {
  const image = (
    <Image
      src={`/engagements/shipping-relentlessly/${name}.${extension}`}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      sizes={
        paired
          ? "(max-width: 560px) 90vw, (max-width: 950px) 45vw, 440px"
          : "(max-width: 950px) 90vw, 900px"
      }
    />
  );

  return (
    <figure
      className={`${styles.figure} ${lightBackground ? styles.lightBackground : ""}`}
    >
      {scrollable ? <div className={styles.imageScroller}>{image}</div> : image}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

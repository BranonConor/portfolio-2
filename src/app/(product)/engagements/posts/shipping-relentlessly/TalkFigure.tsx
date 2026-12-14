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
  lgtmStamp?: boolean;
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
  lgtmStamp = false,
}: TalkFigureProps) {
  const image = (
    <Image
      className={styles.talkImage}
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
  const presentedImage = lgtmStamp ? (
    <div className={styles.imageFrame}>
      {image}
      <Image
        className={styles.lgtmStamp}
        src="/engagements/shipping-relentlessly/lgtm-thumbs-up.png"
        alt=""
        aria-hidden="true"
        width={70}
        height={96}
      />
    </div>
  ) : (
    image
  );

  return (
    <figure
      className={`${styles.figure} ${lightBackground ? styles.lightBackground : ""}`}
    >
      {scrollable ? (
        <div className={styles.imageScroller}>{presentedImage}</div>
      ) : (
        presentedImage
      )}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

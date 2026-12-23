import { useEffect, useRef, useState } from "react";

const LAZY_LOAD_DISTANCE_PX = 400;

export default function ResponsiveImage({ image, sizes, lazy, ...attributes }) {
    const imageRef = useRef(null);
    const [shouldLoad, setShouldLoad] = useState(!lazy);

    useEffect(() => {
        if (!shouldLoad) {
            return watchUntilNear(imageRef.current, () => setShouldLoad(true));
        }
    }, [shouldLoad]);

    return (
        <img
            ref={imageRef}
            sizes={sizes}
            srcSet={shouldLoad ? image.srcset : undefined}
            src={shouldLoad ? image.src : undefined}
            width={image.w}
            height={image.h}
            {...attributes}
        />
    );
}

function watchUntilNear(element, onNear) {
    const observer = new IntersectionObserver(
        (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                onNear();
            }
        },
        { rootMargin: `${LAZY_LOAD_DISTANCE_PX}px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
}

import cardPlaceholder from "../../../../data/cardPlaceholder.png?backdrop";
import ResponsiveImage from "../ResponsiveImage.jsx";
import "./CardImage.scss";

export default function CardImage({ image, alt, sizes, lazy }) {
    return (
        <span className="card-image-wrapper">
            <ResponsiveImage
                image={image}
                alt={alt}
                sizes={sizes}
                lazy={lazy}
                className="card-image"
                style={{ backgroundImage: `url("${cardPlaceholder.src}")` }}
            />
        </span>
    );
}

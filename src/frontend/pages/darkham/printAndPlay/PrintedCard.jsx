import { getDarkhamCardName } from "../../../../shared/darkhamCardName.js";

export default function PrintedCard({ src, className }) {
    return <img src={src} alt={getDarkhamCardName(src)} className={className} />;
}

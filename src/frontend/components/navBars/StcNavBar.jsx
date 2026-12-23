import SubNavBar from "./SubNavBar.jsx";

export default function StcNavBar() {
    return (
        <SubNavBar
            name="Space the Convergence"
            basePath="stc"
            items={[
                { path: "card-image-gallery", name: "Card Image Gallery" },
                { path: "faq", name: "Rules FAQ" },
                { path: "downloads", name: "Downloads" },
            ]}
        />
    );
}

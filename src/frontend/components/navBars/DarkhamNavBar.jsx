import SubNavBar from "./SubNavBar.jsx";

export default function DarkhamNavBar() {
    return (
        <SubNavBar
            name="Darkham Horror"
            basePath="darkham"
            items={[
                { path: "downloads", name: "Downloads" },
                { path: "player-cards", name: "Player Cards" },
            ]}
        />
    );
}

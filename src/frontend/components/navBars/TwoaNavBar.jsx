import SubNavBar from "./SubNavBar.jsx";

export default function TwoaNavBar() {
    return (
        <SubNavBar
            name="The Worlds of Android"
            basePath="twoa"
            items={[
                { path: "downloads", name: "Downloads" },
                { path: "investigators", name: "Investigators" },
            ]}
        />
    );
}

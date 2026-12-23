import { Outlet, useMatch } from "react-router";
import MainNavBar from "../components/navBars/MainNavBar.jsx";

export default function MainLayout() {
    const isAboutPage = useMatch("/about") !== null;
    return (
        <>
            <MainNavBar currentSection={isAboutPage ? "about" : undefined} />
            <Outlet />
        </>
    );
}

import { Outlet } from "react-router";
import MainNavBar from "../../components/navBars/MainNavBar.jsx";
import DarkhamNavBar from "../../components/navBars/DarkhamNavBar.jsx";

export default function DarkhamLayout() {
    return (
        <>
            <MainNavBar currentSection="darkham" />
            <DarkhamNavBar />
            <Outlet />
        </>
    );
}

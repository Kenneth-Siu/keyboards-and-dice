import { Outlet } from "react-router";
import MainNavBar from "../../components/navBars/MainNavBar.jsx";
import TwoaNavBar from "../../components/navBars/TwoaNavBar.jsx";

export default function TwoaLayout() {
    return (
        <>
            <MainNavBar currentSection="twoa" />
            <TwoaNavBar />
            <Outlet />
        </>
    );
}

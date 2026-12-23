import { Outlet } from "react-router";
import MainNavBar from "../../components/navBars/MainNavBar.jsx";
import StcNavBar from "../../components/navBars/StcNavBar.jsx";

export default function StcLayout() {
    return (
        <>
            <MainNavBar currentSection="stc" />
            <StcNavBar />
            <Outlet />
        </>
    );
}

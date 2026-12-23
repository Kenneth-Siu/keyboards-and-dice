import { Link, useLocation } from "react-router";
import "./SubNavBar.scss";

export default function SubNavBar({ name, basePath, items }) {
    const pathname = useLocation().pathname;
    return (
        <nav className="sub-nav-bar" aria-label={name}>
            <ul>
                {items.map((item) => {
                    const isCurrentPage = getCurrentPath(pathname, basePath, items) === item.path;
                    return (
                        <li key={item.path} className={isCurrentPage ? "is-current-page" : ""}>
                            <Link to={`/${basePath}/${item.path}`} aria-current={isCurrentPage ? "page" : undefined}>
                                {item.name}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

function getCurrentPath(pathname, basePath, items) {
    for (const item of items) {
        if (pathname.startsWith(`/${basePath}/${item.path}`)) {
            return item.path;
        }
    }
    return "";
}

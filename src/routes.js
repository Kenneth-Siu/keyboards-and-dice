import { index, layout, prefix, route } from "@react-router/dev/routes";

export default [
    layout("frontend/pages/MainLayout.jsx", [
        index("frontend/pages/home/Home.jsx"),
        route("about", "frontend/pages/about/About.jsx"),
        route("*", "frontend/pages/notFound/NotFound.jsx"),
    ]),
    layout("frontend/pages/stc/StcLayout.jsx", [
        ...prefix("stc", [
            index("frontend/pages/stc/home/Home.jsx"),
            route("card-image-gallery", "frontend/pages/stc/cardImageGallery/CardImageGallery.jsx"),
            route("faq", "frontend/pages/stc/faq/Faq.jsx"),
            route("downloads", "frontend/pages/stc/downloads/Downloads.jsx"),
            route("rankings", "frontend/pages/stc/rankings/Rankings.jsx"),
            route("archetypes", "frontend/pages/stc/archetypes/Archetypes.jsx"),
        ]),
    ]),
    route("stc/print-and-play", "frontend/pages/stc/printAndPlay/PrintAndPlay.jsx"),
    layout("frontend/pages/twoa/TwoaLayout.jsx", [
        ...prefix("twoa", [
            index("frontend/pages/twoa/home/Home.jsx"),
            route("investigators", "frontend/pages/twoa/cardImageGallery/CardImageGallery.jsx"),
            route("downloads", "frontend/pages/twoa/downloads/Downloads.jsx"),
        ]),
    ]),
    layout("frontend/pages/darkham/DarkhamLayout.jsx", [
        ...prefix("darkham", [
            index("frontend/pages/darkham/Darkham.jsx"),
            route("player-cards", "frontend/pages/darkham/cardImageGallery/CardImageGallery.jsx"),
            route("downloads", "frontend/pages/darkham/downloads/Downloads.jsx"),
        ]),
    ]),
    route("darkham/print-and-play-player", "frontend/pages/darkham/printAndPlay/PrintAndPlayPlayer.jsx"),
    route("darkham/print-and-play-scenario", "frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.jsx"),
];

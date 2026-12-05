import { Link } from "react-router-dom";
import { useSEO } from "../utils/useSEO";
import { colors } from "../theme/colors";
import PageHeader from "../components/PageHeader";

const credits = [
  {
    title: "Kigali International Airport",
    author: "Hanay",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:%D7%A9%D7%93%D7%94_%D7%94%D7%AA%D7%A2%D7%95%D7%A4%D7%94_%D7%94%D7%91%D7%99%D7%A0%D7%9C%D7%90%D7%95%D7%9E%D7%99_%D7%A7%D7%99%D7%92%D7%90%D7%9C%D7%99_%D7%91%D7%A8%D7%95%D7%90%D7%A0%D7%93%D7%94_01.jpg",
  },
  {
    title: "Kigali bus station taxis",
    author: "Zameer Jivraj",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Kigali_bus_station_Cabs.jpg",
  },
  {
    title: "Safari vehicle in Ruhengeri",
    author: "Dave Proffer",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Ruhengeri_-_Flickr_-_Dave_Proffer.jpg",
  },
  {
    title: "Kigali airport sign",
    author: "Dave Proffer",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Kigali_airport_-_Flickr_-_Dave_Proffer.jpg",
  },
];

export default function PhotoCreditsPage() {
  useSEO({
    title: "Photo credits | Rwanda Noble Tours",
    description:
      "Photography credits and licences for images used on the Rwanda Noble Tours website.",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Photo credits", url: "/credits" },
    ],
  });

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh", background: colors.cream }}>
      <PageHeader
        title="Photo credits"
        breadcrumb={
          <span>
            <Link to="/" style={{ color: "inherit" }}>
              Home
            </Link>{" "}
            / <span>Photo credits</span>
          </span>
        }
      />

      <main
        style={{
          maxWidth: 820,
          margin: "0 auto",
          padding: "48px 24px 80px",
          fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
        }}
      >
        <p
          style={{
            margin: "0 0 28px",
            color: colors.textMuted,
            fontSize: 15,
            lineHeight: 1.8,
          }}
        >
          Most photographs on this site are our own or come from Unsplash. A few
          location photos are shared by Wikimedia Commons contributors under the
          licences below. Thank you to the photographers.
        </p>

        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {credits.map((item) => (
            <li
              key={item.title}
              style={{
                padding: "16px 0",
                borderTop: `1px solid ${colors.sand}`,
              }}
            >
              <p
                style={{
                  margin: "0 0 4px",
                  color: colors.brand,
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                {item.title}
              </p>
              <p style={{ margin: 0, color: colors.textMuted, fontSize: 14 }}>
                Photo by {item.author}. Licensed under{" "}
                <a
                  href={item.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: colors.jungle }}
                >
                  {item.license}
                </a>
                .{" "}
                <a
                  href={item.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: colors.jungle }}
                >
                  View the original
                </a>
                .
              </p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

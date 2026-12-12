"use client";

import { useEffect, useState } from "react";

const destinations = [
  {
    name: "Bario Paraiso Beach Resort",
    image: "Bario Paraiso Beach Resort.png",
    description:
      "Bario Paraiso is a local beach resort in Bulan where you can enjoy the shoreline and spend time with family or friends. Ask the resort about current access, facilities, and fees before visiting.",
  },
  {
    name: "Immaculate Conception Parish Church",
    image: "Immaculate Conception Parish Church.jpg",
    description:
      "The Immaculate Conception Parish Church is a familiar place of worship in Bulan. Stop by to appreciate the church and its place in the town’s community life. Please be respectful if a service is taking place.",
  },
  {
    name: "Sagrada Stone Beach",
    image: "Sagrada Stone Beach.jpg",
    description:
      "Sagrada Stone Beach has a rocky shoreline that gives it a different feel from a sandy beach. Enjoy the sea views and take photos along the coast. Check local conditions before going near the water.",
  },
  {
    name: "Barbo Ocean View",
    image: "Barbo Ocean View.jpg",
    description:
      "Barbo Ocean View, in the Biton area, is a pleasant place to take in the coast and watch the sunset. You can include it in a relaxed walk while exploring Bulan. Check locally for current access.",
  },
  {
    name: "Biton Boulevard",
    image: "Biton Boulevard.png",
    description:
      "Biton Boulevard is a nice spot for a walk and a chance to enjoy the coastal surroundings. Visit at an easy pace, take in the sea breeze, and enjoy the view. Ask locally about current access and nearby facilities.",
  },
  {
    name: "Biton Beach",
    image: "Biton Beach.jpg",
    description:
      "Biton Beach is a local place to spend some time by the shore and enjoy Bulan’s coastal scenery. Bring a camera and check the weather, tides, and local swimming guidance before your visit.",
  },
  {
    name: "Camp Hiraya",
    image: "Camp Hiraya.png",
    description:
      "Camp Hiraya is an outdoor destination in Butag, Bulan. It’s a good option for visitors looking to spend time outside or plan a group outing. Ask the organizers about activities, facilities, and reservations.",
  },
  {
    name: "Bariis Lake",
    image: "Bariis Lake.png",
    description:
      "Bariis Lake offers a peaceful view of the water and surrounding greenery. It’s a relaxing stop for taking photos and enjoying a quieter side of Bulan. The area is also noted for a Japanese wartime tunnel; ask locally about access before visiting.",
  },
  {
    name: "Bulan Heritage Museum",
    image: "Bulan Heritage Museum.jpg",
    description:
      "The Bulan Heritage Museum is housed in the town’s former municipal building. Visit to learn more about Bulan’s history and the community’s past. Check with the office for current opening information.",
  },
  {
    name: "Bulan Eco Freedom Park",
    image: "Bulan Eco Freedom Park.jpg",
    description:
      "Bulan Eco Freedom Park is an outdoor green space for a walk or a quiet break during your day. Take your time and enjoy the open-air setting. Check locally for current visitor information.",
  },
  {
    name: "Bulan Freedom Park",
    image: "Bulan Freedom Park.webp",
    description:
      "Bulan Freedom Park is a public space where you can rest, take a walk, and see a little of daily life in town. It’s an easy stop to add while exploring nearby places.",
  },
  {
    name: "Kapehan Sa Bulod",
    image: "Kapehan Sa Bulod.jpg",
    description:
      "Kapehan Sa Bulod in Barangay Butag serves coffee and local kakanin. It’s a comfortable place to take a break, enjoy the surroundings, and catch the sunset when the weather is clear.",
  },
  {
    name: "Ilawod Beach",
    image: "Ilawod Beach.jpg",
    description:
      "Ilawod Beach is a local seaside spot in Bulan where you can enjoy the breeze and take a walk by the water. Ask the local operator about access, facilities, and swimming conditions before going.",
  },
  {
    name: "Sabang Park",
    image: "Sabang Park.jpg",
    description:
      "Sabang Park is a popular place for locals to picnic and relax by the coast. It’s especially pleasant around sunset. On a clear day, you may see Mt. Bulusan and Mayon in the distance.",
  },
];

const API_URL_VALUE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
const API_URL = API_URL_VALUE.endsWith("/")
  ? API_URL_VALUE.slice(0, -1)
  : API_URL_VALUE;
const API_ORIGIN = API_URL.endsWith("/api") ? API_URL.slice(0, -4) : API_URL;

function getRows(result) {
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.data)) return result.data.data;
  return [];
}

function normalizeName(name) {
  return String(name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function uploadedPhotoUrl(spot) {
  if (spot.image_url) return spot.image_url;

  const image = spot.image_path || spot.image || "";
  if (!image) return "";
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  if (image.startsWith("/storage/")) return API_ORIGIN + image;
  if (image.startsWith("storage/")) return API_ORIGIN + "/" + image;
  if (image.startsWith("/")) return image;

  return API_ORIGIN + "/storage/" + image;
}
function photoUrl(filename) {
  if (!filename) return "";
  if (
    filename.startsWith("http://") ||
    filename.startsWith("https://") ||
    filename.startsWith("/")
  ) {
    return filename;
  }
  return "/destinations/" + encodeURIComponent(filename);
}
function mapUrl(name) {
  const query = encodeURIComponent(`${name}, Bulan, Sorsogon`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export default function Attractions() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [publicDestinations, setPublicDestinations] = useState(destinations);

  useEffect(() => {
    let active = true;

    async function loadPublicDestinations() {
      try {
        const response = await fetch(API_URL + "/tourist-spots", {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = await response.json();
        const spots = getRows(result);
        if (!active || spots.length === 0) return;

        const aliases = {
          barbo: "barbooceanview",
          barbooceanview: "barbo",
          boulevard: "bitonboulevard",
          bitonboulevard: "boulevard",
        };
        const canonicalName = (name) => {
          const normalized = normalizeName(name);
          return aliases[normalized] || normalized;
        };
        const spotByName = new Map(
          spots.map((spot) => {
            const name =
              spot.spot_name || spot.name || spot.title || "Unnamed attraction";
            return [canonicalName(name), spot];
          })
        );

        const mergedDestinations = destinations.map((place) => {
          const spot = spotByName.get(canonicalName(place.name));
          if (!spot) return place;

          return {
            ...place,
            image: uploadedPhotoUrl(spot) || place.image,
            description: spot.description || place.description,
          };
        });

        const builtInNames = new Set(
          destinations.map((place) => canonicalName(place.name))
        );
        const adminAddedDestinations = spots
          .filter((spot) => {
            const name =
              spot.spot_name || spot.name || spot.title || "Unnamed attraction";
            return !builtInNames.has(canonicalName(name));
          })
          .map((spot) => ({
            name:
              spot.spot_name || spot.name || spot.title || "Unnamed attraction",
            image: uploadedPhotoUrl(spot),
            description: spot.description || "",
          }));

        if (active) {
          setPublicDestinations([
            ...mergedDestinations,
            ...adminAddedDestinations,
          ]);
        }
      } catch {
        // Keep the bundled destination list if the API is unavailable.
      }
    }

    loadPublicDestinations();
    return () => {
      active = false;
    };
  }, []);

  const filteredDestinations = publicDestinations.filter((place) =>
    place.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="attractions-page">
      <header className="attractions-heading">
        <p>BULAN · SORSOGON</p>
        <h1>Discover Bulan’s Treasures</h1>
        <span>Browse local places and find your next destination.</span>
      </header>

      <label className="attractions-search">
        <span>⌕</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search attractions by name"
          aria-label="Search attractions by name"
        />
      </label>

      <div className="attractions-grid">
        {filteredDestinations.map((place) => (
          <article className="attraction-card" key={place.name}>
            <button
              className="attraction-photo"
              onClick={() => setSelected(place)}
              aria-label={`View details for ${place.name}`}
            >
              <img src={photoUrl(place.image)} alt={place.name} />
            </button>

            <h2>{place.name}</h2>
            <p>Bulan, Sorsogon</p>

            <button
              className="details-button"
              onClick={() => setSelected(place)}
            >
              View details
            </button>
          </article>
        ))}
      </div>

      {filteredDestinations.length === 0 && (
        <p className="no-attractions">No destinations match that search.</p>
      )}

      {selected && (
        <div className="attraction-overlay" onClick={() => setSelected(null)}>
          <section
            className="attraction-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="attraction-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="dialog-close"
              onClick={() => setSelected(null)}
              aria-label="Close details"
            >
              ×
            </button>

            <div className="dialog-photo">
              <img src={photoUrl(selected.image)} alt={selected.name} />
            </div>

            <div className="dialog-content">
              <p className="dialog-location">BULAN · SORSOGON</p>
              <h2 id="attraction-title">{selected.name}</h2>
              <p>{selected.description}</p>
              <a href={mapUrl(selected.name)} target="_blank" rel="noreferrer">
                Find on map ↗
              </a>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
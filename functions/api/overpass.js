export async function onRequestPost(context) {
  const mirrors = [
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass-api.de/api/interpreter"
  ];

  try {
    const formData = await context.request.formData();
    const query = formData.get("data");
    if (!query) {
      return new Response(JSON.stringify({ error: "Requête vide" }), { status: 400 });
    }

    for (const mirror of mirrors) {
      try {
        const resp = await fetch(mirror, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "MosqueDirectoryCloudflare/1.0"
          },
          body: new URLSearchParams({ data: query }).toString()
        });

        if (resp.ok) {
          const data = await resp.text();
          return new Response(data, {
            status: 200,
            headers: {
              "Content-Type": "application/json;charset=UTF-8",
              "Access-Control-Allow-Origin": "*"
            }
          });
        }
      } catch (e) {
        // Passe au miroir suivant
      }
    }
    return new Response(JSON.stringify({ error: "Aucun miroir Overpass n'a répondu" }), { status: 502 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}